import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Box,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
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
  const [liveEmbedActive, setLiveEmbedActive] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    setActiveChapterIdx(0);
    setLiveEmbedActive(false);
    const first = curation?.chapters[0];
    setFocusedExhibitId(first?.highlightId ?? first?.exhibitIds[0]);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    void ensureModelViewer();
  }, [curation?.id]);

  useEffect(() => {
    setLiveEmbedActive(false);
  }, [focusedExhibitId]);

  if (!curation) return null;

  const focusedExhibit = focusedExhibitId ? byId.get(focusedExhibitId) : undefined;
  const branchMeta = SCIENCE_BRANCHES.find((b) => b.id === curation.branch);

  const selectChapter = (idx: number) => {
    const clamped = Math.max(0, Math.min(curation.chapters.length - 1, idx));
    setActiveChapterIdx(clamped);
    const ch = curation.chapters[clamped];
    if (ch) {
      setFocusedExhibitId(ch.highlightId ?? ch.exhibitIds[0]);
    }
    const card = chapterRefs.current[clamped];
    if (card && trackRef.current && window.innerWidth >= 960) {
      const targetLeft = card.offsetLeft - trackRef.current.offsetLeft;
      trackRef.current.scrollTo({ left: targetLeft, behavior: 'smooth' });
    } else if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const scrollTrackBy = (delta: number) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <main className="scrolly-shell">
      <div className="filter-bar" style={{ justifyContent: 'center', marginBottom: 20 }}>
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
          {branchMeta?.name.en.toUpperCase()} · HORIZONTAL EVOLUTION SCROLL
        </div>
        <h1>{curation.title.zh}</h1>
        <p style={{ color: 'var(--ink-muted)', fontSize: 15, lineHeight: 1.55, margin: '8px 0 12px' }}>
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
          <span>{curation.chapters.length} 纪元</span>
          <span>·</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} /> 约 {curation.estimatedMinutes} 分钟
          </span>
        </div>
      </header>

      <div className="scrolly-anchors-wrap">
        <div className="scrolly-anchors" role="tablist" aria-label="演进纪元锚点">
          {curation.chapters.map((ch, idx) => (
            <button
              key={ch.era}
              role="tab"
              aria-selected={activeChapterIdx === idx}
              className={`scrolly-anchor-pill ${activeChapterIdx === idx ? 'active' : ''}`}
              onClick={() => selectChapter(idx)}
            >
              <span className="mono" style={{ fontSize: 11, opacity: 0.75 }}>
                0{idx + 1}
              </span>
              <span>{ch.era.split('·')[0].trim()}</span>
            </button>
          ))}
        </div>

        <div className="scrolly-nav-arrows">
          <button
            className="btn-secondary scrolly-arrow-btn"
            aria-label="向左滚动长卷"
            onClick={() => scrollTrackBy(-400)}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="btn-secondary scrolly-arrow-btn"
            aria-label="向右滚动长卷"
            onClick={() => scrollTrackBy(400)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="scrolly-workspace">
        <div className="scrolly-track-col">
          <div className="scrolly-track" ref={trackRef}>
            {curation.chapters.map((ch, idx) => (
              <section
                key={ch.era}
                data-idx={idx}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                className={`scrolly-chapter-card ${activeChapterIdx === idx ? 'active' : ''}`}
                onClick={() => setActiveChapterIdx(idx)}
              >
                <div className="mono" style={{ fontSize: 11, color: branchMeta?.accent }}>
                  CHAPTER {idx + 1} · {ch.era}
                </div>
                <h2 className="serif" style={{ fontSize: 21, margin: '8px 0 4px', lineHeight: 1.3 }}>
                  {ch.headline.zh}
                </h2>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginBottom: 10 }}>
                  {ch.headline.en}
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  {ch.narrative.zh}
                </p>

                <div className="chapter-items">
                  {ch.exhibitIds.map((eid) => {
                    const ex = byId.get(eid);
                    if (!ex) return null;
                    const isInteractive =
                      ex.mediaLayer === 'embed-interactive' || ex.mediaLayer === 'native-3d';
                    return (
                      <button
                        key={eid}
                        className={`chapter-chip ${focusedExhibitId === eid ? 'active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveChapterIdx(idx);
                          setFocusedExhibitId(eid);
                        }}
                      >
                        {isInteractive && <Sparkles size={11} style={{ marginRight: 4 }} />}
                        {ex.yearLabel} · {ex.title.zh}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>

        <aside className="scrolly-stage-panel">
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
            ) : focusedExhibit?.mediaLayer === 'embed-interactive' &&
              focusedExhibit.links.embedUrl &&
              liveEmbedActive ? (
              <iframe
                src={focusedExhibit.links.embedUrl}
                title={focusedExhibit.title.zh}
                style={{ width: '100%', height: '100%', border: 0, background: '#0b0d12' }}
                loading="lazy"
                allow="fullscreen; autoplay"
              />
            ) : (
              <div style={{ position: 'relative', width: '100%', height: '100%' }}>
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
                {focusedExhibit?.mediaLayer === 'embed-interactive' &&
                  focusedExhibit.links.embedUrl && (
                    <button
                      className="btn-primary"
                      style={{
                        position: 'absolute',
                        bottom: 14,
                        right: 14,
                        padding: '8px 14px',
                        fontSize: 12,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                      }}
                      onClick={() => setLiveEmbedActive(true)}
                    >
                      <Sparkles size={13} />
                      在此启动交互实验
                    </button>
                  )}
              </div>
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
                  gap: 8,
                }}
              >
                <span>
                  {focusedExhibit.yearLabel} · {focusedExhibit.institution.name}
                </span>
                {focusedExhibit.mediaLayer === 'native-3d' && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Box size={12} /> 3D 模型
                  </span>
                )}
                {focusedExhibit.mediaLayer === 'embed-interactive' && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Sparkles size={12} /> 可交互实验
                  </span>
                )}
              </div>
              <h3 className="serif" style={{ margin: '8px 0 6px', fontSize: 21, lineHeight: 1.3 }}>
                {focusedExhibit.title.zh}
              </h3>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                {focusedExhibit.summary.zh}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="btn-primary"
                  onClick={() => onOpenExhibit(focusedExhibit.id)}
                >
                  进入单品观展舞台
                  <ArrowRight size={14} />
                </button>
                {focusedExhibit.links.embedUrl && (
                  <a
                    className="btn-secondary"
                    href={focusedExhibit.links.embedUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12 }}
                  >
                    独立窗口
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
