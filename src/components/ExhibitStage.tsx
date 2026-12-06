import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { getArchiveImageSrc, handleArchiveImageError } from '../lib/imageFallback';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Columns2,
  ExternalLink,
  GitBranch,
  Heart,
  MapPin,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  SCIENCE_BRANCHES,
  type MuseumProfile,
  type ResolvedArchive,
} from '../types/archive';
import {
  getInterestProfile,
  recordExhibitView,
  toggleLikeExhibit,
} from '../lib/recommender';
import { ensureModelViewer } from '../lib/modelViewer';

interface ExhibitStageProps {
  exhibit: ResolvedArchive;
  allArchives: ResolvedArchive[];
  byId: Map<string, ResolvedArchive>;
  museumsById: Map<string, MuseumProfile>;
  onBack: () => void;
  onOpenExhibit: (id: string) => void;
  onOpenReplica: (replicaId: string) => void;
  onOpenMuseum: (museumId: string) => void;
}

export function ExhibitStage({
  exhibit,
  allArchives,
  byId,
  museumsById,
  onBack,
  onOpenExhibit,
  onOpenReplica,
  onOpenMuseum,
}: ExhibitStageProps) {
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeTab, setActiveTab] = useState<'media' | 'widget' | 'embed' | 'video'>('media');
  const [videoIdx, setVideoIdx] = useState(0);
  const [compareId, setCompareId] = useState<string>('');
  const [liked, setLiked] = useState(false);
  const [essayText, setEssayText] = useState<string>(exhibit.essayMarkdown ?? '');

  useEffect(() => {
    recordExhibitView(exhibit);
    setLiked(getInterestProfile().likedIds.includes(exhibit.id));
    setActiveTab('media');
    setVideoIdx(0);
    setZoom(1);
    if (exhibit.mediaLayer === 'native-3d' && exhibit.links.model3d) {
      void ensureModelViewer();
    }
    let cancelled = false;
    setEssayText(exhibit.essayMarkdown ?? '');
    if (!exhibit.essayMarkdown && exhibit.loadEssay) {
      void exhibit.loadEssay().then((md) => {
        if (!cancelled) setEssayText(md);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [exhibit]);

  const branchMeta = SCIENCE_BRANCHES.find((b) => b.id === exhibit.branch);
  const compareTarget = compareId ? byId.get(compareId) : undefined;
  const physicalMuseum = exhibit.museumId
    ? museumsById.get(exhibit.museumId)
    : undefined;

  const hasWidget = Boolean(exhibit.WidgetComponent);
  const hasEmbed = Boolean(exhibit.links.embedUrl);
  const videos = exhibit.links.videos ?? [];
  const hasVideos = videos.length > 0;

  const renderViewport = () => {
    if (activeTab === 'video' && hasVideos) {
      const current = videos[videoIdx] ?? videos[0];
      const playerSrc = current.embedUrl ?? current.url;
      return (
        <>
          <iframe
            src={playerSrc}
            title={current.title}
            style={{ width: '100%', height: '100%', border: 'none' }}
            allow="fullscreen; autoplay; encrypted-media; picture-in-picture"
          />
          <div
            style={{
              position: 'absolute',
              bottom: 14,
              left: 14,
              right: 14,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 8,
              flexWrap: 'wrap',
              pointerEvents: 'none',
            }}
          >
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', pointerEvents: 'auto' }}>
              {videos.map((v, idx) => (
                <button
                  key={v.url}
                  className="icon-btn"
                  onClick={() => setVideoIdx(idx)}
                  style={{
                    background: idx === videoIdx ? 'var(--accent)' : 'rgba(15,23,42,0.85)',
                    color: '#fff',
                    borderColor: idx === videoIdx ? 'var(--accent)' : '#334155',
                  }}
                >
                  {v.platform === 'bilibili' ? 'B站' : 'YouTube'} · {v.title}
                </button>
              ))}
            </div>
            <a
              className="icon-btn"
              href={current.url}
              target="_blank"
              rel="noreferrer"
              style={{
                background: 'rgba(15,23,42,0.85)',
                color: '#fff',
                borderColor: '#334155',
                pointerEvents: 'auto',
              }}
            >
              <ExternalLink size={13} /> 前往{current.platform === 'bilibili' ? 'B站' : 'YouTube'}观看
            </a>
          </div>
        </>
      );
    }

    if (activeTab === 'widget' && exhibit.WidgetComponent) {
      const Widget = exhibit.WidgetComponent;
      return (
        <div style={{ width: '100%', height: '100%', overflow: 'auto', background: 'var(--surface)' }}>
          <Suspense fallback={<div style={{ padding: 24, color: 'var(--ink-muted)' }}>加载交互装置中…</div>}>
            <Widget archive={exhibit} />
          </Suspense>
        </div>
      );
    }

    if (
      (activeTab === 'embed' || exhibit.mediaLayer === 'embed-interactive') &&
      exhibit.links.embedUrl
    ) {
      return (
        <>
          <iframe
            src={exhibit.links.embedUrl}
            title={exhibit.title.zh}
            style={{ width: '100%', height: '100%', border: 'none' }}
            allow="fullscreen; autoplay"
          />
          <div style={{ position: 'absolute', bottom: 14, left: 14, display: 'flex', gap: 8 }}>
            <a
              className="icon-btn"
              href={exhibit.links.embedUrl}
              target="_blank"
              rel="noreferrer"
              style={{ background: 'rgba(15,23,42,0.85)', color: '#fff', borderColor: '#334155' }}
            >
              <ExternalLink size={13} /> 新标签页全屏打开
            </a>
          </div>
        </>
      );
    }

    if (exhibit.mediaLayer === 'native-3d' && exhibit.links.model3d) {
      return (
        <>
          <model-viewer
            src={exhibit.links.model3d}
            alt={exhibit.title.zh}
            auto-rotate={autoRotate ? true : undefined}
            camera-controls
            shadow-intensity="1.2"
            exposure="1.05"
            style={{ width: '100%', height: '100%', background: '#0b0d12' }}
          />
          <div style={{ position: 'absolute', bottom: 14, left: 14, display: 'flex', gap: 8 }}>
            <button
              className="icon-btn"
              onClick={() => setAutoRotate((v) => !v)}
              style={{ background: 'rgba(15,23,42,0.85)', color: '#fff', borderColor: '#334155' }}
            >
              <RotateCw size={13} />
              {autoRotate ? '暂停自转' : '开启自转'}
            </button>
          </div>
        </>
      );
    }

    return (
      <>
        <div
          style={{
            width: '100%',
            height: '100%',
            overflow: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={getArchiveImageSrc(
              exhibit.links.image,
              exhibit.title.zh,
              `${exhibit.yearLabel} · ${exhibit.institution.name}`
            )}
            alt={exhibit.title.zh}
            referrerPolicy="no-referrer"
            onError={(e) =>
              handleArchiveImageError(
                e,
                exhibit.title.zh,
                `${exhibit.yearLabel} · ${exhibit.institution.name}`
              )
            }
            style={{
              maxWidth: zoom === 1 ? '100%' : 'none',
              maxHeight: zoom === 1 ? '100%' : 'none',
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.2s ease',
              objectFit: 'contain',
            }}
          />
        </div>
        <div style={{ position: 'absolute', bottom: 14, left: 14, display: 'flex', gap: 8 }}>
          <button
            className="icon-btn"
            onClick={() => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)))}
            style={{ background: 'rgba(15,23,42,0.85)', color: '#fff', borderColor: '#334155' }}
          >
            <ZoomIn size={13} /> 放大
          </button>
          <button
            className="icon-btn"
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))}
            style={{ background: 'rgba(15,23,42,0.85)', color: '#fff', borderColor: '#334155' }}
          >
            <ZoomOut size={13} /> {zoom}x
          </button>
        </div>
      </>
    );
  };

  return (
    <main className="stage-shell">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 18,
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="icon-btn" onClick={onBack}>
            <ArrowLeft size={14} /> 返回分馆
          </button>
          <button
            className="icon-btn"
            onClick={() => setLiked(toggleLikeExhibit(exhibit))}
            style={{
              borderColor: liked ? '#be123c' : undefined,
              color: liked ? '#be123c' : undefined,
            }}
          >
            <Heart size={14} fill={liked ? '#be123c' : 'none'} />
            {liked ? '已收藏 (已纳入推荐)' : '收藏 / 喜欢'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {(hasWidget || hasEmbed || hasVideos) && (
            <>
              <button
                className={`filter-chip ${activeTab === 'media' ? 'active' : ''}`}
                onClick={() => setActiveTab('media')}
              >
                {exhibit.mediaLayer === 'native-3d' ? '3D 模型' : '高清影像'}
              </button>
              {hasEmbed && (
                <button
                  className={`filter-chip ${activeTab === 'embed' ? 'active' : ''}`}
                  onClick={() => setActiveTab('embed')}
                >
                  互动仿真
                </button>
              )}
              {hasVideos && (
                <button
                  className={`filter-chip ${activeTab === 'video' ? 'active' : ''}`}
                  onClick={() => setActiveTab('video')}
                >
                  视频讲解{videos.length > 1 ? ` (${videos.length})` : ''}
                </button>
              )}
              {hasWidget && (
                <button
                  className={`filter-chip ${activeTab === 'widget' ? 'active' : ''}`}
                  onClick={() => setActiveTab('widget')}
                >
                  交互算法实验台
                </button>
              )}
            </>
          )}

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Columns2 size={14} color="var(--ink-muted)" />
            <select
              className="icon-btn"
              value={compareId}
              onChange={(e) => setCompareId(e.target.value)}
            >
              <option value="">同台对比另一件馆藏…</option>
              {allArchives
                .filter((a) => a.id !== exhibit.id)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.yearLabel} · {a.title.zh}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {compareTarget ? (
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            marginBottom: 24,
          }}
        >
          {[exhibit, compareTarget].map((item) => (
            <div
              key={item.id}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                overflow: 'hidden',
              }}
            >
              <div style={{ height: 340, background: '#0b0d12' }}>
                {item.mediaLayer === 'native-3d' && item.links.model3d ? (
                  <model-viewer
                    src={item.links.model3d}
                    alt={item.title.zh}
                    auto-rotate
                    camera-controls
                    style={{ width: '100%', height: '100%' }}
                  />
                ) : (
                  <img
                    src={getArchiveImageSrc(
                      item.links.image,
                      item.title.zh,
                      `${item.yearLabel} · ${item.institution.name}`
                    )}
                    alt={item.title.zh}
                    referrerPolicy="no-referrer"
                    onError={(e) =>
                      handleArchiveImageError(
                        e,
                        item.title.zh,
                        `${item.yearLabel} · ${item.institution.name}`
                      )
                    }
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                )}
              </div>
              <div style={{ padding: 20 }}>
                <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {item.yearLabel} · {item.institution.name}
                </div>
                <h3 className="serif" style={{ margin: '6px 0 8px', fontSize: 22 }}>
                  {item.title.zh}
                </h3>
                <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--ink-muted)' }}>
                  {item.summary.zh}
                </p>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <div className="stage-layout">
          <div className="stage-viewport">{renderViewport()}</div>

          <aside className="stage-plaque">
            <div>
              <div className="mono" style={{ fontSize: 11, color: branchMeta?.accent, fontWeight: 600 }}>
                {branchMeta?.name.zh} · {exhibit.yearLabel}
              </div>
              <h1 className="serif" style={{ margin: '8px 0 4px', fontSize: 28, lineHeight: 1.2 }}>
                {exhibit.title.zh}
              </h1>
              <div style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{exhibit.title.en}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4 }}>
                {exhibit.subtitle.zh}
              </div>
            </div>

            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--surface-alt)',
                fontSize: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div>
                <span style={{ color: 'var(--ink-muted)' }}>馆藏机构：</span>
                <strong>{exhibit.institution.name}</strong>
              </div>
              {physicalMuseum && (
                <button
                  onClick={() => onOpenMuseum(physicalMuseum.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'var(--accent)',
                    fontSize: 12,
                    textAlign: 'left',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <MapPin size={12} />
                  查看实体馆址：{physicalMuseum.city} · {physicalMuseum.address}
                </button>
              )}
              {exhibit.institution.accessionNumber && (
                <div>
                  <span style={{ color: 'var(--ink-muted)' }}>馆藏编号：</span>
                  <span className="mono">{exhibit.institution.accessionNumber}</span>
                </div>
              )}
              <div>
                <span style={{ color: 'var(--ink-muted)' }}>开放许可：</span>
                <span>{exhibit.license}</span>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>{exhibit.summary.zh}</p>
            <p style={{ margin: 0, fontSize: 12, lineHeight: 1.6, color: 'var(--ink-muted)' }}>
              {exhibit.summary.en}
            </p>

            {exhibit.specs && exhibit.specs.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                {exhibit.specs.map((s) => (
                  <div
                    key={s.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '4px 0',
                      fontSize: 12,
                    }}
                  >
                    <span style={{ color: 'var(--ink-muted)' }}>{s.label}</span>
                    <strong style={{ textAlign: 'right' }}>{s.value}</strong>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              <a
                className="btn-primary"
                href={exhibit.links.officialPage}
                target="_blank"
                rel="noreferrer"
                style={{ justifyContent: 'center' }}
              >
                前往原博物馆权威馆藏页 <ExternalLink size={14} />
              </a>

              {exhibit.legacyReplicaId && (
                <button
                  className="btn-secondary"
                  onClick={() => onOpenReplica(exhibit.legacyReplicaId!)}
                  style={{ justifyContent: 'center' }}
                >
                  打开「数字复刻特区」可玩模拟器 <ArrowRight size={14} />
                </button>
              )}
            </div>

            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              档案贡献者：{exhibit.contributors.join(', ')}
            </div>
          </aside>
        </div>
      )}

      {essayText && (
        <section
          style={{
            marginTop: 24,
            padding: '24px 28px',
            borderRadius: 16,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
          }}
        >
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: 'var(--accent)',
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <BookOpen size={13} />
            深度策展导览 · CURATORIAL ESSAY
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: '78ch' }}>
            {renderSimpleMarkdown(essayText)}
          </div>
        </section>
      )}

      {exhibit.parts && exhibit.parts.length > 0 && (
        <section className="parts-section">
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: branchMeta?.accent ?? 'var(--accent)',
              marginBottom: 8,
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            ATTACHED COMPONENTS &amp; ACCESSORIES · 附带组件与原装配件 ({exhibit.parts.length})
          </div>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--ink-muted)' }}>
            以下 {exhibit.parts.length} 件同馆藏号序列或隶属该整机的分号部件、电源、外盒与附件已自动归并至此，避免在展区列表重复刷屏。
          </p>
          <div className="parts-grid">
            {exhibit.parts.map((part) => {
              const pThumb = getArchiveImageSrc(
                part.image,
                part.title.zh || part.title.en,
                part.accessionNumber ?? part.yearLabel ?? exhibit.institution.name,
                branchMeta?.accent
              );
              return (
                <div key={part.id} className="part-card">
                  <img
                    className="part-thumb"
                    src={pThumb}
                    alt={part.title.zh || part.title.en}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) =>
                      handleArchiveImageError(
                        e,
                        part.title.zh || part.title.en,
                        part.accessionNumber ?? part.yearLabel ?? exhibit.institution.name,
                        branchMeta?.accent
                      )
                    }
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="mono" style={{ fontSize: 11, color: branchMeta?.accent ?? 'var(--accent)' }}>
                      {part.accessionNumber || part.yearLabel || 'PART'}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13.5, marginTop: 2 }}>
                      {part.title.zh || part.title.en}
                    </div>
                    {part.title.en && part.title.zh !== part.title.en && (
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                        {part.title.en}
                      </div>
                    )}
                    {part.officialPage && (
                      <a
                        href={part.officialPage}
                        target="_blank"
                        rel="noreferrer"
                        className="mono"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11,
                          color: 'var(--accent)',
                          marginTop: 6,
                        }}
                      >
                        原馆部件档案 <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="lineage-strip">
        <div
          className="mono"
          style={{
            fontSize: 11,
            color: 'var(--ink-muted)',
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <GitBranch size={13} />
          科技演进因果链 · CAUSAL LINEAGE GRAPH
        </div>

        <div className="lineage-columns">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 8 }}>
              ← 前驱先驱 (FOLLOWS)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {exhibit.resolvedFollows.length === 0 ? (
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>纪元起点档案</span>
              ) : (
                exhibit.resolvedFollows.map((prev) => (
                  <button
                    key={prev.id}
                    className="filter-chip"
                    onClick={() => onOpenExhibit(prev.id)}
                  >
                    ← {prev.yearLabel} {prev.title.zh}
                  </button>
                ))
              )}
            </div>
          </div>

          <div
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              border: '1px solid var(--ink)',
              fontWeight: 600,
              fontSize: 13,
              textAlign: 'center',
            }}
          >
            {exhibit.yearLabel} · {exhibit.title.zh}
          </div>

          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 8 }}>
              后续衍生 (PRECEDES) →
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {exhibit.resolvedPrecedes.length === 0 ? (
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>当代前沿节点</span>
              ) : (
                exhibit.resolvedPrecedes.map((next) => (
                  <button
                    key={next.id}
                    className="filter-chip"
                    onClick={() => onOpenExhibit(next.id)}
                  >
                    {next.yearLabel} {next.title.zh} →
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="mono"
          style={{
            fontSize: '0.9em',
            padding: '1px 5px',
            borderRadius: 4,
            background: 'var(--surface-alt)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function renderSimpleMarkdown(md: string): ReactNode[] {
  const blocks = md.replace(/\r\n/g, '\n').split(/\n{2,}/);
  return blocks
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, idx) => {
      if (block.startsWith('### ')) {
        return (
          <h4 key={idx} className="serif" style={{ margin: '8px 0 0', fontSize: 18 }}>
            {renderInlineMarkdown(block.slice(4))}
          </h4>
        );
      }
      if (block.startsWith('## ')) {
        return (
          <h3 key={idx} className="serif" style={{ margin: '10px 0 0', fontSize: 21 }}>
            {renderInlineMarkdown(block.slice(3))}
          </h3>
        );
      }
      if (block.startsWith('# ')) {
        return (
          <h2 key={idx} className="serif" style={{ margin: '4px 0 0', fontSize: 24 }}>
            {renderInlineMarkdown(block.slice(2))}
          </h2>
        );
      }
      const lines = block.split('\n');
      if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
        return (
          <ul key={idx} style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8, fontSize: 15 }}>
            {lines.map((l, li) => (
              <li key={li}>{renderInlineMarkdown(l.trim().replace(/^[-*]\s+/, ''))}</li>
            ))}
          </ul>
        );
      }
      return (
        <p key={idx} style={{ margin: 0, lineHeight: 1.85, fontSize: 15, color: 'var(--ink)' }}>
          {renderInlineMarkdown(block.replace(/\n/g, ' '))}
        </p>
      );
    });
}
