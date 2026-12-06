import { Suspense, lazy, startTransition, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Clock,
  Compass,
  ExternalLink,
  GitBranch,
  Grid,
  List,
  RotateCcw,
  Sparkles,
  Tag,
} from 'lucide-react';
import { getArchiveImageSrc, handleArchiveImageError } from '../lib/imageFallback';
import { findBranchEra, getBranchEras, matchesBranchEra } from '../lib/branchTimelines';
import { ExhibitionTimelineBoard } from './ExhibitionTimelineBoard';
import type {
  CatalogShardManifest,
  CurationManifest,
  ProvenanceType,
  ResolvedArchive,
  ScienceBranchId,
  ShardItemSummary,
} from '../types/archive';
import { LEGACY_REPLICAS } from '../data/legacyReplicas';
import {
  PLUGGABLE_BRANCHES,
  PLUGGABLE_ZONES,
  fetchZoneShardItems,
  shardItemToResolved,
} from '../lib/museumRegistry';

const ScrollytellingView = lazy(() =>
  import('./ScrollytellingView').then((m) => ({ default: m.ScrollytellingView }))
);

interface PavilionViewProps {
  branch: ScienceBranchId;
  mode: 'gallery' | 'story' | 'timeline';
  initialZone?: string;
  archives: ResolvedArchive[];
  curations: CurationManifest[];
  byId: Map<string, ResolvedArchive>;
  shardManifest: CatalogShardManifest | null;
  onChangeMode: (mode: 'gallery' | 'story' | 'timeline') => void;
  onSelectZone?: (zone: string) => void;
  onOpenExhibit: (id: string, resolvedFallback?: ResolvedArchive) => void;
  onSelectCuration: (id: string) => void;
}

const PAGE_SIZE = 24;

type SortOrder = 'curated' | 'year-asc' | 'year-desc';
type MediaFilter = 'all' | '3d' | 'interactive' | 'archive';

const NOISY_TAGS = new Set([
  '博物馆藏品',
  '科技历史',
  'CC0',
  'cc0',
  'Wikidata',
  'wikidata',
  'SMG-UK',
  'smg-uk',
  'Smithsonian',
  'Wellcome',
  'GBIF',
  'NASA',
  'Computing',
  'internet-protocols-ai',
  '互联网与人工智能',
]);

export function PavilionView({
  branch,
  mode,
  initialZone,
  archives,
  curations,
  byId,
  shardManifest,
  onChangeMode,
  onSelectZone,
  onOpenExhibit,
  onSelectCuration,
}: PavilionViewProps) {
  const [activeZone, setActiveZone] = useState<string>(initialZone || 'all');
  const [provenanceFilter, setProvenanceFilter] = useState<'all' | ProvenanceType>('all');
  const [eraFilter, setEraFilter] = useState<string>('all');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('curated');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [shardedItems, setShardedItems] = useState<ShardItemSummary[]>([]);
  const [loadingShard, setLoadingShard] = useState(false);

  const meta = PLUGGABLE_BRANCHES.find((b) => b.id === branch) ?? PLUGGABLE_BRANCHES[0];
  const zones = useMemo(
    () => PLUGGABLE_ZONES.filter((z) => z.branch === branch),
    [branch]
  );
  const activeZoneMeta = useMemo(
    () => zones.find((z) => z.id === activeZone),
    [zones, activeZone]
  );
  const branchCuration = curations.find((c) => c.branch === branch) ?? curations[0];

  useEffect(() => {
    setActiveZone(initialZone || 'all');
    setSelectedTags([]);
    setEraFilter('all');
    setMediaFilter('all');
    setProvenanceFilter('all');
    setSortOrder('curated');
    setQuery('');
    setPage(1);
    setShardedItems([]);
  }, [branch, initialZone]);

  useEffect(() => {
    setPage(1);
    if (activeZone === 'all') {
      setShardedItems([]);
      return;
    }
    let cancelled = false;
    setLoadingShard(true);
    fetchZoneShardItems(branch, activeZone).then((items) => {
      if (!cancelled) {
        setShardedItems(items);
        setLoadingShard(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [branch, activeZone]);

  const branchFlagships = useMemo(
    () => archives.filter((a) => a.branch === branch),
    [archives, branch]
  );

  const zoneFlagships = useMemo(
    () =>
      activeZone === 'all'
        ? []
        : branchFlagships.filter((a) => a.zone === activeZone),
    [branchFlagships, activeZone]
  );

  const totalBranchCount =
    shardManifest?.byBranch?.[branch] ?? branchFlagships.length;

  const displayPool: ResolvedArchive[] = useMemo(() => {
    if (activeZone !== 'all' && shardedItems.length > 0) {
      return shardedItems.map((s) => byId.get(s.id) ?? shardItemToResolved(s));
    }
    return branchFlagships;
  }, [activeZone, shardedItems, branchFlagships, byId]);

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of displayPool) {
      for (const raw of a.tags ?? []) {
        const t = raw.trim();
        if (!t || NOISY_TAGS.has(t) || t === activeZone) continue;
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [displayPool, activeZone]);

  const branchEras = useMemo(() => getBranchEras(branch), [branch]);
  const activeEraSlice = useMemo(
    () => (eraFilter === 'all' ? undefined : findBranchEra(branch, eraFilter)),
    [branch, eraFilter]
  );

  const filteredArchives = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = displayPool.filter((a) => {
      const pType: ProvenanceType = a.provenanceType ?? 'authoritative';
      if (provenanceFilter !== 'all' && pType !== provenanceFilter) return false;
      if (activeEraSlice && !matchesBranchEra(a.year, activeEraSlice)) return false;
      if (mediaFilter === '3d' && a.mediaLayer !== 'native-3d') return false;
      if (mediaFilter === 'interactive' && pType !== 'replica' && a.mediaLayer !== 'embed-interactive') {
        return false;
      }
      if (mediaFilter === 'archive' && (a.mediaLayer === 'native-3d' || pType === 'replica')) {
        return false;
      }
      if (selectedTags.length > 0) {
        const itemTags = new Set(a.tags ?? []);
        if (!selectedTags.every((t) => itemTags.has(t))) return false;
      }
      if (!q) return true;
      return `${a.title.zh} ${a.title.en} ${a.institution.name} ${a.yearLabel} ${a.summary.zh}`
        .toLowerCase()
        .includes(q);
    });

    if (sortOrder === 'year-asc') {
      return [...list].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
    }
    if (sortOrder === 'year-desc') {
      return [...list].sort((a, b) => (b.year ?? -9999) - (a.year ?? -9999));
    }
    return list;
  }, [displayPool, provenanceFilter, activeEraSlice, mediaFilter, selectedTags, query, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredArchives.length / PAGE_SIZE));
  const pagedArchives = filteredArchives.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const branchReplicas = useMemo(
    () => LEGACY_REPLICAS.filter((r) => r.branch === branch),
    [branch]
  );

  const hasActiveFilters =
    provenanceFilter !== 'all' ||
    eraFilter !== 'all' ||
    mediaFilter !== 'all' ||
    sortOrder !== 'curated' ||
    selectedTags.length > 0 ||
    query.trim().length > 0;

  const resetFilters = () => {
    setProvenanceFilter('all');
    setEraFilter('all');
    setMediaFilter('all');
    setSortOrder('curated');
    setSelectedTags([]);
    setQuery('');
    setPage(1);
  };

  const handleZoneClick = (zoneId: string) => {
    startTransition(() => {
      setActiveZone(zoneId);
      setSelectedTags([]);
      setPage(1);
    });
    onSelectZone?.(zoneId);
  };

  const toggleTag = (t: string) => {
    setPage(1);
    setSelectedTags((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  return (
    <div>
      <section style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div
          style={{
            maxWidth: 1400,
            margin: '0 auto',
            padding: '26px 28px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div>
            <div
              className="mono"
              style={{ fontSize: 11, color: meta.accent, fontWeight: 600, letterSpacing: '0.08em' }}
            >
              {meta.code} PAVILION · {totalBranchCount.toLocaleString()} 件分片馆藏
            </div>
            <h2 className="serif" style={{ margin: '8px 0 6px', fontSize: 34 }}>
              {meta.name.zh}
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 14, maxWidth: '64ch' }}>
              {meta.tagline.zh}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={mode === 'gallery' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onChangeMode('gallery')}
            >
              <BookOpen size={15} />
              展区馆藏
            </button>
            <button
              className={mode === 'timeline' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onChangeMode('timeline')}
            >
              <Clock size={15} />
              演进展墙
            </button>
            <button
              className={mode === 'story' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onChangeMode('story')}
            >
              <Compass size={15} />
              演进长卷
            </button>
          </div>
        </div>

        {/* 二级展区抽屉标签 (Zone Sub-Drawer Tabs) */}
        {mode === 'gallery' && (
          <div className="drawer-tab-rail" style={{ borderBottom: 'none' }}>
            <button
              className={`drawer-tab ${activeZone === 'all' ? 'active' : ''}`}
              onClick={() => handleZoneClick('all')}
            >
              <span>全部镇馆精编</span>
              <span className="drawer-tab-count">{branchFlagships.length}</span>
            </button>
            {zones.map((z) => {
              const zCount =
                shardManifest?.zones.find((s) => s.branch === branch && s.zone === z.id)
                  ?.count ?? branchFlagships.filter((a) => a.zone === z.id).length;
              return (
                <button
                  key={z.id}
                  className={`drawer-tab ${activeZone === z.id ? 'active' : ''}`}
                  onClick={() => handleZoneClick(z.id)}
                >
                  <span>{z.name.zh}</span>
                  <span className="drawer-tab-count">{zCount}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {mode === 'story' ? (
        <Suspense fallback={<div style={{ padding: 48, textAlign: 'center', color: 'var(--ink-muted)' }}>加载专题长卷中…</div>}>
          <ScrollytellingView
            curations={curations}
            activeCurationId={branchCuration?.id}
            byId={byId}
            onSelectCuration={onSelectCuration}
            onOpenExhibit={(id) => onOpenExhibit(id)}
          />
        </Suspense>
      ) : mode === 'timeline' ? (
        <ExhibitionTimelineBoard
          branch={branch}
          branchName={meta.name.zh}
          accent={meta.accent}
          flagships={branchFlagships}
          onOpenExhibit={(id) => onOpenExhibit(id)}
          onExploreEraInGallery={(eraId) => {
            setEraFilter(eraId);
            setPage(1);
            onChangeMode('gallery');
          }}
        />
      ) : (
        <main className="editorial-shell" style={{ paddingTop: 24 }}>
          {/* 展区策展导览横幅 */}
          {activeZoneMeta && (
            <div className="zone-intro-banner" style={{ borderLeftColor: meta.accent }}>
              <div>
                <div className="mono" style={{ fontSize: 11, color: meta.accent, fontWeight: 600 }}>
                  CURATED ZONE · {activeZoneMeta.name.en.toUpperCase()} · {activeZoneMeta.eraSpan}
                </div>
                <h3 className="serif" style={{ margin: '6px 0 4px', fontSize: 22 }}>
                  {activeZoneMeta.name.zh}
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
                  {activeZoneMeta.description}
                </p>
              </div>
              <div className="mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                本展区共收录 {displayPool.length.toLocaleString()} 件档案
              </div>
            </div>
          )}

          {/* 展区镇馆精编代表作（与全量采集档案分层展示） */}
          {activeZone !== 'all' && zoneFlagships.length > 0 && !hasActiveFilters && (
            <section className="curated-highlights-band">
              <div className="section-head" style={{ marginBottom: 14 }}>
                <div>
                  <div className="mono" style={{ fontSize: 11, color: meta.accent, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={13} />
                    CURATED HIGHLIGHTS · 本展区镇馆精编代表作 ({zoneFlagships.length})
                  </div>
                  <h3 style={{ margin: '4px 0 0', fontSize: 18 }}>推荐优先浏览</h3>
                </div>
              </div>
              <div className="gallery-grid">
                {zoneFlagships.slice(0, 4).map((item) => {
                  const thumb = getArchiveImageSrc(
                    item.links.image,
                    item.title.zh,
                    `${item.yearLabel} · ${item.institution.name}`,
                    meta.accent
                  );
                  return (
                    <button
                      key={`flag-${item.id}`}
                      className="artifact-card"
                      onClick={() => onOpenExhibit(item.id, item)}
                    >
                      <div className="artifact-media">
                        <img
                          src={thumb}
                          alt={item.title.zh}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(e) =>
                            handleArchiveImageError(
                              e,
                              item.title.zh,
                              `${item.yearLabel} · ${item.institution.name}`,
                              meta.accent
                            )
                          }
                        />
                        <span className="artifact-badge">镇馆精编</span>
                      </div>
                      <div className="artifact-body">
                        <div className="artifact-top">
                          <span style={{ color: meta.accent, fontWeight: 600 }}>
                            {item.yearLabel}
                          </span>
                          <span>{item.institution.name}</span>
                        </div>
                        <h3 className="artifact-title">{item.title.zh}</h3>
                        <div className="artifact-en">{item.subtitle.zh}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 多维筛选工具栏 */}
          <div className="filter-bar">
            <button
              className={`filter-chip ${provenanceFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setPage(1);
                setProvenanceFilter('all');
              }}
            >
              全部性质 ({displayPool.length})
            </button>
            <button
              className={`filter-chip ${provenanceFilter === 'authoritative' ? 'active' : ''}`}
              onClick={() => {
                setPage(1);
                setProvenanceFilter('authoritative');
              }}
            >
              权威机构馆藏
            </button>
            <button
              className={`filter-chip ${provenanceFilter === 'replica' ? 'active' : ''}`}
              onClick={() => {
                setPage(1);
                setProvenanceFilter('replica');
              }}
            >
              开源交互复刻
            </button>

            <button
              className="icon-btn"
              onClick={() => setLayout((l) => (l === 'grid' ? 'list' : 'grid'))}
              title="切换画廊/列表视图"
            >
              {layout === 'grid' ? <List size={14} /> : <Grid size={14} />}
              {layout === 'grid' ? '列表' : '画廊'}
            </button>

            <input
              className="search-input"
              type="search"
              value={query}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
              placeholder={`在${activeZoneMeta ? activeZoneMeta.name.zh : meta.name.zh}内检索…`}
            />
          </div>

          {/* 时代分段 + 形态 + 排序 */}
          <div className="facet-row">
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              分馆时代:
            </span>
            <button
              className={`filter-chip ${eraFilter === 'all' ? 'active' : ''}`}
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => {
                setPage(1);
                setEraFilter('all');
              }}
            >
              全部时代
            </button>
            {branchEras.map((era) => (
              <button
                key={era.id}
                className={`filter-chip ${eraFilter === era.id ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
                title={era.spanLabel}
                onClick={() => {
                  setPage(1);
                  setEraFilter(era.id);
                }}
              >
                {era.label} ({era.spanLabel})
              </button>
            ))}

            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)', marginLeft: 8 }}>
              形态:
            </span>
            {(
              [
                { id: 'all', label: '全部' },
                { id: '3d', label: '3D 模型' },
                { id: 'interactive', label: '可交互' },
                { id: 'archive', label: '图文档案' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                className={`filter-chip ${mediaFilter === m.id ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => {
                  setPage(1);
                  setMediaFilter(m.id);
                }}
              >
                {m.label}
              </button>
            ))}

            <select
              aria-label="排序方式"
              value={sortOrder}
              onChange={(e) => {
                setPage(1);
                setSortOrder(e.target.value as SortOrder);
              }}
              style={{
                marginLeft: 'auto',
                padding: '5px 10px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--ink)',
                fontSize: 12,
              }}
            >
              <option value="curated">默认策展序</option>
              <option value="year-asc">年代从早到晚</option>
              <option value="year-desc">年代从晚到早</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="icon-btn"
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={resetFilters}
              >
                <RotateCcw size={12} />
                重置筛选
              </button>
            )}
          </div>

          {topTags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 22 }}>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Tag size={12} /> 主题标签:
              </span>
              {topTags.map((t) => (
                <button
                  key={t}
                  className={`filter-chip ${selectedTags.includes(t) ? 'active' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => toggleTag(t)}
                >
                  #{t}
                </button>
              ))}
            </div>
          )}

          {loadingShard ? (
            <p className="mono" style={{ color: 'var(--ink-muted)' }}>
              正在按需加载展区分片数据…
            </p>
          ) : filteredArchives.length === 0 ? (
            <div
              style={{
                padding: '48px 20px',
                textAlign: 'center',
                border: '1px dashed var(--border)',
                borderRadius: 16,
                color: 'var(--ink-muted)',
              }}
            >
              <p style={{ margin: '0 0 12px' }}>当前筛选条件下暂无匹配藏品。</p>
              {hasActiveFilters && (
                <button type="button" className="btn-secondary" onClick={resetFilters}>
                  清空所有筛选条件
                </button>
              )}
            </div>
          ) : layout === 'list' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {pagedArchives.map((item) => (
                <button
                  key={item.id}
                  className="timeline-node"
                  style={{ justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => onOpenExhibit(item.id, item)}
                >
                  <div>
                    <span className="mono" style={{ color: meta.accent, fontSize: 12, marginRight: 12 }}>
                      {item.yearLabel}
                    </span>
                    <strong style={{ fontSize: 15 }}>{item.title.zh}</strong>
                    <span style={{ color: 'var(--ink-muted)', fontSize: 12, marginLeft: 10 }}>
                      {item.institution.name}
                    </span>
                  </div>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                    {item.mediaLayer} →
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="gallery-grid">
              {pagedArchives.map((item) => {
                const lineageCount = item.resolvedFollows.length + item.resolvedPrecedes.length;
                const thumb = getArchiveImageSrc(
                  item.links.image,
                  item.title.zh,
                  `${item.yearLabel} · ${item.institution.name}`,
                  meta.accent
                );

                return (
                  <button
                    key={item.id}
                    className="artifact-card"
                    onClick={() => onOpenExhibit(item.id, item)}
                  >
                    <div className="artifact-media">
                      <img
                        src={thumb}
                        alt={item.title.zh}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) =>
                          handleArchiveImageError(
                            e,
                            item.title.zh,
                            `${item.yearLabel} · ${item.institution.name}`,
                            meta.accent
                          )
                        }
                      />
                      <span className="artifact-badge">
                        {item.parts && item.parts.length > 0
                          ? `+${item.parts.length} 组件`
                          : item.mediaLayer === 'native-3d'
                          ? '3D GLB'
                          : item.provenanceType === 'replica'
                          ? '交互复刻'
                          : '权威馆藏'}
                      </span>
                    </div>
                    <div className="artifact-body">
                      <div className="artifact-top">
                        <span style={{ color: meta.accent, fontWeight: 600 }}>
                          {item.yearLabel}
                        </span>
                        <span>{item.institution.accessionNumber ?? item.institution.country ?? 'OPEN'}</span>
                      </div>
                      <h3 className="artifact-title">{item.title.zh}</h3>
                      <div className="artifact-en">{item.title.en}</div>
                      <div className="artifact-foot">
                        <span>{item.institution.name}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <GitBranch size={12} /> {lineageCount}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 28, alignItems: 'center' }}>
              <button
                className="icon-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                上一页
              </button>
              <span className="mono" style={{ fontSize: 12 }}>
                第 {page} / {totalPages} 页（共 {filteredArchives.length} 件）
              </span>
              <button
                className="icon-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                下一页
              </button>
            </div>
          )}

          {provenanceFilter !== 'authoritative' && branchReplicas.length > 0 && activeZone === 'all' && (
            <section style={{ marginTop: 56 }}>
              <div className="section-head">
                <div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                    BRANCH OPEN-SOURCE REPLICAS
                  </div>
                  <h2>本分馆关联的可玩数字复刻 ({branchReplicas.length})</h2>
                </div>
              </div>
              <div className="gallery-grid">
                {branchReplicas.slice(0, 8).map((rep) => (
                  <div key={rep.id} className="artifact-card" style={{ padding: 18 }}>
                    <div className="artifact-top">
                      <span className="mono" style={{ color: meta.accent }}>
                        {rep.callNumber}
                      </span>
                      <span>{rep.platform.toUpperCase()} · {rep.year}</span>
                    </div>
                    <h3 className="artifact-title" style={{ marginTop: 8 }}>
                      {rep.title}
                    </h3>
                    <div className="artifact-en">{rep.subtitle}</div>
                    <div className="artifact-foot" style={{ marginTop: 14 }}>
                      <span>{rep.sourceRepo}</span>
                      <a
                        href={rep.src ?? rep.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-btn"
                        style={{ padding: '4px 10px' }}
                      >
                        打开复刻 <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      )}
    </div>
  );
}
