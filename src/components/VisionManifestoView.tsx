import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  GitPullRequest,
  Globe,
  Landmark,
  Layers,
  Microscope,
  ShieldCheck,
  Sparkles,
  Terminal,
  UserCheck,
  Zap,
} from 'lucide-react';
import { SCIENCE_BRANCHES, type CatalogShardManifest } from '../types/archive';
import { PLUGGABLE_ZONES } from '../lib/museumRegistry';

interface VisionManifestoViewProps {
  shardManifest: CatalogShardManifest | null;
  totalArchiveCount: number;
  museumCount: number;
  replicaCount: number;
  repoUrl: string;
  onOpenStudio: () => void;
  onOpenLobby: () => void;
  onOpenMuseums: () => void;
}

type TierId = 'l1' | 'l2' | 'l3';

interface ModelTierSpec {
  id: TierId;
  badge: string;
  title: string;
  subtitle: string;
  suitableModels: string;
  capabilityFocus: string[];
  museumTaskMapping: string;
  benchmarkMetric: string;
  samplePromptHint: string;
}

const MODEL_TIERS: ModelTierSpec[] = [
  {
    id: 'l1',
    badge: 'L1 · 轻量批处理档',
    title: '数据采集与扩库（Ingest）',
    subtitle: '把本地小模型或 Flash 溢流额度变成高吞吐策展助手',
    suitableModels: '本地部署 4B–9B 量化模型 · Flash / Mini 溢流或免费额度',
    capabilityFocus: [
      '严格 JSON Schema 遵循与零格式漂移',
      '权威公开馆藏链接与馆藏编号（Accession）精确抽取',
      '去重键规范化与展区自动归类',
    ],
    museumTaskMapping: '对应策展台「任务一：数据采集（扩库）」——补全 28 个展区缺口',
    benchmarkMetric: '考察指标：Schema 合规率、来源链接真实性、去重命中率',
    samplePromptHint:
      '适合作为小模型的“真实世界工具调用与结构化输出”试炼题：要求模型从 Smithsonian / NASA / Wikidata 抽取合规条目并自检去重。',
  },
  {
    id: 'l2',
    badge: 'L2 · 语义精修档',
    title: '翻译清洗与科普重构（Translate & Clean）',
    subtitle: '检验模型在科技史语境下的双语精度与可读性',
    suitableModels: '中等推理模型 · 多语种均衡模型 · 轻量 Agent 工作流',
    capabilityFocus: [
      '消除“机翻腔”与英文残留，统一科技史专有名词译名',
      '将冰冷的博物馆编目字段改写为有温度的中文展签',
      '区分已核验史实与推测性描述，严禁编造年份与原理',
    ],
    museumTaskMapping: '对应策展台「任务二：翻译清洗（修草稿）」——修复英文残留与机翻词条',
    benchmarkMetric: '考察指标：术语准确率、中文科普可读性、事实零幻觉率',
    samplePromptHint:
      '适合评测模型“去机翻化”和“科技史语境理解”能力：同一批半成品英文档案，不同模型改写后的可读性高下立判。',
  },
  {
    id: 'l3',
    badge: 'L3 · 深度策展档',
    title: '旗舰精编、长卷叙事与数字复刻（Curate）',
    subtitle: '挑战长上下文综合推理、跨馆史料互证与交互原型设计',
    suitableModels: '旗舰推理模型 · 多步检索与深度研究（Deep Research）Agent',
    capabilityFocus: [
      '跨馆藏多源互证（如对比 NASA、Science Museum 与原始论文）',
      '撰写有历史纵深感的 Scrollytelling 专题演进长卷',
      '构建可运行的算法复刻或物理原理交互演示说明',
    ],
    museumTaskMapping: '对应策展台「任务三：旗舰精编（写故事）」与数字复刻特区',
    benchmarkMetric: '考察指标：跨源互证严谨度、叙事结构完整性、技术脉络洞见',
    samplePromptHint:
      '适合用来做大模型能力展示或技术视频选题：看旗舰模型如何围绕一台仪器或算法，串联起跨越百年的科学演进史。',
  },
];

const PROVENANCE_SOURCES = [
  {
    name: 'Smithsonian Open Access',
    tier: '国家级大站',
    license: 'CC0 公共领域',
    url: 'https://www.si.edu/openaccess',
    scope: '美国史密森尼学会（NASM 航空航天馆、NMAH 美国历史馆等）百万级官方开放藏品与编目数据',
  },
  {
    name: 'Science Museum Group (UK)',
    tier: '国家级大站',
    license: 'CC-BY 开放授权',
    url: 'https://collection.sciencemuseumgroup.org.uk/',
    scope: '英国科学博物馆集团官方开放 API：工业革命蒸汽机、经典科学仪器、早期计算机与医学史实物',
  },
  {
    name: 'NASA Image & Video Library',
    tier: '国际权威机构',
    license: 'Public Domain',
    url: 'https://images.nasa.gov/',
    scope: '美国国家航空航天局一手公开档案：阿波罗登月、深空探测器、哈勃/韦伯望远镜影像与元数据',
  },
  {
    name: 'Wellcome Collection & GBIF',
    tier: '国际科研开源大站',
    license: 'CC0 / CC-BY',
    url: 'https://wellcomecollection.org/works',
    scope: '惠康医学史馆藏与全球生物多样性信息网络（GBIF）开放科学标本库，学术级可追溯来源',
  },
  {
    name: 'Wikidata & Wikimedia Commons',
    tier: '全球开源知识基座',
    license: 'CC0 / CC-BY-SA',
    url: 'https://www.wikidata.org/',
    scope: '全球学者与维基媒体共同维护的结构化实体知识图谱与公有领域高清图集',
  },
  {
    name: 'The Met · Cleveland · CHM · Nobel',
    tier: '国际名馆开放门户',
    license: 'CC0 / 公开档案',
    url: 'https://www.metmuseum.org/about-the-met/policies-and-documents/open-access',
    scope: '大都会/克利夫兰开放藏品、计算机历史博物馆（CHM）与诺贝尔奖官方科学里程碑档案',
  },
];

export function VisionManifestoView({
  shardManifest,
  totalArchiveCount,
  museumCount,
  replicaCount,
  repoUrl,
  onOpenStudio,
  onOpenLobby,
  onOpenMuseums,
}: VisionManifestoViewProps) {
  const [activeTier, setActiveTier] = useState<TierId>('l1');
  const currentTier = MODEL_TIERS.find((t) => t.id === activeTier) ?? MODEL_TIERS[0];
  const totalCount = shardManifest?.totalCount ?? totalArchiveCount;

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="editorial-shell vision-shell">
      {/* 1. 百科词条式题头 + 右侧馆藏信息框 (Infobox) */}
      <section className="vision-hero">
        <div className="vision-hero-copy">
          <span className="kicker">
            <Sparkles size={13} />
            ENCYCLOPEDIA · AI BENCHMARK · HUMAN CURATION
          </span>
          <h2 className="vision-headline serif">
            用人类文明的真实馆藏，试炼你的 AI；
            <br />
            用人类最珍贵的判断力，守护共同记忆。
          </h2>
          <p className="vision-lead">
            这是一座<strong>开源众包</strong>的人类科技与算法文化遗产博物馆。所有展品数据均溯自全球权威博物馆与公开档案库。
            底层采用<strong>「开源爬虫跑链接 + 脚本去重（0 Token）+ AI 只做高价值精编」</strong>的极简架构，几乎不耗算力、大幅减少 Token 浪费；
            你可以把这里的真实缺口当作<strong>测试 AI 模型能力的实战选题</strong>，而最终的史料核验与审美把关，诚邀<strong>人类专家</strong>亲自审阅定稿。
          </p>

          <div className="vision-cta-row">
            <button type="button" className="btn-primary" onClick={onOpenStudio}>
              <Bot size={15} />
              去策展台领 AI 分档任务
              <ArrowRight size={14} />
            </button>
            <a
              className="btn-secondary"
              href={`${repoUrl}/pulls`}
              target="_blank"
              rel="noreferrer"
            >
              <GitPullRequest size={15} />
              人类专家审阅 PR 入口
              <ExternalLink size={13} />
            </a>
            <button type="button" className="icon-btn" onClick={onOpenLobby}>
              <Landmark size={14} />
              先逛逛展厅
            </button>
          </div>
        </div>

        {/* 右侧 Wiki 风格信息框 (Infobox) */}
        <aside className="wiki-infobox" aria-label="博物馆档案信息框">
          <div className="wiki-infobox-header">
            <span>人类科技与算法文化遗产博物馆</span>
            <span className="mono">INFOBOX · FACT SHEET</span>
          </div>
          <dl className="wiki-infobox-rows">
            <div className="wiki-infobox-row">
              <dt>馆藏总量</dt>
              <dd><strong>{totalCount.toLocaleString()}</strong> 件分片档案</dd>
            </div>
            <div className="wiki-infobox-row">
              <dt>馆区结构</dt>
              <dd>{SCIENCE_BRANCHES.length} 大科学分支 · {PLUGGABLE_ZONES.length} 个展区</dd>
            </div>
            <div className="wiki-infobox-row">
              <dt>实体馆志</dt>
              <dd>{museumCount} 家权威机构 · {replicaCount} 项数字复刻</dd>
            </div>
            <div className="wiki-infobox-row">
              <dt>信息来源</dt>
              <dd>100% 开源协议 · 国际大站一手直采</dd>
            </div>
            <div className="wiki-infobox-row">
              <dt>算力架构</dt>
              <dd>开源爬虫 0 Token + 脚本去重 + 轻量精编</dd>
            </div>
            <div className="wiki-infobox-row">
              <dt>协作模式</dt>
              <dd>AI 分档试炼 + 人类专家 PR 审阅</dd>
            </div>
          </dl>
        </aside>
      </section>

      {/* Wiki 式紧凑目录条 (Contents) */}
      <nav className="wiki-toc" aria-label="页面目录">
        <span className="mono wiki-toc-title">目录 · CONTENTS</span>
        <div className="wiki-toc-links">
          <button type="button" className="wiki-toc-link" onClick={() => scrollToSection('vision-provenance')}>
            <span className="mono">1</span> 开源大站信息来源
          </button>
          <button type="button" className="wiki-toc-link" onClick={() => scrollToSection('vision-architecture')}>
            <span className="mono">2</span> 极省 Token 与低算力原理
          </button>
          <button type="button" className="wiki-toc-link" onClick={() => scrollToSection('vision-tiers')}>
            <span className="mono">3</span> AI 分档任务试炼
          </button>
          <button type="button" className="wiki-toc-link" onClick={() => scrollToSection('vision-experts')}>
            <span className="mono">4</span> 致人类专家审阅者
          </button>
        </div>
      </nav>

      {/* 2. 众包博物馆与权威信息来源 · CROWDSOURCED & PROVENANCE */}
      <section id="vision-provenance" className="vision-section">
        <div className="section-head">
          <div>
            <div className="mono vision-kicker-line">
              <Database size={13} />
              100% OPEN ACCESS · 开源协议 · 国际大站一手直采
            </div>
            <h2>信息来源全开源、全大站：拒绝二手搬运，每一件都权威可靠</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onOpenMuseums}>
            <Globe size={14} />
            查看实体博物馆志
          </button>
        </div>

        <div className="vision-two-col">
          <div className="vision-editorial-card">
            <h3>
              <Layers size={17} /> 开源大站一手直采，而不是野鸡二手拼凑
            </h3>
            <p>
              AI 时代最怕“垃圾进、垃圾出”。本站<strong>严格限定只从全球国家级博物馆、权威科研机构与开放知识基座的一手开放 API 采集</strong>，
              全部采用 CC0 / CC-BY / Public Domain 等开源开放协议，所有代码、分片索引与出处链接均在 GitHub 公开可查。
            </p>
            <ul className="vision-bullet-list">
              <li>
                <CheckCircle2 size={15} />
                <span>
                  <strong>100% 开源开放协议</strong>：仅收录 CC0、CC-BY、Public Domain 等明确开放授权的一手馆藏，版权清晰无隐患。
                </span>
              </li>
              <li>
                <CheckCircle2 size={15} />
                <span>
                  <strong>国际大站权威背书</strong>：全部数据直连 Smithsonian、NASA、英国科学博物馆、Wellcome、GBIF、Wikidata 等顶级机构。
                </span>
              </li>
              <li>
                <CheckCircle2 size={15} />
                <span>
                  <strong>强制原始链接核验</strong>：没有官方馆藏 URL 与去重校验的条目无法通过自动化 CI，彻底杜绝无出处编造。
                </span>
              </li>
            </ul>
          </div>

          <div className="vision-provenance-grid">
            {PROVENANCE_SOURCES.map((src) => (
              <div key={src.name} className="vision-source-card">
                <div className="vision-source-top">
                  <strong>{src.name}</strong>
                  <span className="tag-badge">{src.license}</span>
                </div>
                <p>{src.scope}</p>
                <a
                  className="mono"
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: 11, color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}
                >
                  {src.tier} · 官方开放门户 <ExternalLink size={11} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5 极省 Token 与低算力架构原理 · LOW-TOKEN DETERMINISTIC PIPELINE */}
      <section id="vision-architecture" className="vision-section">
        <div className="section-head">
          <div>
            <div className="mono vision-kicker-line">
              <Zap size={13} />
              LOW-TOKEN &amp; LOW-COMPUTE ARCHITECTURE · 拒绝算力与 Token 浪费
            </div>
            <h2>原理揭秘：为什么做这个项目几乎不耗算力、Token 消耗极少？</h2>
          </div>
          <a
            className="icon-btn"
            href={`${repoUrl}/tree/main/scripts/ingest`}
            target="_blank"
            rel="noreferrer"
          >
            <Terminal size={14} />
            查看开源爬虫套件 (scripts/ingest)
            <ExternalLink size={12} />
          </a>
        </div>

        <div className="vision-pipeline-grid">
          <div className="vision-pipeline-step">
            <div className="vision-step-head">
              <span className="mono vision-step-num">01</span>
              <span className="tag-badge claim-done">0 Token · 开源爬虫跑链接</span>
            </div>
            <h3>确定性爬虫直连官方开放 API</h3>
            <p>
              我们已将针对 Smithsonian、Science Museum UK、NASA、Wikidata、Wellcome 与 GBIF 的抓取脚本全部开源在{' '}
              <code>scripts/ingest/</code>。无需让大模型反复“上网瞎搜”消耗上下文，普通笔记本跑一条命令即可批量抓回原始元数据与官方出处链接。
            </p>
          </div>

          <div className="vision-pipeline-step">
            <div className="vision-step-head">
              <span className="mono vision-step-num">02</span>
              <span className="tag-badge claim-done">0 Token · 纯脚本清洗分片</span>
            </div>
            <h3>本地自动去重与分片建库</h3>
            <p>
              <code>reconcile.mjs</code> 与 <code>build-shards.mjs</code> 通过 URL、馆藏编号、标题年份三层键自动去重并切分静态 JSON，
              全程纯确定性代码运行，不占用 GPU 算力，也不会因模型幻觉弄丢或篡改原始编号。
            </p>
          </div>

          <div className="vision-pipeline-step">
            <div className="vision-step-head">
              <span className="mono vision-step-num">03</span>
              <span className="tag-badge">极少 Token · 只做高价值精编</span>
            </div>
            <h3>把 Token 留给真正需要智能的 10%</h3>
            <p>
              只有结构化之后的精简文本才需要交给 AI（本地小模型 / Flash 溢流额度即可胜任基础翻译与字段补全，旗舰模型专攻长卷叙事），
              彻底告别动辄数万 Token 的无效网页抓取浪费。
            </p>
          </div>
        </div>
      </section>

      {/* 3. AI 能力试炼场与分档任务阶梯 · TIERED AI BENCHMARK */}
      <section id="vision-tiers" className="vision-section">
        <div className="section-head">
          <div>
            <div className="mono vision-kicker-line">
              <Cpu size={13} />
              REAL-WORLD MODEL BENCHMARK · 把你的模型放到真实馆藏里测一测
            </div>
            <h2>分档任务设计：从本地小模型到旗舰推理模型</h2>
          </div>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            与其用脱离现实的玩具跑分，不如用真实展区缺口作为测评选题
          </span>
        </div>

        <div className="vision-tier-tabs" role="tablist" aria-label="AI 任务分档阶梯">
          {MODEL_TIERS.map((tier) => {
            const active = tier.id === activeTier;
            return (
              <button
                key={tier.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`vision-tier-tab ${active ? 'active' : ''}`}
                onClick={() => setActiveTier(tier.id)}
              >
                <span className="mono vision-tier-badge">{tier.badge}</span>
                <strong>{tier.title}</strong>
                <span className="vision-tier-models">{tier.suitableModels}</span>
              </button>
            );
          })}
        </div>

        <div className="vision-tier-panel">
          <div className="vision-tier-panel-main">
            <div className="mono" style={{ fontSize: 12, color: 'var(--accent)', marginBottom: 6 }}>
              {currentTier.badge} · {currentTier.suitableModels}
            </div>
            <h3>{currentTier.subtitle}</h3>
            <p className="vision-tier-hint">{currentTier.samplePromptHint}</p>

            <ul className="vision-bullet-list">
              {currentTier.capabilityFocus.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={15} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="vision-tier-panel-side">
            <div className="vision-tier-meta-box">
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                对应工作台任务
              </span>
              <strong>{currentTier.museumTaskMapping}</strong>
            </div>
            <div className="vision-tier-meta-box">
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                评测观察维度
              </span>
              <strong>{currentTier.benchmarkMetric}</strong>
            </div>
            <button type="button" className="btn-primary" onClick={onOpenStudio}>
              <Bot size={15} />
              去策展台领取此档任务
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* 4. 致人类专家与专业审阅者 · HUMAN EDGE MANIFESTO */}
      <section id="vision-experts" className="vision-manifesto-banner">
        <div className="vision-manifesto-head">
          <span className="kicker">
            <UserCheck size={13} />
            CALL FOR HUMAN EXPERTS · 致各领域专业人士
          </span>
          <h2>
            AI 可以批量搬运知识，但人类拥有 AI 时代最宝贵的能力
          </h2>
          <p>
            当模型越来越擅长生成流畅的文字，真正稀缺的反而是<strong>对真实的敬畏、跨学科的洞察、以及决定“什么值得被人类铭记”的策展品味</strong>。
            我们诚挚邀请科研工作者、一线工程师、科技史学者、博物馆策展人与科普作者加入人类审阅者行列：
          </p>
        </div>

        <div className="vision-pillars-grid">
          <div className="vision-pillar-card">
            <Microscope size={20} className="vision-pillar-icon" />
            <h3>科学严谨与反幻觉</h3>
            <p>
              核查 AI 采集与翻译中潜藏的年份错位、原理误读与“看起来很合理”的史料幻觉，守住科学博物馆的底线。
            </p>
          </div>
          <div className="vision-pillar-card">
            <Award size={20} className="vision-pillar-icon" />
            <h3>审美判断与策展品味</h3>
            <p>
              在浩如烟海的仪器与算法中，挑选真正改变文明走向的里程碑，把零散参数编织成打动人心的叙事。
            </p>
          </div>
          <div className="vision-pillar-card">
            <ShieldCheck size={20} className="vision-pillar-icon" />
            <h3>构建人类文明的共同记忆</h3>
            <p>
              每一次 PR Review、每一条术语订正，都在为后人留下一份开放、可验证、不被商业围墙封闭的文明档案。
            </p>
          </div>
        </div>

        <div className="vision-manifesto-footer">
          <div className="vision-cta-row">
            <a
              className="btn-primary"
              href={`${repoUrl}/pulls`}
              target="_blank"
              rel="noreferrer"
            >
              <GitPullRequest size={15} />
              前往 GitHub 审阅待合入档案
              <ExternalLink size={13} />
            </a>
            <button type="button" className="btn-secondary" onClick={onOpenStudio}>
              <BookOpen size={15} />
              进入策展管理台（含 AI 接管指令）
            </button>
          </div>
          <span className="mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            所有审阅与合入贡献均会记录在博物馆贡献榜中
          </span>
        </div>
      </section>
    </main>
  );
}
