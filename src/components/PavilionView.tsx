import { Suspense, lazy, startTransition, useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, ExternalLink, GitBranch, Grid, List, Tag } from 'lucide-react';
import { getArchiveImageSrc, handleArchiveImageError } from '../lib/imageFallback';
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
  mode: 'gallery' | 'story';
  archives: ResolvedArchive[];
  curations: CurationManifest[];
  byId: Map<string, ResolvedArchive>;
  shardManifest: CatalogShardManifest | null;
  onChangeMode: (mode: 'gallery' | 'story') => void;
  onOpenExhibit: (id: string, resolvedFallback?: ResolvedArchive) => void;
  onSelectCuration: (id: string) => void;
}

const PAGE_SIZE = 24;

export function PavilionView({
  branch,
  mode,
  archives,
  curations,
  byId,
  shardManifest,
  onChangeMode,
  onOpenExhibit,
  onSelectCuration,
}: PavilionViewProps) {
  const [activeZone, setActiveZone] = useState<string>('all');
  const [provenanceFilter, setProvenanceFilter] = useState<'all' | ProvenanceType>('all');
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
  const branchCuration = curations.find((c) => c.branch === branch) ?? curations[0];

  useEffect(() => {
    setActiveZone('all');
    setSelectedTags([]);
    setPage(1);
    setShardedItems([]);
  }, [branch]);

  // Lazy-load zone shard chunk when a specific zone is selected (supports 100k+ scale!)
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
      for (const t of a.tags ?? []) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [displayPool]);

  const filteredArchives = useMemo(() => {
    const q = query.trim().toLowerCase();
    return displayPool.filter((a) => {
      const pType: ProvenanceType = a.provenanceType ?? 'authoritative';
      if (provenanceFilter !== 'all' && pType !== provenanceFilter) return false;
      if (selectedTags.length > 0) {
        const itemTags = new Set(a.tags ?? []);
        if (!selectedTags.every((t) => itemTags.has(t))) return false;
      }
      if (!q) return true;
      return `${a.title.zh} ${a.title.en} ${a.institution.name} ${a.yearLabel} ${a.summary.zh}`
        .toLowerCase()
        .includes(q);
    });
  }, [displayPool, provenanceFilter, selectedTags, query]);

  const totalPages = Math.max(1, Math.ceil(filteredArchives.length / PAGE_SIZE));
  const pagedArchives = filteredArchives.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const branchReplicas = useMemo(
    () => LEGACY_REPLICAS.filter((r) => r.branch === branch),
    [branch]
  );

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
              {meta.code} PAVILION · {totalBranchCount} 件分片馆藏
            </div>
            <h2 className="serif" style={{ margin: '8px 0 6px', fontSize: 34 }}>
              {meta.name.zh}
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 14, maxWidth: '64ch' }}>
              {meta.tagline.zh}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={mode === 'gallery' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onChangeMode('gallery')}
            >
              <BookOpen size={15} />
              分馆展区馆藏
            </button>
            <button
              className={mode === 'story' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onChangeMode('story')}
            >
              <Compass size={15} />
              Scrollytelling 演进长卷
            </button>
          </div>
        </div>

        {/* 二级展区抽屉标签 (Zone Sub-Drawer Tabs) */}
        {mode === 'gallery' && (
          <div className="drawer-tab-rail" style={{ borderBottom: 'none' }}>
            <button
              className={`drawer-tab ${activeZone === 'all' ? 'active' : ''}`}
              onClick={() => startTransition(() => setActiveZone('all'))}
            >
              <span>全部展区精品</span>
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
                  onClick={() => startTransition(() => setActiveZone(z.id))}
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
      ) : (
        <main className="editorial-shell" style={{ paddingTop: 24 }}>
          <div className="filter-bar">
            <button
              className={`filter-chip ${provenanceFilter === 'all' ? 'active' : ''}`}
              onClick={() => setProvenanceFilter('all')}
            >
              全部性质 ({displayPool.length})
            </button>
            <button
              className={`filter-chip ${provenanceFilter === 'authoritative' ? 'active' : ''}`}
              onClick={() => setProvenanceFilter('authoritative')}
            >
              权威机构馆藏
            </button>
            <button
              className={`filter-chip ${provenanceFilter === 'replica' ? 'active' : ''}`}
              onClick={() => setProvenanceFilter('replica')}
            >
              开源交互复刻
            </button>

            <button
              className="icon-btn"
              onClick={() => setLayout((l) => (l === 'grid' ? 'list' : 'grid'))}
              title="切换画廊/列表视图"
            >
              {layout === 'grid' ? <List size={14} /> : <Grid size={14} />}
              {layout === 'grid' ? '档案列表' : '画廊卡片'}
            </button>

            <input
              className="search-input"
              type="search"
              value={query}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
              placeholder={`在${meta.name.zh}内检索…`}
            />
          </div>

          {topTags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 22 }}>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Tag size={12} /> 标签聚合:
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
              {selectedTags.length > 0 && (
                <button
                  className="filter-chip"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => setSelectedTags([])}
                >
                  清空标签
                </button>
              )}
            </div>
          )}

          {loadingShard ? (
            <p className="mono" style={{ color: 'var(--ink-muted)' }}>
              正在按需加载展区分片数据…
            </p>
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
                        {item.mediaLayer === 'native-3d'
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
