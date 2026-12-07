# 站内仿真的第三方依赖（本地化副本）

`public/school-lab/` 下的教学仿真原本从公共 CDN 取库，断网即失效。这里存放其本地副本，页面通过相对路径 `../_vendor/...` 引用。**只做搬运，未修改任何库代码**（唯一例外见下文 KaTeX 的字体精简说明）。

| 目录 | 版本 | 许可 | 上游 |
| --- | --- | --- | --- |
| `three-0.128.0/` | r128 | MIT | https://github.com/mrdoob/three.js |
| `three-0.160.0/` | 0.160.0 | MIT | 同上；仅取 `three.module.js`、`jsm/controls/OrbitControls.js`、`jsm/libs/lil-gui.module.min.js` |
| `chartjs-3.9.1/` | 3.9.1 | MIT | https://github.com/chartjs/Chart.js |
| `chartjs-4.4.1/` | 4.4.1 (umd) | MIT | 同上 |
| `mathjax-3.2.2/` | 3.2.2 (`tex-svg`) | Apache-2.0 | https://github.com/mathjax/MathJax |
| `katex-0.16.9/` | 0.16.9 | MIT | https://github.com/KaTeX/KaTeX |

## 说明

- **MathJax 用 `tex-svg.js` 而非 `tex-mml-chtml.js`**：CHTML 输出需要另配整套 woff-v2 字体目录，`tex-svg` 单文件自带字形，无需字体文件。代价是输出由 CHTML 变 SVG，版式有极轻微差异。
- **KaTeX 只留 woff2**：上游 `katex.min.css` 每个字族声明 `woff2 / woff / ttf` 三种源。这里只存 20 个 woff2（296 KB），并把 css 中 woff 与 ttf 两段 `src` 去掉，省约 1.8 MB。这是本目录内**唯一被编辑过的文件**（且仅删减字体回退声明，未动样式规则）。
- three.js 的两个版本并存是因为不同实验写于不同时期：`Subpoint` 用 r128 的全局 `THREE` + `examples/js/controls`，`black_hole` 与 `star_evolution_high` 用 0.160.0 的 ES module + importmap。**不要合并成一个版本**——r128 的 `OrbitControls` 是挂载到 `THREE` 上的非模块脚本，与 0.160 的 ESM 写法不兼容。
- 升级任何一个库时，除了换文件，还要回归 `docs/SCHOOL_LAB_AUDIT.md` 里列出的那 9 个页面。
