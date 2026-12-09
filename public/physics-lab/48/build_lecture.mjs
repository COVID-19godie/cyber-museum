import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const srcPath = path.join(cwd, "(一)数学.md");
const outPath = path.join(cwd, "(一)数学讲义.htm");

const mdRaw = fs.readFileSync(srcPath, "utf8").replace(/\r\n/g, "\n");

function normalizeMarkdown(text) {
  let out = text;

  // Fixed symbol normalization.
  const fixedMap = new Map([
    ["(v!-!t)", "$v\\!-\\!t$"],
    ["(F!-!x)", "$F\\!-\\!x$"],
    ["(F!-!t)", "$F\\!-\\!t$"],
  ]);
  for (const [from, to] of fixedMap) {
    out = out.split(from).join(to);
  }

  // Convert bracketed display blocks: [ ... ] -> $$ ... $$ on standalone lines.
  const lines = out.split("\n");
  const converted = [];
  let inMathBlock = false;
  for (const line of lines) {
    const t = line.trim();
    if (!inMathBlock && t === "[") {
      inMathBlock = true;
      converted.push("$$");
      continue;
    }
    if (inMathBlock && t === "]") {
      inMathBlock = false;
      converted.push("$$");
      continue;
    }
    converted.push(line);
  }
  out = converted.join("\n");

  // Whitelist-style inline parenthesis math conversion on non-math segments.
  const applyOutsideMath = (input, worker) =>
    input
      .split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g)
      .map((part) => {
        if (!part) return "";
        if (part.startsWith("$$") || part.startsWith("$")) return part;
        return worker(part);
      })
      .join("");

  out = applyOutsideMath(out, (chunk) => {
    return chunk
      .split("\n")
      .map((line) => {
        const t = line.trim();
        if (/^!\[[^\]]*\]\([^)]+\)$/.test(t)) return line;
        return line.replace(
          /\(\(([^()\n]{1,120})\)\)|\(([A-Za-z\\][^()\n]{0,80}(?:\([^()\n]{1,120}\)[^()\n]{0,80})+)\)|\(([^()\n]{1,120})\)/g,
          (all, g1, g2, g3) => {
            if (g1) {
              if (/[\u3400-\u9FFF]/u.test(g1)) return all;
              return `$(${g1})$`;
            }
            if (g2) {
              if (/[\u3400-\u9FFF]/u.test(g2)) return all;
              return `$${g2}$`;
            }
            const inner = g3;
            if (/[\u3400-\u9FFF]/u.test(inner)) return all;
            if (!/[A-Za-z\\]/.test(inner)) return all;
            if (
              !/[=\\+\-*/^_,]/.test(inner) &&
              !/^[A-Za-z]+(\([^)]+\))?$/.test(inner) &&
              !/^[A-Za-z\\]+\s+[A-Za-z\\]+$/.test(inner)
            ) {
              return all;
            }
            return `$${inner}$`;
          }
        );
      })
      .join("\n");
  });

  // Targeted cleanup for this source file (safety net for mixed parenthesis formulas).
  out = out
    .replace(/\(R=\\int \\rho\$x\$\/A\$x\$,dx\)/g, "$R=\\int \\rho(x)/A(x),dx$")
    .replace(/\(F=Bil=B\$Blv\/R\$l=\$B\^2l\^2\/R\$v\)/g, "$F=Bil=B(Blv/R)l=(B^2l^2/R)v$")
    .replace(/\(a\$x\$\\Rightarrow v\$x\$\)/g, "$a(x)\\Rightarrow v(x)$")
    .replace(/\(v dt\)/g, "$v\\,dt$")
    .replace(/\(F dx\)/g, "$F\\,dx$")
    .replace(/\(F dt\)/g, "$F\\,dt$")
    .replace(/\(f dx\)/g, "$f\\,dx$");

  return out;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderInline(text) {
  const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);
  const html = parts
    .map((part) => {
      if (!part) return "";
      if (part.startsWith("$$") || part.startsWith("$")) return escapeHtml(part);
      let seg = escapeHtml(part);
      seg = seg.replace(/`([^`]+)`/g, "<code>$1</code>");
      return seg;
    })
    .join("");
  return html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function markdownToHtml(mdText) {
  const lines = mdText.split("\n");
  const html = [];
  const usedIds = new Set();

  const uniqId = (base) => {
    let id = base || "section";
    let n = 1;
    while (usedIds.has(id)) {
      id = `${base}-${n++}`;
    }
    usedIds.add(id);
    return id;
  };

  let i = 0;
  let listType = "";
  let para = [];

  const flushPara = () => {
    if (!para.length) return;
    html.push(`<p>${renderInline(para.join(" "))}</p>`);
    para = [];
  };

  const closeList = () => {
    if (listType) {
      html.push(listType === "ul" ? "</ul>" : "</ol>");
      listType = "";
    }
  };

  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();

    if (!t) {
      flushPara();
      if (listType) {
        let j = i + 1;
        while (j < lines.length && !lines[j].trim()) j += 1;
        const next = j < lines.length ? lines[j].trim() : "";
        const keepList =
          (listType === "ul" && /^\*\s+/.test(next)) ||
          (listType === "ol" && /^\d+\.\s+/.test(next));
        if (!keepList) closeList();
      } else {
        closeList();
      }
      i += 1;
      continue;
    }

    if (t === "$$") {
      flushPara();
      closeList();
      const formula = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== "$$") {
        formula.push(lines[i]);
        i += 1;
      }
      html.push(`<div class="math-block">$$\n${escapeHtml(formula.join("\n"))}\n$$</div>`);
      i += 1;
      continue;
    }

    if (/^---+$/.test(t)) {
      flushPara();
      closeList();
      html.push("<hr>");
      i += 1;
      continue;
    }

    const imgOnly = t.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgOnly) {
      flushPara();
      closeList();
      const alt = escapeHtml(imgOnly[1] || "");
      const src = escapeHtml(imgOnly[2] || "");
      html.push(
        `<figure class="lecture-figure"><img src="${src}" alt="${alt}">` +
          (alt ? `<figcaption>${alt}</figcaption>` : "") +
          `</figure>`
      );
      i += 1;
      continue;
    }

    const h2 = t.match(/^##\s+(.+)$/);
    const h3 = t.match(/^###\s+(.+)$/);
    const h1 = t.match(/^#\s+(.+)$/);
    if (h1 || h2 || h3) {
      flushPara();
      closeList();
      const level = h1 ? 1 : h2 ? 2 : 3;
      const text = (h1 || h2 || h3)[1];
      const id = uniqId(slugify(text));
      html.push(`<h${level} id="${id}">${renderInline(text)}</h${level}>`);
      i += 1;
      continue;
    }

    if (t.startsWith("> ")) {
      flushPara();
      closeList();
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      html.push(`<blockquote><p>${renderInline(quoteLines.join(" "))}</p></blockquote>`);
      continue;
    }

    const ulMatch = t.match(/^\*\s+(.+)$/);
    const olMatch = t.match(/^\d+\.\s+(.+)$/);
    if (ulMatch || olMatch) {
      flushPara();
      const targetType = ulMatch ? "ul" : "ol";
      if (listType && listType !== targetType) {
        closeList();
      }
      if (!listType) {
        listType = targetType;
        html.push(listType === "ul" ? "<ul>" : "<ol>");
      }
      let itemText = (ulMatch || olMatch)[1];
      i += 1;
      while (i < lines.length) {
        const next = lines[i];
        const nt = next.trim();
        if (!nt) break;
        if (/^\*\s+/.test(nt) || /^\d+\.\s+/.test(nt)) break;
        if (/^#{1,3}\s+/.test(nt) || /^---+$/.test(nt) || nt === "$$" || nt.startsWith("> ")) break;
        if (!/^\s{2,}/.test(next)) break;
        itemText += ` ${nt}`;
        i += 1;
      }
      html.push(`<li>${renderInline(itemText)}</li>`);
      continue;
    }

    para.push(t);
    i += 1;
  }

  flushPara();
  closeList();
  return html.join("\n");
}

const mdNormalized = normalizeMarkdown(mdRaw);
const articleHtml = markdownToHtml(mdNormalized);
const now = new Date();

const page = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>强基物理中的微积分思想 - 讲义</title>
  <style>
    :root{
      --bg:#f7f7f5;
      --paper:#ffffff;
      --ink:#141414;
      --muted:#5a5a5a;
      --line:#d7d7d2;
      --strong:#000000;
    }
    *{box-sizing:border-box}
    html,body{margin:0;padding:0;background:var(--bg);color:var(--ink)}
    body{
      font-family:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","Times New Roman",serif;
      line-height:1.75;
    }
    .layout{
      width:min(960px,96vw);
      margin:0 auto;
      padding:20px 0 40px;
    }
    .hero{
      background:var(--paper);
      border:1px solid var(--line);
      padding:24px 26px 18px;
    }
    .hero h1{
      margin:0;
      font-size:32px;
      line-height:1.25;
      letter-spacing:0.5px;
    }
    .sub{
      margin:8px 0 14px;
      color:var(--muted);
      font-size:16px;
    }
    .tags{
      display:flex;
      flex-wrap:wrap;
      gap:8px;
      margin-bottom:14px;
    }
    .tags span{
      border:1px solid var(--ink);
      padding:2px 10px;
      font-size:13px;
    }
    .actions{
      display:flex;
      gap:10px;
      flex-wrap:wrap;
    }
    button, .btn-link{
      border:1px solid var(--ink);
      background:#fff;
      color:#000;
      padding:7px 13px;
      font-size:14px;
      text-decoration:none;
      cursor:pointer;
    }
    .toc{
      margin-top:16px;
      background:var(--paper);
      border:1px solid var(--line);
      padding:16px 20px;
    }
    .toc h2{
      margin:0 0 8px;
      font-size:18px;
    }
    .toc ol{
      margin:0;
      padding-left:1.25em;
      column-count:2;
      column-gap:32px;
    }
    .toc li{
      break-inside:avoid;
      margin:2px 0;
    }
    .toc a{
      color:inherit;
      text-decoration:none;
      border-bottom:1px dotted #999;
    }
    .paper{
      margin-top:16px;
      background:var(--paper);
      border:1px solid var(--line);
      padding:26px;
    }
    h1,h2,h3{
      break-after:avoid-page;
      margin-top:1.4em;
    }
    h2{
      border-left:4px solid #000;
      padding-left:10px;
      font-size:25px;
    }
    h3{
      font-size:20px;
      margin-bottom:0.35em;
    }
    p{margin:.7em 0}
    ul,ol{margin:.6em 0;padding-left:1.5em}
    li{margin:.18em 0}
    hr{
      border:0;
      border-top:1px solid var(--line);
      margin:26px 0;
    }
    blockquote{
      margin:12px 0;
      border-left:3px solid #333;
      padding:6px 0 6px 12px;
      color:#2b2b2b;
      background:#fafafa;
    }
    code{
      font-family:"Cascadia Mono","Consolas","Courier New",monospace;
      background:#f0f0f0;
      padding:0 4px;
      border-radius:2px;
    }
    .math-block{
      overflow-x:auto;
      padding:4px 0;
      margin:8px 0;
    }
    .section-divider{
      margin:34px 0 16px;
      border-top:2px solid #111;
      padding-top:14px;
    }
    .interactive-grid{
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(280px,1fr));
      gap:14px;
    }
    .card{
      border:1px solid var(--line);
      background:#fff;
      padding:14px;
    }
    .card h3{
      margin-top:0;
      font-size:18px;
    }
    .controls{
      display:grid;
      grid-template-columns:1fr auto;
      gap:6px 10px;
      align-items:center;
      margin:10px 0 8px;
      font-size:13px;
    }
    .controls input[type="range"]{
      width:100%;
      grid-column:1 / span 2;
    }
    .canvas-wrap{
      border:1px solid #d8d8d8;
      margin-top:8px;
      overflow:auto;
    }
    canvas{
      width:100%;
      max-width:520px;
      height:auto;
      display:block;
      margin:auto;
      background:#fff;
    }
    .svg-wrap{
      border:1px solid #d8d8d8;
      margin-top:8px;
      overflow:auto;
      background:#fff;
    }
    .svg-wrap svg{
      width:100%;
      max-width:520px;
      height:auto;
      display:block;
      margin:auto;
      background:#fff;
      touch-action:none;
      user-select:none;
    }
    .vt-tabs{
      display:flex;
      gap:8px;
      margin:10px 0 8px;
      flex-wrap:wrap;
    }
    .vt-tab-btn{
      border:1px solid var(--ink);
      background:#fff;
      color:#000;
      padding:6px 10px;
      font-size:13px;
      cursor:pointer;
    }
    .vt-tab-btn.is-active{
      background:#111;
      color:#fff;
    }
    .vt-panel{margin-top:8px}
    .vt-controls{
      display:flex;
      gap:10px;
      flex-wrap:wrap;
      align-items:center;
      font-size:13px;
      color:#1f1f1f;
    }
    .vt-hint{color:#333}
    .vt-inline{
      display:flex;
      gap:8px;
      align-items:center;
      border:1px solid #d7d7d2;
      padding:4px 8px;
      background:#fff;
    }
    .vt-inline input[type="range"]{width:160px}
    .result{
      margin-top:10px;
      font-size:13px;
      color:#1f1f1f;
      font-family:"Cascadia Mono","Consolas","Courier New",monospace;
      white-space:pre-wrap;
    }
    .lecture-figure{
      margin:14px 0;
      padding:10px;
      border:1px solid var(--line);
      background:#fafafa;
      text-align:center;
    }
    .lecture-figure img{
      max-width:100%;
      height:auto;
      display:block;
      margin:0 auto;
    }
    .lecture-figure figcaption{
      margin-top:8px;
      color:#555;
      font-size:13px;
    }
    footer{
      margin-top:22px;
      border-top:1px solid var(--line);
      padding-top:12px;
      color:#525252;
      font-size:13px;
    }
    #topBtn{
      position:fixed;
      right:18px;
      bottom:18px;
      z-index:9;
      display:none;
    }
    @media (max-width:760px){
      .toc ol{column-count:1}
      .paper{padding:18px}
      .hero h1{font-size:27px}
    }
    @media print{
      :root{--bg:#fff}
      body{background:#fff}
      .layout{width:100%;padding:0;margin:0}
      .hero,.toc,.paper{border:none}
      .actions,#topBtn,.vt-controls,.vt-tabs{display:none!important}
      .card{break-inside:avoid-page}
      a{text-decoration:none;color:inherit}
      @page{size:A4;margin:15mm}
    }
  </style>
  <script>
    window.MathJax = {
      tex: {
        inlineMath: [["$", "$"]],
        displayMath: [["$$", "$$"]],
        processEscapes: true
      },
      chtml: {
        displayAlign: "left",
        mtextInheritFont: true
      },
      options: {
        renderActions: {
          addMenu: []
        }
      }
    };
  </script>
  <script>
    (function loadMathJaxWithFallback() {
      const localSrc = "./assets/mathjax/es5/tex-mml-chtml.js";
      const domesticCdn = "https://cdn.bootcdn.net/ajax/libs/mathjax/3.2.2/es5/tex-mml-chtml.js";
      const script = document.createElement("script");
      script.defer = true;
      script.src = domesticCdn;
      script.onerror = function () {
        const fallback = document.createElement("script");
        fallback.defer = true;
        fallback.src = localSrc;
        document.head.appendChild(fallback);
      };
      document.head.appendChild(script);
    })();
  </script>
</head>
<body>
  <button id="topBtn" class="btn-link" onclick="window.scrollTo({top:0,behavior:'smooth'})">返回顶部</button>
  <div class="layout" id="top">
    <header class="hero">
      <h1>强基物理中的微积分思想</h1>
      <p class="sub">高中物理高难题中的微积分思想（大中衔接）</p>
      <div class="tags">
        <span>强基</span><span>高中物理</span><span>微积分衔接</span><span>离线讲义</span>
      </div>
      <div class="actions">
        <button id="printBtn" type="button">打印讲义</button>
        <a class="btn-link" href="#interactive">跳转互动演示</a>
      </div>
    </header>

    <nav class="toc" aria-label="目录">
      <h2>目录</h2>
      <ol id="tocList"></ol>
    </nav>

    <main class="paper">
      <section id="content">
${articleHtml}
      </section>

      <section id="interactive" class="section-divider">
        <h2 id="互动演示">互动演示</h2>
        <p>以下三组演示对应“2 个力学 + 1 个电磁”压轴结构。默认参数均可调整，结果会实时更新。</p>
        <div class="interactive-grid">
          <article class="card" id="module-vt">
            <h3>$v\\! -\\! t$ 图像：斜率与面积</h3>
            <p>把两句“高中话术”翻译成微积分语言：</p>
            <ul>
              <li>切线斜率 $\Rightarrow$ 导数：$a(t)=\\dfrac{dv}{dt}$</li>
              <li>曲线下方面积 $\Rightarrow$ 定积分：$\\Delta x=\\int_{t_1}^{t_2} v(t)\\,dt$</li>
            </ul>
            <div class="vt-tabs" role="tablist" aria-label="v-t 演示模式">
              <button class="vt-tab-btn is-active" type="button" role="tab" aria-selected="true" data-vt-tab="linear">分段线性（高中拼面积原型）</button>
              <button class="vt-tab-btn" type="button" role="tab" aria-selected="false" data-vt-tab="smooth">非匀变速（光滑曲线）</button>
            </div>

            <div class="vt-panel" data-vt-panel="linear">
              <div class="vt-controls">
                <button id="vtLinearPlay" type="button">播放</button>
                <span class="vt-hint">拖动 3 个点：分段斜率是分段加速度；两段面积和是位移。</span>
              </div>
              <div class="svg-wrap">
                <svg id="vtSvgLinear" viewBox="0 0 520 300" aria-label="v-t 分段线性图">
                  <g id="vtL_grid"></g>
                  <g id="vtL_axes"></g>
                  <path id="vtL_area_path" d="" fill="rgba(0,0,0,0.10)"></path>
                  <path id="vtL_curve_path" d="" fill="none" stroke="#111" stroke-width="2.5"></path>
                  <path id="vtL_tangent" d="" fill="none" stroke="#111" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.7"></path>
                  <g id="vtL_points"></g>
                  <text id="vtL_slope_text" x="12" y="18" font-size="12" fill="#111"></text>
                </svg>
              </div>
              <div class="result" id="vtLinearResult"></div>
            </div>

            <div class="vt-panel" data-vt-panel="smooth" hidden>
              <div class="vt-controls">
                <button id="vtSmoothPlay" type="button">播放</button>
                <label class="vt-inline">
                  <span>示例</span>
                  <select id="vtFuncSelect">
                    <option value="sin">$1.2+0.35t+1.1\\sin(0.5t)$</option>
                    <option value="quad">$0.15(t-5)^2+0.6$</option>
                  </select>
                </label>
                <label class="vt-inline">
                  <span>$t_0$</span>
                  <input id="vtT0" type="range" min="0" max="10" step="0.05" value="5.0">
                </label>
                <label class="vt-inline">
                  <span>$N$</span>
                  <input id="vtN" type="range" min="4" max="60" step="1" value="12">
                </label>
              </div>
              <div class="svg-wrap">
                <svg id="vtSvgSmooth" viewBox="0 0 520 300" aria-label="v-t 非匀变速图">
                  <g id="vtS_grid"></g>
                  <g id="vtS_axes"></g>
                  <g id="vtS_riemann_group"></g>
                  <path id="vtS_area_path" d="" fill="rgba(0,0,0,0.08)"></path>
                  <path id="vtS_curve_path" d="" fill="none" stroke="#111" stroke-width="2.5"></path>
                  <path id="vtS_tangent" d="" fill="none" stroke="#111" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.7"></path>
                  <circle id="vtS_point" r="5.5" fill="#000"></circle>
                  <text id="vtS_slope_text" x="12" y="18" font-size="12" fill="#111"></text>
                </svg>
              </div>
              <div class="result" id="vtSmoothResult"></div>
            </div>
          </article>

          <article class="card" id="module-ax">
            <h3>$a(x)\\Rightarrow v(x)$：链式法则验证</h3>
            <div class="controls">
              <label for="kRange">$k$</label><span id="kVal">1.0</span>
              <input id="kRange" type="range" min="0.2" max="3.0" step="0.1" value="1.0">
              <label for="aRange">$A$</label><span id="aVal">4.0</span>
              <input id="aRange" type="range" min="1.0" max="8.0" step="0.5" value="4.0">
              <label for="xRange">$x_{target}$</label><span id="xVal">1.0</span>
              <input id="xRange" type="range" min="0.0" max="4.0" step="0.1" value="1.0">
            </div>
            <div class="canvas-wrap"><canvas id="axCanvas" width="520" height="220"></canvas></div>
            <div class="result" id="axResult"></div>
          </article>

          <article class="card" id="module-rod">
            <h3>电磁阻尼：单棒函数驱动动画 + $v\\! -\\! t$ 图像</h3>
            <p>严格按解析函数驱动：$v(t)=v_0e^{-t/\\tau}$，$x(t)=v_0\\tau\\left(1-e^{-t/\\tau}\\right)$，$\\tau=\\frac{mR}{B^2l^2}$。</p>
            <div class="controls">
              <label for="rodB">$B$ (T)</label><span id="rodBVal">0.80</span>
              <input id="rodB" type="range" min="0.20" max="2.00" step="0.05" value="0.80">
              <label for="rodL">$l$ (m)</label><span id="rodLVal">0.60</span>
              <input id="rodL" type="range" min="0.20" max="1.50" step="0.05" value="0.60">
              <label for="rodR">$R$ (Ω)</label><span id="rodRVal">2.00</span>
              <input id="rodR" type="range" min="0.20" max="10.00" step="0.10" value="2.00">
              <label for="rodM">$m$ (kg)</label><span id="rodMVal">0.50</span>
              <input id="rodM" type="range" min="0.10" max="2.00" step="0.05" value="0.50">
              <label for="rodV0">$v_0$ (m/s)</label><span id="rodV0Val">3.00</span>
              <input id="rodV0" type="range" min="0.50" max="8.00" step="0.10" value="3.00">
              <label for="rodT">$t$ (s)</label><span id="rodTVal">0.00</span>
              <input id="rodT" type="range" min="0.00" max="8.00" step="0.01" value="0.00">
            </div>
            <div class="controls" style="margin-top:8px">
              <button id="rodPlay" type="button">播放</button>
              <span>每一帧都由函数计算位置与速度，不使用关键帧插值。</span>
            </div>
            <div class="svg-wrap">
              <svg id="rodSvg" viewBox="0 0 520 240" aria-label="单棒阻尼函数驱动动画">
                <defs>
                  <marker id="rodArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#111"></path>
                  </marker>
                </defs>
                <g id="rodField"></g>
                <g id="rodStatic"></g>
                <g id="rodDyn"></g>
              </svg>
            </div>
            <div class="svg-wrap">
              <svg id="rodVtHighSvg" viewBox="0 0 520 190" aria-label="高中层v-t函数图像"></svg>
            </div>
            <div class="svg-wrap">
              <svg id="rodVtUniSvg" viewBox="0 0 520 190" aria-label="大学层v-t函数图像"></svg>
            </div>
            <div class="result" id="rodResult"></div>
          </article>

          <article class="card" id="module-em">
            <h3>电磁感应：发电机转动动画（线圈切割磁感线）</h3>
            <p>采用完备机械表达：$\\Phi(t)=NBS\\cos(\\omega t+\\varphi_0)$，并实时给出 $E(t)=\\dfrac{d\\Phi}{dt}$。</p>
            <div class="controls">
              <label for="emN">$N$</label><span id="emNVal">40</span>
              <input id="emN" type="range" min="5" max="200" step="1" value="40">
              <label for="emB">$B$ (T)</label><span id="emBVal">0.80</span>
              <input id="emB" type="range" min="0.10" max="2.00" step="0.05" value="0.80">
              <label for="emS">$S$ (m²)</label><span id="emSVal">0.60</span>
              <input id="emS" type="range" min="0.10" max="2.00" step="0.05" value="0.60">
              <label for="emW">$\\omega$ (rad/s)</label><span id="emWVal">6.00</span>
              <input id="emW" type="range" min="0.50" max="20.00" step="0.10" value="6.00">
              <label for="emPhi0">$\\varphi_0$ (°)</label><span id="emPhi0Val">0</span>
              <input id="emPhi0" type="range" min="-180" max="180" step="1" value="0">
              <label for="emT">$t$ (s)</label><span id="emTVal">0.00</span>
              <input id="emT" type="range" min="0" max="6.283" step="0.01" value="0">
            </div>
            <div class="controls" style="margin-top:8px">
              <button id="emPlay" type="button">播放</button>
              <span>动画体现线圈匀速转动，磁通与感应电动势随时间周期变化。</span>
            </div>
            <div class="svg-wrap">
              <svg id="emSvg" viewBox="0 0 520 260" aria-label="发电机线圈转动动画">
                <defs>
                  <marker id="emArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#111"></path>
                  </marker>
                  <marker id="emArrowThin" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#444"></path>
                  </marker>
                </defs>
                <g id="emField"></g>
                <g id="emBase"></g>
                <g id="emShaft"></g>
                <g id="emCoilBack"></g>
                <g id="emCoilSides"></g>
                <g id="emCoilFront"></g>
                <g id="emNormal"></g>
                <path id="emThetaArc" d="" fill="none" stroke="#444" stroke-width="1.8" marker-end="url(#emArrowThin)"></path>
                <path id="emOmegaArc" d="" fill="none" stroke="#111" stroke-width="2" marker-end="url(#emArrow)"></path>
                <text id="emOmegaText" x="320" y="54" font-size="12" fill="#111">ω</text>
                <text id="emThetaText" x="312" y="200" font-size="12" fill="#111"></text>
              </svg>
            </div>
            <div class="result" id="emResult"></div>
          </article>
        </div>
      </section>

      <footer>
        <div>提示：公式优先使用国内 CDN（BootCDN），失败时自动回退到本地 MathJax（路径 <code>./assets/mathjax/es5/tex-mml-chtml.js</code>）。</div>
        <div>生成时间：${now.toLocaleString("zh-CN", { hour12: false })}</div>
      </footer>
    </main>
  </div>

  <script>
    const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));
    const fmt = (v,n=3)=>Number(v).toFixed(n);

    function ensureHeadingIds() {
      const headings = document.querySelectorAll("#content h2, #content h3, #interactive h2");
      const used = new Set();
      for (const h of headings) {
        let id = h.id || h.textContent.trim().toLowerCase().replace(/[^\\w\\u4e00-\\u9fa5\\s-]/g,"").replace(/\\s+/g,"-");
        if (!id) id = "section";
        let base = id;
        let i = 1;
        while (used.has(id) || document.querySelectorAll("#"+CSS.escape(id)).length > 1) id = base + "-" + (i++);
        used.add(id);
        h.id = id;
      }
    }

    function buildTOC() {
      ensureHeadingIds();
      const toc = document.getElementById("tocList");
      toc.innerHTML = "";
      const heads = [...document.querySelectorAll("#content h2, #interactive h2")];
      for (const h of heads) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent.trim();
        li.appendChild(a);
        toc.appendChild(li);
      }
    }

    function renderModuleVT() {
      const tabBtns = [...document.querySelectorAll("#module-vt .vt-tab-btn")];
      const panels = [...document.querySelectorAll("#module-vt .vt-panel")];
      const setTab = (name) => {
        tabBtns.forEach((b) => {
          const on = b.dataset.vtTab === name;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach((p) => (p.hidden = p.dataset.vtPanel !== name));
      };
      tabBtns.forEach((b) => b.addEventListener("click", () => setTab(b.dataset.vtTab)));

      const makeSvgEl = (tag) => document.createElementNS("http://www.w3.org/2000/svg", tag);

      const cfg = {
        tMin: 0,
        tMax: 10,
        vMin: -2,
        vMax: 6,
        W: 520,
        H: 300,
        m: { l: 48, r: 20, t: 22, b: 40 },
      };
      const x0 = cfg.m.l;
      const y0 = cfg.H - cfg.m.b;

      const tToX = (t) => x0 + ((t - cfg.tMin) / (cfg.tMax - cfg.tMin)) * (cfg.W - cfg.m.l - cfg.m.r);
      const vToY = (v) =>
        y0 - ((v - cfg.vMin) / (cfg.vMax - cfg.vMin)) * (cfg.H - cfg.m.t - cfg.m.b);
      const xToT = (x) => cfg.tMin + ((x - x0) / (cfg.W - cfg.m.l - cfg.m.r)) * (cfg.tMax - cfg.tMin);
      const yToV = (y) =>
        cfg.vMin + ((y0 - y) / (cfg.H - cfg.m.t - cfg.m.b)) * (cfg.vMax - cfg.vMin);

      const clampT = (t) => clamp(t, cfg.tMin, cfg.tMax);
      const clampV = (v) => clamp(v, cfg.vMin, cfg.vMax);

      function setupAxes(gridGroup, axesGroup) {
        gridGroup.innerHTML = "";
        axesGroup.innerHTML = "";

        const gridLines = 6;
        for (let i = 1; i < gridLines; i++) {
          const y = cfg.m.t + (i * (cfg.H - cfg.m.t - cfg.m.b)) / gridLines;
          const ln = makeSvgEl("line");
          ln.setAttribute("x1", cfg.m.l);
          ln.setAttribute("y1", y);
          ln.setAttribute("x2", cfg.W - cfg.m.r);
          ln.setAttribute("y2", y);
          ln.setAttribute("stroke", "#e0e0e0");
          ln.setAttribute("stroke-width", "1");
          gridGroup.appendChild(ln);
        }

        const axY = makeSvgEl("line");
        axY.setAttribute("x1", cfg.m.l);
        axY.setAttribute("y1", cfg.m.t);
        axY.setAttribute("x2", cfg.m.l);
        axY.setAttribute("y2", cfg.H - cfg.m.b);
        axY.setAttribute("stroke", "#111");
        axY.setAttribute("stroke-width", "1.2");
        axesGroup.appendChild(axY);

        const axX = makeSvgEl("line");
        axX.setAttribute("x1", cfg.m.l);
        axX.setAttribute("y1", cfg.H - cfg.m.b);
        axX.setAttribute("x2", cfg.W - cfg.m.r);
        axX.setAttribute("y2", cfg.H - cfg.m.b);
        axX.setAttribute("stroke", "#111");
        axX.setAttribute("stroke-width", "1.2");
        axesGroup.appendChild(axX);

        const base = makeSvgEl("line");
        base.setAttribute("x1", cfg.m.l);
        base.setAttribute("y1", vToY(0));
        base.setAttribute("x2", cfg.W - cfg.m.r);
        base.setAttribute("y2", vToY(0));
        base.setAttribute("stroke", "#999");
        base.setAttribute("stroke-width", "1");
        base.setAttribute("stroke-dasharray", "3 4");
        axesGroup.appendChild(base);

        const tLabel = makeSvgEl("text");
        tLabel.setAttribute("x", cfg.W - cfg.m.r - 6);
        tLabel.setAttribute("y", cfg.H - cfg.m.b - 8);
        tLabel.setAttribute("font-size", "12");
        tLabel.setAttribute("fill", "#111");
        tLabel.textContent = "t";
        axesGroup.appendChild(tLabel);

        const vLabel = makeSvgEl("text");
        vLabel.setAttribute("x", cfg.m.l + 8);
        vLabel.setAttribute("y", cfg.m.t + 12);
        vLabel.setAttribute("font-size", "12");
        vLabel.setAttribute("fill", "#111");
        vLabel.textContent = "v";
        axesGroup.appendChild(vLabel);
      }

      // --- Linear (piecewise) ---
      (function initVTLinear() {
        const svg = document.getElementById("vtSvgLinear");
        const grid = document.getElementById("vtL_grid");
        const axes = document.getElementById("vtL_axes");
        const area = document.getElementById("vtL_area_path");
        const curve = document.getElementById("vtL_curve_path");
        const tangent = document.getElementById("vtL_tangent");
        const ptsGroup = document.getElementById("vtL_points");
        const slopeText = document.getElementById("vtL_slope_text");
        const result = document.getElementById("vtLinearResult");
        const playBtn = document.getElementById("vtLinearPlay");

        setupAxes(grid, axes);

        const points = [
          { t: 1.5, v: 1.2 },
          { t: 4.5, v: 3.4 },
          { t: 8.2, v: 0.8 },
        ];

        let dragging = -1;
        let playing = false;
        let startTs = 0;
        let raf = 0;

        function renderPoints() {
          ptsGroup.innerHTML = "";
          points.forEach((p, idx) => {
            const c = makeSvgEl("circle");
            c.setAttribute("cx", tToX(p.t));
            c.setAttribute("cy", vToY(p.v));
            c.setAttribute("r", "6");
            c.setAttribute("fill", "#000");
            c.setAttribute("data-idx", String(idx));
            ptsGroup.appendChild(c);
          });
        }

        function calcAndRender() {
          const p = points;
          const a1 = (p[1].v - p[0].v) / (p[1].t - p[0].t);
          const a2 = (p[2].v - p[1].v) / (p[2].t - p[1].t);
          const dx1 = 0.5 * (p[0].v + p[1].v) * (p[1].t - p[0].t);
          const dx2 = 0.5 * (p[1].v + p[2].v) * (p[2].t - p[1].t);
          const sum = dx1 + dx2;

          const P = p.map((q) => ({ x: tToX(q.t), y: vToY(q.v) }));
          curve.setAttribute(
            "d",
            "M " +
              P[0].x +
              " " +
              P[0].y +
              " L " +
              P[1].x +
              " " +
              P[1].y +
              " L " +
              P[2].x +
              " " +
              P[2].y
          );

          const yBase = vToY(0);
          area.setAttribute(
            "d",
            "M " +
              P[0].x +
              " " +
              yBase +
              " L " +
              P[0].x +
              " " +
              P[0].y +
              " L " +
              P[1].x +
              " " +
              P[1].y +
              " L " +
              P[2].x +
              " " +
              P[2].y +
              " L " +
              P[2].x +
              " " +
              yBase +
              " Z"
          );

          const seg = (points[1].t - points[0].t) < (points[2].t - points[1].t) ? [P[0], P[1]] : [P[1], P[2]];
          tangent.setAttribute("d", "M " + seg[0].x + " " + seg[0].y + " L " + seg[1].x + " " + seg[1].y);

          slopeText.textContent = "分段斜率 a=[" + fmt(a1, 3) + ", " + fmt(a2, 3) + "]  (m/s²)";
          result.textContent =
            "平均斜率 → 极限（瞬时）\\n" +
            "Δx≈Σ v·Δt（梯形求和）\\n" +
            "Δx分段 = [" + fmt(dx1, 3) + ", " + fmt(dx2, 3) + "] m\\n" +
            "ΣΔx = " + fmt(sum, 3) + " m";
        }

        function updateAll() {
          renderPoints();
          calcAndRender();
        }

        function locate(ev) {
          const rect = svg.getBoundingClientRect();
          const x = (ev.clientX - rect.left) * (cfg.W / rect.width);
          const y = (ev.clientY - rect.top) * (cfg.H / rect.height);
          return { x, y };
        }

        svg.addEventListener("pointerdown", (ev) => {
          const p = locate(ev);
          dragging = -1;
          points.forEach((q, idx) => {
            const dx = p.x - tToX(q.t);
            const dy = p.y - vToY(q.v);
            if (dx * dx + dy * dy < 180) dragging = idx;
          });
          if (dragging >= 0) svg.setPointerCapture(ev.pointerId);
        });

        svg.addEventListener("pointermove", (ev) => {
          if (dragging < 0) return;
          const p = locate(ev);
          let t = clampT(xToT(p.x));
          const v = clampV(yToV(p.y));
          if (dragging === 0) t = Math.min(t, points[1].t - 0.25);
          if (dragging === 1) t = clamp(t, points[0].t + 0.25, points[2].t - 0.25);
          if (dragging === 2) t = Math.max(t, points[1].t + 0.25);
          points[dragging].t = t;
          points[dragging].v = v;
          updateAll();
        });

        const stopDrag = () => (dragging = -1);
        svg.addEventListener("pointerup", stopDrag);
        svg.addEventListener("pointercancel", stopDrag);

        function tick(ts) {
          if (!playing) return;
          if (!startTs) startTs = ts;
          const s = (ts - startTs) / 1000;
          const baseT = (points[0].t + points[2].t) / 2;
          const spanT = Math.max(0.6, (points[2].t - points[0].t) * 0.18);
          const baseV = 2.4;
          const spanV = 1.3;
          const t = baseT + Math.sin(s * (Math.PI / 3.5)) * spanT;
          const v = baseV + Math.cos(s * (Math.PI / 3.5)) * spanV;
          points[1].t = clamp(t, points[0].t + 0.25, points[2].t - 0.25);
          points[1].v = clampV(v);
          updateAll();
          raf = requestAnimationFrame(tick);
        }

        playBtn.addEventListener("click", () => {
          playing = !playing;
          playBtn.textContent = playing ? "暂停" : "播放";
          startTs = 0;
          if (playing) raf = requestAnimationFrame(tick);
          else if (raf) cancelAnimationFrame(raf);
        });

        updateAll();
      })();

      // --- Smooth (non-uniform) ---
      (function initVTSmooth() {
        const grid = document.getElementById("vtS_grid");
        const axes = document.getElementById("vtS_axes");
        const rectGroup = document.getElementById("vtS_riemann_group");
        const area = document.getElementById("vtS_area_path");
        const curve = document.getElementById("vtS_curve_path");
        const tangent = document.getElementById("vtS_tangent");
        const pt = document.getElementById("vtS_point");
        const slopeText = document.getElementById("vtS_slope_text");
        const result = document.getElementById("vtSmoothResult");
        const playBtn = document.getElementById("vtSmoothPlay");
        const t0El = document.getElementById("vtT0");
        const nEl = document.getElementById("vtN");
        const funcSel = document.getElementById("vtFuncSelect");

        setupAxes(grid, axes);

        const funcs = {
          sin: {
            v: (t) => 1.2 + 0.35 * t + 1.1 * Math.sin(0.5 * t),
            a: (t) => 0.35 + 0.55 * Math.cos(0.5 * t),
          },
          quad: {
            v: (t) => 0.15 * (t - 5) * (t - 5) + 0.6,
            a: (t) => 0.3 * (t - 5),
          },
        };

        let playing = false;
        let raf = 0;
        let lastTs = 0;

        function simpsonIntegral(f, a, b, steps) {
          if (b <= a) return 0;
          let n = Math.max(2, steps | 0);
          if (n % 2 === 1) n += 1;
          const h = (b - a) / n;
          let s = f(a) + f(b);
          for (let i = 1; i < n; i++) {
            const x = a + i * h;
            s += (i % 2 === 0 ? 2 : 4) * f(x);
          }
          return (h / 3) * s;
        }

        function buildCurvePath(fv, samples) {
          let d = "";
          for (let i = 0; i <= samples; i++) {
            const t = cfg.tMin + (i / samples) * (cfg.tMax - cfg.tMin);
            const v = clampV(fv(t));
            d += (i ? " L " : "M ") + tToX(t) + " " + vToY(v);
          }
          return d;
        }

        function buildAreaPath(fv, tEnd, samples) {
          const yBase = vToY(0);
          const xStart = tToX(cfg.tMin);
          if (tEnd <= 0) return "M " + xStart + " " + yBase + " Z";
          let d = "M " + xStart + " " + yBase;
          for (let i = 0; i <= samples; i++) {
            const t = cfg.tMin + (i / samples) * (tEnd - cfg.tMin);
            const v = clampV(fv(t));
            d += " L " + tToX(t) + " " + vToY(v);
          }
          d += " L " + tToX(tEnd) + " " + yBase + " Z";
          return d;
        }

        function drawRiemann(fv, tEnd, n) {
          rectGroup.innerHTML = "";
          if (tEnd <= 0) return 0;
          const yBase = vToY(0);
          const dt = tEnd / n;
          let sum = 0;
          for (let i = 0; i < n; i++) {
            const t = i * dt;
            const v = clampV(fv(t));
            sum += v * dt;
            const x = tToX(t);
            const w = tToX(t + dt) - tToX(t);
            const y = vToY(v);
            const h = yBase - y;
            const r = makeSvgEl("rect");
            r.setAttribute("x", x);
            r.setAttribute("y", Math.min(y, yBase));
            r.setAttribute("width", w);
            r.setAttribute("height", Math.abs(h));
            r.setAttribute("fill", "rgba(0,0,0,0.06)");
            r.setAttribute("stroke", "rgba(0,0,0,0.10)");
            r.setAttribute("stroke-width", "1");
            rectGroup.appendChild(r);
          }
          return sum;
        }

        function update() {
          const f = funcs[funcSel.value];
          const fv = f.v;
          const fa = f.a;
          const t0 = Number(t0El.value);
          const n = Number(nEl.value);

          curve.setAttribute("d", buildCurvePath(fv, 180));
          area.setAttribute("d", buildAreaPath(fv, t0, Math.max(40, Math.floor(16 * t0) + 40)));

          const riemann = drawRiemann(fv, t0, n);
          const v0 = fv(t0);
          const a0 = fa(t0);

          const tL = cfg.tMin;
          const tR = cfg.tMax;
          const vL = v0 + a0 * (tL - t0);
          const vR = v0 + a0 * (tR - t0);
          tangent.setAttribute(
            "d",
            "M " +
              tToX(tL) +
              " " +
              vToY(clampV(vL)) +
              " L " +
              tToX(tR) +
              " " +
              vToY(clampV(vR))
          );

          pt.setAttribute("cx", tToX(t0));
          pt.setAttribute("cy", vToY(clampV(v0)));

          const integral = simpsonIntegral(fv, 0, t0, Math.max(200, Math.ceil(40 * t0)));
          slopeText.textContent = "切线斜率 a(t0)=" + fmt(a0, 4) + "  (m/s²)";
          result.textContent =
            "平均斜率 → 极限（切线）\\n" +
            "v(t0) = " + fmt(v0, 4) + " m/s\\n" +
            "Δx = ∫ v(t) dt  (Simpson) = " + fmt(integral, 4) + " m\\n" +
            "Δx ≈ Σ v(t_i)Δt  (Riemann, N=" + n + ") = " + fmt(riemann, 4) + " m";
        }

        function step(ts) {
          if (!playing) return;
          if (!lastTs) lastTs = ts;
          const dt = (ts - lastTs) / 1000;
          lastTs = ts;
          const speed = 1.2;
          let t0 = Number(t0El.value) + speed * dt;
          if (t0 > 10) t0 = 0;
          t0El.value = String(t0);
          update();
          raf = requestAnimationFrame(step);
        }

        playBtn.addEventListener("click", () => {
          playing = !playing;
          playBtn.textContent = playing ? "暂停" : "播放";
          lastTs = 0;
          if (playing) raf = requestAnimationFrame(step);
          else if (raf) cancelAnimationFrame(raf);
        });

        [t0El, nEl, funcSel].forEach((el) => el.addEventListener("input", update));
        update();
      })();

      setTab("linear");
    }

    function renderModuleAX() {
      const kRange = document.getElementById("kRange");
      const aRange = document.getElementById("aRange");
      const xRange = document.getElementById("xRange");
      const kVal = document.getElementById("kVal");
      const aVal = document.getElementById("aVal");
      const xVal = document.getElementById("xVal");
      const result = document.getElementById("axResult");
      const canvas = document.getElementById("axCanvas");
      const ctx = canvas.getContext("2d");
      const W = canvas.width, H = canvas.height;
      const m = {l:45,r:16,t:18,b:30};

      function drawCurves(k, A, xTarget) {
        ctx.clearRect(0,0,W,H);
        ctx.strokeStyle="#111";
        ctx.lineWidth=1;
        ctx.beginPath();
        ctx.moveTo(m.l,m.t); ctx.lineTo(m.l,H-m.b); ctx.lineTo(W-m.r,H-m.b);
        ctx.stroke();
        ctx.fillStyle="#222";
        ctx.font="12px sans-serif";
        ctx.fillText("x", W-m.r-6, H-m.b-5);
        ctx.fillText("v", m.l+8, m.t+10);

        const n = 120;
        const xs = [];
        let vMax = 0;
        for (let i=0;i<=n;i++){
          const x = A*(1-i/n);
          const v = Math.sqrt(Math.max(k*(A*A-x*x),0));
          xs.push({x,v});
          if(v>vMax) vMax=v;
        }
        vMax = Math.max(vMax,0.5);

        const xToPx = x => m.l + (1-x/A)*(W-m.l-m.r);
        const yToPx = v => H-m.b - (v/vMax)*(H-m.t-m.b);

        ctx.strokeStyle="#111";
        ctx.lineWidth=2;
        ctx.beginPath();
        xs.forEach((p,idx)=>{
          const X=xToPx(p.x), Y=yToPx(p.v);
          if(idx===0) ctx.moveTo(X,Y); else ctx.lineTo(X,Y);
        });
        ctx.stroke();

        const vn = numericV(k,A,xTarget,1200);
        const va = analyticV(k,A,xTarget);

        ctx.fillStyle="#000";
        ctx.beginPath();
        ctx.arc(xToPx(xTarget), yToPx(va), 4, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle="#666";
        ctx.beginPath();
        ctx.arc(xToPx(xTarget), yToPx(vn), 4, 0, Math.PI*2);
        ctx.fill();
      }

      function analyticV(k,A,x){ return Math.sqrt(Math.max(k*(A*A-x*x),0)); }

      function numericV(k,A,xTarget,steps){
        let x = A;
        let v2 = 0;
        const dx = (xTarget - A)/steps;
        for(let i=0;i<steps;i++){
          const a = -k*x;
          v2 += 2*a*dx;
          x += dx;
        }
        return Math.sqrt(Math.max(v2,0));
      }

      function update(){
        const k = Number(kRange.value);
        const A = Number(aRange.value);
        xRange.max = A.toFixed(1);
        if (Number(xRange.value) > A) xRange.value = A.toFixed(1);
        const x = Number(xRange.value);
        const va = analyticV(k,A,x);
        const vn = numericV(k,A,x,1200);
        const err = va === 0 ? 0 : Math.abs(vn-va)/va*100;

        kVal.textContent = k.toFixed(1);
        aVal.textContent = A.toFixed(1);
        xVal.textContent = x.toFixed(1);
        result.textContent =
          "解析解 v(x) = sqrt(k(A²-x²))\\n" +
          "v_analytic = " + fmt(va,5) + " m/s\\n" +
          "v_numeric  = " + fmt(vn,5) + " m/s\\n" +
          "误差 = " + fmt(err,3) + " %";
        drawCurves(k,A,x);
      }

      [kRange,aRange,xRange].forEach(el=>el.addEventListener("input",update));
      update();
    }

    function renderModuleEM() {
      const controls = {
        N: document.getElementById("emN"),
        B: document.getElementById("emB"),
        S: document.getElementById("emS"),
        W: document.getElementById("emW"),
        P0: document.getElementById("emPhi0"),
        T: document.getElementById("emT"),
      };
      const viewVals = {
        N: document.getElementById("emNVal"),
        B: document.getElementById("emBVal"),
        S: document.getElementById("emSVal"),
        W: document.getElementById("emWVal"),
        P0: document.getElementById("emPhi0Val"),
        T: document.getElementById("emTVal"),
      };
      const playBtn = document.getElementById("emPlay");
      const result = document.getElementById("emResult");

      const field = document.getElementById("emField");
      const base = document.getElementById("emBase");
      const shaft = document.getElementById("emShaft");
      const coilBack = document.getElementById("emCoilBack");
      const coilSides = document.getElementById("emCoilSides");
      const coilFront = document.getElementById("emCoilFront");
      const normalGroup = document.getElementById("emNormal");
      const thetaArc = document.getElementById("emThetaArc");
      const omegaArc = document.getElementById("emOmegaArc");
      const thetaText = document.getElementById("emThetaText");
      const omegaText = document.getElementById("emOmegaText");

      const makeSvgEl = (tag) => document.createElementNS("http://www.w3.org/2000/svg", tag);

      let playing = false;
      let lastTs = 0;
      let raf = 0;

      function clearGroup(group) {
        group.innerHTML = "";
      }

      function buildField() {
        field.innerHTML = "";
        const rows = [74, 96, 118, 140, 162, 184];
        rows.forEach((y) => {
          const ln = makeSvgEl("line");
          ln.setAttribute("x1", "50");
          ln.setAttribute("y1", String(y));
          ln.setAttribute("x2", "470");
          ln.setAttribute("y2", String(y));
          ln.setAttribute("stroke", "#b5b5b5");
          ln.setAttribute("stroke-width", "1.2");
          ln.setAttribute("marker-end", "url(#emArrow)");
          field.appendChild(ln);
        });
      }

      function buildBaseAndShaft() {
        clearGroup(base);
        clearGroup(shaft);

        const deck = makeSvgEl("polygon");
        deck.setAttribute("points", "158,214 362,214 388,230 132,230");
        deck.setAttribute("fill", "#f5f5f5");
        deck.setAttribute("stroke", "#c8c8c8");
        deck.setAttribute("stroke-width", "1.5");
        base.appendChild(deck);

        const leftStand = makeSvgEl("rect");
        leftStand.setAttribute("x", "180");
        leftStand.setAttribute("y", "164");
        leftStand.setAttribute("width", "24");
        leftStand.setAttribute("height", "50");
        leftStand.setAttribute("fill", "#efefef");
        leftStand.setAttribute("stroke", "#bdbdbd");
        base.appendChild(leftStand);

        const rightStand = makeSvgEl("rect");
        rightStand.setAttribute("x", "316");
        rightStand.setAttribute("y", "164");
        rightStand.setAttribute("width", "24");
        rightStand.setAttribute("height", "50");
        rightStand.setAttribute("fill", "#efefef");
        rightStand.setAttribute("stroke", "#bdbdbd");
        base.appendChild(rightStand);

        const shaftMain = makeSvgEl("line");
        shaftMain.setAttribute("x1", "260");
        shaftMain.setAttribute("y1", "64");
        shaftMain.setAttribute("x2", "260");
        shaftMain.setAttribute("y2", "208");
        shaftMain.setAttribute("stroke", "#666");
        shaftMain.setAttribute("stroke-width", "2.6");
        shaft.appendChild(shaftMain);

        const bearingL = makeSvgEl("ellipse");
        bearingL.setAttribute("cx", "192");
        bearingL.setAttribute("cy", "164");
        bearingL.setAttribute("rx", "10");
        bearingL.setAttribute("ry", "6");
        bearingL.setAttribute("fill", "#fafafa");
        bearingL.setAttribute("stroke", "#999");
        shaft.appendChild(bearingL);

        const bearingR = makeSvgEl("ellipse");
        bearingR.setAttribute("cx", "328");
        bearingR.setAttribute("cy", "164");
        bearingR.setAttribute("rx", "10");
        bearingR.setAttribute("ry", "6");
        bearingR.setAttribute("fill", "#fafafa");
        bearingR.setAttribute("stroke", "#999");
        shaft.appendChild(bearingR);
      }

      function line(parent, x1, y1, x2, y2, stroke, width, dash) {
        const ln = makeSvgEl("line");
        ln.setAttribute("x1", x1);
        ln.setAttribute("y1", y1);
        ln.setAttribute("x2", x2);
        ln.setAttribute("y2", y2);
        ln.setAttribute("stroke", stroke);
        ln.setAttribute("stroke-width", width);
        if (dash) ln.setAttribute("stroke-dasharray", dash);
        parent.appendChild(ln);
      }

      function drawCoil3D(theta) {
        clearGroup(coilBack);
        clearGroup(coilSides);
        clearGroup(coilFront);
        clearGroup(normalGroup);

        const cx = 260;
        const cy = 130;
        const halfW = 45;
        const halfH = 32;
        const minProj = 2.5;
        const projX = Math.max(minProj, Math.abs(Math.cos(theta)) * halfW);
        const depth = 11;
        const offX = depth * Math.sin(theta);
        const offY = -depth * 0.42 * Math.cos(theta);

        const basePts = [
          { x: cx - projX, y: cy - halfH },
          { x: cx + projX, y: cy - halfH },
          { x: cx + projX, y: cy + halfH },
          { x: cx - projX, y: cy + halfH },
        ];
        const frontPts = basePts.map((p) => ({ x: p.x + offX, y: p.y + offY }));
        const backPts = basePts.map((p) => ({ x: p.x - offX, y: p.y - offY }));

        const nearIsFront = Math.sin(theta) >= 0;
        const nearGroup = nearIsFront ? coilFront : coilBack;
        const farGroup = nearIsFront ? coilBack : coilFront;
        const nearStroke = "#111";
        const farStroke = "#8f8f8f";

        // Draw far loop (dashed) first.
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          const p1 = nearIsFront ? backPts[i] : frontPts[i];
          const p2 = nearIsFront ? backPts[j] : frontPts[j];
          line(farGroup, p1.x, p1.y, p2.x, p2.y, farStroke, "1.6", "5 4");
        }

        // Side connectors.
        for (let i = 0; i < 4; i++) {
          line(coilSides, frontPts[i].x, frontPts[i].y, backPts[i].x, backPts[i].y, "#b0b0b0", "1.4");
        }

        // Draw near loop.
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          const p1 = nearIsFront ? frontPts[i] : backPts[i];
          const p2 = nearIsFront ? frontPts[j] : backPts[j];
          line(nearGroup, p1.x, p1.y, p2.x, p2.y, nearStroke, "2.8");
        }

        // Coil normal (n) and theta arc where theta = angle(n, B).
        const nx = Math.cos(theta);
        const ny = -0.34 * Math.sin(theta);
        const nLen = 52;
        const nLine = makeSvgEl("line");
        nLine.setAttribute("x1", cx);
        nLine.setAttribute("y1", cy);
        nLine.setAttribute("x2", String(cx + nx * nLen));
        nLine.setAttribute("y2", String(cy + ny * nLen));
        nLine.setAttribute("stroke", "#444");
        nLine.setAttribute("stroke-width", "2");
        nLine.setAttribute("marker-end", "url(#emArrowThin)");
        normalGroup.appendChild(nLine);

        const nText = makeSvgEl("text");
        nText.setAttribute("x", String(cx + nx * (nLen + 10)));
        nText.setAttribute("y", String(cy + ny * (nLen + 8)));
        nText.setAttribute("font-size", "12");
        nText.setAttribute("fill", "#444");
        nText.textContent = "n";
        normalGroup.appendChild(nText);
      }

      function drawAngleAndOmega(theta, omega) {
        const cx = 260;
        const cy = 130;

        const r = 34;
        const ex = cx + r;
        const ey = cy;
        const tx = cx + r * Math.cos(theta);
        const ty = cy - 0.45 * r * Math.sin(theta);
        const large = Math.abs(theta) > Math.PI ? 1 : 0;
        const sweep = theta >= 0 ? 1 : 0;
        thetaArc.setAttribute(
          "d",
          "M " + ex + " " + ey + " A " + r + " " + (0.45 * r) + " 0 " + large + " " + sweep + " " + tx + " " + ty
        );

        const omR = 26;
        const omX1 = 260 + omR;
        const omY1 = 80;
        const omX2 = 260 + omR * Math.cos(1.25);
        const omY2 = 80 - omR * Math.sin(1.25);
        omegaArc.setAttribute(
          "d",
          "M " + omX1 + " " + omY1 + " A " + omR + " " + omR + " 0 0 1 " + omX2 + " " + omY2
        );
        omegaText.textContent = "ω=" + fmt(omega, 2);
      }

      function update() {
        const N = Number(controls.N.value);
        const B = Number(controls.B.value);
        const S = Number(controls.S.value);
        const omega = Number(controls.W.value);
        const phi0 = (Number(controls.P0.value) * Math.PI) / 180;
        const t = Number(controls.T.value);
        const theta = omega * t + phi0;

        viewVals.N.textContent = N.toFixed(0);
        viewVals.B.textContent = B.toFixed(2);
        viewVals.S.textContent = S.toFixed(2);
        viewVals.W.textContent = omega.toFixed(2);
        viewVals.P0.textContent = ((phi0 * 180) / Math.PI).toFixed(0);
        viewVals.T.textContent = t.toFixed(2);

        const phi = N * B * S * Math.cos(theta);
        const dphiDt = N * B * S * (-Math.sin(theta)) * omega;
        const E = dphiDt;

        drawCoil3D(theta);
        drawAngleAndOmega(theta, omega);
        thetaText.textContent = "θ=∠(n,B)=" + ((theta * 180) / Math.PI).toFixed(1) + "°";

        result.textContent =
          "完备力学表达式：\\n" +
          "Φ(t) = NBS cos(ωt+φ0)\\n" +
          "E(t) = dΦ/dt = -NBSω sin(ωt+φ0)\\n" +
          "（法拉第约定：ε = -dΦ/dt）\\n" +
          "\\n" +
          "当前参数：N=" + N.toFixed(0) + ", B=" + B.toFixed(2) + " T, S=" + S.toFixed(2) + " m², ω=" + omega.toFixed(2) + " rad/s\\n" +
          "Φ(t) = " + fmt(phi, 5) + " Wb\\n" +
          "dΦ/dt = " + fmt(dphiDt, 5) + " Wb/s\\n" +
          "E(t) = " + fmt(E, 5) + " V";
      }

      function tick(ts) {
        if (!playing) return;
        if (!lastTs) lastTs = ts;
        const dt = (ts - lastTs) / 1000;
        lastTs = ts;
        const next = (Number(controls.T.value) + dt) % Number(controls.T.max);
        controls.T.value = String(next);
        update();
        raf = requestAnimationFrame(tick);
      }

      playBtn.addEventListener("click", () => {
        playing = !playing;
        playBtn.textContent = playing ? "暂停" : "播放";
        lastTs = 0;
        if (playing) raf = requestAnimationFrame(tick);
        else if (raf) cancelAnimationFrame(raf);
      });

      Object.values(controls).forEach((el) => el.addEventListener("input", update));
      buildField();
      buildBaseAndShaft();
      update();
    }

    function renderModuleRod() {
      const svg = document.getElementById("rodSvg");
      if (!svg) return;

      const fieldG = document.getElementById("rodField");
      const staticG = document.getElementById("rodStatic");
      const dynG = document.getElementById("rodDyn");
      const vtHigh = document.getElementById("rodVtHighSvg");
      const vtUni = document.getElementById("rodVtUniSvg");
      const result = document.getElementById("rodResult");
      const playBtn = document.getElementById("rodPlay");

      const controls = {
        B: document.getElementById("rodB"),
        L: document.getElementById("rodL"),
        R: document.getElementById("rodR"),
        M: document.getElementById("rodM"),
        V0: document.getElementById("rodV0"),
        T: document.getElementById("rodT"),
      };
      const vals = {
        B: document.getElementById("rodBVal"),
        L: document.getElementById("rodLVal"),
        R: document.getElementById("rodRVal"),
        M: document.getElementById("rodMVal"),
        V0: document.getElementById("rodV0Val"),
        T: document.getElementById("rodTVal"),
      };
      if (!Object.values(controls).every(Boolean) || !Object.values(vals).every(Boolean)) return;

      const makeSvgEl = (tag) => document.createElementNS("http://www.w3.org/2000/svg", tag);
      const rodCfg = { xL: 76, xR: 388, yT: 74, yB: 166, W: 520, H: 240 };

      let playing = false;
      let raf = 0;
      let lastTs = 0;

      function line(group, x1, y1, x2, y2, stroke, width, dash) {
        const ln = makeSvgEl("line");
        ln.setAttribute("x1", String(x1));
        ln.setAttribute("y1", String(y1));
        ln.setAttribute("x2", String(x2));
        ln.setAttribute("y2", String(y2));
        ln.setAttribute("stroke", stroke || "#111");
        ln.setAttribute("stroke-width", String(width || 2));
        if (dash) ln.setAttribute("stroke-dasharray", dash);
        group.appendChild(ln);
        return ln;
      }

      function text(group, x, y, content, size, color, weight) {
        const t = makeSvgEl("text");
        t.setAttribute("x", String(x));
        t.setAttribute("y", String(y));
        t.setAttribute("font-size", String(size || 12));
        t.setAttribute("fill", color || "#111");
        if (weight) t.setAttribute("font-weight", String(weight));
        t.textContent = content;
        group.appendChild(t);
        return t;
      }

      function drawStatic() {
        fieldG.innerHTML = "";
        staticG.innerHTML = "";

        const bg = makeSvgEl("rect");
        bg.setAttribute("x", "54");
        bg.setAttribute("y", "36");
        bg.setAttribute("width", "360");
        bg.setAttribute("height", "170");
        bg.setAttribute("fill", "#fcfcfc");
        bg.setAttribute("stroke", "#d0d0d0");
        bg.setAttribute("stroke-width", "1.5");
        fieldG.appendChild(bg);

        for (let x = 88; x <= 380; x += 42) {
          for (let y = 58; y <= 186; y += 34) {
            line(fieldG, x - 5, y - 5, x + 5, y + 5, "#666", 1.4);
            line(fieldG, x + 5, y - 5, x - 5, y + 5, "#666", 1.4);
          }
        }

        line(staticG, rodCfg.xL, rodCfg.yT, rodCfg.xR, rodCfg.yT, "#111", 3.2);
        line(staticG, rodCfg.xL, rodCfg.yB, rodCfg.xR, rodCfg.yB, "#111", 3.2);

        const res = makeSvgEl("path");
        res.setAttribute(
          "d",
          "M " +
            rodCfg.xR +
            " " +
            rodCfg.yT +
            " L 420 74 L 430 84 L 412 95 L 448 106 L 412 117 L 448 128 L 412 139 L 448 150 L 412 161 L 430 172 L 420 182 L " +
            rodCfg.xR +
            " " +
            rodCfg.yB
        );
        res.setAttribute("fill", "none");
        res.setAttribute("stroke", "#111");
        res.setAttribute("stroke-width", "2.5");
        staticG.appendChild(res);

        text(staticG, 452, 130, "R", 14, "#111", "600");
        text(staticG, 66, 30, "B 向里（×）", 12, "#333");
        text(staticG, 70, 226, "导轨", 11, "#333");
      }

      function drawDynamic(v0, tau, t, v, i, f) {
        dynG.innerHTML = "";
        const xInf = Math.max(v0 * tau, 1e-6);
        const ratio = clamp((v0 * tau > 0 ? (v0 * tau * (1 - Math.exp(-t / tau))) / xInf : 0), 0, 1);
        const xPos = rodCfg.xL + ratio * (rodCfg.xR - rodCfg.xL);

        const rod = makeSvgEl("rect");
        rod.setAttribute("x", String(xPos - 6));
        rod.setAttribute("y", String(rodCfg.yT - 4));
        rod.setAttribute("width", "12");
        rod.setAttribute("height", String(rodCfg.yB - rodCfg.yT + 8));
        rod.setAttribute("rx", "2");
        rod.setAttribute("fill", "#ececec");
        rod.setAttribute("stroke", "#111");
        rod.setAttribute("stroke-width", "2");
        dynG.appendChild(rod);

        const velLen = 22 + 58 * (v / Math.max(v0, 1e-9));
        const forceLen = 20 + 54 * (v / Math.max(v0, 1e-9));

        const vel = line(dynG, xPos + 10, rodCfg.yT - 18, xPos + 10 + velLen, rodCfg.yT - 18, "#111", 2.2);
        vel.setAttribute("marker-end", "url(#rodArrow)");
        text(dynG, xPos + 14 + velLen, rodCfg.yT - 14, "v", 12, "#111", "600");

        const force = line(dynG, xPos - 10, rodCfg.yT + 18, xPos - 10 - forceLen, rodCfg.yT + 18, "#111", 2.3);
        force.setAttribute("marker-end", "url(#rodArrow)");
        text(dynG, xPos - 18 - forceLen, rodCfg.yT + 14, "F安", 12, "#111", "600");

        const currentPath = makeSvgEl("path");
        currentPath.setAttribute(
          "d",
          "M " + (xPos - 2) + " " + rodCfg.yT + " C " + (xPos - 30) + " " + rodCfg.yT + " 60 85 60 120 C 60 155 " + (xPos - 30) + " " + rodCfg.yB + " " + (xPos - 2) + " " + rodCfg.yB
        );
        currentPath.setAttribute("fill", "none");
        currentPath.setAttribute("stroke", "#555");
        currentPath.setAttribute("stroke-width", "1.8");
        currentPath.setAttribute("marker-end", "url(#rodArrow)");
        dynG.appendChild(currentPath);

        text(dynG, 68, 122, "i", 12, "#555", "600");
      }

      function drawVt(svgEl, title, subtitle, tMax, v0, tau, t, v) {
        svgEl.innerHTML = "";
        const m = { l: 44, r: 16, t: 24, b: 30 };
        const W = 520;
        const H = 190;
        const xL = m.l;
        const xR = W - m.r;
        const yT = m.t;
        const yB = H - m.b;
        const vMax = Math.max(v0 * 1.06, 0.2);
        const mapX = (tt) => xL + (tt / tMax) * (xR - xL);
        const mapY = (vv) => yB - (vv / vMax) * (yB - yT);

        for (let i = 1; i <= 5; i++) {
          const gy = yT + (i * (yB - yT)) / 6;
          line(svgEl, xL, gy, xR, gy, "#e1e1e1", 1);
        }
        line(svgEl, xL, yB, xR, yB, "#111", 1.4);
        line(svgEl, xL, yB, xL, yT, "#111", 1.4);
        text(svgEl, xR - 8, yB - 8, "t", 11, "#111");
        text(svgEl, xL + 8, yT + 12, "v", 11, "#111");

        let d = "";
        const n = 140;
        for (let k = 0; k <= n; k++) {
          const tt = (k / n) * tMax;
          const vv = v0 * Math.exp(-tt / tau);
          const x = mapX(tt);
          const y = mapY(vv);
          d += (k ? " L " : "M ") + x + " " + y;
        }
        const path = makeSvgEl("path");
        path.setAttribute("d", d);
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "#111");
        path.setAttribute("stroke-width", "2.2");
        svgEl.appendChild(path);

        const pt = makeSvgEl("circle");
        pt.setAttribute("cx", String(mapX(t)));
        pt.setAttribute("cy", String(mapY(v)));
        pt.setAttribute("r", "3.8");
        pt.setAttribute("fill", "#000");
        svgEl.appendChild(pt);

        text(svgEl, xL + 6, 16, title, 12, "#111", "600");
        text(svgEl, xL + 6, H - 8, subtitle, 11, "#333");
      }

      function update() {
        const B = Number(controls.B.value);
        const l = Number(controls.L.value);
        const R = Number(controls.R.value);
        const m = Number(controls.M.value);
        const v0 = Number(controls.V0.value);

        const c = (B * B * l * l) / R;
        const tau = m / c;
        const tMax = clamp(5 * tau, 4, 40);

        if (Math.abs(Number(controls.T.max) - tMax) > 1e-3) controls.T.max = String(tMax);
        let t = Number(controls.T.value);
        t = clamp(t, 0, tMax);
        controls.T.value = String(t);

        const v = v0 * Math.exp(-t / tau);
        const x = v0 * tau * (1 - Math.exp(-t / tau));
        const eps = B * l * v;
        const i = eps / R;
        const f = c * v;

        vals.B.textContent = B.toFixed(2);
        vals.L.textContent = l.toFixed(2);
        vals.R.textContent = R.toFixed(2);
        vals.M.textContent = m.toFixed(2);
        vals.V0.textContent = v0.toFixed(2);
        vals.T.textContent = t.toFixed(2);

        drawDynamic(v0, tau, t, v, i, f);
        drawVt(
          vtHigh,
          "高中解法 v-t（定性判读）",
          "由 F安∝v 可判定：v 随 t 单调下降且曲线逐渐变平",
          tMax,
          v0,
          tau,
          t,
          v
        );
        drawVt(
          vtUni,
          "大学解法 v(t)=v0 e^{-t/τ}",
          "τ=" + fmt(tau, 3) + " s，当前 v=" + fmt(v, 3) + " m/s",
          tMax,
          v0,
          tau,
          t,
          v
        );

        result.textContent =
          "函数驱动：\\n" +
          "v(t)=v0 exp(-t/τ),   x(t)=v0τ(1-exp(-t/τ))\\n" +
          "τ = mR/(B^2l^2) = " +
          fmt(tau, 4) +
          " s\\n\\n" +
          "当前量：\\n" +
          "x(t) = " +
          fmt(x, 4) +
          " m\\n" +
          "v(t) = " +
          fmt(v, 4) +
          " m/s\\n" +
          "ε(t) = Blv = " +
          fmt(eps, 4) +
          " V\\n" +
          "i(t) = ε/R = " +
          fmt(i, 4) +
          " A\\n" +
          "F安(t) = (B²l²/R)v = " +
          fmt(f, 4) +
          " N";
      }

      function tick(ts) {
        if (!playing) return;
        if (!lastTs) lastTs = ts;
        const dt = (ts - lastTs) / 1000;
        lastTs = ts;
        const tMax = Number(controls.T.max);
        let t = Number(controls.T.value) + dt;
        if (t > tMax) t = 0;
        controls.T.value = String(t);
        update();
        raf = requestAnimationFrame(tick);
      }

      playBtn.addEventListener("click", () => {
        playing = !playing;
        playBtn.textContent = playing ? "暂停" : "播放";
        lastTs = 0;
        if (playing) raf = requestAnimationFrame(tick);
        else if (raf) cancelAnimationFrame(raf);
      });
      Object.values(controls).forEach((el) => el.addEventListener("input", update));

      drawStatic();
      update();
    }

    function initLecture() {
      buildTOC();
      document.getElementById("printBtn").addEventListener("click", ()=>window.print());
      const topBtn = document.getElementById("topBtn");
      window.addEventListener("scroll", ()=> {
        topBtn.style.display = window.scrollY > 300 ? "inline-block" : "none";
      });

      const moveModuleNearHeading = (moduleId, headingKeyword) => {
        const module = document.getElementById(moduleId);
        if (!module) return;
        const heading = [...document.querySelectorAll("#content h2")].find((h) =>
          h.textContent.includes(headingKeyword)
        );
        if (!heading) return;
        heading.insertAdjacentElement("afterend", module);
      };

      moveModuleNearHeading("module-vt", "1) 运动学图像题");
      moveModuleNearHeading("module-ax", "3) 经典强基桥梁");
      moveModuleNearHeading("module-rod", "模板 B：电磁阻尼");
      moveModuleNearHeading("module-em", "8) 电磁感应");
      const interactiveSection = document.getElementById("interactive");
      if (interactiveSection && !interactiveSection.querySelector(".card")) {
        interactiveSection.style.display = "none";
      }

      renderModuleVT();
      renderModuleAX();
      renderModuleRod();
      renderModuleEM();
    }

    window.renderModuleVT = renderModuleVT;
    window.renderModuleAX = renderModuleAX;
    window.renderModuleRod = renderModuleRod;
    window.renderModuleEM = renderModuleEM;
    window.initLecture = initLecture;
    document.addEventListener("DOMContentLoaded", initLecture);
  </script>
</body>
</html>
`;

fs.writeFileSync(outPath, page, "utf8");
console.log(`Generated: ${outPath}`);
