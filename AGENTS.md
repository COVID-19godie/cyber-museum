# AGENTS.md — AI Agent 零冗余接管协议

> **目标**：让任意 Coding Agent 或 Browser Agent 以最少 Token、零重复工作量接入 `COVID-19godie/cyber-museum` 协同开发与万件级馆藏采集。

---

## 1. 一键上下文入口（先读一个文件，不要盲目扫库）
- **CLI / Coding Agent**：直接读取 `public/data/ai-agent-manifest.json`。其中已包含：
  - `openClaims`：当前可直接认领的 `open` 任务切片
  - `topNeededZones`：缺口最大的前 6 个可插拔展区及推荐数据源
  - `commands`：查重、分片、校验命令
- **Browser Agent（操作 `#/studio`）**：
  - 读取 DOM 中的 `<script id="museum-ai-context" type="application/json">` 即可获取当前总览状态。
  - 所有交互元素均带稳定语义属性，禁止依赖易变的 CSS 类名：
    - 切换标签页：`[data-ai-tab="zones|claims|dedup|rewards|guide|github"]`
    - 触发操作：`[data-ai-action="copy-takeover-pack|run-batch-triage|load-sample-batch|submit-claim|..."]`
    - 填写字段：`[data-ai-field="chk-id|chk-url|batch-raw|claim-assignee|..."]`

---

## 2. 省 Token 采集流水线（强制先跑 0-Token 算法）
1. **认领切片**：在 `claims/<id>.json` 将目标切片改为 `status: "claimed"`、`assignee: "<agent-name>"`、`assigneeType: "agent"`。
2. **拉取原始元数据**：仅拉取公开 API 元数据 JSON（CC0 / Public Domain / 开源协议），**严禁将大体积图片或 `.glb` 二进制直接提交到主仓库**。
3. **0-Token 自动去重与两段式归类**：
   ```bash
   node scripts/ingest/reconcile.mjs raw.json --out ingest/<zone>.json --low pending.json
   ```
   - 脚本会自动比对 `public/data/dedup-index.json`（ID、归一化 URL、机构馆藏号、Wikidata QID、标题+年份），剔除冲突项，并将高/中置信度条目直接路由到 28 个标准展区。
4. **LLM 仅处理疑难项**：**只把 `pending.json`（低置信度）喂给 Flash/Pro 模型**补全 `branch`、`zone` 与简明中文标题 `title.zh`。
5. **合并前强制门禁**：
   ```bash
   npm run validate:archives && npm run build
   ```
   - 必须 0 错误通过（含 Schema 校验、跨库防重、Rewards 账本与 `ai-agent-manifest.json` 更新）。

---

## 3. 开源采集套件与 Phase B + Phase C 并行目录隔离
- **并行零冲突规则（必须严格遵守）**：
  - **Phase B（API 批量采集）**：只读写 `ingest/` 与 `claims/`，严禁修改 `archives/`、`curations/` 或手工编辑 `public/data/`。
  - **Phase C（双语精编与 Scrollytelling 策展）**：只读写 `archives/` 与 `curations/`，严禁修改 `ingest/`。
    - **模型准入提示**：`archives/<branch>/<id>/widget.tsx` 自研互动仿真接口予以保留，但**仅限 Google (Gemini) / OpenAI / Anthropic 旗舰模型**参与编写；非旗舰/小模型只负责搜集现成 `embedUrl`/`model3d` 或撰写 `essay.md`。
    - **审核分流**：纯 `ingest/` + `claims/` 爬虫采集 PR 通过校验后免审自动合并；凡提交 `archives/`（含 `widget.tsx`）、`curations/` 或核心代码 PR，必须人工审核。
  - 合并入 `main` 时由 CI 统一运行 `npm run validate:archives && npm run build` 生成全馆分片、账本与清单。
- **开源采集脚本（`scripts/ingest/`）**：
  - `smithsonian.mjs`、`smg-uk.mjs`、`wellcome.mjs`、`met-cleveland.mjs`、`wikidata.mjs` 均支持统一参数：
    `--branch <id> --zone <id> --query "<keywords>" --limit <n> --out <raw.json> [--dry-run]`
  - 所有脚本默认自动加载本地或线上 `public/data/dedup-index.json` 进行预去重，并自带礼貌限速；API Key 仅通过环境变量读取（如 `SMITHSONIAN_API_KEY`）。
  - `#/studio` 的「使用说明 → 开源采集器向导 (`[data-ai-action="guide-crawlers"]`)」可交互式生成上述命令。

---

## 4. 核心目录契约
- `zones/<branch>/<zone-id>/zone.json`：可插拔展区定义（遵循 `schemas/zone.schema.json`）
- `claims/<claim-id>.json`：采集切片认领锁（遵循 `schemas/claim.schema.json`）
- `archives/<branch>/<id>/archive.json`：旗舰展品档案（可选配 `essay.md` 与 `widget.tsx`）
- `curations/<slug>/`：专题策展叙事（Scrollytelling）
- `ingest/<batch>.json`：批量分片数据源（供 `scripts/build-shards.mjs` 编译为前端分片）
