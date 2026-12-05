# 人类科技与算法文化遗产博物馆 · 人类策展与协作手册

欢迎来到 `cyber-museum` 策展团队！本馆采用 **GitHub-backed 纯静态协同架构**，无需安装复杂后端或暴露个人内网，打开浏览器进入 `#/studio`（策展管理台）即可与全球协作者及 AI Agent 并行办公。

---

## 1. 怎么看哪里最缺展品？
1. 打开顶部导航栏的 **「策展管理台」**（`#/studio`），默认进入 **「展区蓝图」**。
2. 每个可插拔展区卡片都会显示 `当前已入库 / 目标配额` 进度条和推荐数据源（如 Smithsonian、Science Museum Group UK、Wikidata、The Met 等）。
3. 你可以：
   - 直接点击 **「复制省Token提示词」**，把任务单发给任意 AI Agent 帮你执行；
   - 或点击右上角 **「新增可插拔展区」**，在表单里填好中英文名称与年代跨度，一键在 GitHub 创建新展区 PR。

---

## 2. 多人协作如何避免「撞车 / 重复劳动」？
我们采用 **「认领锁 + 全局指纹查重」** 双保险：
1. **先领锁再干活**：切换到 **「认领锁 & 提示词」** 标签页，查看 `claims/*.json` 列表，确认你要做的「分馆 + 展区 + 数据源」未被他人占用，再生成新的认领锁提交 PR。
2. **提交前先查重**：切换到 **「查重与自动归类」** 标签页：
   - **单条预检**：输入展品 ID、官方 URL、机构馆藏号或 Wikidata QID，毫秒级比对库内全量指纹。
   - **批量分拣**：把刚爬下来的一批 JSON 粘贴进文本框，点击 **「运行查重剥离与自动归类」**——系统会自动踢掉撞车条目，把不冲突的数据按规则直接分进对应展区。
3. **CI 自动守门**：即使不小心提交了重复展品，GitHub Actions 也会在 PR 阶段自动拦截并标明冲突 ID。

---

## 3. 如何把任务一键交给 AI 自动接管？
- 在 `#/studio` 顶部点击 **「复制 AI 接管指令包」**，然后直接粘贴给你的 AI 助手（或使用 `/teamwork` 启动多 Agent 协作）。
- 如果使用浏览器自动化 Agent，直接让它打开 `http://.../cyber-museum/#/studio`，页面内已内置 `data-ai-*` 语义钩子与实时状态快照，AI 可直接认领并操作网页。

---

## 4. Phase B 与 Phase C 并行协作 & 开源采集器用法
本馆支持 **Phase B（批量 API 采集）** 与 **Phase C（人工/AI 策展精编）** 同时并行推进，靠 **目录严格隔离** 实现零 Git 冲突：
- **Phase B（批量采集分支）**：只写入 `ingest/` 与 `claims/`，**不要修改** `archives/` 或 `curations/`。
- **Phase C（策展精编分支）**：只写入 `archives/`（`archive.json` / `essay.md` / `widget.tsx`）与 `curations/`，**不要修改** `ingest/`。
- **合并汇聚**：两边各自独立提 PR，合并入 `main` 时由 GitHub Actions 自动运行 `validate:archives`、`build:shards`、`build:rewards` 并发布网页。

### 如何使用开源采集套件（`scripts/ingest/`）？
仓库已开源 5 个博物馆 API 采集脚本，均支持 `--branch`、`--zone`、`--query`、`--limit`、`--out` 与 `--dry-run`，且内置礼貌限速与线上 `dedup-index.json` 预去重：
1. 打开 `#/studio` → **「使用说明 (人类/AI)」** → 点击 **「开源采集器向导 (`scripts/ingest/`)」**。
2. 选择博物馆数据源（Smithsonian / SMG UK / Wellcome / The Met & Cleveland / Wikidata）、目标分馆与展区、关键词和条数上限。
3. 复制向导生成的命令在本地终端运行，再用 `node scripts/ingest/reconcile.mjs` 去重入库后提 PR 即可。

---

## 5. Rewards 贡献积分与馆员升级体系
每次合并 PR 后，CI 会自动运行 `build-rewards.mjs` 扫描仓库真实产出并更新 **「策展荣誉榜」**（绝不接受手工改分）：
- **策展精修分（鼓励高质量人工/精修）**：
  - 提交旗舰展品 `archive.json`：`+50 XP`
  - 附带中文深度导览 `essay.md`：`+20 XP`
  - 附带可交互拟物组件 `widget.tsx`：`+40 XP`
  - 制作 Scrollytelling 专题策展：`+100 XP`
- **算力采集分（鼓励批量扩展，带防刷封顶）**：
  - 认领切片并成功入库去重展品：每条 `+2 XP`（单切片设封顶 + 对数衰减，兼顾公平）。
- **等级阶梯**：`Lv.1 见习馆员 (0+)` → `Lv.2 档案修复师 (120+)` → `Lv.3 展区策展人 (350+)` → `Lv.4 首席研究员 (800+)` → `Lv.5 副馆长 (1600+)` → `Lv.6 荣誉馆长 (3000+)`。
