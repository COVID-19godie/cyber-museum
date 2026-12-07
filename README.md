# 人类科技与算法文化遗产博物馆 · Cyber Museum

> **Human Science, Technology & Algorithm Heritage Museum**  
> 一座基于 **可插拔档案架构（Pluggable Archives）**、**Google Arts & Culture 策展杂志流**、**Scrollytelling 演进长卷** 与 **科技因果谱系图谱** 构建的开源数字博物馆。

### 🌐 在线访问（Live Museum）

- **博物馆主站**：[**https://covid-19godie.github.io/cyber-museum/#/**](https://covid-19godie.github.io/cyber-museum/#/)
- **众包与策展管理台（Studio）**：[**https://covid-19godie.github.io/cyber-museum/#/studio**](https://covid-19godie.github.io/cyber-museum/#/studio)

> 提示：你也可以在仓库右侧 **About** 栏直接点击官网链接进入博物馆。

![Cyber Museum 线上主页预览](./docs/screenshots/museum-home.png)

---

## 核心特性
- **五大权威科技分支**：航空航天与深空探测（NASA 3D / NASA Eyes / Smithsonian）、计算史与数学算法（CHM / Bletchley Park / 图灵与差分机）、经典科学仪器与物理天文（Science Museum Group UK / CERN）、工业革命与通信媒介、生物医药与地球科学。
- **分层链接渲染**：
  - `native-3d`：直接用 `@google/model-viewer` 交互检查 NASA `.glb` 3D 模型；
  - `native-image`：馆藏 CC0 / Public Domain 高清缩放看图器；
  - `embed-interactive`：实时嵌入 NASA Eyes 等官方互动模拟；
  - `external-dossier`：无 `iframe` 黑屏的原生馆藏档案与溯源直达。
- **双层观展体验**：编辑策展杂志流首页 + 侧边时间轴抽屉 + Scrollytelling 专题演进长卷 + 单品舞台因果链与同台对比。
- **数字复刻与开源模拟特区**：完整保留 72 件 GitHub 开源拟物硬件与算法沙箱，重型资产独立托管于 [cyber-museum-assets](https://github.com/COVID-19godie/cyber-museum-assets)。
- **中学专项（可交互教学仿真）**：**86 个**物理/化学/热学仿真实验，每一项都标注了**教材册别与章节**（人教版初中八上/八下/九年级、高中必修一至三、选择性必修一至三、九年级化学），并用 `scope: core | extend` 严格区分**教材内**（82 项，教材有明确对应章节）与**拓展**（4 项，黑洞与恒星演化等超出课标内容），页面上可一键切换。每个实验都与馆内对应仪器档案互相链接（单摆 ↔ 苏利航海时计、交流发电机 ↔ 法拉第感应铁环、金属与酸 ↔ 伏打电堆……）；提供**按教材章节总览**与**教师索引表**（可导出 CSV / 复制 Markdown）。来源分三处并逐个实测：**19 项**原样内嵌自「ZMG Lab · 虚拟仿真实验室」开源教学仿真集，**55 项**内嵌科罗拉多大学 **PhET** 官方中文页面（CC BY 4.0），**12 项**内嵌波士顿大学物理系 Andrew Duffy 的 HTML5 仿真（英文界面，补 PhET 中文缺页的压强浮力、动量、热力学、原子核与电磁振荡，卡片标注 `EN`）。全部条目均实测 HTTP 200 且无 `X-Frame-Options` / `CSP frame-ancestors`；原清单 4 个缺文件的模块由 PhET 顶替，缺口与替换关系在页面上明示。站内那 19 项的外链依赖（three.js、Chart.js、MathJax、KaTeX）已全部下载到 `public/school-lab/_vendor/` 并改写为相对路径，**断网也能完整运行**。这 20 项逐一体检的过程、移除的两项与四处修法见 [`docs/SCHOOL_LAB_AUDIT.md`](docs/SCHOOL_LAB_AUDIT.md)。

> 本地验收这些仿真**必须走 HTTP**（`python3 -m http.server` 之类），不能直接双击 `file://` 打开——`file://` 下 ES module 与 importmap 会被 CORS 拦死，`black_hole` 与 `star_evolution_high` 会永久停在「正在初始化物理引擎…」，看着像坏页其实不是。

### 把外部仿真集收进仓库

`scripts/harvest-aiphysophil.mjs` 负责把 aiphysophil 平台（`/api/runtime/webapps/<id>/index.html` 那套）的仿真整批收进 `ingest/aiphysophil/`，产出 `manifest.json`（id / 入口 / 体积 / sha256 / 资源清单），只搬文件不改源码：

```bash
# 站点在线时直接抓（探测 id，只跟同源资源，外链域名单独列出待人工确认）
node scripts/harvest-aiphysophil.mjs --crawl https://www.aiphysophil.tech --max 400

# 站点离线时，从跑 docker compose 的宿主机把存储卷导出来再导入
docker cp "$(docker compose -f docker-compose.deploy.yml ps -q backend)":/app/storage ./aiphysophil-storage
node scripts/harvest-aiphysophil.mjs --from-dir ./aiphysophil-storage
```


## 策展与交互资源规范（重要）
- **保留互动仿真接口，但严格分级准入**：
  - **常规默认（搜集现成高质量资源）**：优先检索并绑定经过验证的权威或开源现成资源（如 **NASA 3D Resources**、**NASA Eyes**、**PhET 互动仿真**、**Mol\*** 分子三维浏览器、**Virtual AGC / Moonjs**、**Virtual Astrolabe**、**Internet Archive** 等）。写入 `embedUrl` 前必须实测 **HTTPS + HTTP 200** 且未被 `X-Frame-Options` / `CSP frame-ancestors` 拦截。
  - **自研互动仿真（`widget.tsx`）仅限旗舰模型**：`widget.tsx` 交互实验台接口予以保留，但**仅允许 Google (Gemini) / OpenAI / Anthropic 旗舰模型**参与设计与编写高质量互动仿真，禁止小模型或未验证脚本手写简化玩具模拟。
- **审核分流机制**：
  - **爬虫采集资源免审**：来自权威馆藏 API 抓取的 `ingest/`（及配套 `claims/`）增量 PR，通过 `validate:archives && build` 硬门禁后免人工审核直接合并。
  - **提交内容必须审核**：所有人工或 AI 提交的 `archives/`（含 `widget.tsx`、`essay.md`）、`curations/` 与核心代码 PR，一律禁止自动合并，必须经过人工审阅与本地预览验收。

---

## 爬虫与数据流水线自部署指南（Self-Hosting）

本仓库内置 **0-Token 增量采集与去重归类流水线**（`scripts/ingest/`），任何人都可以克隆或 Fork 本仓库后，在自己的本地电脑、家庭服务器或云主机上独立部署运行：

### 1. 环境准备
- **Node.js 18+**（脚本直接使用原生 `fetch`，无需安装 Python 或额外数据库）

```bash
git clone https://github.com/COVID-19godie/cyber-museum.git
cd cyber-museum
npm install
cp .env.example .env   # 可选：填入 SMITHSONIAN_API_KEY（不填默认使用 DEMO_KEY）
```

### 2. 运行多源博物馆增量采集脚本
各数据源均仅拉取 CC0 / Public Domain / 开源协议元数据 JSON，不下载大体积图片或二进制：

```bash
# NASA 3D Resources (.glb 航天器与行星模型)
npm run ingest:nasa3d

# Smithsonian Open Access API (NASM 航空航天档案)
npm run ingest:smithsonian -- --out /tmp/raw-smithsonian.json --limit 1500

# Science Museum Group UK (computing / medical 双模式)
npm run ingest:smg -- --mode computing --out /tmp/raw-smg-computing.json --limit 600
npm run ingest:smg -- --mode medical --out /tmp/raw-smg-medical.json --limit 500

# Wellcome Collection (医学影像与微生物/遗传学)
npm run ingest:wellcome -- --out /tmp/raw-wellcome.json --limit 1000

# The Met & Cleveland Museum of Art (历史冶金与陶瓷)
npm run ingest:met -- --out /tmp/raw-met-cma.json --limit 1400

# Wikidata SPARQL (跨库结构化科技遗产实体)
npm run ingest:wikidata -- --out /tmp/raw-wikidata.json
```

### 3. 0-Token 去重归类与本地构建
采集到的原始 JSON 统一通过 `reconcile.mjs` 与 `public/data/dedup-index.json`（ID / URL / 馆藏号 / Wikidata QID / 标题+年份）自动去重并路由到 28 个标准展区：

```bash
# 1. 去重与归类（低置信度条目输出到 pending.json）
npm run reconcile -- /tmp/raw-smithsonian.json --out ingest/smithsonian-nasm.json --low /tmp/pending.json

# 2. 校验 Schema、防重与血缘引用，并编译前端分片与静态站点
npm run validate:archives && npm run build

# 3. 本地启动预览
npm run preview
```

> **一键拥有自己的线上博物馆**：Fork 本仓库后，在 GitHub 仓库的 **Settings → Pages → Source** 中选择 **GitHub Actions**，仓库内置的 `.github/workflows/deploy-pages.yml` 会在每次推送到 `main` 时自动构建并发布你的专属博物馆页面。

---

## 参与协作
请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md) 与 [AGENTS.md](./AGENTS.md)，支持 **GitHub Issue 零代码表单投稿（自动转 PR）**、**可插拔目录 PR 提交** 与 **AI Agent 切片认领**。
