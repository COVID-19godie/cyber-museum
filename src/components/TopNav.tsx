import { BookOpen, Clock, Cpu, Moon, PlusCircle, Sun } from 'lucide-react';

export type ActiveRoute =
  | { view: 'lobby' }
  | { view: 'scrolly'; curationId?: string }
  | { view: 'stage'; exhibitId: string }
  | { view: 'replicas' };

interface TopNavProps {
  route: ActiveRoute;
  theme: 'daylight' | 'space';
  onNavigate: (r: ActiveRoute) => void;
  onToggleTheme: () => void;
  onOpenTimeline: () => void;
  repoUrl: string;
}

export function TopNav({
  route,
  theme,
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

        <nav className="nav-pills" aria-label="主导航">
          <button
            className={`nav-pill ${route.view === 'lobby' ? 'active' : ''}`}
            onClick={() => onNavigate({ view: 'lobby' })}
          >
            <BookOpen size={15} />
            策展杂志流
          </button>
          <button
            className={`nav-pill ${route.view === 'scrolly' ? 'active' : ''}`}
            onClick={() => onNavigate({ view: 'scrolly', curationId: 'history-of-computation' })}
          >
            演进时间轴长卷
          </button>
          <button
            className={`nav-pill ${route.view === 'replicas' ? 'active' : ''}`}
            onClick={() => onNavigate({ view: 'replicas' })}
          >
            <Cpu size={15} />
            数字复刻与开源模拟特区
          </button>
        </nav>

        <div className="nav-actions">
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
    </header>
  );
}
