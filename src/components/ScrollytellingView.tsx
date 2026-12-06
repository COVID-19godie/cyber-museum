import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Box, Clock } from 'lucide-react';
import {
  SCIENCE_BRANCHES,
  type CurationManifest,
  type ResolvedArchive,
} from '../types/archive';
import { ensureModelViewer } from '../lib/modelViewer';
import { getArchiveImageSrc, handleArchiveImageError } from '../lib/imageFallback';

interface ScrollytellingViewProps {
  curations: CurationManifest[];
  activeCurationId?: string;
  byId: Map<string, ResolvedArchive>;
  onSelectCuration: (id: string) => void;
  onOpenExhibit: (id: string) => void;
}

export function ScrollytellingView({
  curations,
  activeCurationId,
  byId,
  onSelectCuration,
  onOpenExhibit,
}: ScrollytellingViewProps) {
  const curation =
    curations.find((c) => c.id === activeCurationId) ?? curations[0];

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [focusedExhibitId, setFocusedExhibitId] = useState<string | undefined>(
    undefined
  );
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    setActiveChapterIdx(0);
    const first = curation?.chapters[0];
    setFocusedExhibitId(first?.highlightId ?? first?.exhibitIds[0]);
    void ensureModelViewer();
  }, [curation?.id]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-idx'));
            if (!Number.isNaN(idx)) {
              setActiveChapterIdx(idx);
              const ch = curation?.chapters[idx];
              if (ch) {
                setFocusedExhibitId(ch.highlightId ?? ch.exhibitIds[0]);
              }
            }
          }
        }
      },
      { rootMargin: '-30% 0px -50% 0px', threshold: 0.1 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [curation]);

  if (!curation) return null;

  const focusedExhibit = focusedExhibitId ? byId.get(focusedExhibitId) : undefined;
  const branchMeta = SCIENCE_BRANCHES.find((b) => b.id === curation.branch);

  return (
    <main className="scrolly-shell">
      <div className="filter-bar" style={{ justifyContent: 'center', marginBottom: 28 }}>
        {curations.map((c) => {
          const b = SCIENCE_BRANCHES.find((x) => x.id === c.branch);
          return (
            <button
              key={c.id}
              className={`filter-chip ${c.id === curation.id ? 'active' : ''}`}
              onClick={() => onSelectCuration(c.id)}
            >
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: b?.accent }} />
              {c.title.zh.split('：')[0]}
            </button>
          );
        })}
      </div>

      <header className="scrolly-header">
        <div className="mono" style={{ fontSize: 12, color: branchMeta?.accent }}>
          {branchMeta?.name.en.toUpperCase()} · SCROLLYTELLING TIMELINE
        </div>
        <h1>{curation.title.zh}</h1>
        <p style={{ color: 'var(--ink-muted)', fontSize: 16, lineHeight: 1.6 }}>
          {curation.subtitle.zh} · {curation.subtitle.en}
        </p>
        <div
          className="mono"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 12,
            color: 'var(--ink-muted)',
          }}
        >
          <span>策展：{curation.leadCurator}</span>
          <span>·</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} /> 约 {curation.estimatedMinutes} 分钟
          </span>
        </div>
      </header>

      <div className="scrolly-grid">
        <aside className="scrolly-sticky">
          <div className="scrolly-stage-box">
            {focusedExhibit?.mediaLayer === 'native-3d' && focusedExhibit.links.model3d ? (
              <model-viewer
                src={focusedExhibit.links.model3d}
                alt={focusedExhibit.title.zh}
                auto-rotate
                camera-controls
                shadow-intensity="1"
                style={{ width: '100%', height: '100%', background: '#0b0d12' }}
              />
            ) : (
              <img
                src={getArchiveImageSrc(
                  focusedExhibit?.links.image ?? curation.coverImage,
                  focusedExhibit?.title.zh ?? curation.title.zh,
                  focusedExhibit
                    ? `${focusedExhibit.yearLabel} · ${focusedExhibit.institution.name}`
                    : curation.subtitle.zh,
                  branchMeta?.accent
                )}
                alt={focusedExhibit?.title.zh ?? curation.title.zh}
                referrerPolicy="no-referrer"
                onError={(e) =>
                  handleArchiveImageError(
                    e,
                    focusedExhibit?.title.zh ?? curation.title.zh,
                    focusedExhibit
                      ? `${focusedExhibit.yearLabel} · ${focusedExhibit.institution.name}`
                      : curation.subtitle.zh,
                    branchMeta?.accent
                  )
                }
              />
            )}
          </div>

          {focusedExhibit && (
            <div style={{ padding: 20 }}>
              <div
                className="mono"
                style={{
                  fontSize: 11,
                  color: branchMeta?.accent,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>
                  {focusedExhibit.yearLabel} · {focusedExhibit.institution.name}
                </span>
                {focusedExhibit.mediaLayer === 'native-3d' && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Box size={12} /> 可拖拽 3D 模型
                  </span>
                )}
              </div>
              <h3 className="serif" style={{ margin: '8px 0 4px', fontSize: 22 }}>
                {focusedExhibit.title.zh}
              </h3>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                {focusedExhibit.summary.zh}
              </p>
              <button
                className="btn-primary"
                onClick={() => onOpenExhibit(focusedExhibit.id)}
              >
                进入单品观展舞台与因果对比
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </aside>

        <div>
          {curation.chapters.map((ch, idx) => (
            <section
              key={ch.era}
              data-idx={idx}
              ref={(el) => {
                chapterRefs.current[idx] = el;
              }}
              className={`scrolly-chapter ${activeChapterIdx === idx ? 'active' : ''}`}
            >
              <div className="mono" style={{ fontSize: 12, color: branchMeta?.accent }}>
                CHAPTER {idx + 1} · {ch.era}
              </div>
              <h2 className="serif" style={{ fontSize: 24, margin: '8px 0 4px' }}>
                {ch.headline.zh}
              </h2>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginBottom: 12 }}>
                {ch.headline.en}
              </div>
              <p style={{ fontSize: 15, lineHeight: 1.75, margin: 0 }}>
                {ch.narrative.zh}
              </p>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--ink-muted)', marginTop: 8 }}>
                {ch.narrative.en}
              </p>

              <div className="chapter-items">
                {ch.exhibitIds.map((eid) => {
                  const ex = byId.get(eid);
                  if (!ex) return null;
                  return (
                    <button
                      key={eid}
                      className={`chapter-chip ${focusedExhibitId === eid ? 'active' : ''}`}
                      onClick={() => setFocusedExhibitId(eid)}
                    >
                      {ex.yearLabel} · {ex.title.zh}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
