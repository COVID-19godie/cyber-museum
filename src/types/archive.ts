import type { ComponentType } from 'react';

export type ScienceBranchId =
  | 'aerospace'
  | 'computing'
  | 'instruments'
  | 'industrial'
  | 'bioscience';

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

export interface ArchiveManifest {
  id: string;
  branch: ScienceBranchId;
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
  };
  specs?: ArchiveSpec[];
  summary: BilingualText;
  lineage?: {
    follows?: string[];
    precedes?: string[];
  };
  legacyReplicaId?: string | null;
  tags?: string[];
  contributors: string[];
}

export interface ResolvedArchive extends ArchiveManifest {
  essayMarkdown?: string;
  WidgetComponent?: ComponentType<{ archive: ResolvedArchive }>;
  /** Resolved bidirectional causal links computed at build/load time */
  resolvedFollows: ResolvedArchive[];
  resolvedPrecedes: ResolvedArchive[];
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
      zh: '从莱特飞行器、土星五号、阿波罗登月舱到韦伯望远镜与火星直升机',
      en: 'From the 1903 Wright Flyer and Saturn V to JWST and Mars Ingenuity',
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
      zh: '古腾堡活字印刷、瓦特蒸汽机、航海精密时计、电报电话与无线电',
      en: 'Gutenberg Press, Watt Steam Engine, Marine Chronometer, Telegraph & Radio',
    },
  },
  {
    id: 'bioscience',
    code: 'BIO',
    name: { zh: '生物医药与地球科学标本', en: 'Biomedicine & Earth Sciences' },
    accent: '#be123c',
    tagline: {
      zh: 'X 射线摄影、巴斯德鹅颈瓶、DNA 51 号衍射图、地震仪与深海潜器',
      en: 'X-Ray, Pasteur Flask, DNA Photo 51, Seismoscope & Deep-Sea Submersibles',
    },
  },
];
