import { StateManager } from './StateManager.js';
import { SchematicRenderer } from '../view2d/SchematicRenderer.js';
import { presetExperiments } from './presetExperiments.js';
import { loadCircuitFromImage } from '../circuitOcr.js';
import { hideOcrStatus, setOcrStatus } from '../ui/ocrStatusPanel.js';

const INLINE_ICONS = {
    folder: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 7h6l2 2h10v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M3 7a2 2 0 0 1 2-2h4l2 2"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v6h8V4"/><path d="M9 18h6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 4v10"/><path d="m8 10 4 4 4-4"/><path d="M5 19h14"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 20V10"/><path d="m8 14 4-4 4 4"/><path d="M5 5h14"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m8 13 3-3 5 5 2-2 3 3"/><circle cx="9" cy="9" r="1.2"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>',
    school: '<svg viewBox="0 0 24 24" fill="none"><path d="m3 10 9-5 9 5-9 5-9-5Z"/><path d="M7 12v4.5c0 .9 2.2 2.5 5 2.5s5-1.6 5-2.5V12"/><path d="M21 10v6"/></svg>',
    wire: '<svg viewBox="0 0 24 24" fill="none"><path d="M6 7v6a3 3 0 0 0 3 3h6"/><circle cx="6" cy="6" r="2"/><circle cx="18" cy="16" r="2"/></svg>',
    wireActive: '<svg viewBox="0 0 24 24" fill="none"><path d="M6 7v6a3 3 0 0 0 3 3h6"/><path d="m14 11 4 4-4 4"/><circle cx="6" cy="6" r="2"/></svg>',
    nodes: '<svg viewBox="0 0 24 24" fill="none"><circle cx="6" cy="12" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="18" cy="17" r="2"/><path d="M8 12h4l4-5"/><path d="M12 12h4l-4 5"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" fill="none"><path d="M20 11a8 8 0 1 0 2 5.3"/><path d="M20 4v7h-7"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12h10l1-12"/><path d="M9 7V4h6v3"/></svg>',
    clear: '<svg viewBox="0 0 24 24" fill="none"><path d="m5 15 6-8h8l-6 8"/><path d="m9 19 1.5-2"/><path d="m13 19 1.5-2"/><path d="m17 19 1.5-2"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none"><path d="M9 7 4 12l5 5"/><path d="M20 19a8 8 0 0 0-8-8H4"/></svg>',
    redo: '<svg viewBox="0 0 24 24" fill="none"><path d="m15 7 5 5-5 5"/><path d="M4 19a8 8 0 0 1 8-8h8"/></svg>',
    battery: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4"/><path d="M8 10v4M6 12h4"/></svg>',
    ac: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 12c2.5-6 5.5-6 8 0s5.5 6 8 0"/></svg>',
    power: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3v8"/><path d="M7 5.5a8 8 0 1 0 10 0"/></svg>',
    resistor: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 12h3l2-4 4 8 4-8 2 4h3"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M8 14a6 6 0 1 1 8 0c-1 1-1.5 2-2 4h-4c-.5-2-1-3-2-4Z"/></svg>',
    motor: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><path d="m5 5 3 3m8 8 3 3m0-14-3 3M8 16l-3 3"/></svg>',
    voltmeter: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="13" r="7"/><path d="m12 13 3-3"/><path d="M9 18h6"/></svg>',
    ammeter: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="13" r="7"/><path d="m10 16 2-6 2 6"/><path d="M9 14h6"/></svg>',
    capacitor: '<svg viewBox="0 0 24 24" fill="none"><path d="M7 6v12M17 6v12M3 12h4M17 12h4"/></svg>',
    diode: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 12h4"/><path d="m8 8 6 4-6 4z"/><path d="M16 8v8M16 12h4"/></svg>',
    inductor: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 12h2"/><path d="M7 12a2 2 0 1 1 4 0"/><path d="M11 12a2 2 0 1 1 4 0"/><path d="M15 12a2 2 0 1 1 4 0"/><path d="M19 12h2"/></svg>',
    experiment: '<svg viewBox="0 0 24 24" fill="none"><path d="M10 3v5l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 17l-5-9V3"/><path d="M8 3h8"/><path d="M8 14h8"/></svg>'
};

function iconSvg(name) {
    return INLINE_ICONS[name] || INLINE_ICONS.folder;
}

function decorateNode(node, icon, label = null) {
    if (!node) return;
    const nextLabel = label || node.textContent.trim();
    node.dataset.icon = icon;
    node.innerHTML = `<span class="btn-icon" aria-hidden="true">${iconSvg(icon)}</span><span class="btn-label">${nextLabel}</span>`;
}

function setButtonContent(id, label, icon = null) {
    const button = document.getElementById(id);
    if (!button) return;
    decorateNode(button, icon || button.dataset.icon || 'folder', label);
}

function decorateStaticControls() {
    decorateNode(document.querySelector('.dropdown > .menu-trigger'), 'folder');
    decorateNode(document.getElementById('btn-save-json'), 'save');
    decorateNode(document.getElementById('btn-save-svg'), 'download');
    decorateNode(document.getElementById('btn-save-netlist'), 'download');
    decorateNode(document.getElementById('btn-load-json'), 'upload', '导入 JSON / SVG');
    decorateNode(document.getElementById('btn-load-image'), 'image', '图片识别导入');
    decorateNode(document.getElementById('btn-export-img'), 'image');
    decorateNode(document.getElementById('btn-dark-mode'), 'moon');
    decorateNode(document.getElementById('btn-junior-mode'), 'school');
    decorateNode(document.getElementById('btn-wire-mode'), 'wire');
    decorateNode(document.getElementById('btn-toggle-potentials'), 'nodes');
    decorateNode(document.getElementById('btn-rotate'), 'rotate');
    decorateNode(document.getElementById('btn-delete'), 'trash');
    decorateNode(document.getElementById('btn-clear'), 'clear');
    decorateNode(document.getElementById('btn-undo'), 'undo');
    decorateNode(document.getElementById('btn-redo'), 'redo');
    decorateNode(document.getElementById('btn-add-battery'), 'battery');
    decorateNode(document.getElementById('btn-add-ac'), 'ac');
    decorateNode(document.getElementById('btn-add-switch'), 'power');
    decorateNode(document.getElementById('btn-add-resistor'), 'resistor');
    decorateNode(document.getElementById('btn-add-pot'), 'sliders');
    decorateNode(document.getElementById('btn-add-bulb'), 'bulb');
    decorateNode(document.getElementById('btn-add-motor'), 'motor');
    decorateNode(document.getElementById('btn-add-voltmeter'), 'voltmeter');
    decorateNode(document.getElementById('btn-add-ammeter'), 'ammeter');
    decorateNode(document.getElementById('btn-add-capacitor'), 'capacitor');
    decorateNode(document.getElementById('btn-add-diode'), 'diode');
    decorateNode(document.getElementById('btn-add-inductor'), 'inductor');
    decorateNode(document.querySelector('#experiment-launcher .folder-icon'), 'experiment');
}
function setupClickMenus() {
    const triggers = document.querySelectorAll('.menu-trigger');

    triggers.forEach(trigger => {
        trigger.onclick = (e) => {
            e.stopPropagation();
            const content = trigger.nextElementSibling;

            document.querySelectorAll('.dropdown-content').forEach(el => {
                if (el !== content) el.classList.remove('show');
            });

            content.classList.toggle('show');
        };
    });

    window.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-content').forEach(el => {
            el.classList.remove('show');
        });
    });
}

window.onload = () => {
    decorateStaticControls();
    setupClickMenus();
    if (typeof syncPotentialButton === 'function') syncPotentialButton();
    if (typeof syncJuniorModeButton === 'function') syncJuniorModeButton();
    if (typeof refreshExperimentModeUI === 'function') refreshExperimentModeUI();
    console.log("System Ready - Enhanced Graph Readability");
};

function initExperimentMenu() {
    const menu = document.getElementById('experiment-menu');
    if (!menu) return;

    menu.innerHTML = '';

    presetExperiments.forEach(exp => {
        const btn = document.createElement('button');
        decorateNode(btn, 'experiment', `实验 ${exp.name}`);
        btn.onclick = (e) => {
            e.stopPropagation();
            if (confirm(`加载实验“${exp.name}”？当前进度会丢失。`)) {
                sm.loadFromData(exp.data);
                menu.classList.remove('show');
            }
        };
        menu.appendChild(btn);
    });
}

initExperimentMenu();

const sm = new StateManager();
if (typeof sm.setSimulationBlocked !== 'function') {
    sm.setSimulationBlocked = (reason = null) => {
        sm.simulationBlockedReason = reason || null;
    };
}
if (typeof sm.getSimulationBlockedReason !== 'function') {
    sm.getSimulationBlockedReason = () => sm.simulationBlockedReason || null;
}
const view2d = new SchematicRenderer('container-2d', sm);
let lastImportStatus = { status: 'idle' };
const modeNotice = document.getElementById('mode-notice');
const JUNIOR_UNSUPPORTED_TYPES = new Set(['ac_source', 'potentiometer', 'capacitor', 'inductor', 'diode', 'motor']);
let currentExperimentMode = sm.getExperimentMode();
let latestSimulationMeta = null;
let lastModeNoticeMessage = null;
const conductionHint = '只有绿色导线和元件引脚参与导通。';

window.__appDebug = {
    getState: () => JSON.parse(sm.getExportData()),
    getNetlistState: () => JSON.parse(sm.getNetlistExportData()),
    getImportStatus: () => JSON.parse(JSON.stringify(lastImportStatus)),
    clearImportStatus: () => {
        lastImportStatus = { status: 'idle' };
    }
};

function isJuniorIdealMode() {
    return currentExperimentMode === 'junior_ideal';
}

function hasJuniorUnsupportedComponents() {
    return sm.state.components.some((component) => JUNIOR_UNSUPPORTED_TYPES.has(component.type));
}

function setModeNotice(message = '') {
    if (!modeNotice) return;
    const nextMessage = message || '';
    const nextDisplay = nextMessage ? 'block' : 'none';
    if (lastModeNoticeMessage === nextMessage && modeNotice.style.display === nextDisplay) return;
    lastModeNoticeMessage = nextMessage;
    modeNotice.textContent = nextMessage;
    modeNotice.style.display = nextDisplay;
}

function refreshModeNotice() {
    const notices = [];
    if (isJuniorIdealMode()) {
        const base = '初中模式已开启：自由搭建仅保留基础直流实验元件，电池按理想电源、灯泡按固定电阻、电表按理想仪表处理。';
        notices.push(hasJuniorUnsupportedComponents() ? `${base} 当前场景含超出初中范围的元件，仍按原模型参与仿真。` : base);
    }
    if (latestSimulationMeta?.strictMeasurementMode) {
        const strictNote = potentialsVisible
            ? '当前电路含非线性或瞬态元件：节点电势按数值求解结果显示，仅供参考。'
            : '当前电路含非线性或瞬态元件：电压表、电流表和波形均按收敛后的数值解显示。';
        notices.push(strictNote);
    }
    if (latestSimulationMeta && latestSimulationMeta.converged === false) {
        notices.push(latestSimulationMeta.reason || '当前时间步未收敛，界面已冻结上一收敛步读数。');
    }
    if (notices.length) {
        notices.push(conductionHint);
    }
    setModeNotice(notices.join(' '));
}

function setElementVisible(id, visible) {
    const element = document.getElementById(id);
    if (!element) return;
    element.style.display = visible ? '' : 'none';
}

function refreshExperimentModeUI() {
    const junior = isJuniorIdealMode();
    setElementVisible('btn-add-ac', !junior);
    setElementVisible('btn-add-pot', !junior);
    setElementVisible('btn-add-capacitor', !junior);
    setElementVisible('btn-add-inductor', !junior);
    setElementVisible('btn-add-diode', !junior);
    setElementVisible('btn-add-motor', !junior);
    const graphButton = document.getElementById('btn-show-ui-graph');
    if (graphButton) graphButton.style.display = junior ? 'none' : '';
    refreshModeNotice();
}

function isJuniorSupportedType(type) {
    return ['battery', 'switch', 'resistor', 'bulb', 'voltmeter', 'ammeter'].includes(type);
}

function getResultVoltage(result) {
    return result?.measurement?.terminalVoltage ?? result?.v ?? 0;
}

function getResultCurrent(result) {
    return result?.measurement?.branchCurrent ?? result?.i ?? 0;
}

function getMeterDisplayValue(result, isVoltmeter) {
    if (!result) return 0;
    if (typeof result?.measurement?.displayValue === 'number') return result.measurement.displayValue;
    return isVoltmeter ? getResultVoltage(result) : getResultCurrent(result);
}

// ==========================================
// 左侧示波区（电压/电流波形 + U-I 图像）
const scopesContainer = document.getElementById('scopes-container');
const scopeDataMap = new Map(); // 普通示波器 (V-t, I-t)
const viScopeMap = new Map();   // U-I 图像 (I-V)

// 1. 普通示波器（电压表/电流表）更新逻辑
function updateScopes(res, components) {
    if (!scopesContainer) return;
    const meters = components.filter(c => c.type === 'voltmeter' || c.type === 'ammeter');
    const activeIds = new Set(meters.map(c => c.id));

    // clean removed meters
    for (const [id, scope] of scopeDataMap) {
        if (!activeIds.has(id)) {
            scope.card.remove();
            scopeDataMap.delete(id);
        }
    }

    // 鏇存柊/鍒涘缓
    meters.forEach(m => {
        let scope = scopeDataMap.get(m.id);
        const isV = m.type === 'voltmeter';
        const color = isV ? '#0f0' : '#ff0';

        if (!scope) {
            const card = document.createElement('div');
            card.className = 'scope-card';
            card.innerHTML = `
                <div class="scope-header" style="color:${color}; border-bottom:1px solid #333;">
                    <span>${isV ? '电压表' : '电流表'} ${m.id}</span>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span class="val-disp">0.00</span>
                        <button class="collapse-btn">▾</button>
                    </div>
                </div>
                <div class="scope-content">
                    <canvas width="338" height="180"></canvas>
                </div>
            `;
            scopesContainer.appendChild(card);

            // 缁戝畾鎶樺彔浜嬩欢
            const header = card.querySelector('.scope-header');
            header.onclick = () => {
                card.classList.toggle('collapsed');
            };

            scope = {
                card,
                disp: card.querySelector('.val-disp'),
                ctx: card.querySelector('canvas').getContext('2d'),
                width: 338, height: 180, data: new Array(150).fill(0),
                color: color, maxVal: 1
            };
            scopeDataMap.set(m.id, scope);
        }

        const r = res.get(m.id);
        const val = getMeterDisplayValue(r, isV);

        scope.disp.innerText = `${val.toFixed(2)} ${isV?'V':'A'}`;
        scope.data.push(val); scope.data.shift();
        drawScope(scope);
    });
}

function drawScope(s) {
    const { ctx, width: w, height: h, data, color } = s;
    ctx.fillStyle = '#111'; ctx.fillRect(0,0,w,h);

    // 缃戞牸
    ctx.strokeStyle='#222'; ctx.lineWidth=1; ctx.beginPath();
    for(let x=0;x<w;x+=30){ctx.moveTo(x,0);ctx.lineTo(x,h);}
    for(let y=0;y<h;y+=30){ctx.moveTo(0,y);ctx.lineTo(w,y);}
    ctx.stroke();

    // 鑷姩閲忕▼
    let max = 0.1; for(let v of data) if(Math.abs(v)>max) max=Math.abs(v);
    s.maxVal = s.maxVal * 0.9 + max * 0.1;
    const scale = (h/2 - 20) / s.maxVal;

    // 零线
    ctx.strokeStyle='#444'; ctx.beginPath(); ctx.moveTo(0, h/2); ctx.lineTo(w, h/2); ctx.stroke();

    // 娉㈠舰
    ctx.strokeStyle=color; ctx.lineWidth=2; ctx.beginPath();
    for(let i=0; i<data.length; i++) {
        const x = (i/(data.length-1))*w;
        const y = h/2 - data[i]*scale;
        if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.stroke();
}

// 2. U-I 图像 (I-V Characteristic) 逻辑
function addVIScope(componentId) {
    if(!componentId || viScopeMap.has(componentId)) return;

    const c = sm.getComponent(componentId);
    if(!c) return;

    const card = document.createElement('div');
    card.className = 'scope-card vi-card';
    card.innerHTML = `
        <div class="scope-header">
            <span>U-I 图像: ${c.type} (${c.id})</span>
            <div style="display:flex; align-items:center; gap:8px;">
                <div class="scope-tools">
                    <button class="mini-btn btn-clear-trace">清除轨迹</button>
                    <button class="mini-btn btn-close-scope">关闭</button>
                </div>
                <button class="collapse-btn">▾</button>
            </div>
        </div>
        <div class="scope-content">
            <div style="position:absolute; top:5px; left:8px; font-size:10px; color:#aaa; pointer-events:none;">I (A)</div>
            <div style="position:absolute; bottom:5px; right:8px; font-size:10px; color:#aaa; pointer-events:none;">U (V)</div>
            <canvas width="338" height="180"></canvas>
        </div>
    `;
    scopesContainer.prepend(card);

    const scope = {
        id: componentId,
        card,
        ctx: card.querySelector('canvas').getContext('2d'),
        width: 338, height: 180,
        points: [],
        maxV: 1, maxI: 0.1
    };

    // 缁戝畾浜嬩欢
    const header = card.querySelector('.scope-header');
    header.onclick = (e) => {
        if (e.target.classList.contains('mini-btn')) return;
        card.classList.toggle('collapsed');
    };
    card.querySelector('.btn-close-scope').onclick = () => {
        viScopeMap.delete(componentId);
        card.remove();
    };
    card.querySelector('.btn-clear-trace').onclick = () => {
        scope.points = [];
        scope.maxV = 1; scope.maxI = 0.1;
    };

    viScopeMap.set(componentId, scope);
}

function updateVIScopes(res) {
    viScopeMap.forEach(scope => {
        const r = res.get(scope.id);
        if(!r) return;

        const v = getResultVoltage(r);
        const i = getResultCurrent(r);
        scope.points.push({v, i});
        if(scope.points.length > 2000) scope.points.shift();

        drawVIScope(scope, v, i);
    });
}
// U-I 图像绘制：强调可读性和动态量程体验
function drawVIScope(s, curV, curI) {
    const { ctx, width: w, height: h, points } = s;

    // 1. 深色背景，减少视觉疲劳
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0,0,w,h);

    // 2. 动态量程，预留 10% 边距
    const padding = 0.9;
    const absV = Math.abs(curV), absI = Math.abs(curI);
    if(absV > s.maxV * padding) s.maxV = absV / padding;
    if(absI > s.maxI * padding) s.maxI = absI / padding;

    // 最小量程保护
    s.maxV = Math.max(s.maxV, 0.1);
    s.maxI = Math.max(s.maxI, 0.01);

    // 3. 智能步长算法：1-2-5 规则
    const getSmartStep = (maxVal, targetSteps = 4) => {
        const rawStep = maxVal / targetSteps;
        const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
        const norm = rawStep / mag;
        let step;
        if (norm < 1.5) step = 1;
        else if (norm < 3.5) step = 2;
        else step = 5;
        return step * mag;
    };

    const stepV = getSmartStep(s.maxV, 4);
    const stepI = getSmartStep(s.maxI, 3);

    const cx = w/2;
    const cy = h/2;

    // 计算缩放比例，确保最大刻度仍在画布内
    // 向上取整到最近的步长倍数
    const rangeV = Math.ceil(s.maxV / stepV) * stepV;
    const rangeI = Math.ceil(s.maxI / stepI) * stepI;

    const scaleX = (w/2) / rangeV;
    const scaleY = (h/2) / rangeI;

    // 4. 绘制网格线和刻度
    ctx.font = '11px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const drawGrid = (isVert, step, scale, range) => {
        const steps = Math.round(range / step);
        for(let i = 1; i <= steps; i++) {
            const val = i * step;
            const pix = val * scale;

            // 绘制网格线
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1;
            ctx.beginPath();
            if(isVert) {
                // 竖线（U 轴刻度）
                if(cx + pix < w) { ctx.moveTo(cx + pix, 0); ctx.lineTo(cx + pix, h); }
                if(cx - pix > 0) { ctx.moveTo(cx - pix, 0); ctx.lineTo(cx - pix, h); }
            } else {
                // 横线（I 轴刻度）
                if(cy - pix > 0) { ctx.moveTo(0, cy - pix); ctx.lineTo(w, cy - pix); }
                if(cy + pix < h) { ctx.moveTo(0, cy + pix); ctx.lineTo(w, cy + pix); }
            }
            ctx.stroke();

            // 缁樺埗鍒诲害鏂囧瓧
            ctx.fillStyle = '#888';
            const fmt = (v) => Math.abs(v) < 10 && v % 1 !== 0 ? v.toFixed(step < 0.1 ? 2 : 1) : v.toFixed(0);

            if (isVert) {
                // U 杞存枃瀛?
                if(cx + pix < w-5) ctx.fillText(fmt(val), cx + pix, cy + 14);
                if(cx - pix > 5)   ctx.fillText(fmt(-val), cx - pix, cy + 14);
            } else {
                // I 杞存枃瀛楋紝闈犲乏鏄剧ず浠ラ伩鍏嶉伄鎸?
                ctx.textAlign = 'right';
                if(cy - pix > 10) ctx.fillText(fmt(val), cx - 6, cy - pix);
                if(cy + pix < h-10) ctx.fillText(fmt(-val), cx - 6, cy + pix);
                ctx.textAlign = 'center';
            }
        }
    };

    drawGrid(true, stepV, scaleX, rangeV);
    drawGrid(false, stepI, scaleY, rangeI);

    // 5. 绘制坐标轴并加粗高亮
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // 鍧愭爣杞存爣棰?
    ctx.fillStyle = '#aaa';
    ctx.textAlign = 'right';
    ctx.fillText('U(V)', w - 4, cy - 8);
    ctx.textAlign = 'left';
    ctx.fillText('I(A)', cx + 4, 8);

    // 6. 缁樺埗杞ㄨ抗
    if (points.length > 1) {
        ctx.strokeStyle = '#d6bcfa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        let first = true;
        for(let p of points) {
            const x = cx + p.v * scaleX;
            const y = cy - p.i * scaleY;
            if(first) { ctx.moveTo(x,y); first=false; }
            else ctx.lineTo(x,y);
        }
        ctx.stroke();
    }

    // 7. 绘制当前点并加上发光效果
    const curX = cx + curV * scaleX;
    const curY = cy - curI * scaleY;

    ctx.shadowBlur = 8;
    ctx.shadowColor = 'white';
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(curX, curY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 8. 右下角 HUD 实时读数
    const hudText = `U: ${curV.toFixed(2)}V   I: ${curI.toFixed(3)}A`;
    ctx.font = 'bold 12px monospace';
    const textWidth = ctx.measureText(hudText).width;

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(w - textWidth - 15, h - 25, textWidth + 10, 20);

    ctx.fillStyle = '#fff';
    ctx.textAlign = 'right';
    ctx.fillText(hudText, w - 10, h - 15);
}
// ==========================================
// 属性面板：U-I 伏安特性图
const viContainer = document.getElementById('vi-graph-container');
const viCanvas = document.getElementById('vi-canvas');
const viCtx = viCanvas ? viCanvas.getContext('2d') : null;
const btnClearVI = document.getElementById('btn-clear-vi');

let viState = {
    active: false,
    id: null,
    points: [], // {v, i}
    maxV: 1,
    maxI: 0.1
};

if(btnClearVI) {
    btnClearVI.onclick = () => {
        viState.points = [];
        viState.maxV = 1; viState.maxI = 0.1;
    };
}

function initVI(id) {
    viState.active = true;
    if(viState.id !== id) {
        viState.id = id;
        viState.points = [];
        viState.maxV = 1;
        viState.maxI = 0.1;
    }
    if(viContainer) viContainer.style.display = 'block';
}

function hideVI() {
    viState.active = false;
    viState.id = null;
    if(viContainer) viContainer.style.display = 'none';
}

function updateVIGraph(v, i) {
    if(!viState.active || !viCtx) return;

    viState.points.push({v, i});
    if(viState.points.length > 1000) viState.points.shift();

    // 复用上面的绘图逻辑，只构造一个临时 scope 对象
    const dummyScope = {
        ctx: viCtx,
        width: viCanvas.width,
        height: viCanvas.height,
        points: viState.points,
        maxV: viState.maxV,
        maxI: viState.maxI
    };

    // 调用统一的绘图函数
    drawVIScope(dummyScope, v, i);

    // 更新量程状态
    viState.maxV = dummyScope.maxV;
    viState.maxI = dummyScope.maxI;
}

// --- 鍩虹浜や簰 ---
function bindClick(id, h) { const b=document.getElementById(id); if(b) b.onclick=h; }
function add(t) { const cx=(window.innerWidth-260)/2, cy=window.innerHeight/2; sm.addComponent(t, cx+(Math.random()-.5)*50, cy+(Math.random()-.5)*50); }

bindClick('btn-add-battery', ()=>add('battery'));
bindClick('btn-add-ac', ()=>add('ac_source'));
bindClick('btn-add-switch', ()=>add('switch'));
bindClick('btn-add-resistor', ()=>add('resistor'));
bindClick('btn-add-pot', ()=>add('potentiometer'));
bindClick('btn-add-bulb', ()=>add('bulb'));
bindClick('btn-add-motor', ()=>add('motor'));
bindClick('btn-add-voltmeter', ()=>add('voltmeter'));
bindClick('btn-add-ammeter', ()=>add('ammeter'));
bindClick('btn-add-capacitor', ()=>add('capacitor'));
bindClick('btn-add-diode', ()=>add('diode'));
bindClick('btn-add-inductor', ()=>add('inductor'));

bindClick('btn-rotate', ()=>sm.rotateSelected());
bindClick('btn-delete', ()=>sm.deleteSelected());
bindClick('btn-clear', ()=>{if(confirm('确定清空当前场景吗？'))sm.clearAll();});
bindClick('btn-undo', ()=>sm.undo());
bindClick('btn-redo', ()=>sm.redo());
bindClick('btn-export-img', ()=>{
    try {
        const result = view2d.exportImage();
        setOcrStatus('题图版SVG已导出', '已下载题图版 SVG。', result?.warnings || [], true);
        hideOcrStatus(2200);
    } catch (error) {
        console.error(error);
        setOcrStatus('导出失败', error.message || '题图版 SVG 生成失败。', [], true);
        alert(`导出失败：${error.message || '题图版 SVG 生成失败。'}`);
    }
});
bindClick('btn-save-json', ()=>{
    const blob = new Blob([sm.getExportData()], {type:'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `circuit.json`; a.click();
});
bindClick('btn-save-svg', ()=>{
    try {
        view2d.exportSvg();
        setOcrStatus('场景 SVG 已导出', '已下载可回导的结构化 SVG。', [], true);
        hideOcrStatus(1800);
    } catch (error) {
        console.error(error);
        setOcrStatus('导出失败', error.message || '场景 SVG 导出失败。', [], true);
        alert(`导出失败：${error.message || '场景 SVG 导出失败。'}`);
    }
});
bindClick('btn-save-netlist', ()=>{
    const blob = new Blob([sm.getNetlistExportData()], {type:'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `circuit.netlist.json`; a.click();
});
const fin = document.getElementById('file-input');
if (fin) fin.accept = '.json,.svg,.png,.jpg,.jpeg,.bmp,.webp';
bindClick('btn-load-json', ()=>{
    if (!fin) return;
    fin.accept = '.json,.svg';
    fin.click();
});
bindClick('btn-load-image', ()=>{
    if (!fin) return;
    fin.accept = '.png,.jpg,.jpeg,.bmp,.webp';
    fin.click();
});
if(fin) fin.onchange = async (e) => {
    const f = e.target.files[0];
    fin.value = '';
    if (!f) return;
    try {
        const name = f.name.toLowerCase();
        const isSvg = name.endsWith('.svg') || f.type === 'image/svg+xml';
        const isRaster = /\.(png|jpg|jpeg|bmp|webp)$/i.test(name) || (f.type.startsWith('image/') && f.type !== 'image/svg+xml');
        if (!isSvg && !isRaster) {
            sm.loadFromData(await f.text());
            sm.setSimulationBlocked(null);
            lastImportStatus = {
                status: 'success',
                source: 'json',
                simulationSource: sm.getSimulationSource(),
                topologyStatus: 'reliable',
                simulationBlockedReason: sm.getSimulationBlockedReason(),
                components: sm.state.components.length,
                wires: sm.state.wires.length,
                warnings: []
            };
            setOcrStatus('\u573a\u666f\u5df2\u52a0\u8f7d', 'JSON \u573a\u666f\u5bfc\u5165\u5b8c\u6210');
            hideOcrStatus(1800);
            return;
        }

        const importTitle = isRaster ? '图片识别' : 'SVG导入';
        setOcrStatus(importTitle, isRaster ? '正在上传图片并调用视觉 AI...' : '正在解析 SVG 结构...', [], true);
        const result = await loadCircuitFromImage(f, {
            onProgress: ({ message }) => setOcrStatus(importTitle, message, [], true)
        });
        const topologyStatus = result.topologyStatus || 'reliable';
        if (result.netlist && topologyStatus !== 'unreliable') {
            sm.loadFromNetlist(result.netlist, result.scene || result.state, { simulationBlockedReason: null });
        } else {
            sm.loadFromData(result.state);
        }
        sm.setSimulationBlocked(topologyStatus === 'unreliable' ? '线网未确认，已禁用仿真' : null);
        lastImportStatus = {
            status: 'success',
            source: result.source || (isRaster ? 'vision-ai' : 'svg'),
            simulationSource: sm.getSimulationSource(),
            topologyStatus,
            simulationBlockedReason: sm.getSimulationBlockedReason(),
            components: result.state.components.length,
            wires: result.state.wires.length,
            netlist: result.netlist || null,
            warnings: result.warnings || [],
            state: result.state,
            debug: result.debug || null
        };
        const connectionSummary = isRaster
            ? `视觉识别完成：${result.state.components.length} 个元件，${result.state.wires.length} 条导线，状态 ${topologyStatus}`
            : `已加载 ${result.state.components.length} 个元件，${result.state.wires.length} 条导线`;
        setOcrStatus(
            isRaster ? '图片识别完成' : 'SVG已加载',
            connectionSummary,
            result.warnings || [],
            true
        );
    } catch (error) {
        console.error(error);
        lastImportStatus = {
            status: 'error',
            message: error.message || '\u65e0\u6cd5\u8bc6\u522b\u8be5\u6587\u4ef6'
        };
        setOcrStatus('\u5bfc\u5165\u5931\u8d25', error.message || '\u65e0\u6cd5\u8bc6\u522b\u8be5\u6587\u4ef6', [], true);
        alert(`\u52a0\u8f7d\u5931\u8d25\uff1a${error.message || '\u65e0\u6cd5\u8bc6\u522b\u8be5\u6587\u4ef6'}`);
    }
};

const btnDark = document.getElementById('btn-dark-mode');
let isDarkMode = false;
if(btnDark) btnDark.onclick = () => {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);
    view2d.setDarkMode(isDarkMode);
    setButtonContent('btn-dark-mode', isDarkMode ? '日间' : '夜间', isDarkMode ? 'sun' : 'moon');
    btnDark.style.color = isDarkMode ? '#ff9f43' : '#ffd43b';
    btnDark.style.background = isDarkMode ? '#e0e0e0' : '#343a40';
};

const btnJuniorMode = document.getElementById('btn-junior-mode');
function syncJuniorModeButton() {
    setButtonContent('btn-junior-mode', isJuniorIdealMode() ? '退出初中模式' : '初中模式', 'school');
    if (btnJuniorMode) {
        btnJuniorMode.style.background = isJuniorIdealMode() ? '#ffe6a6' : '#fff4d8';
        btnJuniorMode.style.color = isJuniorIdealMode() ? '#7a4a00' : '#8a5d00';
    }
}
if (btnJuniorMode) {
    syncJuniorModeButton();
    btnJuniorMode.onclick = () => {
        const nextMode = isJuniorIdealMode() ? 'standard' : 'junior_ideal';
        if (sm.setExperimentMode(nextMode)) {
            currentExperimentMode = sm.getExperimentMode();
            syncJuniorModeButton();
            refreshExperimentModeUI();
            const selectedComponent = sm.selectedId ? sm.getComponent(sm.selectedId) : null;
            if (selectedComponent) {
                sm.notify('COMPONENT_PROPS_READY', selectedComponent);
            }
        }
    };
}
refreshExperimentModeUI();

const btnWire = document.getElementById('btn-wire-mode');
if(btnWire) {
    let mode = false;
    btnWire.onclick = () => {
        mode = !mode; view2d.setWireMode(mode);
        setButtonContent('btn-wire-mode', mode ? '连线中' : '连线', mode ? 'wireActive' : 'wire');
        btnWire.style.background = mode ? '#ffeb3b' : '';
    };
}

const btnPotentials = document.getElementById('btn-toggle-potentials');
let potentialsVisible = false;
function setPotentialVisibility(visible) {
    potentialsVisible = !!visible;
    view2d.setPotentialLabelsVisible(potentialsVisible);
    syncPotentialButton();
    refreshModeNotice();
}
function bindInstantButton(button, handler) {
    if (!button || typeof handler !== 'function') return;
    let lastTriggerTs = -Infinity;
    const trigger = (event) => {
        const now = performance.now();
        if (now - lastTriggerTs < 220) return;
        lastTriggerTs = now;
        if (event?.preventDefault) event.preventDefault();
        handler();
    };
    button.style.touchAction = 'manipulation';
    button.addEventListener('pointerup', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        trigger(event);
    });
    button.addEventListener('click', trigger);
}
function syncPotentialButton() {
    setButtonContent('btn-toggle-potentials', potentialsVisible ? '隐藏电势' : '节点电势', 'nodes');
    if (btnPotentials) {
        const strictReference = Boolean(latestSimulationMeta?.strictMeasurementMode);
        btnPotentials.style.background = potentialsVisible ? '#dceeff' : '#eef6ff';
        btnPotentials.style.color = potentialsVisible ? '#0b4f94' : '#1d5fa7';
        btnPotentials.disabled = false;
        btnPotentials.title = strictReference ? '当前显示的是数值求解得到的节点电势，仅供参考。' : '';
    }
}
if (btnPotentials) {
    syncPotentialButton();
    bindInstantButton(btnPotentials, () => {
        setPotentialVisibility(!potentialsVisible);
    });
}

// 属性面板
const p_panel=document.getElementById('properties-panel');
const p_id=document.getElementById('prop-id'), p_val=document.getElementById('prop-value'), p_unit=document.getElementById('prop-unit');
const p_lbl=document.getElementById('label-value'), p_sim=document.getElementById('sim-result-display');
const btn_ui_graph = document.getElementById('btn-show-ui-graph');

const div_freq=document.getElementById('row-freq'), p_freq=document.getElementById('prop-freq');
const div_mot=document.getElementById('motor-specific'), p_mv=document.getElementById('motor-v'), p_mp=document.getElementById('motor-p');
const p_mv_label=document.getElementById('motor-v-label'), p_mp_label=document.getElementById('motor-p-label');
const div_ind=document.getElementById('inductor-specific'), p_ir=document.getElementById('inductor-r');
const div_bat=document.getElementById('battery-specific'), p_bv=document.getElementById('bat-v'), p_br=document.getElementById('bat-r');
const div_meter=document.getElementById('meter-specific'), p_mr=document.getElementById('meter-r'), p_mr_label=document.getElementById('meter-r-label');
const div_pot=document.getElementById('pot-specific'), p_slider=document.getElementById('prop-pot-slider');
const p_slider_num = document.getElementById('pot-percent-num');
const UI_UPDATE_INTERVAL_MS = 50;
let lastUiUpdateTs = 0;

sm.subscribe((type, d) => {
    if (type === 'STATE_RESTORED' || type === 'COMPONENT_ADDED' || type === 'COMPONENT_DELETED') {
        refreshModeNotice();
    }
    if(type === 'SIMULATION_UPDATE') {
        latestSimulationMeta = d.meta ? { ...d.meta } : null;
        syncPotentialButton();
        refreshModeNotice();

        const now = performance.now();
        if (now - lastUiUpdateTs < UI_UPDATE_INTERVAL_MS) return;
        lastUiUpdateTs = now;

        updateScopes(d, sm.state.components);
        updateVIScopes(d);

        if(sm.selectedId && p_panel && p_panel.style.display==='block') {
            const r = d.get(sm.selectedId);
            const comp = sm.getComponent(sm.selectedId);
            if(r && comp) {
                if (isJuniorIdealMode() && !isJuniorSupportedType(comp.type)) {
                    if (p_sim) p_sim.innerText = '初中模式下该元件超出范围，保留显示并继续按原模型仿真。';
                    return;
                }
                const voltage = getResultVoltage(r);
                const current = getResultCurrent(r);
                let info = `U: ${voltage.toFixed(2)}V | I: ${current.toFixed(3)}A`;

                // 灯泡和滑动变阻器额外显示实时电阻
                if (comp.type === 'bulb' && comp.simState) {
                    const bulbResistance = isJuniorIdealMode()
                        ? ((parseFloat(comp.properties.ratedV) || 3) ** 2) / (parseFloat(comp.properties.ratedP) || 1.8)
                        : comp.simState.R;
                    info = `U: ${voltage.toFixed(2)}V | I: ${current.toFixed(3)}A | R: ${bulbResistance.toFixed(2)}Ω`;
                } else if (comp.type === 'potentiometer') {
                    info += ` | R: ${comp.properties.currentRes.toFixed(2)}Ω`;
                }
                if (d.meta?.converged === false) {
                    info += ` | 状态: 已冻结上一收敛步`;
                }

                if(p_sim) p_sim.innerText = info;
                updateVIGraph(voltage, current);
            }
        }
    }
    else if(type === 'EXPERIMENT_MODE_CHANGED') {
        currentExperimentMode = d.mode;
        syncJuniorModeButton();
        refreshExperimentModeUI();
    }
    else if(type === 'COMPONENT_PROPS_READY') {
        if(p_panel) p_panel.style.display='block';
        if(p_id) p_id.value=d.id;

        initVI(d.id);

        const rowC = document.getElementById('row-common');
        if(rowC) rowC.style.display='block';
        if(div_freq) div_freq.style.display='none';
        if(div_mot) div_mot.style.display='none';
        if(div_ind) div_ind.style.display='none';
        if(div_bat) div_bat.style.display='none';
        if(div_meter) div_meter.style.display='none';
        if(div_pot) div_pot.style.display='none';

        if (btn_ui_graph) {
            btn_ui_graph.style.display = isJuniorIdealMode() ? 'none' : '';
        }

        if (isJuniorIdealMode() && !isJuniorSupportedType(d.type)) {
            if (rowC) rowC.style.display = 'none';
            if (p_sim) p_sim.innerText = '初中模式下该元件超出范围，保留显示并继续按原模型仿真。';
            return;
        }

        if(isJuniorIdealMode() && d.type === 'battery') {
            p_lbl.innerText='电源电压 (V)';
            p_val.value=d.properties.value;
            p_unit.innerText='V';
            p_val.disabled = false;
        } else if(isJuniorIdealMode() && d.type === 'bulb') {
            const eqR = ((parseFloat(d.properties.ratedV) || 3) ** 2) / (parseFloat(d.properties.ratedP) || 1.8);
            p_lbl.innerText='等效电阻 (Ω)';
            p_val.value=eqR.toFixed(2);
            p_unit.innerText='Ω';
            p_val.disabled = true;
        } else if(isJuniorIdealMode() && (d.type === 'voltmeter' || d.type === 'ammeter')) {
            if(rowC) rowC.style.display='none';
            if(p_sim) p_sim.innerText = d.type === 'voltmeter' ? '初中模式下按理想电压表处理。' : '初中模式下按理想电流表处理。';
            if(btn_ui_graph) btn_ui_graph.onclick = () => addVIScope(d.id);
            return;
        } else if(d.type==='voltmeter' || d.type==='ammeter') {
            if(rowC) rowC.style.display='none';
            if(div_meter) {
                div_meter.style.display='block';
                p_mr.value = d.properties.internalResistance ?? (d.type === 'voltmeter' ? 1000000 : 0.01);
                if (p_mr_label) p_mr_label.innerText = d.type === 'voltmeter' ? '电压表内阻 (Ω)' : '电流表内阻 (Ω)';
            }
        } else if(d.type==='motor') {
            if(rowC) rowC.style.display='none';
            if(div_mot) {
                div_mot.style.display='block';
                p_mv.value=d.properties.ratedV;
                p_mp.value=d.properties.ratedP;
                if (p_mv_label) p_mv_label.innerText = '额定电压 (V)';
                if (p_mp_label) p_mp_label.innerText = '额定功率 (W)';
            }
        } else if(d.type==='bulb') {
            if(rowC) rowC.style.display='none';
            if(div_mot) {
                div_mot.style.display='block';
                p_mv.value = d.properties.ratedV;
                p_mp.value = d.properties.ratedP;
                if (p_mv_label) p_mv_label.innerText = '灯泡额定电压 (V)';
                if (p_mp_label) p_mp_label.innerText = '灯泡额定功率 (W)';
            }
        } else if(d.type==='battery') {
            if(rowC) rowC.style.display='none';
            if(div_bat) { div_bat.style.display='block'; p_bv.value=d.properties.value; p_br.value=d.properties.resistance||0; }
        } else if(d.type==='ac_source') {
            p_lbl.innerText='峰值电压 (V)'; p_val.value=d.properties.value; p_unit.innerText='V';
            if(div_freq) { div_freq.style.display='block'; p_freq.value=d.properties.freq; }
        } else if(d.type==='inductor') {
            p_lbl.innerText='电感 (H)'; p_val.value=d.properties.value; p_unit.innerText='H';
            if(div_ind) { div_ind.style.display='block'; p_ir.value=d.properties.resistance; }
        } else if(d.type==='potentiometer') {
            p_lbl.innerText='最大阻值 (Ω)'; p_val.value=d.properties.value; p_unit.innerText='Ω';
            if(div_pot) {
                div_pot.style.display='block';
                const percent = d.properties.percent * 100;
                p_slider.value = percent;
                if (p_slider_num) {
                    p_slider_num.innerText = percent.toFixed(2);
                }
            }
        } else {
            p_val.value=d.properties.value; p_unit.innerText=d.properties.unit||'';
            p_val.disabled=(d.type==='switch'||d.type==='diode'||d.type==='bulb');
            if(d.type==='capacitor') p_lbl.innerText='电容 (μF)';
            else p_lbl.innerText='数值';
        }
        if(p_sim) p_sim.innerText='';

        if(btn_ui_graph) {
            btn_ui_graph.onclick = () => addVIScope(d.id);
        }
    }
    else if(type === 'OBJECT_SELECTED' && !d.id) {
        if(p_panel) p_panel.style.display='none';
        hideVI();
    }
});

// 属性绑定
if(p_freq) p_freq.onchange = e => sm.selectedId && sm.updateComponentProps(sm.selectedId, {freq:parseFloat(e.target.value)});
if(p_ir) p_ir.onchange = e => sm.selectedId && sm.updateComponentProps(sm.selectedId, {resistance:parseFloat(e.target.value)});
if(p_mr) p_mr.onchange = e => sm.selectedId && sm.updateComponentProps(sm.selectedId, {internalResistance:Math.max(parseFloat(e.target.value) || 0, 0)});
if(p_val) p_val.onchange = e => sm.selectedId && sm.updateComponentProperty(sm.selectedId, e.target.value);

const updM = () => {
    const comp = sm.getComponent(sm.selectedId);
    if(comp && (comp.type === 'motor' || comp.type === 'bulb')) {
        sm.updateComponentProps(sm.selectedId, {ratedV:parseFloat(p_mv.value), ratedP:parseFloat(p_mp.value)});
    }
};
if(p_mv) p_mv.onchange=updM; if(p_mp) p_mp.onchange=updM;

// 电池
const updB = () => sm.selectedId && sm.updateComponentProps(sm.selectedId, {value:parseFloat(p_bv.value), resistance:parseFloat(p_br.value)});
if(p_bv) p_bv.onchange=updB; if(p_br) p_br.onchange=updB;

if(p_slider) {
    p_slider.oninput = (e) => {
        if(sm.selectedId) {
            const val = e.target.value;

            if (p_slider_num) {
                p_slider_num.innerText = parseFloat(val).toFixed(2);
            }

            sm.updatePotentiometer(sm.selectedId, val / 100);
        }
    };
}

document.addEventListener('keydown', e => {
    if(e.target.tagName==='INPUT') return;
    if(e.key==='Delete'||e.key==='Backspace') sm.deleteSelected();
    if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();sm.undo();}
    if((e.ctrlKey||e.metaKey)&&e.key==='y'){e.preventDefault();sm.redo();}
    if(e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPotentialVisibility(!potentialsVisible);
    }
});

function tryLockLandscapeOnce() {
    document.removeEventListener('touchstart', tryLockLandscapeOnce);
    document.removeEventListener('click', tryLockLandscapeOnce);
    if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.lock === 'function') {
        screen.orientation.lock('landscape').catch(() => {});
    }
}
document.addEventListener('touchstart', tryLockLandscapeOnce, { once: true, passive: true });
document.addEventListener('click', tryLockLandscapeOnce, { once: true });






