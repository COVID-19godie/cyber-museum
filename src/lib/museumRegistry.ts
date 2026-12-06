import { lazy, type ComponentType } from 'react';
import type {
  ArchiveManifest,
  BranchMeta,
  CatalogShardManifest,
  ClaimLock,
  CurationManifest,
  DedupIndex,
  MuseumProfile,
  ResolvedArchive,
  RewardsLedger,
  ScienceBranchId,
  ShardItemSummary,
  ZoneMeta,
} from '../types/archive';

const archiveModules = import.meta.glob('../../archives/**/archive.json', {
  eager: true,
  import: 'default',
}) as Record<string, ArchiveManifest>;

const essayModules = import.meta.glob('../../archives/**/essay.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

const widgetModules = import.meta.glob('../../archives/**/widget.tsx', {
  import: 'default',
}) as Record<string, () => Promise<ComponentType<{ archive: ResolvedArchive }>>>;

const curationModules = import.meta.glob('../../curations/**/curation.json', {
  eager: true,
  import: 'default',
}) as Record<string, CurationManifest>;

const museumModules = import.meta.glob('../../museums/**/museum.json', {
  eager: true,
  import: 'default',
}) as Record<string, MuseumProfile>;

const branchModules = import.meta.glob('../../branches/**/branch.json', {
  eager: true,
  import: 'default',
}) as Record<string, BranchMeta>;

export const PLUGGABLE_BRANCHES: BranchMeta[] = Object.values(branchModules).sort(
  (a, b) => (a.order ?? 99) - (b.order ?? 99) || a.id.localeCompare(b.id)
);

const zoneModules = import.meta.glob('../../zones/**/zone.json', {
  eager: true,
  import: 'default',
}) as Record<string, ZoneMeta>;

const claimModules = import.meta.glob('../../claims/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, ClaimLock>;

export const PLUGGABLE_ZONES: ZoneMeta[] = Object.values(zoneModules).sort(
  (a, b) => (a.order ?? 99) - (b.order ?? 99) || a.id.localeCompare(b.id)
);

export const CLAIM_LOCKS: ClaimLock[] = Object.values(claimModules).sort((a, b) =>
  a.id.localeCompare(b.id)
);

function folderKey(filePath: string): string {
  const parts = filePath.split('/');
  parts.pop();
  return parts.join('/');
}

export function loadMuseumCatalog(): {
  archives: ResolvedArchive[];
  byId: Map<string, ResolvedArchive>;
  curations: CurationManifest[];
  museums: MuseumProfile[];
  museumsById: Map<string, MuseumProfile>;
} {
  const essayLoaderByFolder = new Map<string, () => Promise<string>>();
  for (const [p, loader] of Object.entries(essayModules)) {
    essayLoaderByFolder.set(folderKey(p), loader);
  }

  const widgetByFolder = new Map<string, ComponentType<{ archive: ResolvedArchive }>>();
  for (const [p, loader] of Object.entries(widgetModules)) {
    widgetByFolder.set(
      folderKey(p),
      lazy(() => loader().then((comp) => ({ default: comp })))
    );
  }

  const resolvedList: ResolvedArchive[] = [];
  const byId = new Map<string, ResolvedArchive>();

  for (const [path, manifest] of Object.entries(archiveModules)) {
    const folder = folderKey(path);
    const item: ResolvedArchive = {
      ...manifest,
      zone: manifest.zone ?? 'general',
      loadEssay: essayLoaderByFolder.get(folder),
      WidgetComponent: widgetByFolder.get(folder),
      resolvedFollows: [],
      resolvedPrecedes: [],
    };
    resolvedList.push(item);
    byId.set(item.id, item);
  }

  const followsMap = new Map<string, Set<string>>();
  const precedesMap = new Map<string, Set<string>>();

  for (const item of resolvedList) {
    followsMap.set(item.id, new Set(item.lineage?.follows ?? []));
    precedesMap.set(item.id, new Set(item.lineage?.precedes ?? []));
  }

  for (const item of resolvedList) {
    for (const prevId of followsMap.get(item.id) ?? []) {
      precedesMap.get(prevId)?.add(item.id);
    }
    for (const nextId of precedesMap.get(item.id) ?? []) {
      followsMap.get(nextId)?.add(item.id);
    }
  }

  for (const item of resolvedList) {
    item.resolvedFollows = [...(followsMap.get(item.id) ?? [])]
      .map((id) => byId.get(id))
      .filter((x): x is ResolvedArchive => Boolean(x))
      .sort((a, b) => a.year - b.year);

    item.resolvedPrecedes = [...(precedesMap.get(item.id) ?? [])]
      .map((id) => byId.get(id))
      .filter((x): x is ResolvedArchive => Boolean(x))
      .sort((a, b) => a.year - b.year);
  }

  resolvedList.sort((a, b) => a.year - b.year);

  const curations = Object.values(curationModules).sort((a, b) =>
    a.id.localeCompare(b.id)
  );

  const museums = Object.values(museumModules).sort((a, b) =>
    a.name.zh.localeCompare(b.name.zh)
  );
  const museumsById = new Map(museums.map((m) => [m.id, m]));

  return { archives: resolvedList, byId, curations, museums, museumsById };
}

let cachedManifest: CatalogShardManifest | null = null;
let cachedDedup: DedupIndex | null = null;
let cachedRewards: RewardsLedger | null = null;
const shardCache = new Map<string, ShardItemSummary[]>();

export async function fetchRewardsLedger(): Promise<RewardsLedger | null> {
  if (cachedRewards) return cachedRewards;
  try {
    const res = await fetch('./data/rewards-ledger.json');
    if (!res.ok) return null;
    cachedRewards = await res.json();
    return cachedRewards;
  } catch {
    return null;
  }
}

export async function fetchDedupIndex(): Promise<DedupIndex | null> {
  if (cachedDedup) return cachedDedup;
  try {
    const res = await fetch('./data/dedup-index.json');
    if (!res.ok) return null;
    cachedDedup = await res.json();
    return cachedDedup;
  } catch {
    return null;
  }
}

export async function fetchShardManifest(): Promise<CatalogShardManifest | null> {
  if (cachedManifest) return cachedManifest;
  try {
    const res = await fetch('./data/catalog-manifest.json');
    if (!res.ok) return null;
    cachedManifest = await res.json();
    return cachedManifest;
  } catch {
    return null;
  }
}

export async function fetchZoneShardItems(
  branch: ScienceBranchId,
  zone: string
): Promise<ShardItemSummary[]> {
  const key = `${branch}/${zone}`;
  if (shardCache.has(key)) return shardCache.get(key)!;

  const manifest = await fetchShardManifest();
  const zMeta = manifest?.zones.find((z) => z.branch === branch && z.zone === zone);
  if (!zMeta || zMeta.chunks.length === 0) return [];

  // Load first chunk (200 items) on demand; additional chunks can be paginated
  const res = await fetch(zMeta.chunks[0]);
  if (!res.ok) return [];
  const items = (await res.json()) as ShardItemSummary[];
  shardCache.set(key, items);
  return items;
}

export function shardItemToResolved(s: ShardItemSummary): ResolvedArchive {
  return {
    id: s.id,
    branch: s.branch,
    zone: s.zone,
    museumId: s.museumId,
    monthDay: s.monthDay,
    provenanceType: s.provenanceType,
    year: s.year,
    yearLabel: s.yearLabel,
    title: s.title,
    subtitle: s.subtitle,
    institution: { name: s.institutionName },
    license: s.license,
    mediaLayer: s.mediaLayer,
    links: {
      officialPage: s.officialPage,
      image: s.image,
      model3d: s.model3d,
      embedUrl: s.embedUrl,
    },
    summary: { zh: s.summaryZh, en: s.subtitle.en },
    tags: s.tags,
    parts: s.parts,
    contributors: ['NASA / Batch-Ingest'],
    resolvedFollows: [],
    resolvedPrecedes: [],
  };
}
