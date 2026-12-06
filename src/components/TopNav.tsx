import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Clock,
  Compass,
  Cpu,
  Globe,
  GraduationCap,
  Landmark,
  Moon,
  PlusCircle,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type { ScienceBranchId } from '../types/archive';
import { PLUGGABLE_BRANCHES } from '../lib/museumRegistry';

export type ActiveRoute =
  | { view: 'lobby' }
  | { view: 'pavilion'; branch: ScienceBranchId; mode?: 'gallery' | 'story' | 'timeline'; zone?: string }
  | { view: 'scrolly'; curationId?: string }
  | { view: 'stage'; exhibitId: string }
  | { view: 'imuseum'; museumId?: string }
  | { view: 'replicas' }
  | { view: 'school'; labId?: string }
  | { view: 'vision' }
  | { view: 'studio' };

interface TopNavProps {
  route: ActiveRoute;
  theme: 'daylight' | 'space';
  archiveCounts: Record<ScienceBranchId, number>;
  museumCount: number;
  replicaCount: number;
  schoolCount: number;
  onNavigate: (r: ActiveRoute) => void;
  onToggleTheme: () => void;
  onOpenTimeline: () => void;
  onOpenSearch: () => void;
  repoUrl: string;
}

export function TopNav({
  route,
  theme,
  archiveCounts,
  museumCount,
  replicaCount,
  schoolCount,
  onNavigate,
  onToggleTheme,
  onOpenTimeline,
  onOpenSearch,
  repoUrl,
}: TopNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const isMoreActive = route.view === 'vision' || route.view === 'studio';

  return (
    <header className="museum-nav">
      <div className="museum-nav-inner">
        <button className="brand-mark" onClick={() => onNavigate({ view: 'lobby' })}>
          <h1>人类科技与算法文化遗产博物馆</h1>
          <span className="brand-sub">Science · Tech · Algorithms</span>
        </button>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-search-trigger"
            onClick={onOpenSearch}
            title="全馆检索 (⌘K)"
          >
            <Search size={14} />
            <span>检索展区、档案、实验…</span>
            <span className="nav-search-kbd">⌘K</span>
          </button>

          <button className="icon-btn" onClick={onOpenTimeline}>
            <Clock size={14} />
            时间轴
          </button>

          <button
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === 'daylight' ? '切换深空暗夜模式' : '切换画廊白昼模式'}
          >
            {theme === 'daylight' ? <Moon size={14} /> : <Sun size={14} />}
            {theme === 'daylight' ? '深空' : '白昼'}
          </button>

          <div className="nav-more-wrap" ref={moreRef}>
            <button
              type="button"
              className={`icon-btn ${isMoreActive ? 'active' : ''}`}
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
            >
              <span>策展与共建</span>
              <ChevronDown size={13} />
            </button>

            {moreOpen && (
              <div className="nav-dropdown" role="menu">
                <button
                  type="button"
                  className="nav-dropdown-item"
                  onClick={() => {
                    onNavigate({ view: 'vision' });
                    setMoreOpen(false);
                  }}
                >
                  <Compass size={14} />
                  <span>愿景与 AI 试炼指南</span>
                </button>
                <button
                  type="button"
                  className="nav-dropdown-item"
                  onClick={() => {
                    onNavigate({ view: 'studio' });
                    setMoreOpen(false);
                  }}
                >
                  <SlidersHorizontal size={14} />
                  <span>策展管理台与审阅</span>
                </button>
                <a
                  className="nav-dropdown-item"
                  href={`${repoUrl}/issues/new/choose`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMoreOpen(false)}
                >
                  <PlusCircle size={14} />
                  <span>提交新馆藏档案</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 总馆与分馆抽屉式标签页 */}
      <nav className="drawer-tab-rail" aria-label="总馆与分馆抽屉导航">
        <button
          className={`drawer-tab ${route.view === 'lobby' ? 'active' : ''}`}
          onClick={() => onNavigate({ view: 'lobby' })}
        >
          <Landmark size={14} />
          <span>总馆导览</span>
        </button>

        {PLUGGABLE_BRANCHES.map((b) => {
          const isActive =
            (route.view === 'pavilion' && route.branch === b.id) ||
            (route.view === 'scrolly' && route.curationId?.includes(b.id));
          return (
            <button
              key={b.id}
              className={`drawer-tab ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate({ view: 'pavilion', branch: b.id, mode: 'gallery' })}
            >
              <span className="drawer-tab-dot" style={{ background: b.accent }} />
              <span>{b.name.zh.split('与')[0].split('、')[0]}</span>
              <span className="drawer-tab-count">{archiveCounts[b.id] ?? 0}</span>
            </button>
          );
        })}

        <span className="drawer-tab-divider" aria-hidden="true" />

        <button
          className={`drawer-tab ${route.view === 'replicas' ? 'active' : ''}`}
          onClick={() => onNavigate({ view: 'replicas' })}
        >
          <Cpu size={14} />
          <span>数字复刻</span>
          <span className="drawer-tab-count">{replicaCount}</span>
        </button>

        <button
          className={`drawer-tab ${route.view === 'school' ? 'active' : ''}`}
          onClick={() => onNavigate({ view: 'school' })}
        >
          <GraduationCap size={14} />
          <span>中学实验</span>
          <span className="drawer-tab-count">{schoolCount}</span>
        </button>

        <button
          className={`drawer-tab ${route.view === 'imuseum' ? 'active' : ''}`}
          onClick={() => onNavigate({ view: 'imuseum' })}
        >
          <Globe size={14} />
          <span>博物馆志</span>
          <span className="drawer-tab-count">{museumCount}</span>
        </button>
      </nav>
    </header>
  );
}
