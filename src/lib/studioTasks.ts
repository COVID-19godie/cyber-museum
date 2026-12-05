import type { ResolvedArchive, ScienceBranchId, ShardItemSummary } from '../types/archive';

export type TaskCategoryId = 'ingest' | 'translate' | 'curate';

export interface TaskCategoryMeta {
  id: TaskCategoryId;
  badge: string;
  title: string;
  whatIsIt: string;
  museumImpact: string;
  timeAndXp: string;
}

export const TASK_CATEGORIES: TaskCategoryMeta[] = [
  {
    id: 'ingest',
    badge: '扩库采集',
    title: '数据采集（扩库）',
    whatIsIt: '帮空缺展区从官方博物馆或 Wikidata 补充公开版权（CC0 / Public Domain）的新展品。',
    museumImpact: '对应展区会多出一批可检索、带官方出处链接与高清图/3D模型的真实展品。',
    timeAndXp: '预计 10–20 分钟（或交给 AI 跑脚本） · +120 ~ 400 XP',
  },
  {
    id: 'translate',
    badge: '展签精修',
    title: '展签翻译清洗',
    whatIsIt: '把批量导入的英文展品标题和简介翻成准确、简练的中文展签，并规范分类标签。',
    museumImpact: '观众逛展时不再看到生硬机翻或纯英文标题，展品卡片变得地道好读。',
    timeAndXp: '预计 5–10 分钟（每次 3~5 条） · 每条 +15 ~ 50 XP',
  },
  {
    id: 'curate',
    badge: '镇馆精编',
    title: '精品馆藏精修',
    whatIsIt: '为高价值旗舰藏品撰写深度中文策展导览（essay.md），或制作交互演示组件（widget.tsx）。',
    museumImpact: '镇馆之宝详情页会多出专业导读长文或可交互科学原理演示，极大提升博物馆品质。',
    timeAndXp: '预计 20–45 分钟 · 长文 +20 XP / 交互组件 +40 XP / 旗舰 +50 XP',
  },
];

/**
 * 通用项目基础提示词：所有任务共用，告诉外部 AI 项目地址、目录边界与校验门禁。
 */
export function buildBaseAiPrompt(repoUrl: string): string {
  return [
    `# 人类科技与算法文化遗产博物馆 · AI 协作指令`,
    `项目仓库：${repoUrl}`,
    `本地/工作台入口：#/studio · 清单文件：public/data/ai-agent-manifest.json`,
    ``,
    `## 通用工作规范（必读）`,
    `1. 先读取仓库根目录 AGENTS.md 与 public/data/ai-agent-manifest.json，不要盲目全仓扫描。`,
    `2. 版权硬红线：只允许收录 CC0 / Public Domain / 明确开源协议的官方馆藏元数据，禁止抓取商业图库。`,
    `3. 目录隔离：批量采集写 ingest/ 与 claims/；精品导览与翻译精修写 archives/<branch>/<id>/。`,
    `4. 提交前本地必须通过校验：npm run validate:archives && npm run build`,
    `5. 完成后请输出修改摘要，并按 GitHub PR 规范提交到 ${repoUrl}。`,
  ].join('\n');
}

export interface TaskPromptOptions {
  repoUrl: string;
  taskType: TaskCategoryId;
  branch: ScienceBranchId;
  zone: string;
  zoneNameZh: string;
  zoneNameEn: string;
  currentCount: number;
  targetCount: number;
  recommendedSources: string[];
  contributorId: string;
  sampleItems?: ShardItemSummary[];
  targetArchive?: ResolvedArchive | null;
  activeClaims?: { assignee: string; source: string; scope: string; status: string }[];
}

/**
 * 任务专属补充提示词：拼装通用前缀 + 当前任务目标 + 真实待处理数据包。
 */
export function buildTaskAiPrompt(opts: TaskPromptOptions): string {
  const base = buildBaseAiPrompt(opts.repoUrl);
  const gap = Math.max(0, opts.targetCount - opts.currentCount);

  if (opts.taskType === 'ingest') {
    const sources = opts.recommendedSources.length > 0 ? opts.recommendedSources.join(', ') : 'Smithsonian, Wikidata';
    const claimLines =
      opts.activeClaims && opts.activeClaims.length > 0
        ? [
            ``,
            `## 防重复认领锁（claims/ 已有记录，严禁重复采集以下范围）`,
            ...opts.activeClaims.map(
              (c) => `- [${c.status}] ${c.assignee} · ${c.source}（范围：${c.scope}）`
            ),
            `请先在 claims/ 新建或认领不重叠的数据源/年份切片锁，再开始采集。`,
          ]
        : [
            ``,
            `## 防重复认领锁（claims/）`,
            `开工前请先在 claims/${opts.branch}-${opts.zone}-<source>.json 登记认领锁，避免与其他 AI/策展人撞车。`,
          ];
    return [
      base,
      ``,
      `## 本次任务：数据采集（扩库）`,
      `- 目标展区：${opts.branch}/${opts.zone}（${opts.zoneNameZh} / ${opts.zoneNameEn}）`,
      `- 当前缺口：已有 ${opts.currentCount} / 目标 ${opts.targetCount}（还缺 ${gap} 件）`,
      `- 推荐数据源：${sources}`,
      `- 认领人标识：${opts.contributorId || 'ai-collaborator'}`,
      ...claimLines,
      ``,
      `## 具体执行步骤`,
      `1. 从上述官方开放数据源拉取元数据（不要下载大体积二进制图片到本地），输出为 raw.json。`,
      `2. 运行 0-Token 去重与自动归类脚本：`,
      `   node scripts/ingest/reconcile.mjs raw.json --out ingest/${opts.zone}.json --low pending.json`,
      `3. 仅对 pending.json 中的低置信度条目补充准确的 branch/zone 与简练中文标题 title.zh。`,
      `4. 必填字段：{id, branch, zone, year, yearLabel, title:{zh,en}, subtitle:{zh,en}, institutionName, officialPage, license}`,
      `5. 跑通 npm run validate:archives && npm run build 后提交 PR。`,
    ].join('\n');
  }

  if (opts.taskType === 'translate') {
    const pack = (opts.sampleItems ?? []).slice(0, 5).map((item) => ({
      id: item.id,
      year: item.yearLabel || item.year,
      title: item.title,
      subtitle: item.subtitle,
      summaryZh: item.summaryZh,
      tags: item.tags ?? [],
      officialPage: item.officialPage,
    }));
    return [
      base,
      ``,
      `## 本次任务：展签翻译清洗`,
      `- 目标展区：${opts.branch}/${opts.zone}（${opts.zoneNameZh}）`,
      `- 任务目标：将下方英文或模板化展签翻译/润色为准确、克制、博物学风格的中文展签。`,
      `- 要求：title.zh 简洁有力（不留冗余括号后缀）；subtitle.zh 一句话点明历史地位；summaryZh 80~160 字讲清原理与意义；tags 保留 3~5 个中英文核心词。`,
      ``,
      `## 当前真实待处理数据包（${pack.length} 条）`,
      '```json',
      JSON.stringify(pack, null, 2),
      '```',
      ``,
      `请直接输出清洗后的完整 JSON 数组，并说明每条的修改要点，方便我提交到仓库。`,
    ].join('\n');
  }

  // curate
  const target = opts.targetArchive;
  const archivePath = target ? `archives/${target.branch}/${target.id}/` : `archives/${opts.branch}/<exhibit-id>/`;
  return [
    base,
    ``,
    `## 本次任务：精品馆藏精修（深度导览 / 交互组件）`,
    `- 目标藏品：${target ? `${target.title.zh}（${target.title.en}）` : `${opts.zoneNameZh} 代表藏品`}`,
    `- 藏品目录：${archivePath}`,
    `- 缺失内容：${target ? [!target.essayMarkdown && 'essay.md（深度中文导览）', !target.WidgetComponent && 'widget.tsx（交互组件）'].filter(Boolean).join(' + ') || '内容扩充润色' : 'essay.md / widget.tsx'}`,
    `- 认领人标识：${opts.contributorId || 'human-curator'}`,
    ``,
    `## 具体执行要求`,
    `1. 若撰写 essay.md：用 Markdown 编写 600~1200 字深度中文导览，包含「历史背景」「核心技术/科学原理」「为何改变世界」「馆藏出处与延伸阅读」，文风严谨优雅。`,
    `2. 若补充互动仿真：优先检索并实测可嵌入（HTTPS + HTTP 200 + 无 X-Frame-Options 拦截）的权威现成仿真写入 archive.json 的 links.embedUrl / links.model3d。`,
    `3. 【旗舰模型准入限制】仅限 Google (Gemini) / OpenAI / Anthropic 旗舰模型可编写 widget.tsx（导出 \`export default function Widget({ archive }: { archive: ResolvedArchive })\`）；非旗舰/本地小模型严禁自研 widget.tsx 模拟，只做外部现成资源搜集或 essay.md。`,
    `4. 在 ${archivePath}archive.json 的 contributors 数组中添加 "${opts.contributorId || 'your-github-id'}" 以便自动核算 XP。`,
    `5. 跑通 npm run validate:archives && npm run build 后提交 PR（注：纯爬虫 ingest/ 免审自动合并；提交 archives/ 与 widget.tsx 需人工审核）。`,
  ].join('\n');
}

/**
 * 判断一条分片展品是否需要中文展签翻译/清洗。
 */
export function needsTranslationCleaning(item: ShardItemSummary): boolean {
  const zh = item.title?.zh ?? '';
  const en = item.title?.en ?? '';
  const summary = item.summaryZh ?? '';
  if (!zh.trim()) return true;
  if (zh === en) return true;
  if (zh.includes('（NASA 3D 模型）')) return true;
  if (/[A-Za-z]{4,}/.test(zh) && !/[\u4e00-\u9fa5]{2,}/.test(zh)) return true;
  if (summary.includes('收录自 NASA 官方 3D Resources 开放馆藏的')) return true;
  if (summary.trim().length < 24) return true;
  return false;
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
