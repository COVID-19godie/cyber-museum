import { useMemo, useState } from 'react';
import { ArrowRight, GitBranch, Layers } from 'lucide-react';
import type { ResolvedArchive, ScienceBranchId } from '../types/archive';
import { ALGORITHM_DOMAINS, getBranchEras, matchesBranchEra } from '../lib/branchTimelines';
import { getArchiveImageSrc, handleArchiveImageError } from '../lib/imageFallback';

interface ExhibitionTimelineBoardProps {
  branch: ScienceBranchId;
  branchName: string;
  accent: string;
  flagships: ResolvedArchive[];
  onOpenExhibit: (id: string) => void;
  onExploreEraInGallery: (eraId: string) => void;
}

export function ExhibitionTimelineBoard({
  branch,
  branchName,
  accent,
  flagships,
  onOpenExhibit,
  onExploreEraInGallery,
}: ExhibitionTimelineBoardProps) {
  const [activeDomainId, setActiveDomainId] = useState<string>('all');
  const isAlgorithms = branch === 'algorithms';
  const activeDomain = useMemo(
    () => (isAlgorithms && activeDomainId !== 'all' ? ALGORITHM_DOMAINS.find((d) => d.id === activeDomainId) : undefined),
    [isAlgorithms, activeDomainId]
  );

  const eras = useMemo(
    () => (activeDomain ? activeDomain.eras : getBranchEras(branch)),
    [activeDomain, branch]
  );

  const grouped = useMemo(() => {
    const scopedFlagships = activeDomain
      ? flagships.filter((item) => item.zone && activeDomain.zones.includes(item.zone))
      : flagships;
    const sorted = [...scopedFlagships].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
    return eras.map((era) => ({
      era,
      items: sorted.filter((item) => matchesBranchEra(item.year, era)),
    }));
  }, [eras, flagships, activeDomain]);

  const scrollToEra = (eraId: string) => {
    const el = document.getElementById(`era-panel-${eraId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="editorial-shell" style={{ paddingTop: 24 }}>
      <div style={{ marginBottom: 18 }}>
        <div className="mono" style={{ fontSize: 11, color: accent, fontWeight: 700, letterSpacing: '0.08em' }}>
          DOCUMENTARY EXHIBITION WALL · {branchName}
        </div>
        <h2 className="serif" style={{ margin: '6px 0 6px', fontSize: 28 }}>
          精选演进展墙与年代标尺
        </h2>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)', maxWidth: '72ch' }}>
          {activeDomain
            ? activeDomain.description
            : '按本学科演进密度自适应切分历史纪元，精选镇馆代表作排布为纪录片展板；点击任意时代展板右上角可下钻浏览该时期的全量档案。'}
        </p>
      </div>

      {isAlgorithms && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 16,
            padding: '12px 14px',
            borderRadius: 12,
            background: 'var(--surface-alt)',
            border: '1px solid var(--border-subtle)',
          }}
          aria-label="算法应用领域时间轴切换"
        >
          <button
            type="button"
            className={`filter-chip ${activeDomainId === 'all' ? 'active' : ''}`}
            onClick={() => setActiveDomainId('all')}
          >
            全部应用总览
          </button>
          {ALGORITHM_DOMAINS.map((dom) => (
            <button
              key={dom.id}
              type="button"
              className={`filter-chip ${activeDomainId === dom.id ? 'active' : ''}`}
              onClick={() => setActiveDomainId(dom.id)}
            >
              {dom.label}
            </button>
          ))}
        </div>
      )}

      {/* 吸顶互动年代标尺 */}
      <nav className="exhibition-ruler" aria-label="分馆年代标尺">
        {grouped.map(({ era, items }) => (
          <button
            key={era.id}
            type="button"
            className="exhibition-ruler-step"
            onClick={() => scrollToEra(era.id)}
          >
            <span className="mono" style={{ fontSize: 11, color: accent, fontWeight: 700 }}>
              {era.spanLabel}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{era.label}</span>
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              {items.length} 件精选
            </span>
          </button>
        ))}
      </nav>

      {/* 分时代展板长廊 */}
      {grouped.map(({ era, items }, idx) => (
        <section
          key={era.id}
          id={`era-panel-${era.id}`}
          className="exhibition-panel"
          style={{ borderTop: `3px solid ${accent}`, scrollMarginTop: 185 }}
        >
          <div className="exhibition-panel-head">
            <div style={{ maxWidth: '68ch' }}>
              <div className="exhibition-era-stamp" style={{ color: accent }}>
                <Layers size={14} />
                <span>
                  CHAPTER 0{idx + 1} · {era.spanLabel}
                </span>
              </div>
              <h3 className="serif" style={{ margin: '8px 0 6px', fontSize: 26 }}>
                {era.label}
              </h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: 'var(--ink-muted)' }}>
                {era.narrative}
              </p>
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: 12.5, padding: '8px 14px' }}
              onClick={() => onExploreEraInGallery(era.id)}
            >
              筛选该时期全部馆藏
              <ArrowRight size={14} />
            </button>
          </div>

          {items.length === 0 ? (
            <div
              style={{
                padding: '24px 16px',
                borderRadius: 12,
                background: 'var(--surface-alt)',
                color: 'var(--ink-muted)',
                fontSize: 13,
              }}
            >
              该纪元暂无镇馆精编展品，可点击右上角「筛选该时期全部馆藏」查看批量采集档案。
            </div>
          ) : (
            <div className="exhibition-plaque-grid">
              {items.map((item) => {
                const lineageCount = item.resolvedFollows.length + item.resolvedPrecedes.length;
                const thumb = getArchiveImageSrc(
                  item.links.image,
                  item.title.zh,
                  `${item.yearLabel} · ${item.institution.name}`,
                  accent
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="exhibition-plaque"
                    onClick={() => onOpenExhibit(item.id)}
                  >
                    <div className="exhibition-plaque-media">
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
                            accent
                          )
                        }
                      />
                      <span className="exhibition-plaque-year">{item.yearLabel}</span>
                    </div>
                    <div className="exhibition-plaque-body">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 11,
                          color: 'var(--ink-muted)',
                        }}
                      >
                        <span className="mono">{item.institution.name}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <GitBranch size={11} /> {lineageCount}
                        </span>
                      </div>
                      <h4 className="artifact-title" style={{ margin: '2px 0 0' }}>
                        {item.title.zh}
                      </h4>
                      <p className="exhibition-plaque-summary">{item.summary.zh}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ))}
    </main>
  );
}
