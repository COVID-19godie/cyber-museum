import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { SCIENCE_BRANCHES, type ResolvedArchive, type ScienceBranchId } from '../types/archive';
import { getBranchEras, matchesBranchEra } from '../lib/branchTimelines';
import { getArchiveImageSrc, handleArchiveImageError } from '../lib/imageFallback';

interface TimelineDrawerProps {
  open: boolean;
  archives: ResolvedArchive[];
  onClose: () => void;
  onSelectExhibit: (id: string) => void;
}

export function TimelineDrawer({
  open,
  archives,
  onClose,
  onSelectExhibit,
}: TimelineDrawerProps) {
  const [branch, setBranch] = useState<'all' | ScienceBranchId>('all');
  const [eraId, setEraId] = useState<string>('all');

  const eras = useMemo(
    () => (branch === 'all' ? [] : getBranchEras(branch)),
    [branch]
  );

  const activeEra = useMemo(
    () => (eraId === 'all' ? undefined : eras.find((e) => e.id === eraId)),
    [eras, eraId]
  );

  const filtered = useMemo(() => {
    return archives
      .filter((a) => branch === 'all' || a.branch === branch)
      .filter((a) => (activeEra ? matchesBranchEra(a.year, activeEra) : true))
      .sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
  }, [archives, branch, activeEra]);

  if (!open) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              CURATED CHRONOLOGICAL SPINE
            </div>
            <h2 className="serif" style={{ margin: '4px 0 0', fontSize: 22 }}>
              精选文明演进时间轴 ({filtered.length})
            </h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            className={`filter-chip ${branch === 'all' ? 'active' : ''}`}
            onClick={() => {
              setBranch('all');
              setEraId('all');
            }}
          >
            全部分馆
          </button>
          {SCIENCE_BRANCHES.map((b) => (
            <button
              key={b.id}
              className={`filter-chip ${branch === b.id ? 'active' : ''}`}
              onClick={() => {
                setBranch(b.id);
                setEraId('all');
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: b.accent,
                }}
              />
              {b.code}
            </button>
          ))}
        </div>

        {eras.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              className={`filter-chip ${eraId === 'all' ? 'active' : ''}`}
              style={{ padding: '3px 9px', fontSize: 11.5 }}
              onClick={() => setEraId('all')}
            >
              全部时代
            </button>
            {eras.map((e) => (
              <button
                key={e.id}
                className={`filter-chip ${eraId === e.id ? 'active' : ''}`}
                style={{ padding: '3px 9px', fontSize: 11.5 }}
                onClick={() => setEraId(e.id)}
              >
                {e.label}
              </button>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((item) => {
            const meta = SCIENCE_BRANCHES.find((b) => b.id === item.branch);
            const thumb = getArchiveImageSrc(
              item.links.image,
              item.title.zh,
              `${item.yearLabel} · ${item.institution.name}`,
              meta?.accent
            );
            return (
              <button
                key={item.id}
                className="timeline-thumb-node"
                onClick={() => {
                  onSelectExhibit(item.id);
                  onClose();
                }}
              >
                <img
                  className="timeline-thumb-img"
                  src={thumb}
                  alt={item.title.zh}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) =>
                    handleArchiveImageError(
                      e,
                      item.title.zh,
                      `${item.yearLabel} · ${item.institution.name}`,
                      meta?.accent
                    )
                  }
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: meta?.accent }}>
                      {item.yearLabel}
                    </span>
                    <span className="mono" style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                      {meta?.code}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--ink)', marginTop: 2 }}>
                    {item.title.zh}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                    {item.institution.name}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
