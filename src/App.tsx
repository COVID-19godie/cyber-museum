import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { fetchShardManifest, loadMuseumCatalog } from './lib/museumRegistry';
import { TopNav, type ActiveRoute } from './components/TopNav';
import { EditorialLobby } from './components/EditorialLobby';
import { PavilionView } from './components/PavilionView';
import { TimelineDrawer } from './components/TimelineDrawer';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { LEGACY_REPLICAS } from './data/legacyReplicas';
import { SCHOOL_LAB } from './data/schoolLab';
import { RETRO_AUDIO_BY_ID } from './data/retroAudioExhibits';

const ScrollytellingView = lazy(() =>
  import('./components/ScrollytellingView').then((m) => ({ default: m.ScrollytellingView }))
);
const ExhibitStage = lazy(() =>
  import('./components/ExhibitStage').then((m) => ({ default: m.ExhibitStage }))
);
const IMuseumView = lazy(() =>
  import('./components/IMuseumView').then((m) => ({ default: m.IMuseumView }))
);
const LegacyReplicasWing = lazy(() =>
  import('./components/LegacyReplicasWing').then((m) => ({ default: m.LegacyReplicasWing }))
);
const SchoolTrackView = lazy(() =>
  import('./components/SchoolTrackView').then((m) => ({ default: m.SchoolTrackView }))
);
const MuseumStudio = lazy(() =>
  import('./components/MuseumStudio').then((m) => ({ default: m.MuseumStudio }))
);
const VisionManifestoView = lazy(() =>
  import('./components/VisionManifestoView').then((m) => ({ default: m.VisionManifestoView }))
);
import type {
  CatalogShardManifest,
  ResolvedArchive,
  ScienceBranchId,
} from './types/archive';

const REPO_URL = 'https://github.com/COVID-19godie/cyber-museum';

function parseHash(): ActiveRoute {
  const hash = window.location.hash || '#/';
  const mPav = hash.match(/^#\/pavilion\/([a-z-]+)(?:\/(story|gallery|timeline))?(?:\/zone\/([a-z0-9-]+))?/);
  if (mPav) {
    return {
      view: 'pavilion',
      branch: mPav[1] as ScienceBranchId,
      mode: (mPav[2] as 'gallery' | 'story' | 'timeline') ?? 'gallery',
      zone: mPav[3],
    };
  }
  const mMus = hash.match(/^#\/imuseum(?:\/([a-z0-9-]+))?/);
  if (mMus) return { view: 'imuseum', museumId: mMus[1] };
  const mEx = hash.match(/^#\/exhibit\/([a-z0-9-]+)/);
  if (mEx) return { view: 'stage', exhibitId: mEx[1] };
  const mSc = hash.match(/^#\/story\/([a-z0-9-]+)/);
  if (mSc) return { view: 'scrolly', curationId: mSc[1] };
  if (hash.startsWith('#/replicas')) return { view: 'replicas' };
  const mSchool = hash.match(/^#\/school(?:\/([A-Za-z0-9_-]+))?/);
  if (mSchool) return { view: 'school', labId: mSchool[1] };
  if (hash.startsWith('#/vision')) return { view: 'vision' };
  if (hash.startsWith('#/studio')) return { view: 'studio' };
  return { view: 'lobby' };
}

function toHash(route: ActiveRoute): string {
  if (route.view === 'pavilion') {
    const modePart =
      route.mode === 'story' ? '/story' : route.mode === 'timeline' ? '/timeline' : '/gallery';
    const zonePart = route.zone ? `/zone/${route.zone}` : '';
    return route.zone
      ? `#/pavilion/${route.branch}${modePart}${zonePart}`
      : `#/pavilion/${route.branch}${route.mode === 'story' || route.mode === 'timeline' ? modePart : ''}`;
  }
  if (route.view === 'imuseum') {
    return route.museumId ? `#/imuseum/${route.museumId}` : '#/imuseum';
  }
  if (route.view === 'stage') return `#/exhibit/${route.exhibitId}`;
  if (route.view === 'scrolly') return `#/story/${route.curationId ?? 'history-of-computation'}`;
  if (route.view === 'replicas') return '#/replicas';
  if (route.view === 'school') return route.labId ? `#/school/${route.labId}` : '#/school';
  if (route.view === 'vision') return '#/vision';
  if (route.view === 'studio') return '#/studio';
  return '#/';
}

export function App() {
  const { archives, byId, curations, museums, museumsById } = useMemo(
    () => loadMuseumCatalog(),
    []
  );
  const [route, setRoute] = useState<ActiveRoute>(() => parseHash());
  const [theme, setTheme] = useState<'daylight' | 'space'>('daylight');
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [replicaFocus, setReplicaFocus] = useState<string | undefined>(undefined);
  const [shardManifest, setShardManifest] = useState<CatalogShardManifest | null>(null);
  const [transientExhibit, setTransientExhibit] = useState<ResolvedArchive | null>(null);

  useEffect(() => {
    fetchShardManifest().then((m) => {
      if (m) setShardManifest(m);
    });
  }, []);

  const archiveCounts = useMemo(() => {
    if (shardManifest?.byBranch) return shardManifest.byBranch;
    const counts: Record<ScienceBranchId, number> = {
      aerospace: 0,
      computing: 0,
      instruments: 0,
      industrial: 0,
      bioscience: 0,
    };
    for (const a of archives) {
      counts[a.branch] = (counts[a.branch] ?? 0) + 1;
    }
    return counts;
  }, [archives, shardManifest]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onAgentMsg = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || data.type !== 'MUSEUM_AGENT_CMD') return;
      const { cmd, payload = {} } = data;
      if (cmd === 'goExhibit' && payload.id) {
        window.location.hash = `#/exhibit/${payload.id}`;
      } else if (cmd === 'goStory' && payload.id) {
        window.location.hash = `#/story/${payload.id}`;
      } else if (cmd === 'goPavilion' && payload.branch) {
        const mode = payload.mode ? `/${payload.mode}` : '';
        window.location.hash = `#/pavilion/${payload.branch}${mode}`;
      } else if (cmd === 'goLobby') {
        window.location.hash = '#/';
      }
    };
    window.addEventListener('message', onAgentMsg);
    return () => window.removeEventListener('message', onAgentMsg);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = (next: ActiveRoute) => {
    window.location.hash = toHash(next);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExhibit = (id: string, fallback?: ResolvedArchive) => {
    if (fallback && !byId.has(id)) {
      setTransientExhibit(fallback);
    } else {
      setTransientExhibit(null);
    }
    navigate({ view: 'stage', exhibitId: id });
  };

  const activeExhibit =
    route.view === 'stage'
      ? byId.get(route.exhibitId) ??
        RETRO_AUDIO_BY_ID.get(route.exhibitId) ??
        (transientExhibit?.id === route.exhibitId ? transientExhibit : undefined)
      : undefined;

  const isEmbed = new URLSearchParams(window.location.search).get('embed') === '1';

  return (
    <>
      {isEmbed && (
        <style>{`
          .stage-shell { padding: 0 !important; margin: 0 !important; max-width: none !important; height: 100vh !important; }
          .stage-shell > :not(.stage-layout) { display: none !important; }
          .stage-layout { display: block !important; height: 100vh !important; padding: 0 !important; margin: 0 !important; }
          .stage-plaque { display: none !important; }
          .stage-viewport { width: 100vw !important; height: 100vh !important; min-height: 100vh !important; border-radius: 0 !important; border: 0 !important; }
        `}</style>
      )}
      {!isEmbed && (
        <TopNav
          route={route}
          theme={theme}
          archiveCounts={archiveCounts}
          museumCount={museums.length}
          replicaCount={LEGACY_REPLICAS.length}
          schoolCount={SCHOOL_LAB.length}
          onNavigate={(r) => {
            setReplicaFocus(undefined);
            navigate(r);
          }}
          onToggleTheme={() => setTheme((t) => (t === 'daylight' ? 'space' : 'daylight'))}
          onOpenTimeline={() => setTimelineOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          repoUrl={REPO_URL}
        />
      )}

      {route.view === 'lobby' && (
        <EditorialLobby
          archives={archives}
          curations={curations}
          museumsById={museumsById}
          shardManifest={shardManifest}
          totalShardedCount={shardManifest?.totalCount ?? archives.length}
          onOpenExhibit={(id) => openExhibit(id)}
          onOpenCuration={(curationId) => navigate({ view: 'scrolly', curationId })}
          onOpenPavilion={(branch, zone) =>
            navigate({ view: 'pavilion', branch, mode: 'gallery', zone })
          }
          onOpenMuseum={(museumId) => navigate({ view: 'imuseum', museumId })}
          onOpenVision={() => navigate({ view: 'vision' })}
          onOpenStudio={() => navigate({ view: 'studio' })}
          onOpenSchool={() => navigate({ view: 'school' })}
          onOpenReplicas={() => navigate({ view: 'replicas' })}
        />
      )}

      {route.view === 'pavilion' && (
        <PavilionView
          branch={route.branch}
          mode={route.mode ?? 'gallery'}
          initialZone={route.zone}
          archives={archives}
          curations={curations}
          byId={byId}
          shardManifest={shardManifest}
          onChangeMode={(m) =>
            navigate({ view: 'pavilion', branch: route.branch, mode: m, zone: route.zone })
          }
          onSelectZone={(z) =>
            navigate({
              view: 'pavilion',
              branch: route.branch,
              mode: 'gallery',
              zone: z === 'all' ? undefined : z,
            })
          }
          onOpenExhibit={(id, fallback) => openExhibit(id, fallback)}
          onSelectCuration={(curationId) => navigate({ view: 'scrolly', curationId })}
        />
      )}

      <Suspense fallback={<main className="editorial-shell" style={{ padding: 48, textAlign: 'center', color: 'var(--ink-muted)' }}>加载展厅中…</main>}>
        {route.view === 'imuseum' && (
          <IMuseumView
            museums={museums}
            archives={archives}
            initialMuseumId={route.museumId}
            onOpenExhibit={(id) => openExhibit(id)}
          />
        )}

        {route.view === 'scrolly' && (
          <ScrollytellingView
            curations={curations}
            activeCurationId={route.curationId}
            byId={byId}
            onSelectCuration={(curationId) => navigate({ view: 'scrolly', curationId })}
            onOpenExhibit={(id) => openExhibit(id)}
          />
        )}

        {route.view === 'stage' && activeExhibit && (
          <ExhibitStage
            exhibit={activeExhibit}
            allArchives={archives}
            byId={byId}
            museumsById={museumsById}
            onBack={() => navigate({ view: 'pavilion', branch: activeExhibit.branch, mode: 'gallery' })}
            onOpenExhibit={(id) => openExhibit(id)}
            onOpenReplica={(repId) => {
              setReplicaFocus(repId);
              navigate({ view: 'replicas' });
            }}
            onOpenMuseum={(museumId) => navigate({ view: 'imuseum', museumId })}
          />
        )}

        {route.view === 'stage' && !activeExhibit && (
          <main className="editorial-shell">
            <p>未找到该展品档案，正在返回首页…</p>
            <button className="btn-primary" onClick={() => navigate({ view: 'lobby' })}>
              返回策划杂志总馆
            </button>
          </main>
        )}

        {route.view === 'replicas' && (
          <LegacyReplicasWing initialFocusId={replicaFocus} />
        )}

        {route.view === 'school' && (
          <SchoolTrackView
            initialLabId={route.labId}
            exhibitTitleById={(id) => byId.get(id)?.title.zh ?? id}
            onOpenExhibit={(id) => openExhibit(id)}
          />
        )}

        {route.view === 'vision' && (
          <VisionManifestoView
            shardManifest={shardManifest}
            totalArchiveCount={archives.length}
            museumCount={museums.length}
            replicaCount={LEGACY_REPLICAS.length}
            repoUrl={REPO_URL}
            onOpenStudio={() => navigate({ view: 'studio' })}
            onOpenLobby={() => navigate({ view: 'lobby' })}
            onOpenMuseums={() => navigate({ view: 'imuseum' })}
          />
        )}

        {route.view === 'studio' && (
          <MuseumStudio
            shardManifest={shardManifest}
            repoUrl={REPO_URL}
            onOpenVision={() => navigate({ view: 'vision' })}
          />
        )}
      </Suspense>

      <TimelineDrawer
        open={timelineOpen}
        archives={archives}
        onClose={() => setTimelineOpen(false)}
        onSelectExhibit={(id) => openExhibit(id)}
      />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        archives={archives}
        curations={curations}
        onOpenExhibit={(id) => openExhibit(id)}
        onOpenPavilion={(branch, zone) =>
          navigate({ view: 'pavilion', branch, mode: 'gallery', zone })
        }
        onOpenCuration={(curationId) => navigate({ view: 'scrolly', curationId })}
        onOpenReplica={(repId) => {
          setReplicaFocus(repId);
          navigate({ view: 'replicas' });
        }}
        onOpenSchool={(labId) => navigate({ view: 'school', labId })}
      />
    </>
  );
}
