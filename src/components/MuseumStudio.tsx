import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  Database,
  Download,
  ExternalLink,
  FolderPlus,
  KeyRound,
  Layers,
  Lock,
  PenLine,
  Search,
  Send,
  Sparkles,
  Terminal,
  Trophy,
  User,
  Wrench,
} from 'lucide-react';
import humanGuideMd from '../../docs/HUMAN_GUIDE.md?raw';
import agentsProtocolMd from '../../AGENTS.md?raw';
import {
  type CatalogShardManifest,
  type DedupIndex,
  type RewardsLedger,
  type ScienceBranchId,
  type ShardItemSummary,
} from '../types/archive';
import {
  CLAIM_LOCKS,
  PLUGGABLE_BRANCHES,
  PLUGGABLE_ZONES,
  fetchDedupIndex,
  fetchRewardsLedger,
  fetchZoneShardItems,
  loadMuseumCatalog,
} from '../lib/museumRegistry';
import {
  TASK_CATEGORIES,
  type TaskCategoryId,
  buildTaskAiPrompt,
  downloadTextFile,
  needsTranslationCleaning,
} from '../lib/studioTasks';

interface MuseumStudioProps {
  shardManifest: CatalogShardManifest | null;
  repoUrl: string;
  onOpenVision?: () => void;
}

type MainTab = 'zones' | 'rewards';
type ToolboxTab = 'dedup' | 'crawlers' | 'claims' | 'github';
type ExecChannel = 'human' | 'ai';

function normalizeUrlClient(raw: string): string {
  if (!raw.trim()) return '';
  try {
    const u = new URL(raw.trim());
    u.hash = '';
    for (const p of ['utm_source', 'utm_medium', 'utm_campaign', 'ref', 'fbclid']) {
      u.searchParams.delete(p);
    }
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = u.pathname.replace(/\/+$/, '') || '/';
    const search = u.searchParams.toString();
    return `${host}${pathname}${search ? '?' + search : ''}`;
  } catch {
    return raw.trim().toLowerCase().replace(/\/+$/, '');
  }
}

function normalizeAccessionClient(inst: string, acc: string): string {
  if (!acc.trim()) return '';
  const i = (inst || 'unknown').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const a = acc.trim().toUpperCase().replace(/\s+/g, '');
  return `${i}:${a}`;
}

function normalizeTitleYearClient(title: string, year: string | number | undefined): string {
  const t = title
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ' ')
    .trim();
  if (!t) return '';
  return `${t}::${year !== undefined && String(year).trim() ? String(year).trim() : 'na'}`;
}

const CLIENT_ZONE_RULES: { branch: ScienceBranchId; zone: string; keywords: string[] }[] = [
  { branch: 'aerospace', zone: 'early-aviation', keywords: ['wright', 'biplane', 'glider', 'propeller', 'airship', '航空', '飞机'] },
  { branch: 'aerospace', zone: 'rocketry-apollo', keywords: ['apollo', 'saturn', 'sputnik', 'lunar module', 'rocket', '火箭', '阿波罗'] },
  { branch: 'aerospace', zone: 'deep-space-probes', keywords: ['voyager', 'pioneer', 'cassini', 'juno', 'rover', 'perseverance', 'probe', '探测器', '火星车'] },
  { branch: 'aerospace', zone: 'orbital-observatories', keywords: ['hubble', 'jwst', 'james webb', 'space station', 'iss', 'space shuttle', '空间站', '望远镜'] },
  { branch: 'computing', zone: 'ancient-mechanical-calc', keywords: ['abacus', 'antikythera', 'pascaline', 'difference engine', '算盘', '差分机', '安提凯希拉'] },
  { branch: 'computing', zone: 'ciphers-turing', keywords: ['enigma', 'bombe', 'colossus', 'eniac', 'turing', 'cipher', '密码机'] },
  { branch: 'computing', zone: 'silicon-supercomputing', keywords: ['transistor', 'cray', 'agc', 'mainframe', 'microprocessor', '晶体管', '超算'] },
  { branch: 'computing', zone: 'personal-computing-retro', keywords: ['altair', 'apple ii', 'macintosh', 'xerox alto', 'game boy', '个人电脑'] },
  { branch: 'instruments', zone: 'optics-astronomy', keywords: ['astrolabe', 'armillary', 'microscope', 'orrery', '星盘', '显微镜'] },
  { branch: 'instruments', zone: 'electromagnetism-nuclear', keywords: ['faraday', 'cyclotron', 'lhc', 'cern', 'geiger', 'particle', '对撞机'] },
  { branch: 'instruments', zone: 'horology-navigation', keywords: ['chronometer', 'sextant', 'sundial', 'theodolite', 'compass', '时计', '六分仪'] },
  { branch: 'industrial', zone: 'print-mechanics-power', keywords: ['gutenberg', 'steam engine', 'watt', 'loom', '印刷', '蒸汽机', '织机'] },
  { branch: 'industrial', zone: 'telegraph-wireless', keywords: ['telegraph', 'morse', 'telephone', 'marconi', 'radio', '电报', '无线电'] },
  { branch: 'industrial', zone: 'materials-metallurgy', keywords: ['bronze', 'porcelain', 'ceramic', 'kiln', 'metallurgy', '青铜', '瓷器'] },
  { branch: 'bioscience', zone: 'earth-paleontology', keywords: ['fossil', 'trilobite', 'seismoscope', 'submersible', '化石', '地动仪'] },
  { branch: 'bioscience', zone: 'medical-genetics', keywords: ['pasteur', 'x-ray', 'dna', 'mri', 'vaccine', 'stethoscope', '基因'] },
];

function classifyClient(item: Record<string, unknown>): {
  branch: ScienceBranchId;
  zone: string;
  confidence: 'high' | 'medium' | 'low';
  matched: string[];
} {
  const titleObj = item.title as { en?: string; zh?: string } | undefined;
  const subObj = item.subtitle as { en?: string; zh?: string } | undefined;
  const text = [
    titleObj?.en,
    titleObj?.zh,
    subObj?.en,
    subObj?.zh,
    item.summaryZh as string | undefined,
    ...(Array.isArray(item.tags) ? (item.tags as string[]) : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  let best: { branch: ScienceBranchId; zone: string; score: number; matched: string[] } | null = null;
  for (const r of CLIENT_ZONE_RULES) {
    const matched = r.keywords.filter((k) => text.includes(k));
    if (matched.length > 0 && (!best || matched.length > best.score)) {
      best = { branch: r.branch, zone: r.zone, score: matched.length, matched };
    }
  }
  if (!best) {
    return { branch: 'instruments', zone: 'optics-astronomy', confidence: 'low', matched: [] };
  }
  return {
    branch: best.branch,
    zone: best.zone,
    confidence: best.score >= 2 ? 'high' : 'medium',
    matched: best.matched,
  };
}

const SAMPLE_BATCH_JSON = JSON.stringify(
  [
    {
      id: 'apollo-11-lunar-module',
      title: { en: 'Apollo 11 Lunar Module Eagle', zh: '阿波罗11号登月舱' },
      year: 1969,
      officialPage: 'https://airandspace.si.edu/collection-objects/lunar-module-2-apollo/nasm_A19711598000',
    },
    {
      id: 'jwst-gold-mirror-segment-demo',
      title: { en: 'JWST Beryllium Gold Mirror Segment', zh: '韦伯望远镜镀金铍镜片' },
      year: 2021,
      officialPage: 'https://science.nasa.gov/mission/webb/mirror-demo-unique',
      license: 'Public Domain',
      tags: ['jwst', 'telescope', 'mirror'],
    },
    {
      id: 'enigmatic-brass-cylinder-sample',
      title: { en: 'Unlabeled Brass Cylinder', zh: '未标明用途的黄铜圆筒' },
      year: 1880,
      officialPage: 'https://example.org/museum/object/9991880',
      license: 'CC0',
    },
  ],
  null,
  2
);

const CRAWLER_PRESETS = [
  {
    id: 'smithsonian',
    label: 'Smithsonian Open Access (CC0)',
    script: 'scripts/ingest/smithsonian.mjs',
    defaultBranch: 'aerospace' as ScienceBranchId,
    defaultZone: 'rocketry-apollo',
    defaultQuery: 'unit_code:NASM AND (Apollo OR Saturn OR Rocket) AND online_media_type:Images',
    envHint: '可选环境变量 SMITHSONIAN_API_KEY（默认使用 DEMO_KEY）',
  },
  {
    id: 'smg-uk',
    label: 'Science Museum Group UK',
    script: 'scripts/ingest/smg-uk.mjs',
    defaultBranch: 'computing' as ScienceBranchId,
    defaultZone: 'ancient-mechanical-calc',
    defaultQuery: 'calculator,abacus,slide rule,astrolabe',
    envHint: '无需 API Key；支持 --mode computing / --mode medical',
  },
  {
    id: 'wellcome',
    label: 'Wellcome Collection (开放医学档案)',
    script: 'scripts/ingest/wellcome.mjs',
    defaultBranch: 'bioscience' as ScienceBranchId,
    defaultZone: 'medical-genetics',
    defaultQuery: 'microscope,x-ray,vaccine,genetics',
    envHint: '无需 API Key；自动过滤 CC0 / PDM / CC-BY',
  },
  {
    id: 'met-cleveland',
    label: 'The Met + Cleveland Museum (CC0)',
    script: 'scripts/ingest/met-cleveland.mjs',
    defaultBranch: 'industrial' as ScienceBranchId,
    defaultZone: 'materials-metallurgy',
    defaultQuery: 'bronze,porcelain,ceramic,iron,astrolabe',
    envHint: '无需 API Key；双馆 CC0 并发采样',
  },
  {
    id: 'wikidata',
    label: 'Wikidata SPARQL 跨库知识图谱',
    script: 'scripts/ingest/wikidata.mjs',
    defaultBranch: 'computing' as ScienceBranchId,
    defaultZone: 'ancient-mechanical-calc',
    defaultQuery: '',
    envHint: '无需 API Key；自动携带 wikidataQid 与中英文标签',
  },
];

interface TranslationDraft {
  id: string;
  enTitle: string;
  enSubtitle: string;
  officialPage: string;
  zhTitle: string;
  zhSubtitle: string;
  summaryZh: string;
  tagsText: string;
}

export function MuseumStudio({ shardManifest, repoUrl, onOpenVision }: MuseumStudioProps) {
  const [mainTab, setMainTab] = useState<MainTab>('zones');
  const [branchFilter, setBranchFilter] = useState<'all' | ScienceBranchId>('all');
  const [skillFilter, setSkillFilter] = useState<'all' | TaskCategoryId>('all');
  const [selectedZoneKey, setSelectedZoneKey] = useState<string | null>(null);
  const [dedupIndex, setDedupIndex] = useState<DedupIndex | null>(null);
  const [rewards, setRewards] = useState<RewardsLedger | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Selected task & dual-channel execution panel state
  const [activeTaskType, setActiveTaskType] = useState<TaskCategoryId>('ingest');
  const [execChannel, setExecChannel] = useState<ExecChannel>('human');
  const [taskBranch, setTaskBranch] = useState<ScienceBranchId>('bioscience');
  const [taskZone, setTaskZone] = useState<string>('earth-paleontology');
  const execPanelRef = useRef<HTMLDivElement | null>(null);

  // Real shard items for translation cleaning
  const [zoneItems, setZoneItems] = useState<ShardItemSummary[]>([]);
  const [loadingZoneItems, setLoadingZoneItems] = useState(false);
  const [translationDrafts, setTranslationDrafts] = useState<TranslationDraft[]>([]);

  // Human ingest form state
  const [ingestTitleZh, setIngestTitleZh] = useState('');
  const [ingestTitleEn, setIngestTitleEn] = useState('');
  const [ingestYear, setIngestYear] = useState('');
  const [ingestInstitution, setIngestInstitution] = useState('');
  const [ingestOfficialPage, setIngestOfficialPage] = useState('');
  const [ingestSummaryZh, setIngestSummaryZh] = useState('');

  // Human curation (essay.md) form state
  const catalogArchives = useMemo(() => loadMuseumCatalog().archives, []);
  const [curateArchiveId, setCurateArchiveId] = useState<string>('');
  const [essayDraft, setEssayDraft] = useState<string>('');

  // Collapsible Developer / AI Toolbox state
  const [toolboxOpen, setToolboxOpen] = useState<boolean>(false);
  const [toolboxTab, setToolboxTab] = useState<ToolboxTab>('dedup');
  const toolboxRef = useRef<HTMLElement | null>(null);
  const [guideMode, setGuideMode] = useState<'crawlers' | 'ai' | 'human'>('crawlers');

  // Crawler wizard state
  const [crawlerId, setCrawlerId] = useState<string>('smithsonian');
  const [crawlerBranch, setCrawlerBranch] = useState<ScienceBranchId>('aerospace');
  const [crawlerZone, setCrawlerZone] = useState<string>('rocketry-apollo');
  const [crawlerQuery, setCrawlerQuery] = useState<string>(CRAWLER_PRESETS[0].defaultQuery);
  const [crawlerLimit, setCrawlerLimit] = useState<number>(500);
  const [crawlerDryRun, setCrawlerDryRun] = useState<boolean>(false);

  // Dedup checker inputs
  const [chkId, setChkId] = useState('');
  const [chkUrl, setChkUrl] = useState('');
  const [chkInst, setChkInst] = useState('Smithsonian');
  const [chkAcc, setChkAcc] = useState('');
  const [chkQid, setChkQid] = useState('');
  const [chkTitle, setChkTitle] = useState('');
  const [chkYear, setChkYear] = useState('');

  // Batch auto-triage state
  const [batchRaw, setBatchRaw] = useState('');
  const [batchResult, setBatchResult] = useState<{
    conflicts: { id: string; reason: string }[];
    routed: Record<string, unknown>[];
    lowConfidence: Record<string, unknown>[];
  } | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);

  // Claim builder inputs (for Lv.3+ in toolbox)
  const [claimBranch, setClaimBranch] = useState<ScienceBranchId>('aerospace');
  const [claimZone, setClaimZone] = useState('rocketry-apollo');
  const [claimSource, setClaimSource] = useState('Smithsonian Open Access API');
  const [claimScope, setClaimScope] = useState('unit_code:NASM AND Apollo (CC0)');
  const [claimAssignee, setClaimAssignee] = useState('flash-agent-01');
  const [claimAssigneeType, setClaimAssigneeType] = useState<'human' | 'agent'>('agent');
  const [claimTarget, setClaimTarget] = useState(1000);

  // Curator identity & Lv.3 permission gate
  const [activeCuratorId, setActiveCuratorId] = useState<string>('COVID-19godie');

  // New pluggable branch/zone builders (Lv.3+ in toolbox)
  const [showNewBranch, setShowNewBranch] = useState(false);
  const [nbId, setNbId] = useState('');
  const [nbCode, setNbCode] = useState('ARCH');
  const [nbZh, setNbZh] = useState('');
  const [nbEn, setNbEn] = useState('');
  const [nbAccent, setNbAccent] = useState('#0369a1');
  const [nbTaglineZh, setNbTaglineZh] = useState('');

  const [showNewZone, setShowNewZone] = useState(false);
  const [nzBranch, setNzBranch] = useState<ScienceBranchId>('computing');
  const [nzId, setNzId] = useState('');
  const [nzZh, setNzZh] = useState('');
  const [nzEn, setNzEn] = useState('');
  const [nzEra, setNzEra] = useState('1950–Present');
  const [nzTarget, setNzTarget] = useState(1500);
  const [nzDesc, setNzDesc] = useState('');

  // Optional GitHub PAT (sessionStorage only)
  const [ghToken, setGhToken] = useState(() => sessionStorage.getItem('cm_gh_pat') || '');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghStatus, setGhStatus] = useState<string | null>(null);

  useEffect(() => {
    fetchDedupIndex().then((idx) => {
      if (idx) setDedupIndex(idx);
    });
    fetchRewardsLedger().then((r) => {
      if (r) setRewards(r);
    });
  }, []);

  const currentCurator = useMemo(() => {
    const found = rewards?.curators.find((c) => c.id === activeCuratorId);
    if (found) return found;
    return {
      id: activeCuratorId || 'guest',
      kind: 'human' as const,
      curationXp: 0,
      ingestXp: 0,
      totalXp: 0,
      level: 1,
      rankTitle: '见习馆员',
      nextLevelXp: 120,
      archivesCount: 0,
      essaysCount: 0,
      widgetsCount: 0,
      curationsCount: 0,
      ingestedItemsCount: 0,
      claimsCompleted: 0,
      badges: ['见习访客'],
    };
  }, [rewards, activeCuratorId]);

  const isAdvancedUnlocked = currentCurator.level >= 3;
  const xpToLv3 = Math.max(0, 350 - currentCurator.totalXp);

  const zoneCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const z of shardManifest?.zones ?? []) {
      map.set(`${z.branch}/${z.zone}`, z.count);
    }
    return map;
  }, [shardManifest]);

  const totalTarget = useMemo(
    () => PLUGGABLE_ZONES.reduce((acc, z) => acc + (z.targetCount ?? 1000), 0),
    []
  );

  // Sorted zones by gap descending, with per-zone 3-task gap counts
  const zonesWithGap = useMemo(() => {
    return [...PLUGGABLE_ZONES].map((z) => {
      const current = zoneCounts.get(`${z.branch}/${z.id}`) ?? 0;
      const target = z.targetCount ?? 1000;
      const gap = Math.max(0, target - current);
      const pct = Math.min(100, Math.round((current / target) * 100));
      const zoneArchives = catalogArchives.filter(
        (a) => a.branch === z.branch && a.zone === z.id
      );
      const curateGap = zoneArchives.filter(
        (a) => !a.essayMarkdown || !a.WidgetComponent
      ).length;
      const cleanablePool = Math.max(0, current - zoneArchives.length);
      return { ...z, current, target, gap, pct, curateGap, cleanablePool };
    }).sort((a, b) => b.gap - a.gap);
  }, [zoneCounts, catalogArchives]);

  // Default to largest gap zone on initial manifest load
  useEffect(() => {
    if (zonesWithGap.length > 0 && shardManifest) {
      const top = zonesWithGap[0];
      setTaskBranch((prev) => prev || top.branch);
      setTaskZone((prev) => prev || top.id);
    }
  }, [shardManifest]); // eslint-disable-line react-hooks/exhaustive-deps

  const zonesForTaskBranch = useMemo(
    () => PLUGGABLE_ZONES.filter((z) => z.branch === taskBranch),
    [taskBranch]
  );

  useEffect(() => {
    if (zonesForTaskBranch.length > 0 && !zonesForTaskBranch.some((z) => z.id === taskZone)) {
      setTaskZone(zonesForTaskBranch[0].id);
    }
  }, [taskBranch, zonesForTaskBranch, taskZone]);

  const selectedZoneMeta = useMemo(
    () => zonesWithGap.find((z) => z.branch === taskBranch && z.id === taskZone) ?? zonesWithGap[0],
    [zonesWithGap, taskBranch, taskZone]
  );

  // Load real shard items whenever taskZone changes and panel is open (or translate selected)
  useEffect(() => {
    let cancelled = false;
    setLoadingZoneItems(true);
    fetchZoneShardItems(taskBranch, taskZone).then((items) => {
      if (cancelled) return;
      setLoadingZoneItems(false);
      const candidates = items.filter(needsTranslationCleaning);
      const picked = (candidates.length > 0 ? candidates : items).slice(0, 4);
      setZoneItems(picked);
      setTranslationDrafts(
        picked.map((item) => ({
          id: item.id,
          enTitle: item.title?.en ?? '',
          enSubtitle: item.subtitle?.en ?? '',
          officialPage: item.officialPage ?? '',
          zhTitle: item.title?.zh ?? '',
          zhSubtitle: item.subtitle?.zh ?? '',
          summaryZh: item.summaryZh ?? '',
          tagsText: (item.tags ?? []).join(', '),
        }))
      );
    });
    return () => {
      cancelled = true;
    };
  }, [taskBranch, taskZone]);

  // Flagship archives needing essay.md or widget.tsx
  const curateCandidates = useMemo(() => {
    const inZone = catalogArchives.filter((a) => a.branch === taskBranch && a.zone === taskZone);
    const inBranch = catalogArchives.filter((a) => a.branch === taskBranch);
    const pool = inZone.length > 0 ? inZone : inBranch.length > 0 ? inBranch : catalogArchives;
    return [...pool].sort((a, b) => {
      const scoreA = (a.essayMarkdown ? 0 : 2) + (a.WidgetComponent ? 0 : 1);
      const scoreB = (b.essayMarkdown ? 0 : 2) + (b.WidgetComponent ? 0 : 1);
      return scoreB - scoreA;
    });
  }, [catalogArchives, taskBranch, taskZone]);

  useEffect(() => {
    if (curateCandidates.length > 0 && !curateCandidates.some((a) => a.id === curateArchiveId)) {
      const first = curateCandidates[0];
      setCurateArchiveId(first.id);
      setEssayDraft(
        first.essayMarkdown ||
          `# ${first.title.zh}（${first.yearLabel || first.year}）\n\n## 历史背景\n\n## 核心原理与技术突破\n\n## 为何改变世界\n\n## 馆藏出处\n- 收藏机构：${first.institution?.name || ''}\n- 官方档案：${first.links?.officialPage || ''}\n`
      );
    }
  }, [curateCandidates, curateArchiveId]);

  const selectedCurateArchive = useMemo(
    () => curateCandidates.find((a) => a.id === curateArchiveId) ?? curateCandidates[0] ?? null,
    [curateCandidates, curateArchiveId]
  );

  // Split rewards into Human vs AI leaderboards
  const humanCurators = useMemo(
    () => (rewards?.curators ?? []).filter((c) => c.kind !== 'agent'),
    [rewards]
  );
  const aiCurators = useMemo(
    () => (rewards?.curators ?? []).filter((c) => c.kind === 'agent'),
    [rewards]
  );

  // Live AI prompt assembled from shared base + current task & real data
  const activeAiPrompt = useMemo(() => {
    if (!selectedZoneMeta) return '';
    const zoneClaims = CLAIM_LOCKS.filter(
      (c) => c.branch === selectedZoneMeta.branch && c.zone === selectedZoneMeta.id
    ).map((c) => ({
      assignee: c.assignee,
      source: c.source,
      scope: c.scope,
      status: c.status,
    }));
    return buildTaskAiPrompt({
      repoUrl,
      taskType: activeTaskType,
      branch: selectedZoneMeta.branch,
      zone: selectedZoneMeta.id,
      zoneNameZh: selectedZoneMeta.name.zh,
      zoneNameEn: selectedZoneMeta.name.en,
      currentCount: selectedZoneMeta.current,
      targetCount: selectedZoneMeta.target,
      recommendedSources: selectedZoneMeta.recommendedSources ?? [],
      contributorId: activeCuratorId,
      sampleItems: zoneItems,
      targetArchive: selectedCurateArchive,
      activeClaims: zoneClaims,
    });
  }, [repoUrl, activeTaskType, selectedZoneMeta, activeCuratorId, zoneItems, selectedCurateArchive]);

  const aiContextPayload = useMemo(() => {
    const openClaims = CLAIM_LOCKS.filter((c) => c.status === 'open').map((c) => ({
      id: c.id,
      branch: c.branch,
      zone: c.zone,
      source: c.source,
      targetItems: c.targetItems,
    }));
    return {
      studioRoute: '#/studio',
      activeTab: mainTab,
      activeTaskType,
      selectedZone: `${taskBranch}/${taskZone}`,
      totalZones: PLUGGABLE_ZONES.length,
      totalIndexed: shardManifest?.totalCount ?? 0,
      openClaims,
      topNeededZones: zonesWithGap.slice(0, 5).map((z) => ({
        branch: z.branch,
        zone: z.id,
        current: z.current,
        target: z.target,
        gap: z.gap,
      })),
      manifestUrl: './data/ai-agent-manifest.json',
      dedupIndexUrl: './data/dedup-index.json',
    };
  }, [mainTab, activeTaskType, taskBranch, taskZone, shardManifest, zonesWithGap]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const openTaskPanel = (type: TaskCategoryId, branch?: ScienceBranchId, zone?: string) => {
    const nextBranch = branch ?? taskBranch;
    const nextZone = zone ?? taskZone;
    setActiveTaskType(type);
    if (branch) setTaskBranch(branch);
    if (zone) setTaskZone(zone);
    setSelectedZoneKey(`${nextBranch}/${nextZone}`);
    setMainTab('zones');
    setTimeout(() => {
      execPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const openToolboxTool = (tool: ToolboxTab) => {
    setToolboxOpen(true);
    setToolboxTab(tool);
    setTimeout(() => {
      toolboxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const quickMatchBestZone = (skill: TaskCategoryId) => {
    const sorted = [...zonesWithGap].sort((a, b) => {
      if (skill === 'translate') return b.cleanablePool - a.cleanablePool || b.gap - a.gap;
      if (skill === 'curate') return b.curateGap - a.curateGap || b.gap - a.gap;
      return b.gap - a.gap;
    });
    const best = sorted[0];
    if (!best) return;
    setSkillFilter(skill);
    openTaskPanel(skill, best.branch, best.id);
  };

  // Human ingest JSON payload
  const humanIngestJson = useMemo(() => {
    const slug = (ingestTitleEn || ingestTitleZh || 'new-exhibit')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'new-exhibit';
    return JSON.stringify(
      [
        {
          id: `${taskZone}-${slug}`,
          branch: taskBranch,
          zone: taskZone,
          year: Number(ingestYear) || 1970,
          yearLabel: ingestYear || '1970',
          title: {
            zh: ingestTitleZh || '请填写中文展品名称',
            en: ingestTitleEn || 'English Exhibit Title',
          },
          subtitle: {
            zh: ingestSummaryZh.slice(0, 36) || '一句话中文副标题',
            en: ingestTitleEn || 'Exhibit subtitle',
          },
          institutionName: ingestInstitution || 'Smithsonian',
          officialPage: ingestOfficialPage || 'https://...',
          license: 'CC0',
          summaryZh: ingestSummaryZh || '请填写简明中文介绍。',
          contributors: [activeCuratorId || 'human-contributor'],
        },
      ],
      null,
      2
    );
  }, [taskBranch, taskZone, ingestTitleZh, ingestTitleEn, ingestYear, ingestInstitution, ingestOfficialPage, ingestSummaryZh, activeCuratorId]);

  const cleanedTranslationsJson = useMemo(() => {
    return JSON.stringify(
      translationDrafts.map((d) => ({
        id: d.id,
        branch: taskBranch,
        zone: taskZone,
        title: { zh: d.zhTitle.trim(), en: d.enTitle },
        subtitle: { zh: d.zhSubtitle.trim(), en: d.enSubtitle },
        summaryZh: d.summaryZh.trim(),
        tags: d.tagsText
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean),
        cleanedBy: activeCuratorId || 'human-contributor',
      })),
      null,
      2
    );
  }, [translationDrafts, taskBranch, taskZone, activeCuratorId]);

  // Single-item live dedup evaluation
  const dedupHits = useMemo(() => {
    if (!dedupIndex) return [];
    const hits: { field: string; value: string; existingId: string }[] = [];
    if (chkId.trim() && dedupIndex.ids[chkId.trim()]) {
      hits.push({ field: 'ID', value: chkId.trim(), existingId: dedupIndex.ids[chkId.trim()] });
    }
    const nu = normalizeUrlClient(chkUrl);
    if (nu && dedupIndex.urls[nu]) {
      hits.push({ field: 'URL 归一化', value: nu, existingId: dedupIndex.urls[nu] });
    }
    const na = normalizeAccessionClient(chkInst, chkAcc);
    if (na && dedupIndex.accessions[na]) {
      hits.push({ field: '机构馆藏号', value: na, existingId: dedupIndex.accessions[na] });
    }
    if (chkQid.trim() && dedupIndex.qids[chkQid.trim()]) {
      hits.push({ field: 'Wikidata QID', value: chkQid.trim(), existingId: dedupIndex.qids[chkQid.trim()] });
    }
    const nty = normalizeTitleYearClient(chkTitle, chkYear);
    if (nty && dedupIndex.titleYears[nty]) {
      hits.push({ field: '标题+年份哈希', value: nty, existingId: dedupIndex.titleYears[nty] });
    }
    return hits;
  }, [dedupIndex, chkId, chkUrl, chkInst, chkAcc, chkQid, chkTitle, chkYear]);

  const runBatchTriage = () => {
    setBatchError(null);
    try {
      const parsed = JSON.parse(batchRaw);
      if (!Array.isArray(parsed)) {
        setBatchError('请输入 JSON 数组（[...]）');
        return;
      }
      const idx = dedupIndex ?? { generatedAt: '', totalRecords: 0, ids: {}, urls: {}, accessions: {}, qids: {}, titleYears: {} };
      const conflicts: { id: string; reason: string }[] = [];
      const routed: Record<string, unknown>[] = [];
      const lowConfidence: Record<string, unknown>[] = [];
      const seenIds = new Set<string>();

      for (const rawItem of parsed) {
        const item = rawItem as Record<string, unknown>;
        const id = String(item.id || '');
        const nu = normalizeUrlClient(String(item.officialPage || ''));
        const na = normalizeAccessionClient(String(item.institutionName || ''), String(item.accessionNumber || ''));
        const qid = String(item.wikidataQid || '');
        const titleObj = item.title as { en?: string; zh?: string } | undefined;
        const nty = normalizeTitleYearClient(titleObj?.en || titleObj?.zh || '', item.year as number | undefined);

        let reason = '';
        if (id && (idx.ids[id] || seenIds.has(id))) reason = `ID 冲突 (${idx.ids[id] || id})`;
        else if (nu && idx.urls[nu]) reason = `URL 冲突 (${idx.urls[nu]})`;
        else if (na && idx.accessions[na]) reason = `馆藏号冲突 (${idx.accessions[na]})`;
        else if (qid && idx.qids[qid]) reason = `QID 冲突 (${idx.qids[qid]})`;
        else if (nty && idx.titleYears[nty]) reason = `标题+年份冲突 (${idx.titleYears[nty]})`;

        if (reason) {
          conflicts.push({ id: id || '(无ID)', reason });
          continue;
        }
        if (id) seenIds.add(id);

        const cls = classifyClient(item);
        const enriched = {
          ...item,
          branch: item.branch || cls.branch,
          zone: item.zone || cls.zone,
          _autoConfidence: cls.confidence,
          _matchedKeywords: cls.matched,
        };
        if (cls.confidence === 'low' && !item.zone) {
          lowConfidence.push(enriched);
        } else {
          routed.push(enriched);
        }
      }

      setBatchResult({ conflicts, routed, lowConfidence });
    } catch (e) {
      setBatchError(`JSON 解析失败: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const zonesForClaimBranch = useMemo(
    () => PLUGGABLE_ZONES.filter((z) => z.branch === claimBranch),
    [claimBranch]
  );

  useEffect(() => {
    if (zonesForClaimBranch.length > 0 && !zonesForClaimBranch.some((z) => z.id === claimZone)) {
      setClaimZone(zonesForClaimBranch[0].id);
    }
  }, [claimBranch, zonesForClaimBranch, claimZone]);

  const claimIdSlug = `${claimBranch}-${claimZone}-${claimSource
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24)
    .replace(/-+$/, '')}`;

  const claimPayload = useMemo(() => {
    const target = Number(claimTarget) || 500;
    const estXp = Math.min(target * 2, 400) + Math.round(Math.log10(Math.max(1, target)) * 60);
    const expires = new Date(Date.now() + 7 * 86400 * 1000).toISOString().slice(0, 10);
    return JSON.stringify(
      {
        id: claimIdSlug,
        branch: claimBranch,
        zone: claimZone,
        source: claimSource,
        scope: claimScope,
        status: 'claimed',
        assignee: claimAssignee,
        assigneeType: claimAssigneeType,
        targetItems: target,
        ingestedItems: 0,
        updatedAt: new Date().toISOString().slice(0, 10),
        expiresAt: expires,
        rewardXpEstimate: estXp,
        acceptanceCriteria: [
          'CC0 / Public Domain / 开源协议',
          '含有效 officialPage 与非空中文标题',
          '通过 reconcile.mjs 0-Token 查重且 validate:archives 0 错误',
        ],
      },
      null,
      2
    );
  }, [claimIdSlug, claimBranch, claimZone, claimSource, claimScope, claimAssignee, claimAssigneeType, claimTarget]);

  const newZonePayload = useMemo(
    () =>
      JSON.stringify(
        {
          id: nzId || 'new-zone-id',
          branch: nzBranch,
          order: 10,
          name: { zh: nzZh || '新展区中文名', en: nzEn || 'New Zone Name' },
          eraSpan: nzEra,
          targetCount: Number(nzTarget) || 1000,
          recommendedSources: ['Smithsonian', 'Science Museum Group UK', 'Wikidata'],
          description: nzDesc || '展区策展描述',
        },
        null,
        2
      ),
    [nzId, nzBranch, nzZh, nzEn, nzEra, nzTarget, nzDesc]
  );

  const newBranchPayload = useMemo(
    () =>
      JSON.stringify(
        {
          id: nbId || 'new-branch-id',
          code: (nbCode || 'NEW').toUpperCase(),
          order: PLUGGABLE_BRANCHES.length + 1,
          accent: nbAccent,
          name: { zh: nbZh || '新分馆中文名', en: nbEn || 'New Pavilion' },
          tagline: {
            zh: nbTaglineZh || '新分馆策展导语（通过 PR 审核合并后自动生效）',
            en: nbEn || 'New museum pavilion',
          },
        },
        null,
        2
      ),
    [nbId, nbCode, nbAccent, nbZh, nbEn, nbTaglineZh]
  );

  const commitViaGitHubApi = async (repoPath: string, content: string, message: string) => {
    if (!ghToken.trim()) {
      setGhStatus('请先展开底部「开发者 / AI 工具箱 → GitHub 直连」填入 Token，或使用「在 GitHub 提交 PR」按钮。');
      return;
    }
    setGhStatus(`正在提交 ${repoPath} 到 ${ghBranch}...`);
    try {
      const apiBase = `https://api.github.com/repos/COVID-19godie/cyber-museum/contents/${repoPath}`;
      let sha: string | undefined;
      const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(ghBranch)}`, {
        headers: { Authorization: `Bearer ${ghToken.trim()}` },
      });
      if (getRes.ok) {
        const existing = await getRes.json();
        sha = existing.sha;
      }
      const b64 = btoa(unescape(encodeURIComponent(content + '\n')));
      const putRes = await fetch(apiBase, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${ghToken.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          content: b64,
          branch: ghBranch,
          ...(sha ? { sha } : {}),
        }),
      });
      if (!putRes.ok) {
        const err = await putRes.json();
        setGhStatus(`提交失败 (${putRes.status}): ${err.message || '请检查 Token 权限'}`);
        return;
      }
      setGhStatus(`✓ 成功提交 ${repoPath} 到分支 ${ghBranch}！`);
    } catch (e) {
      setGhStatus(`网络错误: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const selectedCrawler = CRAWLER_PRESETS.find((c) => c.id === crawlerId) ?? CRAWLER_PRESETS[0];
  const crawlerZones = useMemo(
    () => PLUGGABLE_ZONES.filter((z) => z.branch === crawlerBranch),
    [crawlerBranch]
  );
  const crawlerCommandText = useMemo(() => {
    const rawFile = `ingest/raw-${selectedCrawler.id}-${crawlerZone}.json`;
    const sliceId = `${selectedCrawler.id}-${crawlerZone}`;
    const qFlag = crawlerQuery.trim() ? ` --query "${crawlerQuery.trim().replace(/"/g, '\\"')}"` : '';
    const dryFlag = crawlerDryRun ? ' --dry-run' : '';
    return [
      `# 1. 创建独立采集分支（仅写 ingest/ 与 claims/，与精品策展零冲突）`,
      `git checkout -b ingest/${sliceId}`,
      ``,
      `# 2. 运行开源博物馆采集器（自动预去重 + 礼貌限速）`,
      `node ${selectedCrawler.script} --branch ${crawlerBranch} --zone ${crawlerZone} --limit ${crawlerLimit}${qFlag} --out ${rawFile}${dryFlag}`,
      ``,
      ...(crawlerDryRun
        ? [`# 当前为 --dry-run 演练模式，确认条数后去掉 --dry-run 再执行下方入库命令：`]
        : [
            `# 3. 零 Token 查重与自动归类入库`,
            `node scripts/ingest/reconcile.mjs ${rawFile} --slice-id ${sliceId}`,
            `rm -f ${rawFile}`,
            ``,
            `# 4. 全库校验并提交 PR`,
            `npm run validate:archives`,
            `git add ingest/${sliceId}.json && git commit -m "ingest: add ${sliceId} batch"`,
          ]),
    ].join('\n');
  }, [selectedCrawler, crawlerBranch, crawlerZone, crawlerQuery, crawlerLimit, crawlerDryRun]);

  const filteredZones = useMemo(() => {
    const list = zonesWithGap.filter((z) => branchFilter === 'all' || z.branch === branchFilter);
    return [...list].sort((a, b) => {
      if (skillFilter === 'translate') {
        return b.cleanablePool - a.cleanablePool || b.gap - a.gap;
      }
      if (skillFilter === 'curate') {
        return b.curateGap - a.curateGap || b.gap - a.gap;
      }
      return b.gap - a.gap;
    });
  }, [zonesWithGap, branchFilter, skillFilter]);

  return (
    <main className="editorial-shell">
      <script
        id="museum-ai-context"
        type="application/json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aiContextPayload) }}
      />

      <header className="pavilion-header">
        <div>
          <span className="kicker">MUSEUM STUDIO · 共建工作台</span>
          <h2 className="pavilion-title">一起建设人类科技与算法博物馆</h2>
          <p className="pavilion-tagline">
            选一个你感兴趣的任务：可以自己在网页里填表提交，也可以一键复制指令让你的 AI 帮你干活。
          </p>
        </div>
        <div className="studio-actions">
          {onOpenVision && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onOpenVision}
            >
              <BookOpen size={14} />
              AI 分档评测与人类审阅宣言
            </button>
          )}
          <button
            className="btn-primary"
            data-ai-action="copy-takeover-pack"
            onClick={() => copyText('ai-takeover', activeAiPrompt)}
          >
            <Bot size={14} />
            {copiedId === 'ai-takeover' ? '已复制完整 AI 指令' : '一键复制 AI 接管指令'}
          </button>
        </div>
      </header>

      {/* 贡献者身份条 */}
      <section className="studio-identity-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            className="pill"
            style={{
              borderColor: isAdvancedUnlocked ? '#16a34a' : '#d97706',
              color: isAdvancedUnlocked ? '#16a34a' : '#d97706',
            }}
          >
            Lv.{currentCurator.level} {currentCurator.rankTitle} · {currentCurator.totalXp} XP
          </span>
          <span style={{ fontSize: 13 }}>
            {isAdvancedUnlocked
              ? '已解锁全部策展权限：可直接领任务、精修馆藏、并在工具箱发布新分馆/展区。'
              : `可自由认领任务并提交成果；再积累 ${xpToLv3} XP 升至 Lv.3 解锁新建展区权限。`}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            当前身份:
            <select
              data-ai-field="curator-identity"
              value={activeCuratorId}
              onChange={(e) => setActiveCuratorId(e.target.value)}
              style={{
                padding: '5px 8px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--ink)',
              }}
            >
              {(rewards?.curators ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} (Lv.{c.level} · {c.totalXp} XP)
                </option>
              ))}
              <option value="guest">新访客 (Lv.1 · 0 XP)</option>
            </select>
          </label>
        </div>
      </section>

      {/* 精简 KPI 概览 */}
      <section className="studio-kpi-grid">
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">馆藏总目标</span>
          <strong className="studio-kpi-value">{totalTarget.toLocaleString()}</strong>
          <span className="studio-kpi-sub">覆盖 {PLUGGABLE_ZONES.length} 个主题展区</span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">已收录展品</span>
          <strong className="studio-kpi-value">{(shardManifest?.totalCount ?? 0).toLocaleString()}</strong>
          <span className="studio-kpi-sub">
            还需补充 {Math.max(0, totalTarget - (shardManifest?.totalCount ?? 0)).toLocaleString()} 件
          </span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">待精修旗舰藏品</span>
          <strong className="studio-kpi-value">
            {catalogArchives.filter((a) => !a.essayMarkdown || !a.WidgetComponent).length}
          </strong>
          <span className="studio-kpi-sub">缺深度导览或交互演示</span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">共建贡献者</span>
          <strong className="studio-kpi-value">{rewards?.totalCurators ?? 0}</strong>
          <span className="studio-kpi-sub">
            人类 {humanCurators.length} 位 · AI {aiCurators.length} 个
          </span>
        </div>
      </section>

      {/* 醒目快捷工作栏（高频关键功能置顶） */}
      <section className="studio-spotlight">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="kicker">快捷匹配 · 快速开工</span>
          <div className="provenance-pills">
            <button
              type="button"
              className="btn-primary"
              onClick={() => quickMatchBestZone('ingest')}
            >
              <Sparkles size={14} /> 匹配最缺展品区（扩库）
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => quickMatchBestZone('translate')}
            >
              <PenLine size={14} /> 匹配待清洗翻译区
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => quickMatchBestZone('curate')}
            >
              <BookOpen size={14} /> 匹配缺旗舰精编区
            </button>
          </div>
        </div>
        <div className="studio-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => openToolboxTool('dedup')}
          >
            <Database size={14} /> 指纹去重检测
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => openToolboxTool('github')}
          >
            <KeyRound size={14} /> GitHub 直连
          </button>
        </div>
      </section>

      {/* 2 个核心主标签（统一从展区缺口分发任务） */}
      <div className="pavilion-toolbar" style={{ marginBottom: 16 }}>
        <div className="mode-switch">
          <button
            data-ai-tab="zones"
            className={mainTab === 'zones' ? 'active' : ''}
            onClick={() => setMainTab('zones')}
          >
            <Layers size={14} /> 展区缺口 ({PLUGGABLE_ZONES.length})
          </button>
          <button
            data-ai-tab="rewards"
            className={mainTab === 'rewards' ? 'active' : ''}
            onClick={() => setMainTab('rewards')}
          >
            <Trophy size={14} /> 贡献榜 ({rewards?.totalCurators ?? 0})
          </button>
        </div>
      </div>

      {ghStatus && (
        <div className="studio-status-banner">
          <span>{ghStatus}</span>
          <button className="icon-btn" onClick={() => setGhStatus(null)}>
            关闭
          </button>
        </div>
      )}

      {/* TAB 1: 展区任务大厅（默认首页：先看 28 个展区缺口，点进去再分 3 类任务与双通道） */}
      {mainTab === 'zones' && !selectedZoneKey && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="pavilion-toolbar" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
            <div className="provenance-pills">
              <button
                className={`prov-pill ${branchFilter === 'all' ? 'active' : ''}`}
                onClick={() => setBranchFilter('all')}
              >
                全部分馆 ({PLUGGABLE_ZONES.length})
              </button>
              {PLUGGABLE_BRANCHES.map((b) => (
                <button
                  key={b.id}
                  className={`prov-pill ${branchFilter === b.id ? 'active' : ''}`}
                  onClick={() => setBranchFilter(b.id)}
                >
                  {b.name.zh.split('与')[0].split('、')[0]}
                </button>
              ))}
            </div>

            <div className="provenance-pills">
              <span className="studio-zone-ratio" style={{ alignSelf: 'center', marginRight: 4 }}>
                <Sparkles size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                按我擅长的任务排序：
              </span>
              <button
                className={`prov-pill ${skillFilter === 'all' ? 'active' : ''}`}
                onClick={() => setSkillFilter('all')}
              >
                综合缺口优先
              </button>
              <button
                className={`prov-pill ${skillFilter === 'ingest' ? 'active' : ''}`}
                onClick={() => setSkillFilter('ingest')}
              >
                找展品资料（扩库采集）
              </button>
              <button
                className={`prov-pill ${skillFilter === 'translate' ? 'active' : ''}`}
                onClick={() => setSkillFilter('translate')}
              >
                中文翻译润色（待清洗）
              </button>
              <button
                className={`prov-pill ${skillFilter === 'curate' ? 'active' : ''}`}
                onClick={() => setSkillFilter('curate')}
              >
                写科普导览与交互（旗舰精编）
              </button>
            </div>
          </div>

          <div className="studio-zone-grid">
            {filteredZones.map((z) => {
              const branchMeta = PLUGGABLE_BRANCHES.find((b) => b.id === z.branch);
              return (
                <article key={`${z.branch}/${z.id}`} className="studio-zone-card">
                  <div className="studio-zone-head">
                    <span
                      className="pill"
                      style={{ borderColor: branchMeta?.accent, color: branchMeta?.accent }}
                    >
                      {branchMeta?.code} · {z.eraSpan}
                    </span>
                    <span className="studio-zone-ratio">
                      {z.current} / {z.target.toLocaleString()} ({z.pct}%)
                    </span>
                  </div>
                  <h4>{z.name.zh}</h4>
                  <div className="card-tags" style={{ margin: '6px 0 8px' }}>
                    <span
                      className="tag-badge"
                      style={skillFilter === 'ingest' ? { borderColor: branchMeta?.accent, fontWeight: 600 } : undefined}
                    >
                      缺展品 {z.gap.toLocaleString()}
                    </span>
                    <span
                      className="tag-badge"
                      style={skillFilter === 'translate' ? { borderColor: branchMeta?.accent, fontWeight: 600 } : undefined}
                    >
                      可清洗 {z.cleanablePool.toLocaleString()}
                    </span>
                    <span
                      className="tag-badge"
                      style={skillFilter === 'curate' ? { borderColor: branchMeta?.accent, fontWeight: 600 } : undefined}
                    >
                      缺精编 {z.curateGap}
                    </span>
                  </div>
                  <p className="studio-zone-desc">{z.description}</p>
                  <div className="studio-progress-track">
                    <div
                      className="studio-progress-fill"
                      style={{
                        width: `${Math.max(z.pct, z.current > 0 ? 3 : 0)}%`,
                        background: branchMeta?.accent,
                      }}
                    />
                  </div>
                  {z.recommendedSources && z.recommendedSources.length > 0 && (
                    <div className="card-tags" style={{ marginTop: 10 }}>
                      {z.recommendedSources.map((s) => (
                        <span key={s} className="tag-badge">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {(() => {
                    const zClaims = CLAIM_LOCKS.filter(
                      (c) => c.branch === z.branch && c.zone === z.id
                    );
                    const activeClaims = zClaims.filter((c) => c.status !== 'completed');
                    const doneClaims = zClaims.filter((c) => c.status === 'completed');
                    if (zClaims.length === 0) return null;
                    return (
                      <div className="card-tags" style={{ marginTop: 8 }}>
                        {activeClaims.map((c) => (
                          <span key={c.id} className="tag-badge claim-active">
                            <Lock size={11} /> {c.assignee} 正在做：{c.source}
                          </span>
                        ))}
                        {doneClaims.length > 0 && (
                          <span className="tag-badge claim-done">
                            <CheckCircle2 size={11} /> 已完成 {doneClaims.length} 个切片（防重复）
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  <div className="studio-actions" style={{ marginTop: 12 }}>
                    <button
                      className="btn-primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() =>
                        openTaskPanel(skillFilter === 'all' ? 'ingest' : skillFilter, z.branch, z.id)
                      }
                    >
                      进入展区领任务 →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {mainTab === 'zones' && selectedZoneKey && selectedZoneMeta && (
        <section
          ref={execPanelRef}
          className="studio-zone-workspace-top"
          style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
        >
          <div className="studio-zone-head" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelectedZoneKey(null)}
              >
                <ArrowLeft size={14} /> 返回 28 个展区
              </button>
              <div>
                <span className="kicker">
                  {PLUGGABLE_BRANCHES.find((b) => b.id === selectedZoneMeta.branch)?.name.zh} ·{' '}
                  {selectedZoneMeta.current} / {selectedZoneMeta.target.toLocaleString()} ({selectedZoneMeta.pct}%)
                </span>
                <h3 style={{ margin: '2px 0 0' }}>{selectedZoneMeta.name.zh}</h3>
              </div>
            </div>
          </div>

          {(() => {
            const zClaims = CLAIM_LOCKS.filter(
              (c) => c.branch === selectedZoneMeta.branch && c.zone === selectedZoneMeta.id
            );
            if (zClaims.length === 0) return null;
            return (
              <div className="studio-panel" style={{ padding: '12px 16px' }}>
                <div className="studio-zone-head" style={{ marginBottom: 8 }}>
                  <strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Lock size={14} /> 认领锁防重看板（{zClaims.length} 条切片记录）
                  </strong>
                  <span className="studio-zone-ratio">新任务请避开以下数据源与范围</span>
                </div>
                <div className="card-tags">
                  {zClaims.map((c) => (
                    <span
                      key={c.id}
                      className={`tag-badge ${c.status === 'completed' ? 'claim-done' : 'claim-active'}`}
                    >
                      {c.status === 'completed' ? '✅ 已完成' : '🔒 进行中'} · {c.assignee} · {c.source}（{c.ingestedItems ?? 0}/{c.targetItems}）
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}

          <div className="studio-task-grid">
            {TASK_CATEGORIES.map((task) => {
              const isSelected = activeTaskType === task.id;
              const zoneNeedText =
                task.id === 'ingest'
                  ? `缺 ${selectedZoneMeta.gap.toLocaleString()} 件`
                  : task.id === 'translate'
                  ? `待清洗 ${loadingZoneItems ? '…' : `${translationDrafts.length}+ 条`}`
                  : `缺精编 ${selectedZoneMeta.curateGap} 件`;
              return (
                <article
                  key={task.id}
                  className={`studio-task-card ${isSelected ? 'is-selected' : ''}`}
                >
                  <div className="studio-zone-head">
                    <span className="pill" style={{ whiteSpace: 'nowrap' }}>
                      {task.badge} · {zoneNeedText}
                    </span>
                    <span className="studio-zone-ratio">{task.timeAndXp.split('·')[1]?.trim()}</span>
                  </div>
                  <h3>{task.title}</h3>
                  <div className="studio-task-meta">
                    <div>
                      <strong>这个任务是什么：</strong>
                      <span>{task.whatIsIt}</span>
                    </div>
                    <div>
                      <strong>完成后博物馆会多出什么：</strong>
                      <span>{task.museumImpact}</span>
                    </div>
                    <div>
                      <strong>预计耗时 / 奖励：</strong>
                      <span>{task.timeAndXp}</span>
                    </div>
                  </div>
                  <button
                    className={isSelected ? 'btn-primary' : 'icon-btn'}
                    style={{ marginTop: 'auto', justifyContent: 'center' }}
                    data-ai-action={`claim-task-${task.id}`}
                    onClick={() => openTaskPanel(task.id, selectedZoneMeta.branch, selectedZoneMeta.id)}
                  >
                    {isSelected ? '当前正在执行此任务 ↓' : '选择这个任务'}
                  </button>
                </article>
              );
            })}
          </div>

          {/* 双通道执行面板 */}
          <div className="studio-panel studio-exec-panel">
            <div className="studio-zone-head" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
              <div>
                <span className="kicker">任务执行工作区</span>
                <h3 style={{ margin: '2px 0 0' }}>
                  {TASK_CATEGORIES.find((t) => t.id === activeTaskType)?.title} · {selectedZoneMeta.name.zh}
                </h3>
              </div>
              <div className="mode-switch">
                <button
                  data-ai-action="channel-human"
                  className={execChannel === 'human' ? 'active' : ''}
                  onClick={() => setExecChannel('human')}
                >
                  <PenLine size={14} /> ① 自己动手（网页内完成）
                </button>
                <button
                  data-ai-action="channel-ai"
                  className={execChannel === 'ai' ? 'active' : ''}
                  onClick={() => setExecChannel('ai')}
                >
                  <Bot size={14} /> ② 交给我的 AI 干（一键复制）
                </button>
              </div>
            </div>

              {/* 通道 ①：自己动手 */}
              {execChannel === 'human' && (
                <div className="studio-channel-box">
                  {activeTaskType === 'ingest' && (
                    <>
                      <p className="pavilion-tagline" style={{ marginBottom: 12 }}>
                        推荐从{' '}
                        <strong>{(selectedZoneMeta.recommendedSources ?? ['Smithsonian', 'Wikidata']).join('、')}</strong>{' '}
                        找一件公开版权展品，填好下面信息即可直接去 GitHub 提交（或一键复制提示词交给 AI 批量生成）：
                      </p>
                      <div className="studio-form-grid">
                        <label>
                          展品中文名
                          <input
                            value={ingestTitleZh}
                            onChange={(e) => setIngestTitleZh(e.target.value)}
                            placeholder={`例如：${selectedZoneMeta.name.zh}代表展品`}
                          />
                        </label>
                        <label>
                          英文原名
                          <input
                            value={ingestTitleEn}
                            onChange={(e) => setIngestTitleEn(e.target.value)}
                            placeholder="e.g. Official English Title"
                          />
                        </label>
                        <label>
                          年份
                          <input
                            value={ingestYear}
                            onChange={(e) => setIngestYear(e.target.value)}
                            placeholder={selectedZoneMeta.eraSpan || 'e.g. 1920'}
                          />
                        </label>
                        <label>
                          收藏机构
                          <input
                            value={ingestInstitution}
                            onChange={(e) => setIngestInstitution(e.target.value)}
                            placeholder={selectedZoneMeta.recommendedSources?.[0] || 'Museum / Institution'}
                          />
                        </label>
                        <label style={{ gridColumn: '1 / -1' }}>
                          官方页面链接（必填，用于核验版权与出处）
                          <input
                            value={ingestOfficialPage}
                            onChange={(e) => setIngestOfficialPage(e.target.value)}
                            placeholder="https://..."
                          />
                        </label>
                        <label style={{ gridColumn: '1 / -1' }}>
                          一句话中文介绍
                          <input
                            value={ingestSummaryZh}
                            onChange={(e) => setIngestSummaryZh(e.target.value)}
                            placeholder="简述这件展品的科学原理或历史意义"
                          />
                        </label>
                      </div>
                      <div className="studio-actions" style={{ marginTop: 14 }}>
                        <a
                          className="btn-primary"
                          href={`${repoUrl}/new/main?filename=${encodeURIComponent(`ingest/human-${taskZone}.json`)}&value=${encodeURIComponent(humanIngestJson)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink size={14} /> 一键去 GitHub 提交 PR
                        </a>
                        <a
                          className="icon-btn"
                          href={`${repoUrl}/issues/new?title=${encodeURIComponent(`[扩库认领] ${selectedZoneMeta.name.zh}`)}&body=${encodeURIComponent(`认领展区：${taskBranch}/${taskZone}\n\n\`\`\`json\n${humanIngestJson}\n\`\`\``)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink size={14} /> 提 GitHub Issue 提交
                        </a>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => {
                            copyText('exec-ai-prompt', activeAiPrompt);
                            setExecChannel('ai');
                          }}
                        >
                          <Bot size={14} /> 让 AI 帮你做（给 AI 的提示词）
                        </button>
                      </div>
                    </>
                  )}

                  {activeTaskType === 'translate' && (
                    <>
                      <p className="pavilion-tagline" style={{ marginBottom: 12 }}>
                        已为你从「{selectedZoneMeta.name.zh}」挑出{' '}
                        {loadingZoneItems ? '加载中...' : `${translationDrafts.length} 条`} 待清洗展品，直接修改中文标题和简介即可：
                      </p>
                      {translationDrafts.length === 0 ? (
                        <div className="dedup-ok">
                          <CheckCircle2 size={16} /> 该展区暂无待加载分片，请切换其他展区或使用 AI 通道。
                        </div>
                      ) : (
                        <div className="studio-claim-list">
                          {translationDrafts.map((item, idx) => (
                            <div key={item.id} className="studio-claim-item">
                              <div className="studio-zone-head" style={{ marginBottom: 8 }}>
                                <strong>
                                  #{idx + 1} {item.enTitle || item.id}
                                </strong>
                                {item.officialPage && (
                                  <a
                                    className="studio-zone-ratio"
                                    href={item.officialPage}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    查看官方原件 <ExternalLink size={11} />
                                  </a>
                                )}
                              </div>
                              <div className="studio-form-grid">
                                <label>
                                  中文标题（简洁准确）
                                  <input
                                    value={item.zhTitle}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setTranslationDrafts((prev) =>
                                        prev.map((d, i) => (i === idx ? { ...d, zhTitle: val } : d))
                                      );
                                    }}
                                  />
                                </label>
                                <label>
                                  一句话中文副标题
                                  <input
                                    value={item.zhSubtitle}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setTranslationDrafts((prev) =>
                                        prev.map((d, i) => (i === idx ? { ...d, zhSubtitle: val } : d))
                                      );
                                    }}
                                  />
                                </label>
                                <label>
                                  标签（逗号分隔）
                                  <input
                                    value={item.tagsText}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setTranslationDrafts((prev) =>
                                        prev.map((d, i) => (i === idx ? { ...d, tagsText: val } : d))
                                      );
                                    }}
                                  />
                                </label>
                                <label style={{ gridColumn: '1 / -1' }}>
                                  中文导览简介（80~160 字）
                                  <textarea
                                    className="studio-textarea"
                                    rows={2}
                                    value={item.summaryZh}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setTranslationDrafts((prev) =>
                                        prev.map((d, i) => (i === idx ? { ...d, summaryZh: val } : d))
                                      );
                                    }}
                                  />
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="studio-actions" style={{ marginTop: 14 }}>
                        <a
                          className="btn-primary"
                          href={`${repoUrl}/new/main?filename=${encodeURIComponent(`ingest/cleaned-${taskZone}.json`)}&value=${encodeURIComponent(cleanedTranslationsJson)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink size={14} /> 一键去 GitHub 提交 PR
                        </a>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => {
                            copyText('exec-ai-prompt', activeAiPrompt);
                            setExecChannel('ai');
                          }}
                        >
                          <Bot size={14} /> 让 AI 帮你做（给 AI 的提示词）
                        </button>
                      </div>
                    </>
                  )}

                  {activeTaskType === 'curate' && (
                    <>
                      <p className="pavilion-tagline" style={{ marginBottom: 12 }}>
                        选一件镇馆之宝，在下面直接编写中文深度导览（<code>essay.md</code>），完成后可下载或直接去 GitHub 提交：
                      </p>
                      <label style={{ marginBottom: 12 }}>
                        选择待精修旗舰藏品
                        <select
                          value={curateArchiveId}
                          onChange={(e) => {
                            const id = e.target.value;
                            setCurateArchiveId(id);
                            const found = curateCandidates.find((a) => a.id === id);
                            if (found) {
                              setEssayDraft(
                                found.essayMarkdown ||
                                  `# ${found.title.zh}（${found.yearLabel || found.year}）\n\n## 历史背景\n\n## 核心原理与技术突破\n\n## 为何改变世界\n\n## 馆藏出处\n- 收藏机构：${found.institution?.name || ''}\n- 官方档案：${found.links?.officialPage || ''}\n`
                              );
                            }
                          }}
                        >
                          {curateCandidates.slice(0, 25).map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.title.zh} ({a.branch}/{a.zone}) —{' '}
                              {!a.essayMarkdown ? '缺导览' : '已有导览'} ·{' '}
                              {!a.WidgetComponent ? '缺交互组件' : '已有组件'}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        深度导览文稿（Markdown · <code>archives/{selectedCurateArchive?.branch}/{selectedCurateArchive?.id}/essay.md</code>）
                        <textarea
                          className="studio-textarea"
                          rows={10}
                          value={essayDraft}
                          onChange={(e) => setEssayDraft(e.target.value)}
                        />
                      </label>
                      <div className="studio-actions" style={{ marginTop: 14 }}>
                        <button
                          className="btn-primary"
                          onClick={() =>
                            downloadTextFile(
                              `${selectedCurateArchive?.id || 'exhibit'}-essay.md`,
                              essayDraft,
                              'text/markdown;charset=utf-8'
                            )
                          }
                        >
                          <Download size={14} /> 下载 essay.md
                        </button>
                        {selectedCurateArchive && (
                          <a
                            className="icon-btn"
                            href={`${repoUrl}/new/main?filename=${encodeURIComponent(`archives/${selectedCurateArchive.branch}/${selectedCurateArchive.id}/essay.md`)}&value=${encodeURIComponent(essayDraft)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <ExternalLink size={14} /> 一键去 GitHub 提交 PR
                          </a>
                        )}
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => {
                            copyText('exec-ai-prompt', activeAiPrompt);
                            setExecChannel('ai');
                          }}
                        >
                          <Bot size={14} /> 让 AI 帮你做（给 AI 的提示词）
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* 通道 ②：交给我的 AI 干 */}
              {execChannel === 'ai' && (
                <div className="studio-channel-box">
                  <div className="studio-zone-head" style={{ marginBottom: 8 }}>
                    <p className="pavilion-tagline" style={{ margin: 0 }}>
                      已为你拼好完整提示词（含仓库地址、通用规范、当前展区目标与真实待处理数据包），复制后直接发给 DeepSeek / Claude / Antigravity 即可：
                    </p>
                    <button
                      className="btn-primary"
                      style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                      data-ai-action="copy-ai-prompt"
                      onClick={() => copyText('exec-ai-prompt', activeAiPrompt)}
                    >
                      <ClipboardCopy size={14} />
                      {copiedId === 'exec-ai-prompt' ? '已复制完整指令！' : '一键复制给 AI'}
                    </button>
                  </div>
                  <pre className="studio-code" style={{ maxHeight: 340 }}>
                    {activeAiPrompt}
                  </pre>
                </div>
              )}
            </div>
        </section>
      )}

      {/* TAB 3: 贡献榜（人类手搓榜 vs AI 协作者榜） */}
      {mainTab === 'rewards' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {rewards && (
            <div className="studio-panel">
              <div className="studio-zone-head" style={{ marginBottom: 10 }}>
                <div>
                  <h3 style={{ margin: 0 }}>馆员等级阶梯</h3>
                  <p className="pavilion-tagline" style={{ margin: '4px 0 0' }}>
                    手搓精品加权：旗舰藏品 +50 · 深度导览 +20 · 交互组件 +40 · 专题策展 +100；AI 批量采集单切片封顶防刷榜。
                  </p>
                </div>
              </div>
              <div className="studio-rank-strip">
                {rewards.levels.map((lv) => (
                  <div key={lv.level} className="studio-rank-pill">
                    <span>Lv.{lv.level}</span>
                    <strong>{lv.title}</strong>
                    <small>{lv.minXp}+ XP</small>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="studio-two-col">
            {/* 人类手搓榜 */}
            <div className="studio-panel">
              <div className="studio-zone-head" style={{ marginBottom: 10 }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <User size={16} /> 人类手搓榜 ({humanCurators.length})
                </h3>
                <span className="pill" style={{ borderColor: '#16a34a', color: '#16a34a' }}>
                  精品策展优先
                </span>
              </div>
              <p className="pavilion-tagline" style={{ marginBottom: 12 }}>
                鼓励专业人士与爱好者手搓深度导览、交互组件与精品藏品，不被批量自动化数据淹没。
              </p>
              <div className="studio-rewards-list">
                {humanCurators.map((c, idx) => {
                  const pct = c.nextLevelXp
                    ? Math.min(100, Math.round((c.totalXp / c.nextLevelXp) * 100))
                    : 100;
                  return (
                    <article key={c.id} className="studio-reward-card">
                      <div className="studio-zone-head">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="reward-rank-num">#{idx + 1}</span>
                          <div>
                            <strong style={{ fontSize: 15 }}>{c.id}</strong>
                            <div className="studio-zone-ratio">
                              Lv.{c.level} {c.rankTitle} · 精修 {c.curationXp} XP
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <strong style={{ fontSize: 17, fontFamily: 'var(--font-mono)' }}>
                            {c.totalXp} XP
                          </strong>
                        </div>
                      </div>
                      <div className="studio-progress-track" style={{ margin: '8px 0' }}>
                        <div
                          className="studio-progress-fill"
                          style={{ width: `${pct}%`, background: '#16a34a' }}
                        />
                      </div>
                      <div className="studio-zone-head" style={{ flexWrap: 'wrap' }}>
                        <span className="studio-zone-ratio">
                          旗舰 {c.archivesCount} · 导览 {c.essaysCount} · 组件 {c.widgetsCount} · 专题{' '}
                          {c.curationsCount}
                        </span>
                        <div className="card-tags">
                          {c.badges.map((b) => (
                            <span key={b} className="tag-badge">
                              <Award size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                              {b}
                            </span>
                          ))}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* AI 协作者榜 */}
            <div className="studio-panel">
              <div className="studio-zone-head" style={{ marginBottom: 10 }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Bot size={16} /> AI 协作者榜 ({aiCurators.length})
                </h3>
                <span className="pill">自动化扩库节点</span>
              </div>
              <p className="pavilion-tagline" style={{ marginBottom: 12 }}>
                记录各 AI Agent 与开源采集脚本对空缺展区的批量扩库与清洗贡献。
              </p>
              <div className="studio-rewards-list">
                {aiCurators.map((c, idx) => {
                  const pct = c.nextLevelXp
                    ? Math.min(100, Math.round((c.totalXp / c.nextLevelXp) * 100))
                    : 100;
                  return (
                    <article key={c.id} className="studio-reward-card">
                      <div className="studio-zone-head">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="reward-rank-num">#{idx + 1}</span>
                          <div>
                            <strong style={{ fontSize: 15 }}>{c.id}</strong>
                            <div className="studio-zone-ratio">
                              Lv.{c.level} {c.rankTitle} · 采集 {c.ingestXp} XP
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <strong style={{ fontSize: 17, fontFamily: 'var(--font-mono)' }}>
                            {c.totalXp} XP
                          </strong>
                        </div>
                      </div>
                      <div className="studio-progress-track" style={{ margin: '8px 0' }}>
                        <div
                          className="studio-progress-fill"
                          style={{ width: `${pct}%`, background: 'var(--accent)' }}
                        />
                      </div>
                      <div className="studio-zone-head" style={{ flexWrap: 'wrap' }}>
                        <span className="studio-zone-ratio">
                          批量入库 {c.ingestedItemsCount} 件 · 完成切片 {c.claimsCompleted}
                        </span>
                        <div className="card-tags">
                          {c.badges.map((b) => (
                            <span key={b} className="tag-badge">
                              <Award size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                              {b}
                            </span>
                          ))}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 开发者 / AI 工具箱（底部折叠，可通过顶部快捷栏一键直达） */}
      <section ref={toolboxRef} className="studio-toolbox-wrap studio-zone-workspace-top">
        <button
          type="button"
          className="studio-toolbox-toggle"
          data-ai-action="toggle-toolbox"
          aria-expanded={toolboxOpen}
          onClick={() => setToolboxOpen((v) => !v)}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Wrench size={15} />
            <strong>开发者 / AI 工具箱</strong>
            <span className="studio-zone-ratio">
              去重检测 · 开源爬虫 CLI · 认领锁管理 · GitHub 直连
            </span>
          </span>
          {toolboxOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {toolboxOpen && (
          <div className="studio-toolbox-body">
            <div className="provenance-pills" style={{ marginBottom: 14 }}>
              <button
                data-ai-tab="dedup"
                className={`prov-pill ${toolboxTab === 'dedup' ? 'active' : ''}`}
                onClick={() => openToolboxTool('dedup')}
              >
                <Database size={13} /> 去重检测 ({dedupIndex?.totalRecords ?? 0})
              </button>
              <button
                data-ai-tab="guide"
                className={`prov-pill ${toolboxTab === 'crawlers' ? 'active' : ''}`}
                onClick={() => openToolboxTool('crawlers')}
              >
                <Terminal size={13} /> 开源爬虫 CLI 与协议
              </button>
              <button
                data-ai-tab="claims"
                className={`prov-pill ${toolboxTab === 'claims' ? 'active' : ''}`}
                onClick={() => openToolboxTool('claims')}
              >
                <Lock size={13} /> 认领锁与扩展结构 ({CLAIM_LOCKS.length})
              </button>
              <button
                data-ai-tab="github"
                className={`prov-pill ${toolboxTab === 'github' ? 'active' : ''}`}
                onClick={() => openToolboxTool('github')}
              >
                <KeyRound size={13} /> GitHub 直连
              </button>
            </div>

            {toolboxTab === 'dedup' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="studio-panel">
                  <h3>单条指纹预检（public/data/dedup-index.json）</h3>
                  <div className="studio-form-grid">
                    <label>
                      展品 ID
                      <input value={chkId} onChange={(e) => setChkId(e.target.value)} placeholder="e.g. apollo-11-lunar-module" />
                    </label>
                    <label>
                      官方页面 URL
                      <input value={chkUrl} onChange={(e) => setChkUrl(e.target.value)} placeholder="https://airandspace.si.edu/..." />
                    </label>
                    <label>
                      机构名称
                      <input value={chkInst} onChange={(e) => setChkInst(e.target.value)} />
                    </label>
                    <label>
                      机构馆藏号
                      <input value={chkAcc} onChange={(e) => setChkAcc(e.target.value)} placeholder="e.g. A19700102000" />
                    </label>
                    <label>
                      Wikidata QID
                      <input value={chkQid} onChange={(e) => setChkQid(e.target.value)} placeholder="e.g. Q42837" />
                    </label>
                    <label>
                      标题 + 年份
                      <div style={{ display: 'flex', gap: 6, width: '100%' }}>
                        <input style={{ flex: 2, minWidth: 0 }} value={chkTitle} onChange={(e) => setChkTitle(e.target.value)} placeholder="Voyager" />
                        <input style={{ flex: 1, minWidth: 0 }} value={chkYear} onChange={(e) => setChkYear(e.target.value)} placeholder="1977" />
                      </div>
                    </label>
                  </div>
                  <div style={{ marginTop: 12 }}>
                    {!chkId.trim() && !chkUrl.trim() && !chkAcc.trim() && !chkQid.trim() && !chkTitle.trim() ? (
                      <div className="studio-zone-ratio">
                        <Search size={13} /> 输入任意展品 ID、URL、馆藏号、Wikidata QID 或标题后自动查重。
                      </div>
                    ) : dedupHits.length === 0 ? (
                      <div className="dedup-ok">
                        <CheckCircle2 size={16} />
                        <span>
                          <Search size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                          未检测到重复指纹，可以安全采集或提交！
                        </span>
                      </div>
                    ) : (
                      <div className="dedup-warn">
                        <AlertTriangle size={16} />
                        <div>
                          <strong>检测到 {dedupHits.length} 处指纹冲突：</strong>
                          <ul>
                            {dedupHits.map((h) => (
                              <li key={h.field + h.value}>
                                [{h.field}] <code>{h.value}</code> 已被 <code>{h.existingId}</code> 占用
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="studio-panel">
                  <div className="studio-zone-head" style={{ marginBottom: 8 }}>
                    <h3 style={{ margin: 0 }}>批量 JSON 冲突剥离 &amp; 自动归类</h3>
                    <button className="icon-btn" onClick={() => setBatchRaw(SAMPLE_BATCH_JSON)}>
                      加载 3 条示例
                    </button>
                  </div>
                  <textarea
                    data-ai-field="batch-raw"
                    className="studio-textarea"
                    rows={6}
                    value={batchRaw}
                    onChange={(e) => setBatchRaw(e.target.value)}
                    placeholder='[{"id":"...","title":{"en":"..."},"year":1969,"officialPage":"https://..."}]'
                  />
                  <div className="studio-actions" style={{ marginTop: 10 }}>
                    <button data-ai-action="run-batch-triage" className="btn-primary" onClick={runBatchTriage}>
                      运行查重剥离与自动归类
                    </button>
                  </div>
                  {batchError && <p style={{ color: '#dc2626', fontSize: 13 }}>{batchError}</p>}
                  {batchResult && (
                    <div className="studio-triage-grid" style={{ marginTop: 12 }}>
                      <div className="studio-triage-box">
                        <strong style={{ color: '#dc2626' }}>1. 冲突 ({batchResult.conflicts.length})</strong>
                        <pre className="studio-code">{JSON.stringify(batchResult.conflicts, null, 2)}</pre>
                      </div>
                      <div className="studio-triage-box">
                        <strong style={{ color: '#16a34a' }}>2. 自动归类 ({batchResult.routed.length})</strong>
                        <pre className="studio-code">{JSON.stringify(batchResult.routed, null, 2)}</pre>
                      </div>
                      <div className="studio-triage-box">
                        <strong style={{ color: '#d97706' }}>3. 待人工/AI 裁定 ({batchResult.lowConfidence.length})</strong>
                        <pre className="studio-code">{JSON.stringify(batchResult.lowConfidence, null, 2)}</pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {toolboxTab === 'crawlers' && (
              <div className="studio-panel">
                <div className="studio-zone-head" style={{ marginBottom: 12 }}>
                  <div className="provenance-pills">
                    <button
                      data-ai-action="guide-crawlers"
                      className={`prov-pill ${guideMode === 'crawlers' ? 'active' : ''}`}
                      onClick={() => setGuideMode('crawlers')}
                    >
                      <Terminal size={13} /> 开源爬虫 CLI
                    </button>
                    <button
                      data-ai-action="guide-ai"
                      className={`prov-pill ${guideMode === 'ai' ? 'active' : ''}`}
                      onClick={() => setGuideMode('ai')}
                    >
                      <Bot size={13} /> AGENTS.md 协议
                    </button>
                    <button
                      data-ai-action="guide-human"
                      className={`prov-pill ${guideMode === 'human' ? 'active' : ''}`}
                      onClick={() => setGuideMode('human')}
                    >
                      <BookOpen size={13} /> HUMAN_GUIDE.md
                    </button>
                  </div>
                  <button
                    className="icon-btn"
                    data-ai-action="copy-active-guide"
                    onClick={() =>
                      copyText(
                        'active-guide',
                        guideMode === 'human'
                          ? humanGuideMd
                          : guideMode === 'ai'
                          ? agentsProtocolMd
                          : crawlerCommandText
                      )
                    }
                  >
                    <ClipboardCopy size={13} />
                    {copiedId === 'active-guide' ? '已复制' : '复制内容'}
                  </button>
                </div>

                {guideMode === 'crawlers' ? (
                  <>
                    <div className="studio-form-grid">
                      <label>
                        采集器脚本
                        <select
                          value={crawlerId}
                          onChange={(e) => {
                            const next = CRAWLER_PRESETS.find((c) => c.id === e.target.value) ?? CRAWLER_PRESETS[0];
                            setCrawlerId(next.id);
                            setCrawlerBranch(next.defaultBranch);
                            setCrawlerZone(next.defaultZone);
                            setCrawlerQuery(next.defaultQuery);
                          }}
                        >
                          {CRAWLER_PRESETS.map((c) => (
                            <option key={c.id} value={c.id}>{c.label}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        目标分馆
                        <select
                          value={crawlerBranch}
                          onChange={(e) => {
                            const nextBranch = e.target.value as ScienceBranchId;
                            setCrawlerBranch(nextBranch);
                            const firstZone = PLUGGABLE_ZONES.find((z) => z.branch === nextBranch);
                            if (firstZone) setCrawlerZone(firstZone.id);
                          }}
                        >
                          {PLUGGABLE_BRANCHES.map((b) => (
                            <option key={b.id} value={b.id}>{b.name.zh}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        目标展区
                        <select value={crawlerZone} onChange={(e) => setCrawlerZone(e.target.value)}>
                          {crawlerZones.map((z) => (
                            <option key={z.id} value={z.id}>{z.name.zh}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        抓取上限
                        <input
                          type="number"
                          min={10}
                          max={5000}
                          step={50}
                          value={crawlerLimit}
                          onChange={(e) => setCrawlerLimit(Math.max(10, Number(e.target.value) || 500))}
                        />
                      </label>
                      <label style={{ gridColumn: '1 / -1' }}>
                        检索关键词 (--query)
                        <input value={crawlerQuery} onChange={(e) => setCrawlerQuery(e.target.value)} />
                      </label>
                    </div>
                    <div className="studio-actions" style={{ marginTop: 10, justifyContent: 'space-between' }}>
                      <label className="studio-checkbox-label" style={{ paddingTop: 0, fontSize: 13 }}>
                        <input
                          type="checkbox"
                          checked={crawlerDryRun}
                          onChange={(e) => setCrawlerDryRun(e.target.checked)}
                        />
                        仅演练（--dry-run）
                      </label>
                      <span className="studio-zone-ratio">{selectedCrawler.envHint}</span>
                    </div>
                    <pre className="studio-guide-doc" style={{ marginTop: 10 }}>{crawlerCommandText}</pre>
                  </>
                ) : (
                  <pre className="studio-guide-doc">
                    {guideMode === 'human' ? humanGuideMd : agentsProtocolMd}
                  </pre>
                )}
              </div>
            )}

            {toolboxTab === 'claims' && (
              <div className="studio-two-col">
                <div className="studio-panel">
                  <h3>当前认领锁（claims/*.json）</h3>
                  <div className="studio-claim-list">
                    {CLAIM_LOCKS.map((c) => (
                      <div key={c.id} className="studio-claim-item">
                        <div className="studio-zone-head">
                          <span className={`pill claim-status-${c.status}`}>{c.status.toUpperCase()}</span>
                          <span className="studio-zone-ratio">
                            {c.assigneeType === 'agent' ? <Bot size={13} /> : <User size={13} />} {c.assignee}
                          </span>
                        </div>
                        <strong>{c.branch} / {c.zone} — {c.source}</strong>
                        <p className="studio-zone-desc">{c.scope}</p>
                        <div className="studio-zone-ratio">
                          进度：{c.ingestedItems ?? 0} / {c.targetItems ?? '?'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="studio-panel">
                  <h3>高级扩展（需 Lv.3 解锁）</h3>
                  <div className="studio-actions" style={{ marginBottom: 12 }}>
                    <button
                      className="icon-btn"
                      data-ai-action="toggle-new-branch"
                      disabled={!isAdvancedUnlocked}
                      onClick={() => {
                        setShowNewBranch((v) => !v);
                        setShowNewZone(false);
                      }}
                    >
                      <FolderPlus size={14} /> {isAdvancedUnlocked ? '新增分馆' : `新增分馆 (Lv.3 解锁)`}
                    </button>
                    <button
                      className="icon-btn"
                      data-ai-action="toggle-new-zone"
                      disabled={!isAdvancedUnlocked}
                      onClick={() => {
                        setShowNewZone((v) => !v);
                        setShowNewBranch(false);
                      }}
                    >
                      <FolderPlus size={14} /> {isAdvancedUnlocked ? '新增展区' : `新增展区 (Lv.3 解锁)`}
                    </button>
                    <a className="icon-btn" href="./data/ai-agent-manifest.json" target="_blank" rel="noreferrer">
                      <ExternalLink size={13} /> ai-agent-manifest.json
                    </a>
                  </div>

                  {showNewBranch && isAdvancedUnlocked && (
                    <div style={{ marginBottom: 14 }}>
                      <div className="studio-form-grid">
                        <label>分馆 ID<input value={nbId} onChange={(e) => setNbId(e.target.value)} placeholder="architecture" /></label>
                        <label>代号<input value={nbCode} onChange={(e) => setNbCode(e.target.value)} /></label>
                        <label>中文名<input value={nbZh} onChange={(e) => setNbZh(e.target.value)} /></label>
                        <label>英文名<input value={nbEn} onChange={(e) => setNbEn(e.target.value)} /></label>
                        <label>主题色<input value={nbAccent} onChange={(e) => setNbAccent(e.target.value)} /></label>
                        <label>导语<input value={nbTaglineZh} onChange={(e) => setNbTaglineZh(e.target.value)} /></label>
                      </div>
                      <pre className="studio-code">{newBranchPayload}</pre>
                      <div className="studio-actions">
                        <button className="icon-btn" onClick={() => copyText('nb', newBranchPayload)}>
                          <ClipboardCopy size={13} /> 复制 branch.json
                        </button>
                        <button
                          className="btn-primary"
                          onClick={() =>
                            commitViaGitHubApi(
                              `branches/${nbId || 'new-branch'}/branch.json`,
                              newBranchPayload,
                              `feat(branch): propose ${nbId || 'new-branch'}`
                            )
                          }
                        >
                          <Send size={13} /> 提交到 GitHub
                        </button>
                      </div>
                    </div>
                  )}

                  {showNewZone && isAdvancedUnlocked && (
                    <div style={{ marginBottom: 14 }}>
                      <div className="studio-form-grid">
                        <label>
                          所属分馆
                          <select value={nzBranch} onChange={(e) => setNzBranch(e.target.value as ScienceBranchId)}>
                            {PLUGGABLE_BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name.zh}</option>)}
                          </select>
                        </label>
                        <label>展区 ID<input value={nzId} onChange={(e) => setNzId(e.target.value)} placeholder="ancient-hydraulics" /></label>
                        <label>中文名<input value={nzZh} onChange={(e) => setNzZh(e.target.value)} /></label>
                        <label>英文名<input value={nzEn} onChange={(e) => setNzEn(e.target.value)} /></label>
                        <label>年代<input value={nzEra} onChange={(e) => setNzEra(e.target.value)} /></label>
                        <label>目标容量<input type="number" value={nzTarget} onChange={(e) => setNzTarget(Number(e.target.value))} /></label>
                        <label style={{ gridColumn: '1 / -1' }}>策展说明<input value={nzDesc} onChange={(e) => setNzDesc(e.target.value)} /></label>
                      </div>
                      <pre className="studio-code">{newZonePayload}</pre>
                      <div className="studio-actions">
                        <button className="icon-btn" onClick={() => copyText('nz', newZonePayload)}>
                          <ClipboardCopy size={13} /> 复制 zone.json
                        </button>
                        <button
                          className="btn-primary"
                          onClick={() =>
                            commitViaGitHubApi(
                              `zones/${nzBranch}/${nzId || 'new-zone'}/zone.json`,
                              newZonePayload,
                              `feat(zone): add ${nzBranch}/${nzId || 'new-zone'}`
                            )
                          }
                        >
                          <Send size={13} /> 提交到 GitHub
                        </button>
                      </div>
                    </div>
                  )}

                  {isAdvancedUnlocked && (
                    <>
                      <h4 style={{ margin: '10px 0 6px', fontSize: 13 }}>生成新认领锁（claims/{claimIdSlug}.json）</h4>
                      <div className="studio-form-grid">
                        <label>
                          分馆
                          <select value={claimBranch} onChange={(e) => setClaimBranch(e.target.value as ScienceBranchId)}>
                            {PLUGGABLE_BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name.zh}</option>)}
                          </select>
                        </label>
                        <label>
                          展区
                          <select value={claimZone} onChange={(e) => setClaimZone(e.target.value)}>
                            {zonesForClaimBranch.map((z) => <option key={z.id} value={z.id}>{z.name.zh}</option>)}
                          </select>
                        </label>
                        <label>数据源<input value={claimSource} onChange={(e) => setClaimSource(e.target.value)} /></label>
                        <label>认领者<input value={claimAssignee} onChange={(e) => setClaimAssignee(e.target.value)} /></label>
                        <label>
                          类型
                          <select value={claimAssigneeType} onChange={(e) => setClaimAssigneeType(e.target.value as 'human' | 'agent')}>
                            <option value="agent">AI Agent</option>
                            <option value="human">人类</option>
                          </select>
                        </label>
                        <label>条数<input type="number" value={claimTarget} onChange={(e) => setClaimTarget(Number(e.target.value))} /></label>
                        <label style={{ gridColumn: '1 / -1' }}>范围<input value={claimScope} onChange={(e) => setClaimScope(e.target.value)} /></label>
                      </div>
                      <div className="studio-actions" style={{ marginTop: 10 }}>
                        <button className="icon-btn" onClick={() => copyText('claim', claimPayload)}>
                          <ClipboardCopy size={13} /> {copiedId === 'claim' ? '已复制' : '复制认领锁 JSON'}
                        </button>
                        <button
                          className="btn-primary"
                          onClick={() =>
                            commitViaGitHubApi(
                              `claims/${claimIdSlug}.json`,
                              claimPayload,
                              `chore(claim): lock ${claimBranch}/${claimZone}`
                            )
                          }
                        >
                          <Send size={13} /> 写入 GitHub
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {toolboxTab === 'github' && (
              <div className="studio-panel">
                <h3>GitHub 直连配置（可选，Token 仅存当前标签页）</h3>
                <div className="studio-form-grid">
                  <label>
                    Fine-grained PAT (Contents: Read &amp; Write)
                    <input
                      type="password"
                      value={ghToken}
                      onChange={(e) => {
                        setGhToken(e.target.value);
                        sessionStorage.setItem('cm_gh_pat', e.target.value);
                      }}
                      placeholder="github_pat_..."
                    />
                  </label>
                  <label>
                    目标分支
                    <input value={ghBranch} onChange={(e) => setGhBranch(e.target.value)} />
                  </label>
                </div>
                <div className="studio-actions" style={{ marginTop: 12 }}>
                  <a className="icon-btn" href={`${repoUrl}/pulls`} target="_blank" rel="noreferrer">
                    <ExternalLink size={14} /> 查看 PR 审核队列
                  </a>
                  <a className="icon-btn" href={`${repoUrl}/actions`} target="_blank" rel="noreferrer">
                    <ExternalLink size={14} /> 查看 CI 校验日志
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
