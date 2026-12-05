import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCopy,
  Database,
  ExternalLink,
  FolderPlus,
  KeyRound,
  Layers,
  Lock,
  Search,
  Send,
  Sparkles,
  Terminal,
  Trophy,
  User,
} from 'lucide-react';
import humanGuideMd from '../../docs/HUMAN_GUIDE.md?raw';
import agentsProtocolMd from '../../AGENTS.md?raw';
import {
  type CatalogShardManifest,
  type DedupIndex,
  type RewardsLedger,
  type ScienceBranchId,
} from '../types/archive';
import {
  CLAIM_LOCKS,
  PLUGGABLE_BRANCHES,
  PLUGGABLE_ZONES,
  fetchDedupIndex,
  fetchRewardsLedger,
} from '../lib/museumRegistry';

interface MuseumStudioProps {
  shardManifest: CatalogShardManifest | null;
  repoUrl: string;
}

type StudioTab = 'zones' | 'claims' | 'dedup' | 'rewards' | 'guide' | 'github';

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

function buildCompactDslPrompt(params: {
  branch: string;
  zone: string;
  source: string;
  scope: string;
  existingCount: number;
  targetCount: number;
  assignee: string;
}): string {
  return [
    `# MUSEUM_INGEST_TASK (TOKEN-OPTIMIZED DSL)`,
    `TARGET: ${params.branch}/${params.zone} (${params.existingCount}/${params.targetCount})`,
    `ASSIGNEE: ${params.assignee}`,
    `SOURCE: ${params.source}`,
    `SCOPE: ${params.scope}`,
    `PIPELINE:`,
    `  1. Fetch raw metadata (CC0/PD only, NO large binary downloads) -> raw.json`,
    `  2. Run 0-token dedup & auto-route:`,
    `     node scripts/ingest/reconcile.mjs raw.json --out ingest/${params.zone}.json --low pending.json`,
    `  3. ONLY process pending.json (low-confidence items): assign branch/zone & concise title.zh`,
    `  4. Validate: npm run validate:archives && npm run build:shards`,
    `OUTPUT_SCHEMA_MIN: {id, branch, zone, year, yearLabel, title:{zh,en}, subtitle:{zh,en}, institutionName, officialPage, license}`,
  ].join('\n');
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
    defaultBranch: 'aerospace',
    defaultZone: 'rocketry-apollo',
    defaultQuery: 'unit_code:NASM AND (Apollo OR Saturn OR Rocket) AND online_media_type:Images',
    envHint: '可选环境变量 SMITHSONIAN_API_KEY（默认使用 DEMO_KEY）',
  },
  {
    id: 'smg-uk',
    label: 'Science Museum Group UK',
    script: 'scripts/ingest/smg-uk.mjs',
    defaultBranch: 'computing',
    defaultZone: 'ancient-mechanical-calc',
    defaultQuery: 'calculator,abacus,slide rule,astrolabe',
    envHint: '无需 API Key；支持 --mode computing / --mode medical',
  },
  {
    id: 'wellcome',
    label: 'Wellcome Collection (开放医学档案)',
    script: 'scripts/ingest/wellcome.mjs',
    defaultBranch: 'bioscience',
    defaultZone: 'medical-genetics',
    defaultQuery: 'microscope,x-ray,vaccine,genetics',
    envHint: '无需 API Key；自动过滤 CC0 / PDM / CC-BY',
  },
  {
    id: 'met-cleveland',
    label: 'The Met + Cleveland Museum (CC0)',
    script: 'scripts/ingest/met-cleveland.mjs',
    defaultBranch: 'industrial',
    defaultZone: 'materials-metallurgy',
    defaultQuery: 'bronze,porcelain,ceramic,iron,astrolabe',
    envHint: '无需 API Key；双馆 CC0 并发采样',
  },
  {
    id: 'wikidata',
    label: 'Wikidata SPARQL 跨库知识图谱',
    script: 'scripts/ingest/wikidata.mjs',
    defaultBranch: 'computing',
    defaultZone: 'ancient-mechanical-calc',
    defaultQuery: '',
    envHint: '无需 API Key；自动携带 wikidataQid 与中英文标签',
  },
];

export function MuseumStudio({ shardManifest, repoUrl }: MuseumStudioProps) {
  const [tab, setTab] = useState<StudioTab>('zones');
  const [branchFilter, setBranchFilter] = useState<'all' | ScienceBranchId>('all');
  const [dedupIndex, setDedupIndex] = useState<DedupIndex | null>(null);
  const [rewards, setRewards] = useState<RewardsLedger | null>(null);
  const [guideMode, setGuideMode] = useState<'human' | 'ai' | 'crawlers'>('human');
  const [crawlerId, setCrawlerId] = useState<string>('smithsonian');
  const [crawlerBranch, setCrawlerBranch] = useState<ScienceBranchId>('aerospace');
  const [crawlerZone, setCrawlerZone] = useState<string>('rocketry-apollo');
  const [crawlerQuery, setCrawlerQuery] = useState<string>(CRAWLER_PRESETS[0].defaultQuery);
  const [crawlerLimit, setCrawlerLimit] = useState<number>(500);
  const [crawlerDryRun, setCrawlerDryRun] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  // Claim builder inputs
  const [claimBranch, setClaimBranch] = useState<ScienceBranchId>('aerospace');
  const [claimZone, setClaimZone] = useState('rocketry-apollo');
  const [claimSource, setClaimSource] = useState('Smithsonian Open Access API');
  const [claimScope, setClaimScope] = useState('unit_code:NASM AND Apollo (CC0)');
  const [claimAssignee, setClaimAssignee] = useState('flash-agent-01');
  const [claimAssigneeType, setClaimAssigneeType] = useState<'human' | 'agent'>('agent');
  const [claimTarget, setClaimTarget] = useState(1000);

  // Curator identity & Lv.3 permission gate
  const [activeCuratorId, setActiveCuratorId] = useState<string>('COVID-19godie');

  // New pluggable branch builder inputs (Lv.3+)
  const [showNewBranch, setShowNewBranch] = useState(false);
  const [nbId, setNbId] = useState('');
  const [nbCode, setNbCode] = useState('ARCH');
  const [nbZh, setNbZh] = useState('');
  const [nbEn, setNbEn] = useState('');
  const [nbAccent, setNbAccent] = useState('#0369a1');
  const [nbTaglineZh, setNbTaglineZh] = useState('');

  // New pluggable zone builder inputs (Lv.3+)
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

  const aiContextPayload = useMemo(() => {
    const openClaims = CLAIM_LOCKS.filter((c) => c.status === 'open').map((c) => ({
      id: c.id,
      branch: c.branch,
      zone: c.zone,
      source: c.source,
      targetItems: c.targetItems,
    }));
    const topNeededZones = [...PLUGGABLE_ZONES]
      .map((z) => {
        const current = zoneCounts.get(`${z.branch}/${z.id}`) ?? 0;
        const target = z.targetCount ?? 1000;
        return { branch: z.branch, zone: z.id, current, target, gap: Math.max(0, target - current) };
      })
      .sort((a, b) => b.gap - a.gap)
      .slice(0, 5);
    return {
      studioRoute: '#/studio',
      activeTab: tab,
      totalZones: PLUGGABLE_ZONES.length,
      totalIndexed: shardManifest?.totalCount ?? 0,
      openClaims,
      topNeededZones,
      manifestUrl: './data/ai-agent-manifest.json',
      dedupIndexUrl: './data/dedup-index.json',
    };
  }, [tab, zoneCounts, shardManifest]);

  const aiTakeoverPack = useMemo(
    () =>
      [
        `# AI AGENT TAKEOVER PACK (COVID-19godie/cyber-museum)`,
        `1. Read AGENTS.md & public/data/ai-agent-manifest.json first (do NOT scan whole repo).`,
        `2. Open claims available: ${aiContextPayload.openClaims.map((c) => c.id).join(', ') || 'none'}`,
        `3. Top needed zone: ${aiContextPayload.topNeededZones[0]?.branch}/${aiContextPayload.topNeededZones[0]?.zone} (gap: ${aiContextPayload.topNeededZones[0]?.gap})`,
        `4. Zero-token dedup + auto-route command:`,
        `   node scripts/ingest/reconcile.mjs raw.json --out ingest/batch.json --low pending.json`,
        `5. Gate before PR: npm run validate:archives && npm run build`,
      ].join('\n'),
    [aiContextPayload]
  );

  const filteredZones = useMemo(
    () => PLUGGABLE_ZONES.filter((z) => branchFilter === 'all' || z.branch === branchFilter),
    [branchFilter]
  );

  const zonesForClaimBranch = useMemo(
    () => PLUGGABLE_ZONES.filter((z) => z.branch === claimBranch),
    [claimBranch]
  );

  useEffect(() => {
    if (zonesForClaimBranch.length > 0 && !zonesForClaimBranch.some((z) => z.id === claimZone)) {
      setClaimZone(zonesForClaimBranch[0].id);
    }
  }, [claimBranch, zonesForClaimBranch, claimZone]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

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

  const claimIdSlug = `${claimBranch}-${claimZone}-${claimSource
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24)}`;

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

  const claimDslPrompt = useMemo(
    () =>
      buildCompactDslPrompt({
        branch: claimBranch,
        zone: claimZone,
        source: claimSource,
        scope: claimScope,
        existingCount: zoneCounts.get(`${claimBranch}/${claimZone}`) ?? 0,
        targetCount: Number(claimTarget) || 500,
        assignee: claimAssignee,
      }),
    [claimBranch, claimZone, claimSource, claimScope, zoneCounts, claimTarget, claimAssignee]
  );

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
      setGhStatus('请先在「GitHub 直连」标签页填入 Personal Access Token，或使用右侧「在 GitHub 创建 PR」按钮。');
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
      `# 1. 创建独立采集分支（Phase B 仅写 ingest/ 与 claims/，与 Phase C 策展零冲突）`,
      `git checkout -b ingest/${sliceId}`,
      ``,
      `# 2. 运行开源博物馆采集器（自动拉取线上 dedup-index.json 预去重 + 礼貌限速）`,
      `node ${selectedCrawler.script} --branch ${crawlerBranch} --zone ${crawlerZone} --limit ${crawlerLimit}${qFlag} --out ${rawFile}${dryFlag}`,
      ``,
      ...(crawlerDryRun
        ? [`# 当前为 --dry-run 演练模式，确认条数后去掉 --dry-run 再执行下方入库命令：`]
        : [
            `# 3. 零 Token 查重与自动归类入库`,
            `node scripts/ingest/reconcile.mjs ${rawFile} --slice-id ${sliceId}`,
            `rm -f ${rawFile}`,
            ``,
            `# 4. 全库校验并提交 PR（只提交 ingest/，不要修改 archives/ 或 curations/）`,
            `npm run validate:archives`,
            `git add ingest/${sliceId}.json && git commit -m "ingest: add ${sliceId} batch"`,
          ]),
    ].join('\n');
  }, [selectedCrawler, crawlerBranch, crawlerZone, crawlerQuery, crawlerLimit, crawlerDryRun]);

  return (
    <main className="editorial-shell">
      <script
        id="museum-ai-context"
        type="application/json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aiContextPayload) }}
      />
      <header className="pavilion-header">
        <div>
          <span className="kicker">MUSEUM STUDIO · GITHUB-BACKED CMS &amp; COLLABORATION WORKBENCH</span>
          <h2 className="pavilion-title">策展管理后台与多人/多 Agent 协同中心</h2>
          <p className="pavilion-tagline">
            0-Token 算法预筛 + 紧凑结构化 Agent 提示词 + Git 自动核算 Rewards 升级体系（纯静态架构，不消耗家用宽带）。
          </p>
        </div>
        <div className="studio-actions">
          <button
            className="btn-primary"
            data-ai-action="copy-takeover-pack"
            onClick={() => copyText('ai-takeover', aiTakeoverPack)}
          >
            <Bot size={14} />
            {copiedId === 'ai-takeover' ? '已复制 AI 接管指令包' : '复制 AI 接管指令包'}
          </button>
        </div>
      </header>

      {/* 策展人身份与等级权限条 */}
      <section className="studio-identity-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="pill" style={{ borderColor: isAdvancedUnlocked ? '#16a34a' : '#d97706', color: isAdvancedUnlocked ? '#16a34a' : '#d97706' }}>
            Lv.{currentCurator.level} {currentCurator.rankTitle} · {currentCurator.totalXp} XP
          </span>
          <span style={{ fontSize: 13 }}>
            {isAdvancedUnlocked
              ? '已解锁全部高级策展权限：可提议新增分馆 / 展区、发布新任务切片及参与 PR 审核。'
              : `当前为 Lv.1–2 基础权限（可认领现有任务与提交展品）；距 Lv.3 解锁高级权限还差 ${xpToLv3} XP。`}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            切换策展人视角:
            <select
              data-ai-field="curator-identity"
              value={activeCuratorId}
              onChange={(e) => setActiveCuratorId(e.target.value)}
              style={{ padding: '5px 8px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)' }}
            >
              {(rewards?.curators ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} (Lv.{c.level} · {c.totalXp} XP)
                </option>
              ))}
              <option value="guest">guest (Lv.1 · 0 XP 访客)</option>
            </select>
          </label>
          {isAdvancedUnlocked && (
            <a className="icon-btn" href={`${repoUrl}/pulls`} target="_blank" rel="noreferrer">
              <ExternalLink size={13} /> PR 审核队列
            </a>
          )}
        </div>
      </section>

      {/* KPI 概览条 */}
      <section className="studio-kpi-grid">
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">可插拔标准展区</span>
          <strong className="studio-kpi-value">{PLUGGABLE_ZONES.length}</strong>
          <span className="studio-kpi-sub">目标总容量 {totalTarget.toLocaleString()}</span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">当前已分片入库</span>
          <strong className="studio-kpi-value">{shardManifest?.totalCount ?? 0}</strong>
          <span className="studio-kpi-sub">指纹库 {dedupIndex?.totalRecords ?? 0} 条</span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">活跃认领切片</span>
          <strong className="studio-kpi-value">{CLAIM_LOCKS.length}</strong>
          <span className="studio-kpi-sub">
            完成 {CLAIM_LOCKS.filter((c) => c.status === 'completed').length} · 待认领{' '}
            {CLAIM_LOCKS.filter((c) => c.status === 'open').length}
          </span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">在榜策展人 / Agent</span>
          <strong className="studio-kpi-value">{rewards?.totalCurators ?? 0}</strong>
          <span className="studio-kpi-sub">Git 账本自动核算 XP</span>
        </div>
      </section>

      {/* Studio Tabs */}
      <div className="pavilion-toolbar" style={{ marginBottom: 16 }}>
        <div className="mode-switch">
          <button data-ai-tab="zones" className={tab === 'zones' ? 'active' : ''} onClick={() => setTab('zones')}>
            <Layers size={14} /> 展区蓝图 ({PLUGGABLE_ZONES.length})
          </button>
          <button data-ai-tab="claims" className={tab === 'claims' ? 'active' : ''} onClick={() => setTab('claims')}>
            <Lock size={14} /> 认领锁 &amp; 提示词 ({CLAIM_LOCKS.length})
          </button>
          <button data-ai-tab="dedup" className={tab === 'dedup' ? 'active' : ''} onClick={() => setTab('dedup')}>
            <Database size={14} /> 查重与自动归类
          </button>
          <button data-ai-tab="rewards" className={tab === 'rewards' ? 'active' : ''} onClick={() => setTab('rewards')}>
            <Trophy size={14} /> 策展荣誉榜
          </button>
          <button data-ai-tab="guide" className={tab === 'guide' ? 'active' : ''} onClick={() => setTab('guide')}>
            <BookOpen size={14} /> 使用说明 (人类/AI)
          </button>
          <button data-ai-tab="github" className={tab === 'github' ? 'active' : ''} onClick={() => setTab('github')}>
            <KeyRound size={14} /> GitHub 直连
          </button>
        </div>
      </div>

      {ghStatus && (
        <div className="studio-status-banner">
          <span>{ghStatus}</span>
          <button className="icon-btn" onClick={() => setGhStatus(null)}>关闭</button>
        </div>
      )}

      {/* TAB 1: 可插拔展区蓝图 */}
      {tab === 'zones' && (
        <section>
          <div className="pavilion-toolbar">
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
            <div className="studio-actions">
              <button
                className="icon-btn"
                data-ai-action="toggle-new-branch"
                disabled={!isAdvancedUnlocked}
                title={isAdvancedUnlocked ? '提议新增一级分馆（通过审核后生效）' : `需 Lv.3 解锁（还差 ${xpToLv3} XP）`}
                onClick={() => {
                  setShowNewBranch((v) => !v);
                  setShowNewZone(false);
                }}
              >
                <FolderPlus size={14} /> {isAdvancedUnlocked ? (showNewBranch ? '收起新建分馆' : '新增可插拔分馆') : '新增分馆 (Lv.3 解锁)'}
              </button>
              <button
                className="btn-primary"
                data-ai-action="toggle-new-zone"
                disabled={!isAdvancedUnlocked}
                title={isAdvancedUnlocked ? '提议新增展区' : `需 Lv.3 解锁（还差 ${xpToLv3} XP）`}
                onClick={() => {
                  setShowNewZone((v) => !v);
                  setShowNewBranch(false);
                }}
              >
                <FolderPlus size={14} /> {isAdvancedUnlocked ? (showNewZone ? '收起新建展区' : '新增可插拔展区') : '新增展区 (Lv.3 解锁)'}
              </button>
            </div>
          </div>

          {showNewBranch && isAdvancedUnlocked && (
            <div className="studio-panel" style={{ marginBottom: 18 }}>
              <h3>新增可插拔一级分馆 (`branches/&lt;id&gt;/branch.json` · 经 PR 审核合并后生效)</h3>
              <div className="studio-form-grid">
                <label>
                  分馆 ID (小写连字符)
                  <input value={nbId} onChange={(e) => setNbId(e.target.value)} placeholder="e.g. architecture" />
                </label>
                <label>
                  分馆代号 (2~6 大写字母)
                  <input value={nbCode} onChange={(e) => setNbCode(e.target.value)} placeholder="ARCH" />
                </label>
                <label>
                  中文名称
                  <input value={nbZh} onChange={(e) => setNbZh(e.target.value)} placeholder="建筑工程与城市结构" />
                </label>
                <label>
                  英文名称
                  <input value={nbEn} onChange={(e) => setNbEn(e.target.value)} placeholder="Architecture & Civil" />
                </label>
                <label>
                  主题色 (Hex)
                  <input value={nbAccent} onChange={(e) => setNbAccent(e.target.value)} placeholder="#0369a1" />
                </label>
              </div>
              <label style={{ display: 'block', marginTop: 10 }}>
                分馆导语
                <input
                  style={{ width: '100%', marginTop: 4 }}
                  value={nbTaglineZh}
                  onChange={(e) => setNbTaglineZh(e.target.value)}
                  placeholder="从斗拱木构、罗马穹顶到现代大跨度悬索桥与参数化建筑"
                />
              </label>
              <pre className="studio-code">{newBranchPayload}</pre>
              <div className="studio-actions">
                <button className="icon-btn" onClick={() => copyText('nb', newBranchPayload)}>
                  <ClipboardCopy size={14} /> {copiedId === 'nb' ? '已复制 JSON' : '复制 branch.json'}
                </button>
                <a
                  className="icon-btn"
                  href={`${repoUrl}/new/main?filename=${encodeURIComponent(`branches/${nbId || 'new-branch'}/branch.json`)}&value=${encodeURIComponent(newBranchPayload)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} /> 提交新分馆审核 PR
                </a>
                <button
                  className="btn-primary"
                  onClick={() =>
                    commitViaGitHubApi(
                      `branches/${nbId || 'new-branch'}/branch.json`,
                      newBranchPayload,
                      `feat(branch): propose new pavilion ${nbId || 'new-branch'}`
                    )
                  }
                >
                  <Send size={14} /> GitHub API 直接提交
                </button>
              </div>
            </div>
          )}

          {showNewZone && isAdvancedUnlocked && (
            <div className="studio-panel" style={{ marginBottom: 18 }}>
              <h3>新增可插拔展区 (`zones/&lt;branch&gt;/&lt;id&gt;/zone.json`)</h3>
              <div className="studio-form-grid">
                <label>
                  所属分馆
                  <select value={nzBranch} onChange={(e) => setNzBranch(e.target.value as ScienceBranchId)}>
                    {PLUGGABLE_BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>{b.name.zh}</option>
                    ))}
                  </select>
                </label>
                <label>
                  展区 ID (小写连字符)
                  <input value={nzId} onChange={(e) => setNzId(e.target.value)} placeholder="e.g. ancient-hydraulics" />
                </label>
                <label>
                  中文名称
                  <input value={nzZh} onChange={(e) => setNzZh(e.target.value)} placeholder="古代水利与灌溉机械" />
                </label>
                <label>
                  英文名称
                  <input value={nzEn} onChange={(e) => setNzEn(e.target.value)} placeholder="Ancient Hydraulics" />
                </label>
                <label>
                  年代跨度
                  <input value={nzEra} onChange={(e) => setNzEra(e.target.value)} />
                </label>
                <label>
                  目标容量
                  <input type="number" value={nzTarget} onChange={(e) => setNzTarget(Number(e.target.value))} />
                </label>
              </div>
              <label style={{ display: 'block', marginTop: 10 }}>
                策展说明
                <input
                  style={{ width: '100%', marginTop: 4 }}
                  value={nzDesc}
                  onChange={(e) => setNzDesc(e.target.value)}
                  placeholder="都江堰、阿基米德螺旋泵、翻车与水力机械演进"
                />
              </label>
              <pre className="studio-code">{newZonePayload}</pre>
              <div className="studio-actions">
                <button className="icon-btn" onClick={() => copyText('nz', newZonePayload)}>
                  <ClipboardCopy size={14} /> {copiedId === 'nz' ? '已复制 JSON' : '复制 zone.json'}
                </button>
                <a
                  className="icon-btn"
                  href={`${repoUrl}/new/main?filename=${encodeURIComponent(`zones/${nzBranch}/${nzId || 'new-zone'}/zone.json`)}&value=${encodeURIComponent(newZonePayload)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} /> 在 GitHub 创建 PR
                </a>
                <button
                  className="btn-primary"
                  onClick={() =>
                    commitViaGitHubApi(
                      `zones/${nzBranch}/${nzId || 'new-zone'}/zone.json`,
                      newZonePayload,
                      `feat(zone): add pluggable zone ${nzBranch}/${nzId || 'new-zone'}`
                    )
                  }
                >
                  <Send size={14} /> GitHub API 直接提交
                </button>
              </div>
            </div>
          )}

          <div className="studio-zone-grid">
            {filteredZones.map((z) => {
              const count = zoneCounts.get(`${z.branch}/${z.id}`) ?? 0;
              const target = z.targetCount ?? 1000;
              const pct = Math.min(100, Math.round((count / target) * 100));
              const branchMeta = PLUGGABLE_BRANCHES.find((b) => b.id === z.branch);
              const dslPrompt = buildCompactDslPrompt({
                branch: z.branch,
                zone: z.id,
                source: (z.recommendedSources ?? ['Smithsonian', 'Wikidata']).join(', '),
                scope: `${z.eraSpan} | ${z.name.en}`,
                existingCount: count,
                targetCount: target,
                assignee: 'flash-agent',
              });
              return (
                <article key={`${z.branch}/${z.id}`} className="studio-zone-card">
                  <div className="studio-zone-head">
                    <span className="pill" style={{ borderColor: branchMeta?.accent, color: branchMeta?.accent }}>
                      {branchMeta?.code} · {z.eraSpan}
                    </span>
                    <span className="studio-zone-ratio">
                      {count} / {target.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <h4>{z.name.zh}</h4>
                  <p className="studio-zone-en">{z.name.en} · <code>{z.id}</code></p>
                  <p className="studio-zone-desc">{z.description}</p>
                  <div className="studio-progress-track">
                    <div
                      className="studio-progress-fill"
                      style={{ width: `${Math.max(pct, count > 0 ? 3 : 0)}%`, background: branchMeta?.accent }}
                    />
                  </div>
                  {z.recommendedSources && z.recommendedSources.length > 0 && (
                    <div className="card-tags" style={{ marginTop: 10 }}>
                      {z.recommendedSources.map((s) => (
                        <span key={s} className="tag-badge">{s}</span>
                      ))}
                    </div>
                  )}
                  <div className="studio-actions" style={{ marginTop: 10 }}>
                    <button
                      className="icon-btn"
                      onClick={() => copyText(`dsl-${z.id}`, dslPrompt)}
                    >
                      <Sparkles size={13} />
                      {copiedId === `dsl-${z.id}` ? '已复制省Token提示词' : '复制省Token提示词'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: 认领锁 & 结构化提示词 */}
      {tab === 'claims' && (
        <section className="studio-two-col">
          <div className="studio-panel">
            <h3>当前采集切片认领锁 (`claims/*.json`)</h3>
            <p className="pavilion-tagline" style={{ marginBottom: 12 }}>
              每个切片锁定「分馆 + 展区 + 数据源 + 范围」，可一键复制对应 Flash Agent 省 Token 提示词。
            </p>
            <div className="studio-claim-list">
              {CLAIM_LOCKS.map((c) => {
                const cPrompt = buildCompactDslPrompt({
                  branch: c.branch,
                  zone: c.zone,
                  source: c.source,
                  scope: c.scope,
                  existingCount: c.ingestedItems ?? 0,
                  targetCount: c.targetItems ?? 500,
                  assignee: c.assignee,
                });
                return (
                  <div key={c.id} className="studio-claim-item">
                    <div className="studio-zone-head">
                      <span className={`pill claim-status-${c.status}`}>{c.status.toUpperCase()}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {c.rewardXpEstimate && (
                          <span className="tag-badge" style={{ color: '#16a34a', fontWeight: 600 }}>
                            +{c.rewardXpEstimate} XP
                          </span>
                        )}
                        <span className="studio-zone-ratio">
                          {c.assigneeType === 'agent' ? <Bot size={13} /> : <User size={13} />} {c.assignee}
                        </span>
                      </div>
                    </div>
                    <strong>{c.branch} / {c.zone} — {c.source}</strong>
                    <p className="studio-zone-desc">{c.scope}</p>
                    {c.acceptanceCriteria && c.acceptanceCriteria.length > 0 && (
                      <div className="studio-zone-ratio" style={{ marginBottom: 6 }}>
                        验收：{c.acceptanceCriteria.join(' · ')}
                      </div>
                    )}
                    <div className="studio-zone-head">
                      <span className="studio-zone-ratio">
                        进度：{c.ingestedItems ?? 0} / {c.targetItems ?? '?'}
                        {c.expiresAt ? ` · TTL ${c.expiresAt}` : ''}
                      </span>
                      <button className="icon-btn" onClick={() => copyText(`cp-${c.id}`, cPrompt)}>
                        <Sparkles size={12} /> {copiedId === `cp-${c.id}` ? '已复制 DSL' : '复制提示词'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="studio-panel">
            <h3>{isAdvancedUnlocked ? '发布新任务 / 生成认领锁 + Flash Agent 提示词' : '发布新任务（需 Lv.3 解锁）'}</h3>
            {!isAdvancedUnlocked ? (
              <div className="dedup-warn" style={{ borderColor: '#d97706', color: '#d97706' }}>
                <Lock size={18} />
                <div>
                  <strong>当前身份为 Lv.{currentCurator.level} {currentCurator.rankTitle}（{currentCurator.totalXp} XP）</strong>
                  <p style={{ margin: '4px 0 0', fontSize: 13 }}>
                    Lv.1–2 可在左侧直接认领现有 <code>OPEN</code> 任务或提交展品；达到 <strong>Lv.3 展区策展人（350 XP）</strong> 后自动解锁「发布新采集任务」与「新增分馆/展区」权限（还差 {xpToLv3} XP）。
                  </p>
                </div>
              </div>
            ) : (
            <>
            <div className="studio-form-grid">
              <label>
                分馆
                <select value={claimBranch} onChange={(e) => setClaimBranch(e.target.value as ScienceBranchId)}>
                  {PLUGGABLE_BRANCHES.map((b) => (
                    <option key={b.id} value={b.id}>{b.name.zh}</option>
                  ))}
                </select>
              </label>
              <label>
                展区
                <select value={claimZone} onChange={(e) => setClaimZone(e.target.value)}>
                  {zonesForClaimBranch.map((z) => (
                    <option key={z.id} value={z.id}>{z.name.zh}</option>
                  ))}
                </select>
              </label>
              <label>
                数据源
                <input value={claimSource} onChange={(e) => setClaimSource(e.target.value)} />
              </label>
              <label>
                认领者（GitHub ID 或 Agent 名）
                <input value={claimAssignee} onChange={(e) => setClaimAssignee(e.target.value)} />
              </label>
              <label>
                执行者类型
                <select
                  value={claimAssigneeType}
                  onChange={(e) => setClaimAssigneeType(e.target.value as 'human' | 'agent')}
                >
                  <option value="agent">AI Agent / Flash 节点</option>
                  <option value="human">人类策展协作者</option>
                </select>
              </label>
              <label>
                预计条数
                <input type="number" value={claimTarget} onChange={(e) => setClaimTarget(Number(e.target.value))} />
              </label>
            </div>
            <label style={{ display: 'block', marginTop: 10 }}>
              切片范围（API Query / 年代 / 分类边界）
              <input
                style={{ width: '100%', marginTop: 4 }}
                value={claimScope}
                onChange={(e) => setClaimScope(e.target.value)}
              />
            </label>
            <h4 style={{ margin: '12px 0 4px', fontSize: 13 }}>认领锁 JSON (`claims/{claimIdSlug}.json`)</h4>
            <pre className="studio-code">{claimPayload}</pre>
            <h4 style={{ margin: '12px 0 4px', fontSize: 13 }}>紧凑结构化提示词（~140 Tokens · 配合 0-Token 预筛脚本）</h4>
            <pre className="studio-code">{claimDslPrompt}</pre>
            <div className="studio-actions">
              <button className="icon-btn" onClick={() => copyText('claim-dsl', claimDslPrompt)}>
                <Sparkles size={14} /> {copiedId === 'claim-dsl' ? '已复制 DSL 提示词' : '复制 Agent 提示词'}
              </button>
              <button className="icon-btn" onClick={() => copyText('claim', claimPayload)}>
                <ClipboardCopy size={14} /> {copiedId === 'claim' ? '已复制锁' : '复制认领锁'}
              </button>
              <a
                className="icon-btn"
                href={`${repoUrl}/new/main?filename=${encodeURIComponent(`claims/${claimIdSlug}.json`)}&value=${encodeURIComponent(claimPayload)}`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={14} /> 在 GitHub 创建认领 PR
              </a>
              <button
                className="btn-primary"
                onClick={() =>
                  commitViaGitHubApi(
                    `claims/${claimIdSlug}.json`,
                    claimPayload,
                    `chore(claim): lock ${claimBranch}/${claimZone} for ${claimAssignee}`
                  )
                }
              >
                <Send size={14} /> 直接写入认领锁
              </button>
            </div>
            </>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: 提交前查重与自动归类 */}
      {tab === 'dedup' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="studio-panel">
            <h3>单条指纹预检 (`public/data/dedup-index.json`)</h3>
            <p className="pavilion-tagline" style={{ marginBottom: 14 }}>
              即时比对当前库内 {dedupIndex?.totalRecords ?? 0} 条指纹。
            </p>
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
                <div style={{ display: 'flex', gap: 6 }}>
                  <input style={{ flex: 2 }} value={chkTitle} onChange={(e) => setChkTitle(e.target.value)} placeholder="Voyager" />
                  <input style={{ flex: 1 }} value={chkYear} onChange={(e) => setChkYear(e.target.value)} placeholder="1977" />
                </div>
              </label>
            </div>

            <div className="studio-dedup-result" style={{ marginTop: 16 }}>
              {dedupHits.length === 0 ? (
                <div className="dedup-ok">
                  <CheckCircle2 size={18} />
                  <span>
                    <Search size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    未检测到重复指纹，可以安全采集或提交！
                  </span>
                </div>
              ) : (
                <div className="dedup-warn">
                  <AlertTriangle size={18} />
                  <div>
                    <strong>检测到 {dedupHits.length} 处指纹冲突（将触发 CI 拦截）：</strong>
                    <ul>
                      {dedupHits.map((h) => (
                        <li key={h.field + h.value}>
                          [{h.field}] <code>{h.value}</code> 已被现有展品 <code>{h.existingId}</code> 占用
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
              <h3 style={{ margin: 0 }}>批量 JSON 冲突剥离 &amp; 0-Token 两段式自动归类</h3>
              <button className="icon-btn" onClick={() => setBatchRaw(SAMPLE_BATCH_JSON)}>
                加载 3 条混合示例（含 1 冲突 + 1 高置信 + 1 低置信）
              </button>
            </div>
            <p className="pavilion-tagline" style={{ marginBottom: 10 }}>
              粘贴采集原始 JSON 数组（或命令行运行 <code>npm run reconcile -- raw.json</code>）：自动剔除冲突项，高/中置信度直接路由至对应展区，低置信度单独剥离给 Flash Agent。
            </p>
            <textarea
              data-ai-field="batch-raw"
              className="studio-textarea"
              rows={7}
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
              <div className="studio-triage-grid" style={{ marginTop: 14 }}>
                <div className="studio-triage-box">
                  <strong style={{ color: '#dc2626' }}>1. 已自动剔除冲突 ({batchResult.conflicts.length})</strong>
                  <pre className="studio-code">{JSON.stringify(batchResult.conflicts, null, 2)}</pre>
                </div>
                <div className="studio-triage-box">
                  <div className="studio-zone-head">
                    <strong style={{ color: '#16a34a' }}>2. 0-Token 自动归类直入 (`ingest/`) ({batchResult.routed.length})</strong>
                    <button
                      className="icon-btn"
                      onClick={() => copyText('routed', JSON.stringify(batchResult.routed, null, 2))}
                    >
                      <ClipboardCopy size={12} /> {copiedId === 'routed' ? '已复制' : '复制干净包'}
                    </button>
                  </div>
                  <pre className="studio-code">{JSON.stringify(batchResult.routed, null, 2)}</pre>
                </div>
                <div className="studio-triage-box">
                  <div className="studio-zone-head">
                    <strong style={{ color: '#d97706' }}>3. 低置信度待 Flash Agent 裁定 ({batchResult.lowConfidence.length})</strong>
                    <button
                      className="icon-btn"
                      onClick={() => copyText('low', JSON.stringify(batchResult.lowConfidence, null, 2))}
                    >
                      <ClipboardCopy size={12} /> {copiedId === 'low' ? '已复制' : '复制待裁定'}
                    </button>
                  </div>
                  <pre className="studio-code">{JSON.stringify(batchResult.lowConfidence, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 4: Rewards 策展荣誉榜 */}
      {tab === 'rewards' && (
        <section className="studio-panel">
          <div className="studio-zone-head" style={{ marginBottom: 10 }}>
            <div>
              <h3 style={{ margin: 0 }}>策展人贡献积分与等级账本 (`public/data/rewards-ledger.json`)</h3>
              <p className="pavilion-tagline" style={{ margin: '4px 0 0' }}>
                双轨防刷核算：策展精修分（旗舰 +50 / 长文 +20 / 交互组件 +40 / Scrollytelling +100）+ 算力采集分（单切片封顶 + 对数衰减），由 CI 自动统计。
              </p>
            </div>
          </div>

          {rewards && (
            <>
              <div className="studio-rank-strip">
                {rewards.levels.map((lv) => (
                  <div key={lv.level} className="studio-rank-pill">
                    <span>Lv.{lv.level}</span>
                    <strong>{lv.title}</strong>
                    <small>{lv.minXp}+ XP</small>
                  </div>
                ))}
              </div>

              <div className="studio-rewards-list" style={{ marginTop: 14 }}>
                {rewards.curators.map((c, idx) => {
                  const pct = c.nextLevelXp
                    ? Math.min(100, Math.round((c.totalXp / c.nextLevelXp) * 100))
                    : 100;
                  return (
                    <article key={c.id} className="studio-reward-card">
                      <div className="studio-zone-head">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="reward-rank-num">#{idx + 1}</span>
                          <div>
                            <strong style={{ fontSize: 15 }}>
                              {c.kind === 'agent' ? <Bot size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> : <User size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />}
                              {c.id}
                            </strong>
                            <div className="studio-zone-ratio">
                              Lv.{c.level} {c.rankTitle} · 精修 {c.curationXp} XP + 采集 {c.ingestXp} XP
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <strong style={{ fontSize: 18, fontFamily: 'var(--font-mono)' }}>{c.totalXp} XP</strong>
                          <div className="studio-zone-ratio">
                            {c.nextLevelXp ? `距下一级 ${c.nextLevelXp - c.totalXp} XP` : '已达最高荣誉'}
                          </div>
                        </div>
                      </div>
                      <div className="studio-progress-track" style={{ margin: '8px 0' }}>
                        <div className="studio-progress-fill" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
                      </div>
                      <div className="studio-zone-head">
                        <span className="studio-zone-ratio">
                          旗舰 {c.archivesCount} · 长文 {c.essaysCount} · 组件 {c.widgetsCount} · 专题 {c.curationsCount} · 批量入库 {c.ingestedItemsCount}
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
            </>
          )}
        </section>
      )}

      {/* TAB 5: 使用说明 (人类 / AI / 开源采集器) */}
      {tab === 'guide' && (
        <section className="studio-panel">
          <div className="studio-zone-head" style={{ marginBottom: 14 }}>
            <div className="provenance-pills">
              <button
                data-ai-action="guide-human"
                className={`prov-pill ${guideMode === 'human' ? 'active' : ''}`}
                onClick={() => setGuideMode('human')}
              >
                <User size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                人类策展与协作手册 (`docs/HUMAN_GUIDE.md`)
              </button>
              <button
                data-ai-action="guide-ai"
                className={`prov-pill ${guideMode === 'ai' ? 'active' : ''}`}
                onClick={() => setGuideMode('ai')}
              >
                <Bot size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                AI Agent 零冗余接管协议 (`AGENTS.md`)
              </button>
              <button
                data-ai-action="guide-crawlers"
                className={`prov-pill ${guideMode === 'crawlers' ? 'active' : ''}`}
                onClick={() => setGuideMode('crawlers')}
              >
                <Terminal size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                开源采集器向导 (`scripts/ingest/`)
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
              {copiedId === 'active-guide'
                ? '已复制'
                : guideMode === 'human'
                ? '复制人类手册'
                : guideMode === 'ai'
                ? '复制 AI 接管协议'
                : '复制采集命令'}
            </button>
          </div>

          {guideMode === 'crawlers' ? (
            <div className="studio-crawler-wizard">
              <div className="dedup-ok" style={{ marginBottom: 14 }}>
                <CheckCircle2 size={16} />
                <div>
                  <strong>Phase B + Phase C 并行目录隔离规范：</strong>
                  Phase B（开源采集器）仅写入 <code>ingest/</code> 与 <code>claims/</code>；Phase C（双语精编与策展）仅写入{' '}
                  <code>archives/</code> 与 <code>curations/</code>。两者可同时并行提 PR，合并入 <code>main</code> 时由 CI 自动汇总全馆分片，零 Git 冲突。
                </div>
              </div>

              <div className="studio-form-grid">
                <label>
                  开源博物馆采集器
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
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  目标分馆（Branch）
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
                      <option key={b.id} value={b.id}>
                        {b.name.zh} ({b.id})
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  目标展区（Zone）
                  <select value={crawlerZone} onChange={(e) => setCrawlerZone(e.target.value)}>
                    {crawlerZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name.zh} ({z.id})
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  抓取上限（--limit）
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
                  检索关键词（--query，逗号分隔或 API 语法；留空则使用脚本默认主题）
                  <input
                    value={crawlerQuery}
                    onChange={(e) => setCrawlerQuery(e.target.value)}
                    placeholder="例如：telescope,microscope,spectrometer"
                  />
                </label>
              </div>

              <div className="studio-actions" style={{ marginTop: 10, justifyContent: 'space-between' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={crawlerDryRun}
                    onChange={(e) => setCrawlerDryRun(e.target.checked)}
                  />
                  启用 <code>--dry-run</code>（仅探测条数，不写入本地文件）
                </label>
                <span className="pavilion-tagline" style={{ fontSize: 12 }}>
                  提示：{selectedCrawler.envHint}
                </span>
              </div>

              <pre className="studio-guide-doc" style={{ marginTop: 12 }}>
                {crawlerCommandText}
              </pre>
            </div>
          ) : (
            <pre className="studio-guide-doc">
              {guideMode === 'human' ? humanGuideMd : agentsProtocolMd}
            </pre>
          )}
        </section>
      )}

      {/* TAB 6: GitHub 直连办公 */}
      {tab === 'github' && (
        <section className="studio-panel">
          <h3>GitHub 直连办公设置（零服务器、免穿透）</h3>
          <p className="pavilion-tagline" style={{ marginBottom: 14 }}>
            填入具有 <code>Contents: Read &amp; Write</code> 权限的 GitHub Personal Access Token 后，可直接在浏览器内把新展区、认领锁写入 GitHub 仓库。Token 仅保存在当前标签页 <code>sessionStorage</code>。
          </p>
          <div className="studio-form-grid">
            <label>
              GitHub Personal Access Token (Fine-grained PAT)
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
          <div className="studio-actions" style={{ marginTop: 14 }}>
            <a className="icon-btn" href={`${repoUrl}/pulls`} target="_blank" rel="noreferrer">
              <ExternalLink size={14} /> 查看 PR 审核队列
            </a>
            <a className="icon-btn" href={`${repoUrl}/actions`} target="_blank" rel="noreferrer">
              <ExternalLink size={14} /> 查看 CI 查重与构建日志
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
