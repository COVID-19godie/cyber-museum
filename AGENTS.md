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

## 3. 核心目录契约
- `zones/<branch>/<zone-id>/zone.json`：可插拔展区定义（遵循 `schemas/zone.schema.json`）
- `claims/<claim-id>.json`：采集切片认领锁（遵循 `schemas/claim.schema.json`）
- `archives/<branch>/<id>/archive.json`：旗舰展品档案（可选配 `essay.md` 与 `widget.tsx`）
- `ingest/<batch>.json`：批量分片数据源（供 `scripts/build-shards.mjs` 编译为前端分片）
