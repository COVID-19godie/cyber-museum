import { useMemo, useState } from 'react';
import { BookOpen, Compass, ExternalLink, GitBranch, Tag } from 'lucide-react';
import {
  SCIENCE_BRANCHES,
  type CurationManifest,
  type ProvenanceType,
  type ResolvedArchive,
  type ScienceBranchId,
} from '../types/archive';
import { LEGACY_REPLICAS } from '../data/legacyReplicas';
import { ScrollytellingView } from './ScrollytellingView';

interface PavilionViewProps {
  branch: ScienceBranchId;
  mode: 'gallery' | 'story';
  archives: ResolvedArchive[];
  curations: CurationManifest[];
  byId: Map<string, ResolvedArchive>;
  onChangeMode: (mode: 'gallery' | 'story') => void;
  onOpenExhibit: (id: string) => void;
  onSelectCuration: (id: string) => void;
}

export function PavilionView({
  branch,
  mode,
  archives,
  curations,
  byId,
  onChangeMode,
  onOpenExhibit,
  onSelectCuration,
}: PavilionViewProps) {
  const [provenanceFilter, setProvenanceFilter] = useState<'all' | ProvenanceType>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [query, setQuery] = useState('');

  const meta = SCIENCE_BRANCHES.find((b) => b.id === branch)!;
  const branchCuration = curations.find((c) => c.branch === branch) ?? curations[0];

  const branchArchives = useMemo(
    () => archives.filter((a) => a.branch === branch),
    [archives, branch]
  );

  const branchReplicas = useMemo(
    () => LEGACY_REPLICAS.filter((r) => r.branch === branch),
    [branch]
  );

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of branchArchives) {
      for (const t of a.tags ?? []) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [branchArchives]);

  const filteredArchives = useMemo(() => {
    const q = query.trim().toLowerCase();
    return branchArchives.filter((a) => {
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
  }, [branchArchives, provenanceFilter, selectedTags, query]);

  const toggleTag = (t: string) => {
    setSelectedTags((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  return (
    <div>
      <section
        style={{
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface)',
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: '0 auto',
            padding: '28px 28px 24px',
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
              {meta.code} PAVILION · {meta.name.en.toUpperCase()}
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
              分馆展品画廊 ({branchArchives.length})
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
      </section>

      {mode === 'story' ? (
        <ScrollytellingView
          curations={curations}
          activeCurationId={branchCuration?.id}
          byId={byId}
          onSelectCuration={onSelectCuration}
          onOpenExhibit={onOpenExhibit}
        />
      ) : (
        <main className="editorial-shell" style={{ paddingTop: 28 }}>
          {/* 二维正交筛选：档案性质 + 多维标签 */}
          <div className="filter-bar">
            <button
              className={`filter-chip ${provenanceFilter === 'all' ? 'active' : ''}`}
              onClick={() => setProvenanceFilter('all')}
            >
              全部性质 ({branchArchives.length})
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

            <input
              className="search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`在${meta.name.zh}内检索…`}
            />
          </div>

          {topTags.length > 0 && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                alignItems: 'center',
                marginBottom: 24,
              }}
            >
              <span
                className="mono"
                style={{
                  fontSize: 11,
                  color: 'var(--ink-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  marginRight: 4,
                }}
              >
                <Tag size={12} /> 多维标签聚合:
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

          <div className="gallery-grid">
            {filteredArchives.map((item) => {
              const lineageCount = item.resolvedFollows.length + item.resolvedPrecedes.length;
              const thumb =
                item.links.image ||
                'https://images-assets.nasa.gov/image/as11-37-5445/as11-37-5445~medium.jpg';

              return (
                <button
                  key={item.id}
                  className="artifact-card"
                  onClick={() => onOpenExhibit(item.id)}
                >
                  <div className="artifact-media">
                    <img src={thumb} alt={item.title.zh} loading="lazy" />
                    <span className="artifact-badge">
                      {item.provenanceType === 'replica' ? '交互复刻' : '权威馆藏'}
                    </span>
                  </div>
                  <div className="artifact-body">
                    <div className="artifact-top">
                      <span style={{ color: meta.accent, fontWeight: 600 }}>
                        {item.yearLabel}
                      </span>
                      <span>{item.institution.accessionNumber ?? item.institution.country}</span>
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

          {provenanceFilter !== 'authoritative' && branchReplicas.length > 0 && (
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
                {branchReplicas.slice(0, 12).map((rep) => (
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
