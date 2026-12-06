import { RetroWebAudioEngine } from './audio-dsp.js';
import { getMeta, setMeta } from './storage.js';
import { createWarehouseDOM } from './warehouse-ui.js';
import { createCuratedRecordsForMode } from './demo-records.js';

const VALID_MODES = ['vinyl', 'cassette', 'cd', 'ipod', 'radio'];

initRetroH5App();

async function initRetroH5App() {
  createWarehouseDOM();

  const params = new URLSearchParams(window.location.search);
  const urlMode = params.get('mode');
  const isSingleExhibit = params.get('single') === '1';

  const initialMode = VALID_MODES.includes(urlMode)
    ? urlMode
    : ((await getMeta('mode', 'vinyl')) || 'vinyl');

  const audio = new RetroWebAudioEngine();

  const appState = {
    mode: VALID_MODES.includes(initialMode) ? initialMode : 'vinyl',
    allTracks: [],
    currentTrackId: null,
    isPlaying: false,
    isSwapping: false,
    sfxEnabled: (await getMeta('sfxEnabled', true)) !== false,
  };

  // DOM refs
  const modeSwitcher = document.getElementById('retroModeSwitcher');
  const modeBtns = document.querySelectorAll('.retro-mode-btn');
  const btnToggleSfx = document.getElementById('btnToggleSfx');
  const btnSettings = document.getElementById('btnOpenSettings');

  const tpCover = document.getElementById('tpCover');
  const tpTitle = document.getElementById('tpTitle');
  const tpArtist = document.getElementById('tpArtist');
  const tpPlayBtn = document.getElementById('tpPlayBtn');
  const tpPrevBtn = document.getElementById('tpPrevBtn');
  const tpNextBtn = document.getElementById('tpNextBtn');
  const tpProgress = document.getElementById('tpProgress');
  const tpProgressFill = document.getElementById('tpProgressFill');

  const settingsModal = document.getElementById('retroSettingsModal');
  const btnCloseSettings = document.getElementById('btnCloseSettings');
  const vinylSizeRange = document.getElementById('vinylSizeRange');
  const vinylSizeValue = document.getElementById('vinylSizeValue');
  const vinylAutoScale = document.getElementById('vinylAutoScale');

  if (isSingleExhibit && modeSwitcher) {
    modeSwitcher.style.display = 'none';
  }

  // Restore vinyl size settings
  (async () => {
    const savedSize = await getMeta('vinylSize', 100);
    const savedAuto = await getMeta('vinylAutoScale', true);
    const pct = Math.max(60, Math.min(180, Number(savedSize) || 100));
    if (vinylSizeRange) vinylSizeRange.value = String(pct);
    if (vinylSizeValue) vinylSizeValue.textContent = `${pct}%`;
    if (vinylAutoScale) vinylAutoScale.checked = Boolean(savedAuto);
    window.retroSceneApi?.setVinylSize?.(pct / 100, Boolean(savedAuto));
  })();

  function commitVinylSize() {
    const pct = Number(vinylSizeRange?.value || 100);
    const auto = Boolean(vinylAutoScale?.checked);
    if (vinylSizeValue) vinylSizeValue.textContent = `${pct}%`;
    window.retroSceneApi?.setVinylSize?.(pct / 100, auto);
    setMeta('vinylSize', pct);
    setMeta('vinylAutoScale', auto);
  }
  vinylSizeRange?.addEventListener('input', commitVinylSize);
  vinylAutoScale?.addEventListener('change', commitVinylSize);

  function loadTracksForMode(mode, preserveTrack = false) {
    const curated = createCuratedRecordsForMode(mode);
    appState.allTracks = curated;
    if (!preserveTrack || !curated.some((t) => t.id === appState.currentTrackId)) {
      appState.currentTrackId = curated[0]?.id || null;
    }
  }

  function getCurrentTrack() {
    return appState.allTracks.find((t) => t.id === appState.currentTrackId) || appState.allTracks[0] || null;
  }

  function syncScene() {
    const cur = getCurrentTrack();
    const rack = appState.allTracks;

    let scenePromise = Promise.resolve();
    if (window.retroSceneApi) {
      scenePromise = window.retroSceneApi.updateState({
        mode: appState.mode,
        isPlaying: appState.isPlaying,
        title: cur ? cur.title : 'RetroPlayer 3D',
        artist: cur ? cur.artist : '精选年代唱片',
        artwork: cur ? cur.artwork || '' : '',
        showRack: true,
        rackTracks: rack.map((t) => ({
          id: t.id,
          title: t.title,
          artist: t.artist,
          album: t.album || '',
          artwork: t.artwork || '',
        })),
      });
    }

    tpTitle.textContent = cur ? cur.title : '点击右侧唱片架或播放按钮';
    tpArtist.textContent = cur ? `${cur.artist}${cur.album ? ' · ' + cur.album : ''}` : 'CC / 公有领域馆藏唱片';
    tpPlayBtn.textContent = appState.isPlaying ? '⏸' : '▶';
    if (cur && cur.artwork) {
      tpCover.src = cur.artwork;
      tpCover.style.visibility = 'visible';
    } else {
      tpCover.removeAttribute('src');
      tpCover.style.visibility = 'hidden';
    }

    return scenePromise;
  }

  let swapLandedResolver = null;
  function waitForSwapLanded(timeoutMs = 7000) {
    return new Promise((resolve) => {
      if (swapLandedResolver) swapLandedResolver();
      const timer = setTimeout(() => {
        swapLandedResolver = null;
        resolve();
      }, timeoutMs);
      swapLandedResolver = () => {
        clearTimeout(timer);
        swapLandedResolver = null;
        resolve();
      };
    });
  }

  async function playTrackById(trackId) {
    const track = appState.allTracks.find((t) => t.id === trackId);
    if (!track || appState.isSwapping) return;

    appState.isSwapping = true;
    try {
      if (!audio.audioEl.paused) audio.audioEl.pause();
      appState.isPlaying = false;

      appState.currentTrackId = track.id;
      const waitPromise = waitForSwapLanded(7000);
      syncScene();
      await waitPromise;

      const ok = await audio.loadAndPlay(track);
      appState.isPlaying = ok;
      syncScene();
    } finally {
      appState.isSwapping = false;
    }
  }

  async function playStep(delta) {
    const pool = appState.allTracks;
    if (pool.length === 0) return;
    const idx = pool.findIndex((t) => t.id === appState.currentTrackId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + pool.length) % pool.length;
    await playTrackById(pool[nextIdx].id);
  }

  async function togglePlay() {
    if (audio.audioEl.src) {
      const playing = await audio.togglePlayPause();
      appState.isPlaying = playing;
      syncScene();
      return;
    }
    if (appState.allTracks.length > 0) {
      await playTrackById(appState.currentTrackId || appState.allTracks[0].id);
    }
  }

  async function switchMode(m) {
    if (!VALID_MODES.includes(m) || m === appState.mode) return;
    if (!audio.audioEl.paused) audio.audioEl.pause();
    audio.audioEl.removeAttribute('src');
    appState.isPlaying = false;
    appState.mode = m;
    if (!isSingleExhibit) {
      await setMeta('mode', m);
    }
    modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === m));
    loadTracksForMode(m, false);
    audio.applyModeDSP(m === 'radio' ? 'cassette' : m);
    if (m === 'ipod') audio.playClickSound();
    syncScene();
  }

  // Bridge from 3D Three.js stage
  window.retroH5Bridge = {
    handleAction(payload) {
      if (!payload || !payload.action) return;
      if (payload.action === 'togglePlay') togglePlay();
      else if (payload.action === 'next') playStep(1);
      else if (payload.action === 'prev') playStep(-1);
      else if (payload.action === 'stop') {
        audio.audioEl.pause();
        audio.audioEl.currentTime = 0;
        appState.isPlaying = false;
        syncScene();
      } else if (payload.action === 'selectTrack' && payload.id) {
        playTrackById(payload.id);
      } else if (payload.action === 'sfx') {
        if (payload.type === 'needleDrop') audio.playNeedleDropSound();
        else if (payload.type === 'tonearmClick') audio.playTonearmClickSound();
      } else if (payload.action === 'swapLanded') {
        if (swapLandedResolver) swapLandedResolver();
      }
    },
  };

  // Audio events
  audio.onTimeUpdate = (cur, dur) => {
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    tpProgressFill.style.width = `${pct}%`;
  };
  audio.onEnded = () => playStep(1);
  audio.onStateChange = (playing) => {
    appState.isPlaying = playing;
    syncScene();
  };

  // Mode buttons
  modeBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === appState.mode);
    btn.addEventListener('click', () => switchMode(btn.dataset.mode));
  });

  // SFX toggle
  function updateSfxButton() {
    audio.setSfxEnabled(appState.sfxEnabled);
    if (btnToggleSfx) {
      btnToggleSfx.textContent = appState.sfxEnabled ? '音效: 开' : '音效: 关';
      btnToggleSfx.classList.toggle('active', appState.sfxEnabled);
    }
  }
  updateSfxButton();
  btnToggleSfx?.addEventListener('click', async () => {
    appState.sfxEnabled = !appState.sfxEnabled;
    await setMeta('sfxEnabled', appState.sfxEnabled);
    updateSfxButton();
    if (appState.sfxEnabled) audio.playTonearmClickSound();
  });

  // Settings modal
  btnSettings.addEventListener('click', () => {
    renderAudioPresetControls(appState.mode);
    settingsModal.classList.add('open');
  });
  btnCloseSettings.addEventListener('click', () => settingsModal.classList.remove('open'));

  const audioDeviceTabs = document.getElementById('audioDeviceTabs');
  const audioPresetControls = document.getElementById('audioPresetControls');
  let activeSettingsDev = appState.mode;

  const PRESET_SCHEMA = {
    vinyl: [
      { key: 'crackle', label: '炒豆与底噪强度', type: 'range', min: 0, max: 100 },
      { key: 'hum', label: '50Hz 唱放电流声', type: 'range', min: 0, max: 100 },
      { key: 'warmth', label: '电子管暖声染色', type: 'range', min: 0, max: 100 },
      { key: 'mechClick', label: '唱针落盘与机械咔哒声', type: 'toggle' },
    ],
    cassette: [
      { key: 'hiss', label: '磁带底噪嘶声 (Hiss)', type: 'range', min: 0, max: 100 },
      { key: 'saturation', label: '磁滞温暖饱和度', type: 'range', min: 0, max: 100 },
      { key: 'toneCut', label: '高频滚降复古滤波', type: 'range', min: 0, max: 100 },
      { key: 'mechClick', label: '实体按键机械声', type: 'toggle' },
    ],
    cd: [
      { key: 'clarity', label: 'DAC 高频清晰度', type: 'range', min: 0, max: 100 },
      { key: 'bassBoost', label: '便携耳放低音微暖', type: 'range', min: 0, max: 100 },
      { key: 'mechClick', label: '仓盖与按键提示音', type: 'toggle' },
    ],
    ipod: [
      { key: 'wolfsonWarmth', label: 'Wolfson DAC 暖声', type: 'range', min: 0, max: 100 },
      { key: 'wheelClick', label: 'Click Wheel 滚轮咔哒声', type: 'toggle' },
    ],
  };

  function renderAudioPresetControls(dev) {
    activeSettingsDev = PRESET_SCHEMA[dev] ? dev : 'vinyl';
    audioDeviceTabs?.querySelectorAll('.lf-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.dev === activeSettingsDev);
    });
    if (!audioPresetControls) return;
    audioPresetControls.innerHTML = '';
    const schema = PRESET_SCHEMA[activeSettingsDev];
    const current = audio.devicePresets[activeSettingsDev] || {};

    schema.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'modal-field';
      row.style.marginBottom = '2px';

      if (item.type === 'range') {
        const valPct = Math.round((Number(current[item.key]) || 0) * 100);
        row.innerHTML = `
          <label style="display:flex;justify-content:space-between;align-items:center;">
            <span>${item.label}</span>
            <span style="color:#fdba74;font-weight:600;">${valPct}%</span>
          </label>
          <input type="range" min="${item.min}" max="${item.max}" step="5" value="${valPct}" style="width:100%;accent-color:#ea580c;" />
        `;
        const input = row.querySelector('input');
        const valSpan = row.querySelector('span:last-child');
        input.addEventListener('input', async (e) => {
          const pct = Number(e.target.value);
          valSpan.textContent = `${pct}%`;
          audio.setDevicePreset(activeSettingsDev, { [item.key]: pct / 100 });
          await setMeta('devicePresets', audio.devicePresets);
        });
      } else {
        row.innerHTML = `
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input type="checkbox" ${current[item.key] !== false ? 'checked' : ''} style="accent-color:#ea580c;" />
            <span>${item.label}</span>
          </label>
        `;
        const cb = row.querySelector('input');
        cb.addEventListener('change', async (e) => {
          audio.setDevicePreset(activeSettingsDev, { [item.key]: Boolean(e.target.checked) });
          await setMeta('devicePresets', audio.devicePresets);
        });
      }
      audioPresetControls.appendChild(row);
    });
  }

  audioDeviceTabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('.lf-btn');
    if (btn && btn.dataset.dev) renderAudioPresetControls(btn.dataset.dev);
  });

  // Transport controls
  tpPlayBtn.addEventListener('click', togglePlay);
  tpPrevBtn.addEventListener('click', () => playStep(-1));
  tpNextBtn.addEventListener('click', () => playStep(1));
  tpProgress.addEventListener('click', (e) => {
    const rect = tpProgress.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    if (audio.audioEl.duration) {
      audio.seek(ratio * audio.audioEl.duration);
    }
  });

  // Load saved DSP presets
  const savedPresets = await getMeta('devicePresets', null);
  if (savedPresets) {
    Object.keys(savedPresets).forEach((dev) => audio.setDevicePreset(dev, savedPresets[dev]));
  }

  // Load curated period records for the active mode
  loadTracksForMode(appState.mode, false);
  audio.applyModeDSP(appState.mode === 'radio' ? 'cassette' : appState.mode);
  syncScene();
}
