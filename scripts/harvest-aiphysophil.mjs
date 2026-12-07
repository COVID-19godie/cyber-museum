#!/usr/bin/env node
/**
 * harvest-aiphysophil — 把 aiphysophil 平台上的仿真收进 ingest/aiphysophil/
 *
 * 背景
 *   aiphysophil（www.aiphysophil.tech）把仿真放在两处：
 *     1. /api/runtime/webapps/<数字 id>/index.html   ← 平台「上传的 h5 应用」，主力内容
 *     2. /resources/zmglab/<subject>/<name>/index.html ← 旧的 zmglab 静态文件（已收 20 项到 public/school-lab/）
 *   站点后端起不来了（GET 超时、代理 521、Wayback 零存档），所以主力内容只能从宿主机备份里拿。
 *
 * 用法一：从宿主机备份目录导入（推荐）
 *   # 在跑 docker compose 的那台机器上，把 backend 容器的 storage 卷导出来
 *   docker compose -f docker-compose.deploy.yml ps
 *   docker cp "$(docker compose -f docker-compose.deploy.yml ps -q backend)":/app/storage ./aiphysophil-storage
 *
 *   # 如果容器已经没了，直接在宿主机上找卷（Linux 宿主机）
 *   sudo ls /var/lib/docker/volumes/ | grep backend_storage
 *
 *   node scripts/harvest-aiphysophil.mjs --from-dir ./aiphysophil-storage
 *
 * 用法二：站点恢复后在线抓取
 *   node scripts/harvest-aiphysophil.mjs --crawl https://www.aiphysophil.tech --max 400
 *
 * 产物
 *   ingest/aiphysophil/webapps/<id>/...      原始文件，目录结构原样保留
 *   ingest/aiphysophil/manifest.json         每项的 id / 入口 / 体积 / sha256 / 资源清单
 *
 * 只负责「收」，不改任何源码；入库成 SCHOOL_LAB 条目另有流程。
 */

import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const OUT = 'ingest/aiphysophil';
const UA = 'Mozilla/5.0 (compatible; cyber-museum-harvest/1.0)';

const argv = process.argv.slice(2);
const arg = (name, fallback = null) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

const FROM_DIR = arg('--from-dir');
const CRAWL = arg('--crawl');
const MAX_ID = Number(arg('--max', '300'));
const CONCURRENCY = Number(arg('--concurrency', '6'));

const sha = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 16);
const slugify = (s) => s.replace(/[^\w.\-]+/g, '_').slice(0, 80);

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

/* ---------------------------------------------------------------- from-dir */

/** 在任意备份目录里找出「一个仿真 = 一个含 index.html 的目录」 */
async function findSimDirs(root) {
  const hits = [];
  async function walk(dir, depth) {
    if (depth > 12) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    const names = new Set(entries.map((e) => e.name));
    if (names.has('index.html')) {
      const rel = path.relative(root, dir);
      // 优先认 webapps/<id> 与 zmglab/<subject>/<name> 两种布局
      if (/(^|\/)webapps\//.test(rel + '/') || rel.split(path.sep).length <= 3) hits.push(rel || '.');
      return; // 一个仿真不往里再挖
    }
    for (const e of entries) {
      if (!e.isDirectory()) continue;
      if (['_vendor', 'node_modules', '.git'].includes(e.name)) continue;
      await walk(path.join(dir, e.name), depth + 1);
    }
  }
  await walk(root, 0);
  return hits;
}

async function copyDir(src, dst) {
  await ensureDir(dst);
  const entries = await fs.readdir(src, { withFileTypes: true });
  let bytes = 0;
  let files = 0;
  for (const e of entries) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) {
      const r = await copyDir(s, d);
      bytes += r.bytes;
      files += r.files;
    } else if (e.isSymbolicLink()) {
      continue;
    } else {
      const buf = await fs.readFile(s);
      await fs.writeFile(d, buf);
      bytes += buf.length;
      files += 1;
    }
  }
  return { bytes, files };
}

async function runFromDir() {
  const root = path.resolve(FROM_DIR);
  const st = await fs.stat(root).catch(() => null);
  if (!st || !st.isDirectory()) {
    console.error(`备份目录不存在：${root}`);
    process.exit(1);
  }
  console.log(`扫描 ${root} …`);
  const sims = await findSimDirs(root);
  console.log(`找到 ${sims.length} 个含 index.html 的候选目录`);

  const manifest = [];
  for (const rel of sims) {
    const src = path.join(root, rel);
    // webapps/<id> 布局下 id 就用平台原编号，便于回溯源站 URL
    const numId = rel.match(/(?:^|\/)webapps\/([^/\\]+)$/)?.[1];
    const id = numId ? slugify(numId) : slugify(rel === '.' ? path.basename(root) : rel);
    const dst = path.join(OUT, 'webapps', id);
    const { bytes, files } = await copyDir(src, dst);
    const html = await fs.readFile(path.join(src, 'index.html')).catch(() => Buffer.alloc(0));
    const title = (html.toString('utf8').match(/<title>([^<]*)<\/title>/i)?.[1] || '').trim();
    manifest.push({ id, sourcePath: rel, entry: 'index.html', title, files, bytes, htmlSha: sha(html) });
    console.log(`  ${String(bytes).padStart(9)} B  ${String(files).padStart(3)} files  ${id}${title ? '  — ' + title : ''}`);
  }

  await writeManifest(manifest);
}

/* ------------------------------------------------------------------ crawl */

function parseRefs(html, baseUrl) {
  const refs = new Set();
  const re = /(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html))) {
    const raw = m[1].trim();
    if (!raw || raw.startsWith('#') || raw.startsWith('data:') || raw.startsWith('mailto:')) continue;
    let u;
    try {
      u = new URL(raw, baseUrl);
    } catch {
      continue;
    }
    if (u.origin !== new URL(baseUrl).origin) continue; // 只跟同源，外链单独报告
    u.hash = '';
    refs.add(u.href);
  }
  return [...refs];
}

const external = new Set();

async function fetchBuf(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  return { buf: Buffer.from(await res.arrayBuffer()), type: res.headers.get('content-type') || '' };
}

/** 把同源资源按相对路径存到仿真目录下 */
function targetFor(root, url, baseUrl) {
  const u = new URL(url);
  const b = new URL(baseUrl);
  let rel = u.pathname.startsWith(b.pathname)
    ? u.pathname.slice(b.pathname.replace(/index\.html$/, '').length)
    : u.pathname.replace(/^\//, '');
  rel = rel.replace(/\.\.\//g, '');
  return path.join(root, decodeURIComponent(rel));
}

async function runCrawl() {
  const base = CRAWL.replace(/\/$/, '');
  console.log(`在线抓取 ${base}（id 1..${MAX_ID}）`);
  const manifest = [];

  const ids = Array.from({ length: MAX_ID }, (_, i) => i + 1);
  const queue = [...ids];
  const found = [];

  async function worker() {
    while (queue.length) {
      const id = queue.shift();
      const pageUrl = `${base}/api/runtime/webapps/${id}/index.html`;
      try {
        const { buf, type } = await fetchBuf(pageUrl);
        if (!/html/.test(type)) continue;
        found.push({ id, pageUrl, html: buf.toString('utf8') });
        console.log(`  ✓ id=${id}  ${buf.length} B`);
      } catch (e) {
        if (e.status && e.status !== 404) console.log(`  ? id=${id}  ${e.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  found.sort((a, b) => a.id - b.id);

  for (const { id, pageUrl, html } of found) {
    const dir = path.join(OUT, 'webapps', String(id));
    await ensureDir(dir);
    await fs.writeFile(path.join(dir, 'index.html'), html);

    const refs = parseRefs(html, pageUrl);
    const assets = [];
    for (const ref of refs) {
      try {
        const { buf } = await fetchBuf(ref);
        const dst = targetFor(dir, ref, pageUrl);
        await ensureDir(path.dirname(dst));
        await fs.writeFile(dst, buf);
        assets.push(path.relative(dir, dst));
      } catch {
        if (new URL(ref).origin !== new URL(base).origin) external.add(new URL(ref).origin);
      }
    }

    const title = (html.match(/<title>([^<]*)<\/title>/i)?.[1] || '').trim();
    manifest.push({
      id: String(id),
      pageUrl,
      entry: 'index.html',
      title,
      files: assets.length + 1,
      assets,
      htmlSha: sha(Buffer.from(html)),
    });
    console.log(`  已存 id=${id}  ${assets.length + 1} files  ${title}`);
  }

  if (external.size) {
    console.log(`\n以下外链域名未抓取（需人工确认是否本地化）：`);
    for (const o of [...external].sort()) console.log(`  ${o}`);
  }
  await writeManifest(manifest);
}

/* --------------------------------------------------------------- manifest */

async function writeManifest(manifest) {
  await ensureDir(OUT);
  const pay = {
    harvestedAt: new Date().toISOString(),
    via: FROM_DIR ? `from-dir:${path.resolve(FROM_DIR)}` : `crawl:${CRAWL}`,
    total: manifest.length,
    items: manifest,
  };
  await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(pay, null, 2) + '\n');
  console.log(`\n合计 ${manifest.length} 项 → ${OUT}/manifest.json`);
}

/* ------------------------------------------------------------------- main */

if (!FROM_DIR && !CRAWL) {
  console.error('用法：');
  console.error('  node scripts/harvest-aiphysophil.mjs --from-dir <备份目录>');
  console.error('  node scripts/harvest-aiphysophil.mjs --crawl <站点根地址> [--max 300]');
  process.exit(1);
}

await (FROM_DIR ? runFromDir() : runCrawl());
