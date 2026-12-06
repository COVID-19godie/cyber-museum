# 人类科技与算法文化遗产博物馆 · Cyber Museum

> **Human Science, Technology & Algorithm Heritage Museum**  
> 一座基于 **可插拔档案架构（Pluggable Archives）**、**Google Arts & Culture 策展杂志流**、**Scrollytelling 演进长卷** 与 **科技因果谱系图谱** 构建的开源数字博物馆。

## 核心特性
- **五大权威科技分支**：航空航天与深空探测（NASA 3D / NASA Eyes / Smithsonian）、计算史与数学算法（CHM / Bletchley Park / 图灵与差分机）、经典科学仪器与物理天文（Science Museum Group UK / CERN）、工业革命与通信媒介、生物医药与地球科学。
- **分层链接渲染**：
  - `native-3d`：直接用 `@google/model-viewer` 交互检查 NASA `.glb` 3D 模型；
  - `native-image`：馆藏 CC0 / Public Domain 高清缩放看图器；
  - `embed-interactive`：实时嵌入 NASA Eyes 等官方互动模拟；
  - `external-dossier`：无 `iframe` 黑屏的原生馆藏档案与溯源直达。
- **双层观展体验**：编辑策展杂志流首页 + 侧边时间轴抽屉 + Scrollytelling 专题演进长卷 + 单品舞台因果链与同台对比。
- **数字复刻与开源模拟特区**：完整保留 72 件 GitHub 开源拟物硬件与算法沙箱，重型资产独立托管于 [cyber-museum-assets](https://github.com/COVID-19godie/cyber-museum-assets)。
- **中学专项（可交互教学仿真）**：53 个物理/化学/热学仿真实验，每一项都标注了**教材册别与章节**（人教版初中八上/八下/九年级、高中必修一至三、选择性必修一至三、九年级化学），并用 `scope: core | extend` 严格区分**教材内**（49 项，教材有明确对应章节）与**拓展**（4 项，黑洞与恒星演化等超出课标内容），页面上可一键切换。每个实验都与馆内对应仪器档案互相链接（单摆 ↔ 苏利航海时计、交流发电机 ↔ 法拉第感应铁环、金属与酸 ↔ 伏打电堆……）；提供**按教材章节总览**与**教师索引表**（可导出 CSV / 复制 Markdown）。20 项原样内嵌自「ZMG Lab · 虚拟仿真实验室」开源教学仿真集，33 项内嵌科罗拉多大学 **PhET** 官方中文页面（CC BY 4.0，逐个实测 200 且无 `X-Frame-Options`）。原清单 4 个缺文件的模块由 PhET 顶替，缺口与替换关系在页面上明示。

## 策展与交互资源规范（重要）
- **保留互动仿真接口，但严格分级准入**：
  - **常规默认（搜集现成高质量资源）**：优先检索并绑定经过验证的权威或开源现成资源（如 **NASA 3D Resources**、**NASA Eyes**、**PhET 互动仿真**、**Mol\*** 分子三维浏览器、**Virtual AGC / Moonjs**、**Virtual Astrolabe**、**Internet Archive** 等）。写入 `embedUrl` 前必须实测 **HTTPS + HTTP 200** 且未被 `X-Frame-Options` / `CSP frame-ancestors` 拦截。
  - **自研互动仿真（`widget.tsx`）仅限旗舰模型**：`widget.tsx` 交互实验台接口予以保留，但**仅允许 Google (Gemini) / OpenAI / Anthropic 旗舰模型**参与设计与编写高质量互动仿真，禁止小模型或未验证脚本手写简化玩具模拟。
- **审核分流机制**：
  - **爬虫采集资源免审**：来自权威馆藏 API 抓取的 `ingest/`（及配套 `claims/`）增量 PR，通过 `validate:archives && build` 硬门禁后免人工审核直接合并。
  - **提交内容必须审核**：所有人工或 AI 提交的 `archives/`（含 `widget.tsx`、`essay.md`）、`curations/` 与核心代码 PR，一律禁止自动合并，必须经过人工审阅与本地预览验收。

## 参与协作
请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)，支持 **GitHub Issue 零代码表单投稿（自动转 PR）** 与 **可插拔目录 PR 提交**。
