import { Clock, Compass, Cpu, Globe, GraduationCap, Landmark, Moon, PlusCircle, SlidersHorizontal, Sun } from 'lucide-react';
import type { ScienceBranchId } from '../types/archive';
import { PLUGGABLE_BRANCHES } from '../lib/museumRegistry';

export type ActiveRoute =
  | { view: 'lobby' }
  | { view: 'pavilion'; branch: ScienceBranchId; mode?: 'gallery' | 'story' }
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
  repoUrl,
}: TopNavProps) {
  return (
    <header className="museum-nav">
      <div className="museum-nav-inner">
        <button className="brand-mark" onClick={() => onNavigate({ view: 'lobby' })}>
          <h1>人类科技与算法文化遗产博物馆</h1>
          <span className="brand-sub">Science · Tech · Algorithms</span>
        </button>

        <div className="nav-actions">
          <button
            className={`icon-btn ${route.view === 'vision' ? 'active' : ''}`}
            onClick={() => onNavigate({ view: 'vision' })}
          >
            <Compass size={14} />
            愿景与AI试炼
          </button>
          <button
            className={`icon-btn ${route.view === 'studio' ? 'active' : ''}`}
            onClick={() => onNavigate({ view: 'studio' })}
          >
            <SlidersHorizontal size={14} />
            策展管理台
          </button>
          <button className="icon-btn" onClick={onOpenTimeline}>
            <Clock size={14} />
            时间轴抽屉
          </button>
          <a
            className="icon-btn"
            href={`${repoUrl}/issues/new/choose`}
            target="_blank"
            rel="noreferrer"
          >
            <PlusCircle size={14} />
            提交档案
          </a>
          <button
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === 'daylight' ? '切换深空暗夜模式' : '切换画廊白昼模式'}
          >
            {theme === 'daylight' ? <Moon size={14} /> : <Sun size={14} />}
            {theme === 'daylight' ? '深空' : '白昼'}
          </button>
        </div>
      </div>

      {/* 总馆与分馆抽屉式标签页 */}
      <nav className="drawer-tab-rail" aria-label="总馆与分馆抽屉导航">
        <button
          className={`drawer-tab ${route.view === 'lobby' ? 'active' : ''}`}
          onClick={() => onNavigate({ view: 'lobby' })}
        >
          <Landmark size={14} />
          <span>策划杂志总馆</span>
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
              <span>{b.name.zh.split('与')[0].split('、')[0]}分馆</span>
              <span className="drawer-tab-count">{archiveCounts[b.id] ?? 0}</span>
            </button>
          );
        })}

        <button
          className={`drawer-tab ${route.view === 'imuseum' ? 'active' : ''}`}
          onClick={() => onNavigate({ view: 'imuseum' })}
        >
          <Globe size={14} />
          <span>实体博物馆志</span>
          <span className="drawer-tab-count">{museumCount}</span>
        </button>

        <button
          className={`drawer-tab ${route.view === 'replicas' ? 'active' : ''}`}
          onClick={() => onNavigate({ view: 'replicas' })}
        >
          <Cpu size={14} />
          <span>数字复刻特区</span>
          <span className="drawer-tab-count">{replicaCount}</span>
        </button>

        <button
          className={`drawer-tab ${route.view === 'school' ? 'active' : ''}`}
          onClick={() => onNavigate({ view: 'school' })}
        >
          <GraduationCap size={14} />
          <span>中学专项</span>
          <span className="drawer-tab-count">{schoolCount}</span>
        </button>
      </nav>
    </header>
  );
}
