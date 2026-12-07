# 中学专项 · 站内仿真体检记录

站内 20 个 ZMG Lab 仿真逐个体检，结论与处置如下。体检方式：本地静态服务（`python3 -m http.server`）起在 `public/` 上，无头 Chrome 逐项截图 + `--dump-dom` 抓运行后 DOM，再人工核对控件与文案。**必须走 HTTP，不能走 `file://`**——`file://` 下 ES module 与 importmap 会被 CORS 拦死，`black_hole`、`star_evolution_high` 会永久停在「正在初始化物理引擎…」，看起来像坏页，实际不是。

## 一、已移除

| 项目 | 问题 | 处置 |
| --- | --- | --- |
| `electrodynamics_1` | 与 `electrodynamics_2D` 是**同一个仿真**：标题同为「带电粒子运动模拟 - 全屏场版」，截图逐像素一致（png md5 相同），控件同样含磁场与速度选择。`electrodynamics_1/index.html` 头部还留着 `<!-- saved from url=...D:/documents/物理/programs/index.html -->`，是浏览器「另存为」产物，单文件内联 CSS；而数据层把它描述成「电场运动基础 / 单个带电体在匀强电场里怎么走」，**内容与描述不符**。 | 删除条目与目录，保留模块化的 `electrodynamics_2D`（`js/app.js` + `physics.js` + `utils.js`，便于后续维护）。`必修第三册 第十章 静电场中的能量` 仍有 `phet-capacitor` 覆盖，不产生章节空缺。 |
| `Moving_rod_problem_1/tst/` | 未被任何入口引用的旧草稿副本，GBK 编码 + CRLF，外链指向已废弃的 `cdn.baomitu.com/chart.js/latest`。 | 删除。 |
| `star_evolution_mid/three.min.js`、`OrbitControls.js` | 两个 **0 字节**空文件，且 `mid.html` 根本没有引用它们（该页是自包含 Canvas 2D 引擎，全文无 `THREE`）。 | 删除空文件，保留 `mid.html`（实测正常渲染）。 |

## 二、已修：外链依赖全部本地化

原本 9 个页面从 5 家公共 CDN 取库，断网或 CDN 抽风即失效（MathJax 不渲染公式、Chart.js 图表空白、three.js 直接白屏）。现在全部落到 `public/school-lab/_vendor/`，改写为相对路径：

| 依赖 | 版本 | 落点 | 使用方 |
| --- | --- | --- | --- |
| three.js | r128（`three.min.js` + `OrbitControls.js`） | `_vendor/three-0.128.0/` | `Subpoint` |
| three.js | 0.160.0（`three.module.js` + `jsm/`） | `_vendor/three-0.160.0/` | `black_hole`、`star_evolution_high` |
| Chart.js | 3.9.1 | `_vendor/chartjs-3.9.1/` | `Moving_rod_problem_1/2`、`pursuit` |
| Chart.js | 4.4.1（umd） | `_vendor/chartjs-4.4.1/` | `energy` |
| MathJax | 3.2.2 | `_vendor/mathjax-3.2.2/tex-svg.js` | `Moving_rod_problem_1/2`、`Angular_Frequency` |
| KaTeX | 0.16.9（js + css + woff2 字体） | `_vendor/katex-0.16.9/` | `conveyor` |

几处要注意的实现细节：

- **MathJax 改用 `tex-svg.js` 而非原来的 `tex-mml-chtml.js`**。CHTML 输出要另配一整套 woff-v2 字体目录；`tex-svg` 单文件自带字形，无需字体文件，体积 2.0 MB 一次了事。代价是输出由 CHTML 变 SVG，版式有极轻微差异，公式本身渲染一致（已截图核对 `ω = 2π/T`、`x = A sin(ωt)`）。
- **KaTeX 只保留 woff2**。原 `katex.min.css` 每个字族声明 `woff2 / woff / ttf` 三种源，不必三种都存；下载 20 个 woff2（296 KB）后把 css 里 woff 与 ttf 两段 `src` 去掉，少占约 1.8 MB。
- **`pursuit`、`Subpoint` 的 CDN 回退链**（JS 数组里排了 4 个不同 CDN 逐个试）保留结构，只把地址整体换成本地路径；`Moving_rod_problem_1` 的 `onerror` 级联换个地址后仍指向本地，不会再产生外网请求。
- **`energy` 的 Inter 字体外链直接删除**。该页 `font-family: 'Inter', system-ui, sans-serif` 本就有系统字体兜底，为一个 UI 字体多挂一个外链不值当。

## 三、已修：`conveyor` 的 LaTeX 漏字（唯一一处改动上游源码）

`conveyor` 的 `refreshMath()` 原本只对 `#formula-box` 调 `renderMathInElement`，于是统计卡片和参数面板里的 LaTeX 一律没被处理，**页面上直接显示 `$v$ (m/s)`、`$Q$ (J)`、`$θ$ (°)`、`$μ$`、`$m$ (kg)`**——学生看到的是公式源码。这不是本次本地化引入的，CDN 版本同样如此，属于原有缺陷。

改法是把渲染目标从 `#formula-box` 换成 `document.body`（KaTeX 自带 `ignoredTags`，会跳过 `script/style/textarea/pre/code`，重复调用也不会二次处理已渲染的节点）：

```js
renderMathInElement(document.body, {
  delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
  throwOnError: false,
});
```

改完四个统计框与六行参数标签全部正常排版（$v$ → **v**、$\Delta s$ → **Δs**、$Q$、$a$、$v_b$、$\theta$、$\mu$、$m$），右下公式框不受影响。

> 这是本轮**唯一一处改动上游源码**的地方。其余条目仍维持「原样内嵌、不改源码」。若日后从 ZMG Lab 重新同步 `conveyor`，需要重打这个补丁。

顺带对全部 19 项做了「可见文本里有没有未渲染 `$…$`」的扫描（先剥掉 `script`/`style` 再匹配，否则会把 JS 模板字符串 `${...}` 当成漏字）：**其余 18 项无此问题**。


## 四、未处置（记录在案）

- `black_hole`、`star_evolution_high` 依赖 WebGL。无头环境下需加 `--enable-unsafe-swiftshader` 才能截到画面，否则 canvas 全黑——**这是截图环境限制，不是页面缺陷**，真实浏览器正常（已截到黑洞吸积盘与引力透镜）。
- `electrodynamics_2D` 与已删除的 `electrodynamics_1` 同源，但保留版本为模块化工程，源码可读，未改动其物理逻辑。

## 五、复核结果

改造后 19 项全部重新截图，产物尺寸与原状同量级，无空白页；`MathJax` 页面 DOM 中 `mjx-container` 计数 9–17 个、`conveyor` 中 `class="katex"` 7 个，确认公式由本地库渲染。全文扫描 `undefined / NaN / Cannot read / 404` 命中的均为误报（`typeof x !== 'undefined'` 守卫、MathJax SVG 字形坐标里恰好含 `404`）。
