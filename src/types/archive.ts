import type { ComponentType } from 'react';

export type ScienceBranchId = string;

export type ProvenanceType = 'authoritative' | 'replica';

export type MediaLayer =
  | 'native-3d'
  | 'native-image'
  | 'embed-interactive'
  | 'external-dossier';

export interface BilingualText {
  zh: string;
  en: string;
}

export interface ArchiveSpec {
  label: string;
  value: string;
}

export interface ZoneMeta {
  id: string;
  branch: ScienceBranchId;
  name: BilingualText;
  eraSpan: string;
  description: string;
  targetCount?: number;
  order?: number;
  recommendedSources?: string[];
}

export interface ClaimLock {
  id: string;
  branch: ScienceBranchId;
  zone: string;
  source: string;
  scope: string;
  status: 'open' | 'claimed' | 'in_progress' | 'completed';
  assignee: string;
  assigneeType?: 'human' | 'agent' | 'unassigned';
  targetItems?: number;
  ingestedItems?: number;
  updatedAt?: string;
  expiresAt?: string;
  rewardXpEstimate?: number;
  acceptanceCriteria?: string[];
  notes?: string;
}

export interface DedupIndex {
  generatedAt: string;
  totalRecords: number;
  ids: Record<string, string>;
  urls: Record<string, string>;
  accessions: Record<string, string>;
  qids: Record<string, string>;
  titleYears: Record<string, string>;
}

export interface CuratorRewardRecord {
  id: string;
  kind: 'human' | 'agent';
  curationXp: number;
  ingestXp: number;
  totalXp: number;
  level: number;
  rankTitle: string;
  nextLevelXp: number | null;
  archivesCount: number;
  essaysCount: number;
  widgetsCount: number;
  curationsCount: number;
  ingestedItemsCount: number;
  claimsCompleted: number;
  badges: string[];
}

export interface RewardsLedger {
  generatedAt: string;
  levels: { level: number; title: string; minXp: number }[];
  totalCurators: number;
  curators: CuratorRewardRecord[];
}

export interface MuseumProfile {
  id: string;
  name: BilingualText;
  region: 'North America' | 'Europe' | 'Asia' | 'Other';
  country: string;
  city: string;
  address: string;
  coordinates: { lat: number; lng: number };
  website: string;
  visitingInfo?: string;
  highlights: string;
}

export interface ArchiveVideo {
  platform: 'youtube' | 'bilibili';
  title: string;
  url: string;
  embedUrl?: string | null;
}

export interface ExhibitPart {
  id: string;
  title: BilingualText;
  yearLabel?: string;
  accessionNumber?: string | null;
  image?: string | null;
  officialPage?: string;
}

export interface ArchiveManifest {
  id: string;
  branch: ScienceBranchId;
  zone?: string;
  museumId?: string;
  monthDay?: string; // MM-DD for On This Day
  provenanceType?: ProvenanceType;
  year: number;
  yearLabel: string;
  title: BilingualText;
  subtitle: BilingualText;
  institution: {
    name: string;
    accessionNumber?: string;
    country?: string;
  };
  license: string;
  mediaLayer: MediaLayer;
  links: {
    officialPage: string;
    image?: string | null;
    model3d?: string | null;
    embedUrl?: string | null;
    iiifManifest?: string | null;
    videos?: ArchiveVideo[];
  };
  specs?: ArchiveSpec[];
  summary: BilingualText;
  lineage?: {
    follows?: string[];
    precedes?: string[];
  };
  legacyReplicaId?: string | null;
  tags?: string[];
  parts?: ExhibitPart[];
  contributors: string[];
}

export interface ResolvedArchive extends ArchiveManifest {
  zone: string;
  essayMarkdown?: string;
  loadEssay?: () => Promise<string>;
  WidgetComponent?: ComponentType<{ archive: ResolvedArchive }>;
  resolvedFollows: ResolvedArchive[];
  resolvedPrecedes: ResolvedArchive[];
}

export interface ShardItemSummary {
  id: string;
  branch: ScienceBranchId;
  zone: string;
  museumId?: string;
  monthDay?: string;
  provenanceType: ProvenanceType;
  year: number;
  yearLabel: string;
  title: BilingualText;
  subtitle: BilingualText;
  institutionName: string;
  mediaLayer: MediaLayer;
  image?: string | null;
  model3d?: string | null;
  embedUrl?: string | null;
  officialPage: string;
  license: string;
  summaryZh: string;
  tags: string[];
  parts?: ExhibitPart[];
}

export interface ShardZoneManifest {
  branch: ScienceBranchId;
  zone: string;
  count: number;
  chunks: string[];
}

export interface CatalogShardManifest {
  generatedAt: string;
  totalCount: number;
  byBranch: Record<ScienceBranchId, number>;
  zones: ShardZoneManifest[];
}

export interface CurationChapter {
  era: string;
  headline: BilingualText;
  narrative: BilingualText;
  exhibitIds: string[];
  highlightId?: string;
}

export interface CurationManifest {
  id: string;
  branch: ScienceBranchId;
  title: BilingualText;
  subtitle: BilingualText;
  coverImage: string;
  leadCurator: string;
  estimatedMinutes: number;
  chapters: CurationChapter[];
}

export interface BranchMeta {
  id: ScienceBranchId;
  code: string;
  order?: number;
  name: BilingualText;
  accent: string;
  tagline: BilingualText;
}

export const SCIENCE_BRANCHES: BranchMeta[] = [
  {
    id: 'aerospace',
    code: 'AERO',
    name: { zh: '航空航天与深空探测', en: 'Aerospace & Deep Space' },
    accent: '#1d4ed8',
    tagline: {
      zh: '从莱特飞行器、土星五号、阿波罗登月舱到韦伯望远镜与 250+ NASA 3D 航天器',
      en: 'From 1903 Wright Flyer & Saturn V to JWST and 250+ NASA 3D Spacecraft',
    },
  },
  {
    id: 'computing',
    code: 'COMP',
    name: { zh: '计算史、密码机与数学仪器', en: 'Computing, Ciphers & Math' },
    accent: '#6d28d9',
    tagline: {
      zh: '算筹算盘、安提凯希拉机械、差分机、图灵机、Enigma 与早期巨型机',
      en: 'Abacus, Antikythera, Difference Engine, Enigma, ENIAC & Supercomputers',
    },
  },
  {
    id: 'instruments',
    code: 'INST',
    name: { zh: '经典科学仪器与物理天文', en: 'Scientific Instruments & Physics' },
    accent: '#0f766e',
    tagline: {
      zh: '星盘、伽利略望远镜、胡克显微镜、法拉第感应环与 CERN 强子对撞机',
      en: 'Astrolabe, Galileo Telescope, Hooke Microscope, Faraday & CERN LHC',
    },
  },
  {
    id: 'industrial',
    code: 'IND',
    name: { zh: '工业革命、机械与通信媒介', en: 'Industrial, Mechanics & Telecom' },
    accent: '#b45309',
    tagline: {
      zh: '古腾堡活字印刷、中国古代机械、瓦特蒸汽机、航海时计与无线电',
      en: 'Gutenberg Press, Ancient Chinese Mechanics, Watt Steam Engine & Radio',
    },
  },
  {
    id: 'bioscience',
    code: 'BIO',
    name: { zh: '生物医药与地球科学标本', en: 'Biomedicine & Earth Sciences' },
    accent: '#be123c',
    tagline: {
      zh: 'X 射线摄影、巴斯德鹅颈瓶、DNA 51 号衍射图、地动仪与深海潜器',
      en: 'X-Ray, Pasteur Flask, DNA Photo 51, Seismoscope & Deep-Sea Submersibles',
    },
  },
  {
    id: 'algorithms',
    code: 'ALGO',
    name: { zh: '数学与算法', en: 'Mathematics & Algorithms' },
    accent: '#0891b2',
    tagline: {
      zh: '从坐标系、向量与微积分、电子合成音与统计机器翻译，到柯洁大战 AlphaGo 与 DeepSeek R1',
      en: 'Coordinates, Linear Algebra, Calculus, Synthesis, SMT, AlphaGo & DeepSeek R1',
    },
  },
  {
    id: 'physics',
    code: 'PHYS',
    name: { zh: '物理学定律与实验', en: 'Physics & Fundamental Laws' },
    accent: '#0284c7',
    tagline: {
      zh: '从阿基米德浮力、牛顿力学、麦克斯韦方程、相对论与量子力学，到双缝干涉与标准模型',
      en: 'From Archimedes, Newton, Maxwell, Relativity & Quantum Mechanics to Double-Slit & Standard Model',
    },
  },
];

export const MUSEUM_ZONES: ZoneMeta[] = [
  // Aerospace Zones
  { id: 'early-aviation', branch: 'aerospace', name: { zh: '早期航空与空气动力学', en: 'Early Aviation' }, eraSpan: '1903–1956', description: '人类挣脱重力束缚、掌握三轴控制飞行的早期里程碑' },
  { id: 'rocketry-apollo', branch: 'aerospace', name: { zh: '运载火箭与阿波罗登月', en: 'Rocketry & Apollo' }, eraSpan: '1957–1975', description: '从斯普特尼克、土星五号到阿波罗登月舱的载人航天巅峰' },
  { id: 'deep-space-probes', branch: 'aerospace', name: { zh: '行星际与深空探测器', en: 'Deep-Space Probes' }, eraSpan: '1972–Present', description: '先驱者、旅行者、卡西尼、朱诺号与火星车群像' },
  { id: 'orbital-observatories', branch: 'aerospace', name: { zh: '轨道空间站与空间望远镜', en: 'Orbital Stations & Telescopes' }, eraSpan: '1981–Present', description: '航天飞机、国际空间站、哈勃与詹姆斯·韦伯空间望远镜' },
  // Computing Zones
  { id: 'ancient-mechanical-calc', branch: 'computing', name: { zh: '古典算具与机械计算', en: 'Ancient & Mechanical Calc' }, eraSpan: '200 BCE–1890', description: '算盘、安提凯希拉齿轮、纳皮尔筹、帕斯卡与巴贝奇差分机' },
  { id: 'ciphers-turing', branch: 'computing', name: { zh: '密码机与图灵计算黎明', en: 'Ciphers & Early Digital' }, eraSpan: '1936–1946', description: 'Enigma、Bombe、Colossus 与 ENIAC 通用电子计算诞生' },
  { id: 'silicon-supercomputing', branch: 'computing', name: { zh: '晶体管、航天软件与超算', en: 'Silicon & Supercomputing' }, eraSpan: '1947–Present', description: '点接触晶体管、阿波罗制导计算机与 Cray-1 矢量架构' },
  // Instruments Zones
  { id: 'optics-astronomy', branch: 'instruments', name: { zh: '天文测绘与光学仪器', en: 'Optics & Astronomy' }, eraSpan: '1050–1700', description: '平面星盘、伽利略望远镜、胡克复式显微镜与对数计算尺' },
  { id: 'electromagnetism-nuclear', branch: 'instruments', name: { zh: '电磁学、核物理与高能粒子', en: 'Electromagnetism & Particle Physics' }, eraSpan: '1800–Present', description: '伏打电堆、法拉第感应环、居里实验室、钱德拉与 CERN LHC' },
  // Industrial Zones
  { id: 'print-mechanics-power', branch: 'industrial', name: { zh: '印刷、齿轮机械与热机动力', en: 'Print, Mechanics & Power' }, eraSpan: '132–1886', description: '中国古代机械复原、古腾堡印刷、达·芬奇齿轮、瓦特蒸汽机与航海时计' },
  { id: 'telegraph-wireless', branch: 'industrial', name: { zh: '电报、电话与无线电通信', en: 'Telegraph & Wireless' }, eraSpan: '1844–1901', description: '莫尔斯电报键、贝尔语音电话与马可尼跨大西洋无线电' },
  // Bioscience Zones
  { id: 'earth-paleontology', branch: 'bioscience', name: { zh: '地球物理、深海与古生物', en: 'Earth, Ocean & Fossils' }, eraSpan: '132–Present', description: '张衡地动仪、始祖鸟、寒武纪三叶虫与阿尔文号深潜器' },
  { id: 'medical-genetics', branch: 'bioscience', name: { zh: '微生物学、医学影像与基因', en: 'Medicine & Genetics' }, eraSpan: '1859–Present', description: '巴斯德鹅颈瓶、伦琴 X 射线、DNA 51 号衍射图与 MRI' },
  // Physics Zones
  { id: 'classical-mechanics', branch: 'physics', name: { zh: '经典力学与天体力学', en: 'Classical & Celestial Mechanics' }, eraSpan: '250 BCE–1900', description: '阿基米德杠杆浮力、伽利略斜面、开普勒三定律与牛顿力学体系' },
  { id: 'thermodynamics-statistical', branch: 'physics', name: { zh: '热力学与统计物理', en: 'Thermodynamics & Statistical Physics' }, eraSpan: '1824–Present', description: '卡诺循环、热力学定律、熵增与麦克斯韦-玻尔兹曼统计物理' },
  { id: 'electromagnetism-optics', branch: 'physics', name: { zh: '电磁学与光学', en: 'Electromagnetism & Optics' }, eraSpan: '1600–Present', description: '法拉第感应、麦克斯韦方程组、双缝干涉与激光物理' },
  { id: 'relativity-spacetime', branch: 'physics', name: { zh: '相对论与时空引力', en: 'Relativity & Spacetime Gravity' }, eraSpan: '1887–Present', description: '迈克尔逊-莫雷实验、狭义/广义相对论、黑洞与 LIGO 引力波' },
  { id: 'quantum-atomic', branch: 'physics', name: { zh: '量子力学与原子物理', en: 'Quantum & Atomic Physics' }, eraSpan: '1900–Present', description: '黑体辐射、光电效应、薛定谔方程、不确定性原理与贝尔不等式' },
  { id: 'particle-astrophysics', branch: 'physics', name: { zh: '粒子物理与宇宙学', en: 'Particle Physics & Cosmology' }, eraSpan: '1930–Present', description: 'QED、宇称不守恒、标准模型、希格斯机制与宇宙微波背景' },
  { id: 'condensed-matter-biophysics', branch: 'physics', name: { zh: '凝聚态与交叉物理', en: 'Condensed Matter & Biophysics' }, eraSpan: '1911–Present', description: '超导发现、能带理论、量子霍尔效应、STM 与生物物理' },
];
