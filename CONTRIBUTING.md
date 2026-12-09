# 协作与投稿指南 · Contributing & Teamwork Guide

欢迎来到 **人类科技与算法文化遗产博物馆 (`cyber-museum`)**！本项目采用**可插拔零冲突架构**，无论你是博物馆/科学史研究者（无需写代码），还是前端/3D/算法工程师，都可以独立认领并贡献馆藏。

---

## 一、矩阵式团队分工（7 大科技分支 × 2 类核心角色）

| 科技分支 (`branch`) | 策展档案员赛道（零代码） | 媒介交互工程师赛道（代码） |
|---|---|---|
| `aerospace` 航空航天与深空 | 采集 NASA / Smithsonian 馆藏与演进故事 | 检索并验证 NASA 3D `.glb` 与 NASA Eyes 可嵌入链接 |
| `computing` 计算史与密码机 | 采集 CHM / Bletchley Park 档案与因果链 | 搜集并验证开源模拟器（Virtual AGC、Internet Archive 等） |
| `instruments` 科学仪器与观测 | 采集 Science Museum UK / CERN 仪器档案 | 搜集并验证 Virtual Astrolabe、光学天文等权威互动 |
| `industrial` 工业机械与通信 | 采集蒸汽机、钟表、电报电话权威链接 | 搜集并验证波谱、机械与通信领域现成开源交互资源 |
| `bioscience` 生物医药与地学 | 采集自然史、医学史、深海与地球科学标本 | 搜集并验证 Mol* / RCSB PDB、生物物理等现成交互 |
| `algorithms` 数学与算法 | 采集微积分、经典算法、密码学与 AI 推理史 | 搜集或以旗舰模型构建算法可视化与交互实验 |
| `physics` 物理学定律与实验 | 采集经典力学、热学、电磁光、相对论与量子/粒子文献 | 优先复用 `public/physics-lab/` 与 PhET；自研 `widget.tsx` 仅限旗舰模型且须人工审核 |

> **核心原则**：
> 1. **现成高质量资源优先**：`model3d` / `embedUrl` 一律优先搜集权威或开源现成仿真（NASA 3D、NASA Eyes、PhET、Mol\*、Moonjs、Virtual Astrolabe 等）。
> 2. **`widget.tsx` 仅限 Google / OpenAI / Anthropic 旗舰模型参与**：保留 `widget.tsx` 互动仿真接口，但仅允许上述三家旗舰模型撰写，禁止小模型生成低质玩具模拟。
> 3. **审核分流**：`ingest/` 爬虫采集资源通过校验后免审自动合并；提交 `archives/`（尤其 `widget.tsx`）的 PR 必须人工审核。

---

## 二、两种投稿方式（任选其一）

### 方式 A：零代码 GitHub Issue 表单投稿（推荐非程序员使用）
1. 前往仓库 **Issues → New Issue →「提交博物馆馆藏档案」**。
2. 按表单填写：中英文标题、年代、所属分支、博物馆机构与官方 URL、媒体直链（GLB / 高清图）、开放协议（CC0 / Public Domain 等）与中英双语简介。
3. 提交后，**GitHub Action 机器人会自动校验字段并为你生成标准 Pull Request**，等待维护者审核合并！

### 方式 B：开发者可插拔目录 PR 提交
只需在 `archives/<branch>/<exhibit-id>/` 下新建独立目录，**无需修改任何中心注册表或路由文件**：
```text
archives/
  computing/
    my-new-artifact/
      archive.json     # 必填：符合 schemas/archive.schema.json
      essay.md         # 可选：深度策展长文
      widget.tsx       # 可选：自定义 React 交互组件（默认导出）
```
本地也可运行脚手架与校验：
```bash
npm run new:archive
npm run validate:archives
```

---

## 三、链接分层接入规范
1. **`native-3d`**：可跨域直连的 `.glb` / `.gltf` 模型（如 NASA 3D Resources）。
2. **`native-image`**：CC0 / Public Domain / CC-BY 高清馆藏影像。
3. **`embed-interactive`**：经实测允许跨站嵌入的官方互动页（如 `eyes.nasa.gov`）。
4. **`external-dossier`**：若原馆网页禁止 `iframe` 嵌入，请勿强行嵌套，选择此模式并填入高清封面图 + `officialPage` 官方直达链接。
