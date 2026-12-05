import { useState } from 'react';
import { X } from 'lucide-react';
import { SCIENCE_BRANCHES, type ResolvedArchive, type ScienceBranchId } from '../types/archive';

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

  if (!open) return null;

  const filtered = archives.filter((a) => branch === 'all' || a.branch === branch);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              CHRONOLOGICAL SPINE
            </div>
            <h2 className="serif" style={{ margin: '4px 0 0', fontSize: 22 }}>
              文明演进时间轴 ({filtered.length})
            </h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            className={`filter-chip ${branch === 'all' ? 'active' : ''}`}
            onClick={() => setBranch('all')}
          >
            全部
          </button>
          {SCIENCE_BRANCHES.map((b) => (
            <button
              key={b.id}
              className={`filter-chip ${branch === b.id ? 'active' : ''}`}
              onClick={() => setBranch(b.id)}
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((item) => {
            const meta = SCIENCE_BRANCHES.find((b) => b.id === item.branch);
            return (
              <button
                key={item.id}
                className="timeline-node"
                onClick={() => {
                  onSelectExhibit(item.id);
                  onClose();
                }}
              >
                <div style={{ minWidth: 68 }}>
                  <div
                    className="mono"
                    style={{ fontSize: 12, fontWeight: 600, color: meta?.accent }}
                  >
                    {item.yearLabel}
                  </div>
                  <div className="mono" style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                    {meta?.code}
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>
                    {item.title.zh}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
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
