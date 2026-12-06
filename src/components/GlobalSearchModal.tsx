import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Cpu, FolderKanban, GraduationCap, Search, X } from 'lucide-react';
import type { CurationManifest, ResolvedArchive, ScienceBranchId } from '../types/archive';
import { PLUGGABLE_BRANCHES, PLUGGABLE_ZONES } from '../lib/museumRegistry';
import { LEGACY_REPLICAS } from '../data/legacyReplicas';
import { SCHOOL_LAB } from '../data/schoolLab';
import { RETRO_AUDIO_EXHIBITS } from '../data/retroAudioExhibits';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  archives: ResolvedArchive[];
  curations: CurationManifest[];
  onOpenExhibit: (id: string) => void;
  onOpenPavilion: (branch: ScienceBranchId, zoneId?: string) => void;
  onOpenCuration: (curationId: string) => void;
  onOpenReplica: (id: string) => void;
  onOpenSchool: (labId?: string) => void;
}

export function GlobalSearchModal({
  open,
  onClose,
  archives,
  curations,
  onOpenExhibit,
  onOpenPavilion,
  onOpenCuration,
  onOpenReplica,
  onOpenSchool,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const allExhibits = useMemo(
    () => [...RETRO_AUDIO_EXHIBITS, ...archives],
    [archives]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        zones: PLUGGABLE_ZONES.slice(0, 6),
        curations: curations.slice(0, 4),
        exhibits: allExhibits.slice(0, 6),
        replicas: [] as typeof LEGACY_REPLICAS,
        school: [] as typeof SCHOOL_LAB,
      };
    }

    const matchText = (...parts: Array<string | undefined>) =>
      parts.filter(Boolean).join(' ').toLowerCase().includes(q);

    return {
      zones: PLUGGABLE_ZONES.filter((z) =>
        matchText(z.name.zh, z.name.en, z.description, z.id)
      ).slice(0, 6),
      curations: curations
        .filter((c) => matchText(c.title.zh, c.title.en, c.subtitle.zh))
        .slice(0, 4),
      exhibits: allExhibits
        .filter((a) =>
          matchText(
            a.title.zh,
            a.title.en,
            a.subtitle.zh,
            a.yearLabel,
            a.institution.name,
            ...(a.tags ?? [])
          )
        )
        .slice(0, 8),
      replicas: LEGACY_REPLICAS.filter((r) =>
        matchText(r.title, r.subtitle, r.callNumber, r.platform)
      ).slice(0, 5),
      school: SCHOOL_LAB.filter((s) =>
        matchText(s.title, s.subject, s.book, s.chapter)
      ).slice(0, 5),
    };
  }, [query, allExhibits, curations]);

  if (!open) return null;

  const hasAny =
    results.zones.length +
      results.curations.length +
      results.exhibits.length +
      results.replicas.length +
      results.school.length >
    0;

  return (
    <div
      className="search-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="全馆检索"
      onClick={onClose}
    >
      <div className="search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal-head">
          <Search size={18} style={{ color: 'var(--ink-muted)' }} />
          <input
            ref={inputRef}
            className="search-modal-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索展区、镇馆档案、人物/年份、数字复刻或中学实验…"
          />
          <button
            type="button"
            className="icon-btn"
            style={{ padding: '4px 8px' }}
            onClick={onClose}
            aria-label="关闭搜索"
          >
            <X size={14} />
          </button>
        </div>

        <div className="search-modal-body">
          {!hasAny && (
            <div style={{ padding: '32px 12px', textAlign: 'center', color: 'var(--ink-muted)' }}>
              没有找到与「{query}」匹配的展区或精编档案。你也可以进入对应分馆检索全量分片库。
            </div>
          )}

          {results.zones.length > 0 && (
            <div>
              <div className="search-group-label">
                {query.trim() ? '匹配展区' : '推荐展区入口'}
              </div>
              <div className="search-result-list">
                {results.zones.map((z) => {
                  const b = PLUGGABLE_BRANCHES.find((x) => x.id === z.branch);
                  return (
                    <button
                      key={`${z.branch}/${z.id}`}
                      type="button"
                      className="search-result-item"
                      onClick={() => {
                        onOpenPavilion(z.branch, z.id);
                        onClose();
                      }}
                    >
                      <div>
                        <div className="search-result-title">
                          <FolderKanban size={13} style={{ marginRight: 6, verticalAlign: '-2px', color: b?.accent }} />
                          {z.name.zh}
                        </div>
                        <div className="search-result-sub">
                          {b?.name.zh} · {z.eraSpan} · {z.description}
                        </div>
                      </div>
                      <ArrowRight size={14} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {results.exhibits.length > 0 && (
            <div>
              <div className="search-group-label">
                {query.trim() ? '精编馆藏档案' : '精选代表展品'}
              </div>
              <div className="search-result-list">
                {results.exhibits.map((a) => {
                  const b = PLUGGABLE_BRANCHES.find((x) => x.id === a.branch);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      className="search-result-item"
                      onClick={() => {
                        onOpenExhibit(a.id);
                        onClose();
                      }}
                    >
                      <div>
                        <div className="search-result-title">{a.title.zh}</div>
                        <div className="search-result-sub">
                          {b?.code} · {a.yearLabel} · {a.institution.name}
                        </div>
                      </div>
                      <ArrowRight size={14} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {results.curations.length > 0 && (
            <div>
              <div className="search-group-label">专题演进长卷</div>
              <div className="search-result-list">
                {results.curations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="search-result-item"
                    onClick={() => {
                      onOpenCuration(c.id);
                      onClose();
                    }}
                  >
                    <div>
                      <div className="search-result-title">
                        <BookOpen size={13} style={{ marginRight: 6, verticalAlign: '-2px', color: 'var(--accent)' }} />
                        {c.title.zh}
                      </div>
                      <div className="search-result-sub">{c.subtitle.zh}</div>
                    </div>
                    <ArrowRight size={14} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.replicas.length > 0 && (
            <div>
              <div className="search-group-label">数字复刻特区</div>
              <div className="search-result-list">
                {results.replicas.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="search-result-item"
                    onClick={() => {
                      onOpenReplica(r.id);
                      onClose();
                    }}
                  >
                    <div>
                      <div className="search-result-title">
                        <Cpu size={13} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                        {r.title}
                      </div>
                      <div className="search-result-sub">
                        {r.callNumber} · {r.platform.toUpperCase()} · {r.year}
                      </div>
                    </div>
                    <ArrowRight size={14} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.school.length > 0 && (
            <div>
              <div className="search-group-label">中学专项仿真实验</div>
              <div className="search-result-list">
                {results.school.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="search-result-item"
                    onClick={() => {
                      onOpenSchool(s.id);
                      onClose();
                    }}
                  >
                    <div>
                      <div className="search-result-title">
                        <GraduationCap size={13} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                        {s.title}
                      </div>
                      <div className="search-result-sub">
                        {s.subject} · {s.book} · {s.chapter}
                      </div>
                    </div>
                    <ArrowRight size={14} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
