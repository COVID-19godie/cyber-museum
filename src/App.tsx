import { useEffect, useMemo, useState } from 'react';
import '@google/model-viewer';
import { loadMuseumCatalog } from './lib/museumRegistry';
import { TopNav, type ActiveRoute } from './components/TopNav';
import { EditorialLobby } from './components/EditorialLobby';
import { ScrollytellingView } from './components/ScrollytellingView';
import { ExhibitStage } from './components/ExhibitStage';
import { TimelineDrawer } from './components/TimelineDrawer';
import { LegacyReplicasWing } from './components/LegacyReplicasWing';

const REPO_URL = 'https://github.com/COVID-19godie/cyber-museum';

function parseHash(): ActiveRoute {
  const hash = window.location.hash || '#/';
  const mEx = hash.match(/^#\/exhibit\/([a-z0-9-]+)/);
  if (mEx) return { view: 'stage', exhibitId: mEx[1] };
  const mSc = hash.match(/^#\/story\/([a-z0-9-]+)/);
  if (mSc) return { view: 'scrolly', curationId: mSc[1] };
  if (hash.startsWith('#/replicas')) return { view: 'replicas' };
  return { view: 'lobby' };
}

function toHash(route: ActiveRoute): string {
  if (route.view === 'stage') return `#/exhibit/${route.exhibitId}`;
  if (route.view === 'scrolly') return `#/story/${route.curationId ?? 'history-of-computation'}`;
  if (route.view === 'replicas') return '#/replicas';
  return '#/';
}

export function App() {
  const { archives, byId, curations } = useMemo(() => loadMuseumCatalog(), []);
  const [route, setRoute] = useState<ActiveRoute>(() => parseHash());
  const [theme, setTheme] = useState<'daylight' | 'space'>('daylight');
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [replicaFocus, setReplicaFocus] = useState<string | undefined>(undefined);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (next: ActiveRoute) => {
    window.location.hash = toHash(next);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeExhibit =
    route.view === 'stage' ? byId.get(route.exhibitId) : undefined;

  return (
    <>
      <TopNav
        route={route}
        theme={theme}
        onNavigate={(r) => {
          setReplicaFocus(undefined);
          navigate(r);
        }}
        onToggleTheme={() => setTheme((t) => (t === 'daylight' ? 'space' : 'daylight'))}
        onOpenTimeline={() => setTimelineOpen(true)}
        repoUrl={REPO_URL}
      />

      {route.view === 'lobby' && (
        <EditorialLobby
          archives={archives}
          curations={curations}
          onOpenExhibit={(id) => navigate({ view: 'stage', exhibitId: id })}
          onOpenCuration={(curationId) => navigate({ view: 'scrolly', curationId })}
        />
      )}

      {route.view === 'scrolly' && (
        <ScrollytellingView
          curations={curations}
          activeCurationId={route.curationId}
          byId={byId}
          onSelectCuration={(curationId) => navigate({ view: 'scrolly', curationId })}
          onOpenExhibit={(id) => navigate({ view: 'stage', exhibitId: id })}
        />
      )}

      {route.view === 'stage' && activeExhibit && (
        <ExhibitStage
          exhibit={activeExhibit}
          allArchives={archives}
          byId={byId}
          onBack={() => navigate({ view: 'lobby' })}
          onOpenExhibit={(id) => navigate({ view: 'stage', exhibitId: id })}
          onOpenReplica={(repId) => {
            setReplicaFocus(repId);
            navigate({ view: 'replicas' });
          }}
        />
      )}

      {route.view === 'stage' && !activeExhibit && (
        <main className="editorial-shell">
          <p>未找到该展品档案，正在返回首页…</p>
          <button className="btn-primary" onClick={() => navigate({ view: 'lobby' })}>
            返回画廊首页
          </button>
        </main>
      )}

      {route.view === 'replicas' && (
        <LegacyReplicasWing initialFocusId={replicaFocus} />
      )}

      <TimelineDrawer
        open={timelineOpen}
        archives={archives}
        onClose={() => setTimelineOpen(false)}
        onSelectExhibit={(id) => navigate({ view: 'stage', exhibitId: id })}
      />
    </>
  );
}
