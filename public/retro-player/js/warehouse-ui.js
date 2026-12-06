/**
 * Skeuomorphic Music Warehouse UI & Responsive 2.5D/3D Controller for RetroPlayer H5.
 * - Desktop 3D Mode: Floating glass search/filter bar + 3D Shelf camera zoom mode
 * - Mobile / 2.5D Mode: Tactile walnut/brushed-metal flip-card drawer with search & one-tap play/crate
 */

export function injectWarehouseStyles() {
  if (document.getElementById('retro-h5-styles')) return;
  const style = document.createElement('style');
  style.id = 'retro-h5-styles';
  style.textContent = `
    :root {
      --retro-bg: #0e0f13;
      --retro-panel: rgba(20, 21, 27, 0.86);
      --retro-border: rgba(255, 255, 255, 0.14);
      --retro-accent: #ea580c;
      --retro-accent-soft: rgba(234, 88, 12, 0.2);
      --retro-text: #f3f4f6;
      --retro-muted: #9ca3af;
      --wood-grad: linear-gradient(145deg, #4b2d18 0%, #2f1b0d 55%, #1d1007 100%);
      --metal-grad: linear-gradient(180deg, #3a3e48 0%, #23262d 100%);
    }

    html, body {
      background: radial-gradient(circle at 50% 25%, #1e2029 0%, #0b0c10 75%) !important;
      color: var(--retro-text);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
      -webkit-tap-highlight-color: transparent;
      overscroll-behavior: none;
    }

    /* Top Control Bar */
    #retroTopBar {
      position: fixed;
      top: 12px;
      left: 12px;
      right: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 16px;
      background: var(--retro-panel);
      border: 1px solid var(--retro-border);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      z-index: 40;
      box-shadow: 0 10px 30px rgba(0,0,0,0.45);
      flex-wrap: wrap;
    }

    .retro-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.2px;
    }
    .retro-brand-dot {
      width: 10px; height: 10px; border-radius: 50%;
      background: var(--retro-accent);
      box-shadow: 0 0 10px var(--retro-accent);
    }

    .retro-modes {
      display: flex;
      align-items: center;
      gap: 4px;
      background: rgba(0,0,0,0.32);
      padding: 3px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.08);
    }
    .retro-mode-btn {
      border: none;
      background: transparent;
      color: var(--retro-muted);
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.18s ease;
      white-space: nowrap;
    }
    .retro-mode-btn.active {
      background: var(--retro-accent);
      color: #fff;
      box-shadow: 0 2px 8px rgba(234, 88, 12, 0.45);
    }

    .retro-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .retro-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid var(--retro-border);
      background: rgba(255,255,255,0.08);
      color: var(--retro-text);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s;
    }
    .retro-pill-btn:hover { background: rgba(255,255,255,0.16); }
    .retro-pill-btn.accent {
      background: var(--retro-accent-soft);
      border-color: rgba(251, 146, 60, 0.5);
      color: #fdba74;
    }
    .retro-pill-btn.active {
      background: var(--retro-accent);
      border-color: var(--retro-accent);
      color: #fff;
    }

    /* Bottom Transport Bar */
    #retroTransportBar {
      position: fixed;
      left: 14px;
      bottom: 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 14px;
      border-radius: 16px;
      background: var(--retro-panel);
      border: 1px solid var(--retro-border);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      z-index: 38;
      max-width: min(440px, calc(100vw - 28px));
      box-shadow: 0 10px 28px rgba(0,0,0,0.45);
    }
    .transport-cover {
      width: 40px; height: 40px; border-radius: 8px;
      background: #1f222a; object-fit: cover; flex-shrink: 0;
      border: 1px solid rgba(255,255,255,0.12);
    }
    .transport-meta { min-width: 0; flex: 1; }
    .transport-title {
      font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .transport-artist {
      font-size: 10px; color: var(--retro-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .transport-progress {
      width: 100%; height: 3px; background: rgba(255,255,255,0.15); border-radius: 99px;
      margin-top: 5px; cursor: pointer; position: relative; overflow: hidden;
    }
    .transport-progress-fill {
      height: 100%; width: 0%; background: var(--retro-accent); border-radius: 99px;
    }
    .transport-btns { display: flex; align-items: center; gap: 4px; }
    .transport-btn {
      width: 30px; height: 30px; border-radius: 50%; border: none;
      background: rgba(255,255,255,0.1); color: #fff; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; font-size: 12px;
    }
    .transport-btn.play { background: var(--retro-accent); width: 34px; height: 34px; }

    /* 3D Shelf Search Overlay (Desktop 3D Warehouse) */
    #shelfSearchBar {
      position: fixed;
      top: 66px;
      right: 16px;
      width: min(320px, calc(100vw - 32px));
      display: none;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px;
      border-radius: 14px;
      background: var(--retro-panel);
      border: 1px solid var(--retro-border);
      backdrop-filter: blur(16px);
      z-index: 39;
      box-shadow: 0 14px 36px rgba(0,0,0,0.5);
    }
    #shelfSearchBar.visible { display: flex; }
    .shelf-search-row {
      display: flex; align-items: center; gap: 6px;
      background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 10px; padding: 6px 10px;
    }
    .shelf-search-row input {
      flex: 1; background: transparent; border: none; outline: none;
      color: #fff; font-size: 12px;
    }
    .shelf-quick-tags {
      display: flex; align-items: center; justify-content: space-between;
      font-size: 10px; color: var(--retro-muted);
    }
    .shelf-warehouse-list {
      max-height: 280px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px;
      margin-top: 2px; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.1);
    }
    .shelf-wh-row {
      display: flex; align-items: center; gap: 8px; padding: 5px 6px; border-radius: 8px;
      background: rgba(255,255,255,0.04); cursor: pointer;
    }
    .shelf-wh-row:hover { background: rgba(255,255,255,0.1); }
    .shelf-wh-row img { width: 32px; height: 32px; border-radius: 5px; object-fit: cover; flex-shrink: 0; }
    .shelf-wh-meta { flex: 1; min-width: 0; }
    .shelf-wh-title { font-size: 11px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .shelf-wh-sub { font-size: 10px; color: #9ca3af; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .store-buy-btn {
      font-size: 10px; padding: 3px 8px; border-radius: 99px; border: 1px solid rgba(251,146,60,0.5);
      background: rgba(234,88,12,0.2); color: #fdba74; cursor: pointer; flex-shrink: 0;
    }
    .store-buy-btn.owned {
      background: rgba(74,222,128,0.16); border-color: rgba(74,222,128,0.45); color: #86efac;
    }

    /* 2.5D Skeuomorphic Stage + Physical Drawer (Mobile / 2.5D View) */
    #view25D {
      position: fixed;
      inset: 0;
      padding: 68px 14px 76px;
      display: none;
      flex-direction: column;
      gap: 12px;
      overflow-y: auto;
      background: radial-gradient(circle at 50% 15%, #26211d 0%, #101116 78%);
      z-index: 30;
    }
    #view25D.active { display: flex; }
    #retroMobileWidget {
      position: fixed;
      inset: 0;
      z-index: 65;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 18px;
      background: radial-gradient(circle at 50% 40%, rgba(28, 30, 38, 0.92), rgba(10, 11, 14, 0.97));
      backdrop-filter: blur(18px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
    }
    #retroMobileWidget.active { display: flex; }
    .mw-card {
      width: min(360px, 94vw);
      border-radius: 22px;
      padding: 16px;
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 22px 48px rgba(0, 0, 0, 0.65);
      background: linear-gradient(135deg, #3c281c, #1c130d);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .mw-card.mode-cassette { background: linear-gradient(135deg, #253857, #131b2b); }
    .mw-card.mode-cd { background: linear-gradient(135deg, #474a52, #202228); }
    .mw-card.mode-ipod { background: linear-gradient(135deg, #383a40, #191a1e); }
    .mw-card.mode-radio { background: linear-gradient(135deg, #492e17, #221409); }
    .mw-top {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .mw-mech {
      width: 96px;
      height: 96px;
      flex-shrink: 0;
      border-radius: 50%;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle, #222 0%, #09090b 100%);
      border: 1.5px solid rgba(255, 255, 255, 0.18);
      overflow: hidden;
    }
    .mw-mech.cassette { border-radius: 12px; background: #17181c; border-color: rgba(251, 146, 60, 0.55); }
    .mw-mech.ipod { border-radius: 14px; background: #d6dce0; }
    .mw-mech img {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      object-fit: cover;
      animation: mwSpin 6s linear infinite;
      animation-play-state: paused;
    }
    .mw-mech.playing img { animation-play-state: running; }
    @keyframes mwSpin { to { transform: rotate(360deg); } }
    .mw-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
    .mw-hdr { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .mw-badge {
      font-size: 10px; font-weight: 700; color: #fb923c;
      background: rgba(0, 0, 0, 0.35); padding: 2px 8px; border-radius: 999px;
    }
    .mw-close {
      background: rgba(255, 255, 255, 0.12); color: #fff; border: none;
      border-radius: 999px; padding: 3px 9px; font-size: 11px; cursor: pointer;
    }
    .mw-title { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mw-artist { font-size: 12px; color: rgba(255, 255, 255, 0.68); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mw-controls { display: flex; align-items: center; gap: 10px; margin-top: 2px; }
    .mw-btn {
      width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(255, 255, 255, 0.12); color: #fff; font-size: 13px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
    }
    .mw-btn.play {
      width: 40px; height: 40px; border: none;
      background: linear-gradient(#fb923c, #c2410c); box-shadow: 0 4px 12px rgba(234, 88, 12, 0.45);
    }
    .mw-modes {
      display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px;
    }
    .mw-mode-btn {
      padding: 6px 4px; border-radius: 999px; border: none; cursor: pointer;
      font-size: 11px; font-weight: 600; color: rgba(255, 255, 255, 0.82);
      background: rgba(255, 255, 255, 0.10);
    }
    .mw-mode-btn.active { background: #fb923c; color: #111; font-weight: 700; }

    .deck-25d-card {
      margin: 0 auto;
      width: min(480px, 100%);
      border-radius: 20px;
      padding: 16px;
      background: var(--metal-grad);
      border: 1px solid rgba(255,255,255,0.16);
      box-shadow: 0 18px 40px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.18);
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .deck-25d-disc {
      width: 96px; height: 96px; border-radius: 50%; flex-shrink: 0;
      background: radial-gradient(circle, #ea580c 0 18%, #141518 20% 42%, #202228 43%, #111215 100%);
      border: 3px solid #2e323c;
      box-shadow: 0 8px 20px rgba(0,0,0,0.6);
      position: relative;
      overflow: hidden;
    }
    .deck-25d-disc.spinning { animation: retroSpin 5s linear infinite; }
    .deck-25d-disc img {
      width: 56%; height: 56%; object-fit: cover; border-radius: 50%;
      position: absolute; top: 22%; left: 22%;
      border: 2px solid rgba(255,255,255,0.25);
    }
    @keyframes retroSpin { to { transform: rotate(360deg); } }

    .drawer-25d {
      margin: 0 auto;
      width: min(480px, 100%);
      flex: 1;
      min-height: 280px;
      border-radius: 20px;
      background: var(--wood-grad);
      border: 2px solid #633c20;
      box-shadow: 0 22px 45px rgba(0,0,0,0.65), inset 0 2px 10px rgba(0,0,0,0.55);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .drawer-handle-bar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 14px;
      background: rgba(0,0,0,0.28);
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .drawer-handle-grip {
      width: 44px; height: 6px; border-radius: 99px;
      background: linear-gradient(180deg, #d6b88d, #8c6a43);
      box-shadow: 0 2px 4px rgba(0,0,0,0.5);
    }
    .drawer-search-box {
      display: flex; align-items: center; gap: 8px;
      margin: 10px 12px 6px;
      padding: 7px 11px;
      border-radius: 10px;
      background: rgba(12, 10, 8, 0.55);
      border: 1px solid rgba(255,255,255,0.12);
    }
    .drawer-search-box input {
      flex: 1; background: transparent; border: none; outline: none;
      color: #fff; font-size: 12px;
    }
    .drawer-cards-grid {
      flex: 1;
      overflow-y: auto;
      padding: 8px 12px 14px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(136px, 1fr));
      gap: 10px;
      align-content: start;
    }
    .sleeve-card {
      border-radius: 10px;
      background: linear-gradient(160deg, #272932, #17181d);
      border: 1px solid rgba(255,255,255,0.12);
      padding: 8px;
      cursor: pointer;
      transition: transform 0.16s ease, border-color 0.16s ease;
      position: relative;
      box-shadow: 0 6px 14px rgba(0,0,0,0.45);
    }
    .sleeve-card:hover { transform: translateY(-3px); border-color: rgba(251, 146, 60, 0.6); }
    .sleeve-card.playing { border-color: var(--retro-accent); box-shadow: 0 0 0 1px var(--retro-accent), 0 8px 18px rgba(234,88,12,0.28); }
    .sleeve-art {
      width: 100%; aspect-ratio: 1; border-radius: 6px; object-fit: cover;
      background: linear-gradient(135deg, #323542, #1b1d24);
      display: flex; align-items: center; justify-content: center;
      font-size: 26px; margin-bottom: 6px; overflow: hidden;
    }
    .sleeve-art img { width: 100%; height: 100%; object-fit: cover; }
    .sleeve-title { font-size: 11px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sleeve-artist { font-size: 10px; color: var(--retro-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sleeve-actions {
      display: flex; align-items: center; justify-content: space-between; margin-top: 6px;
    }
    .sleeve-badge {
      font-size: 9px; padding: 2px 6px; border-radius: 99px;
      background: rgba(255,255,255,0.1); color: var(--retro-muted); border: none; cursor: pointer;
    }
    .sleeve-badge.in-crate { background: var(--retro-accent-soft); color: #fdba74; }

    /* Server / Import Modal */
    #retroSettingsModal {
      position: fixed; inset: 0; background: rgba(0,0,0,0.62);
      backdrop-filter: blur(8px); display: none; align-items: center; justify-content: center;
      z-index: 60; padding: 16px;
    }
    #retroSettingsModal.open { display: flex; }
    .modal-card {
      width: min(440px, 100%); border-radius: 18px;
      background: #171920; border: 1px solid rgba(255,255,255,0.16);
      padding: 18px; box-shadow: 0 24px 60px rgba(0,0,0,0.65);
    }
    .modal-card h3 { margin: 0 0 10px; font-size: 15px; }
    .modal-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; font-size: 12px; }
    .modal-field input {
      padding: 8px 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16);
      background: rgba(0,0,0,0.35); color: #fff; font-size: 12px;
    }

    /* Online Library Panel */
    #retroOnlinePanel {
      position: fixed; top: 62px; right: 18px; width: min(430px, calc(100vw - 36px));
      max-height: calc(100vh - 170px); display: none; flex-direction: column;
      border-radius: 16px; overflow: hidden; z-index: 45; user-select: none;
      background: rgba(16, 18, 24, 0.94); border: 1px solid rgba(255,255,255,0.16);
      backdrop-filter: blur(16px); box-shadow: 0 18px 50px rgba(0,0,0,0.6);
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    }
    #retroOnlinePanel.open { display: flex; }
    .online-hdr {
      display: flex; align-items: center; gap: 8px; padding: 10px 12px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .online-title { font-size: 13px; font-weight: 700; color: #fdba74; }
    .online-status { flex: 1; font-size: 10px; color: #9ca3af; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .online-search-row { display: flex; gap: 6px; padding: 10px 12px 6px; }
    .online-search-row input {
      flex: 1; min-width: 0; padding: 8px 10px; border-radius: 10px; font-size: 12px;
      background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.16); color: #fff;
    }
    .online-filters { display: flex; gap: 5px; flex-wrap: wrap; padding: 4px 12px 8px; }
    .lf-btn {
      font-size: 10px; padding: 3px 9px; border-radius: 99px; cursor: pointer;
      background: rgba(255,255,255,0.08); color: #d1d5db; border: 1px solid transparent;
    }
    .lf-btn.active { background: rgba(234,88,12,0.28); color: #fdba74; border-color: rgba(251,146,60,0.5); }
    .online-hint { padding: 0 12px 8px; font-size: 10px; color: #6b7280; line-height: 1.4; }
    .online-results { flex: 1; overflow-y: auto; padding: 0 8px 10px; }
    .online-row {
      display: flex; align-items: center; gap: 9px; padding: 7px 6px; border-radius: 9px;
      cursor: pointer; transition: background 0.15s;
    }
    .online-row:hover { background: rgba(255,255,255,0.08); }
    .online-row.playing { background: rgba(234,88,12,0.2); }
    .online-row .idx { width: 20px; font-size: 10px; color: #6b7280; text-align: center; }
    .online-row .art { width: 38px; height: 38px; border-radius: 6px; object-fit: cover; background: rgba(255,255,255,0.06); flex-shrink: 0; }
    .online-row .info { flex: 1; min-width: 0; }
    .online-row .t { font-size: 12px; color: #f3f4f6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .online-row .s { font-size: 10px; color: #9ca3af; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .online-row .tag { font-size: 9px; padding: 2px 6px; border-radius: 99px; background: rgba(255,255,255,0.1); color: #d6b88d; flex-shrink: 0; }
    .online-group-hdr { font-size: 10px; color: #fb923c; padding: 8px 6px 4px; border-top: 1px solid rgba(255,255,255,0.07); }
    .online-empty { padding: 28px 12px; text-align: center; font-size: 11px; color: #6b7280; }

    @media (max-width: 720px) {
      #retroTopBar { padding: 6px 8px; gap: 6px; }
      .retro-brand span { display: none; }
      #crateHud, #ipodMenuHud, #radioTunerHud { bottom: 78px !important; right: 12px !important; }
      #retroOnlinePanel { top: 56px; right: 10px; max-height: calc(100vh - 160px); }
    }
  `;
  document.head.appendChild(style);
}

export function createWarehouseDOM() {
  injectWarehouseStyles();

  // Top Control Bar
  const topBar = document.createElement('div');
  topBar.id = 'retroTopBar';
  topBar.innerHTML = `
    <div class="retro-brand">
      <div class="retro-brand-dot"></div>
      <span>RetroPlayer 3D</span>
    </div>
    <div class="retro-modes" id="retroModeSwitcher">
      <button class="retro-mode-btn active" data-mode="vinyl">黑胶</button>
      <button class="retro-mode-btn" data-mode="cassette">磁带</button>
      <button class="retro-mode-btn" data-mode="cd">CD</button>
      <button class="retro-mode-btn" data-mode="ipod">iPod</button>
      <button class="retro-mode-btn" data-mode="radio">收音机</button>
    </div>
    <div class="retro-actions">
      <button class="retro-pill-btn active" id="btnToggleSfx" title="开启或关闭黑胶电流底噪与唱针机械音效">音效: 开</button>
      <button class="retro-pill-btn" id="btnOpenSettings" title="硬件音效调音台与唱机尺寸">设置</button>
    </div>
  `;
  document.body.appendChild(topBar);

  // Bottom Transport Bar
  const transport = document.createElement('div');
  transport.id = 'retroTransportBar';
  transport.innerHTML = `
    <img class="transport-cover" id="tpCover" alt="" />
    <div class="transport-meta">
      <div class="transport-title" id="tpTitle">点击右侧唱片架或下方播放按钮</div>
      <div class="transport-artist" id="tpArtist">精选 CC / 公有领域年代唱片</div>
      <div class="transport-progress" id="tpProgress">
        <div class="transport-progress-fill" id="tpProgressFill"></div>
      </div>
    </div>
    <div class="transport-btns">
      <button class="transport-btn" id="tpPrevBtn" title="上一首">⏮</button>
      <button class="transport-btn play" id="tpPlayBtn" title="播放/暂停">▶</button>
      <button class="transport-btn" id="tpNextBtn" title="下一首">⏭</button>
    </div>
  `;
  document.body.appendChild(transport);

  // Hardware Audio DSP & Display Settings Modal
  const modal = document.createElement('div');
  modal.id = 'retroSettingsModal';
  modal.innerHTML = `
    <div class="modal-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;">硬件音效调音台与设置</h3>
        <span style="font-size:10px;color:#4ade80;">CC / Public Domain 馆藏</span>
      </div>
      <div class="online-filters" id="audioDeviceTabs" style="padding:0 0 10px;">
        <button class="lf-btn active" data-dev="vinyl">黑胶唱机</button>
        <button class="lf-btn" data-dev="cassette">磁带机</button>
        <button class="lf-btn" data-dev="cd">CD 机</button>
        <button class="lf-btn" data-dev="ipod">iPod</button>
      </div>
      <div id="audioPresetControls" style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;"></div>
      <div class="modal-field" style="border-top:1px solid rgba(255,255,255,0.1);padding-top:10px;">
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>3D 黑胶唱机尺寸</span>
          <span id="vinylSizeValue" style="color:#fdba74;font-weight:600;">100%</span>
        </label>
        <input type="range" id="vinylSizeRange" min="60" max="180" step="5" value="100" style="width:100%;accent-color:#ea580c;" />
        <label style="display:flex;align-items:center;gap:8px;margin-top:4px;cursor:pointer;">
          <input type="checkbox" id="vinylAutoScale" checked style="accent-color:#ea580c;" />
          <span>随窗口尺寸自适应</span>
        </label>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
        <button class="retro-pill-btn accent" id="btnCloseSettings">完成</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}
