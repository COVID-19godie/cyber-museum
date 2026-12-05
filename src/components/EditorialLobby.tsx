import { useMemo, useState } from 'react';
import { ArrowRight, Compass, GitBranch } from 'lucide-react';
import {
  SCIENCE_BRANCHES,
  type CurationManifest,
  type ResolvedArchive,
  type ScienceBranchId,
} from '../types/archive';

interface EditorialLobbyProps {
  archives: ResolvedArchive[];
  curations: CurationManifest[];
  onOpenExhibit: (id: string) => void;
  onOpenCuration: (curationId: string) => void;
}

const LAYER_LABELS: Record<string, string> = {
  'native-3d': '3D GLB 原生模型',
  'native-image': '馆藏高清影像',
  'embed-interactive': 'NASA 实时互动',
  'external-dossier': '权威馆藏档案',
};

export function EditorialLobby({
  archives,
  curations,
  onOpenExhibit,
  onOpenCuration,
}: EditorialLobbyProps) {
  const [branch, setBranch] = useState<'all' | ScienceBranchId>('all');
  const [query, setQuery] = useState('');

  const heroExhibit = useMemo(
    () => archives.find((a) => a.id === 'apollo-11-lunar-module') ?? archives[0],
    [archives]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return archives.filter((a) => {
      if (branch !== 'all' && a.branch !== branch) return false;
      if (!q) return true;
      const hay = `${a.title.zh} ${a.title.en} ${a.institution.name} ${a.yearLabel} ${a.summary.zh} ${(a.tags ?? []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [archives, branch, query]);

  return (
    <main className="editorial-shell">
      {heroExhibit && (
        <section className="hero-spread">
          <div>
            <div className="hero-kicker">
              CURATED EXHIBITION · 五大科技与算法馆藏 · {archives.length} 件权威档案
            </div>
            <h2 className="hero-title">
              人类如何把理性、好奇心与算法刻进器物之中
            </h2>
            <p className="hero-desc">
              汇集 NASA 3D Resources、Smithsonian Open Access、英国科学博物馆（Science Museum Group）、计算机历史博物馆、CERN 与布莱切利园的开放馆藏，以时间轴长卷与演进因果图谱重塑数字科技史。
            </p>
            <div className="hero-cta-row">
              <button
                className="btn-primary"
                onClick={() => onOpenCuration('history-of-computation')}
              >
                <Compass size={16} />
                开启「计算史」Scrollytelling 长卷
              </button>
              <button
                className="btn-secondary"
                onClick={() => onOpenExhibit(heroExhibit.id)}
              >
                进入焦点展品：{heroExhibit.title.zh}
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="hero-frame">
            <img
              src={heroExhibit.links.image ?? ''}
              alt={heroExhibit.title.zh}
            />
            <div className="hero-caption">
              <div>
                <strong>{heroExhibit.title.zh}</strong> · {heroExhibit.yearLabel}
              </div>
              <span className="mono">{heroExhibit.institution.name}</span>
            </div>
          </div>
        </section>
      )}

      <section>
        <div className="section-head">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              SCROLLYTELLING CHRONICLES
            </div>
            <h2>五大科技分支演进长卷</h2>
          </div>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            按发展脉络逐章滚动阅读，支持随时钻入单品 3D 与因果舞台
          </span>
        </div>

        <div className="curation-rail">
          {curations.map((c) => {
            const b = SCIENCE_BRANCHES.find((x) => x.id === c.branch);
            return (
              <button
                key={c.id}
                className="curation-card"
                onClick={() => onOpenCuration(c.id)}
              >
                <img className="curation-thumb" src={c.coverImage} alt={c.title.zh} />
                <div className="curation-body">
                  <div className="curation-meta" style={{ color: b?.accent }}>
                    {b?.code} · {c.chapters.length} 章节 · 约 {c.estimatedMinutes} 分钟
                  </div>
                  <h3 className="curation-title">{c.title.zh}</h3>
                  <div className="curation-sub">{c.subtitle.zh}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              PLUGGABLE ARCHIVE COLLECTION
            </div>
            <h2>全馆权威馆藏画廊 ({filtered.length})</h2>
          </div>
        </div>

        <div className="filter-bar">
          <button
            className={`filter-chip ${branch === 'all' ? 'active' : ''}`}
            onClick={() => setBranch('all')}
          >
            全部馆藏 ({archives.length})
          </button>
          {SCIENCE_BRANCHES.map((b) => {
            const count = archives.filter((a) => a.branch === b.id).length;
            return (
              <button
                key={b.id}
                className={`filter-chip ${branch === b.id ? 'active' : ''}`}
                onClick={() => setBranch(b.id)}
              >
                <span
                  style={{ width: 8, height: 8, borderRadius: '50%', background: b.accent }}
                />
                {b.name.zh} ({count})
              </button>
            );
          })}

          <input
            className="search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="检索文物名、机构 (NASA/Smithsonian)、年份..."
          />
        </div>

        <div className="gallery-grid">
          {filtered.map((item) => {
            const b = SCIENCE_BRANCHES.find((x) => x.id === item.branch);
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
                    {LAYER_LABELS[item.mediaLayer] ?? item.mediaLayer}
                  </span>
                </div>
                <div className="artifact-body">
                  <div className="artifact-top">
                    <span style={{ color: b?.accent, fontWeight: 600 }}>
                      {b?.code} · {item.yearLabel}
                    </span>
                    <span>{item.institution.accessionNumber ?? item.institution.country}</span>
                  </div>
                  <h3 className="artifact-title">{item.title.zh}</h3>
                  <div className="artifact-en">{item.title.en}</div>
                  <div className="artifact-foot">
                    <span>{item.institution.name}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <GitBranch size={12} />
                      {lineageCount} 关联
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
