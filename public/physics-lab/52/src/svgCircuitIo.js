const SVG_NS = 'http://www.w3.org/2000/svg';
const EXPORT_VERSION = 'electric-circuit-svg-v1';
const COMPONENT_STROKE = '#111';
const WIRE_STROKE = '#111';

function escapeXml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function encodeBase64Utf8(text) {
    return btoa(unescape(encodeURIComponent(text)));
}

function decodeBase64Utf8(text) {
    return decodeURIComponent(escape(atob(text)));
}

function getRotation(comp) {
    return comp.properties?.rotation || 0;
}

function getPins(comp) {
    const rot = getRotation(comp);
    const rad = (rot * Math.PI) / 180;
    const cos = Math.round(Math.cos(rad));
    const sin = Math.round(Math.sin(rad));

    const pins = [
        { x: comp.x + (-40 * cos), y: comp.y + (-40 * sin) },
        { x: comp.x + (40 * cos), y: comp.y + (40 * sin) }
    ];

    if (comp.type === 'potentiometer') {
        pins.push({ x: comp.x + (40 * sin), y: comp.y + (-40 * cos) });
    }

    return pins;
}

function getBounds(state) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    const include = (x, y) => {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
    };

    state.components.forEach((comp) => {
        include(comp.x - 60, comp.y - 60);
        include(comp.x + 60, comp.y + 60);
        getPins(comp).forEach((pin) => include(pin.x, pin.y));
    });

    state.wires.forEach((wire) => {
        include(wire.points[0], wire.points[1]);
        include(wire.points[2], wire.points[3]);
    });

    if (!Number.isFinite(minX)) {
        minX = 0;
        minY = 0;
        maxX = 800;
        maxY = 600;
    }

    const padding = 40;
    return {
        minX: minX - padding,
        minY: minY - padding,
        width: Math.max(200, maxX - minX + padding * 2),
        height: Math.max(200, maxY - minY + padding * 2)
    };
}

function groupAttrs(comp, options = {}) {
    const { useHint = false } = options;
    const props = encodeBase64Utf8(JSON.stringify(comp.properties || {}));
    return [
        `class="circuit-component ${comp.type}"`,
        useHint
            ? `data-component-hint="${escapeXml(comp.type)}"`
            : `data-component-type="${escapeXml(comp.type)}"`,
        `data-component-id="${escapeXml(comp.id)}"`,
        `data-x="${comp.x}"`,
        `data-y="${comp.y}"`,
        `data-rotation="${getRotation(comp)}"`,
        `data-properties="${escapeXml(props)}"`,
        `transform="translate(${comp.x} ${comp.y}) rotate(${getRotation(comp)})"`
    ].join(' ');
}

function renderCommonLeadLines() {
    return '<line x1="-40" y1="0" x2="-15" y2="0" /><line x1="15" y1="0" x2="40" y2="0" />';
}

function renderComponentShape(comp) {
    switch (comp.type) {
        case 'resistor':
            return `${renderCommonLeadLines()}<rect x="-15" y="-6" width="30" height="12" fill="none" />`;
        case 'potentiometer': {
            const pct = Math.max(0.001, Math.min(0.999, comp.properties?.percent ?? 0.5));
            const arrowX = -15 + (30 * pct);
            return [
                renderCommonLeadLines(),
                '<rect x="-15" y="-6" width="30" height="12" fill="none" />',
                `<line x1="${arrowX}" y1="-20" x2="${arrowX}" y2="-8" />`,
                `<line x1="${arrowX}" y1="-8" x2="${arrowX - 3}" y2="-12" />`,
                `<line x1="${arrowX}" y1="-8" x2="${arrowX + 3}" y2="-12" />`,
                `<line x1="${arrowX}" y1="-20" x2="0" y2="-40" />`,
                '<circle cx="0" cy="-40" r="3.5" fill="#111" stroke="none" />'
            ].join('');
        }
        case 'battery':
            return '<line x1="-40" y1="0" x2="-5" y2="0" /><line x1="-5" y1="-15" x2="-5" y2="15" /><line x1="5" y1="-8" x2="5" y2="8" /><line x1="5" y1="0" x2="40" y2="0" />';
        case 'ac_source':
            return '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="0" cy="0" r="15" fill="none" /><path d="M -8 2 Q -4 -6 0 0 Q 4 6 8 -2" fill="none" /><line x1="15" y1="0" x2="40" y2="0" />';
        case 'switch':
            return comp.properties?.isOpen
                ? '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="-15" cy="0" r="2" fill="#111" /><line x1="-15" y1="0" x2="10" y2="-15" /><circle cx="15" cy="0" r="2" fill="#111" /><line x1="15" y1="0" x2="40" y2="0" />'
                : '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="-15" cy="0" r="2" fill="#111" /><line x1="-15" y1="0" x2="15" y2="0" /><circle cx="15" cy="0" r="2" fill="#111" /><line x1="15" y1="0" x2="40" y2="0" />';
        case 'bulb':
            return '<line x1="-40" y1="0" x2="-10" y2="0" /><circle cx="0" cy="0" r="10" fill="none" /><line x1="-7" y1="-7" x2="7" y2="7" /><line x1="7" y1="-7" x2="-7" y2="7" /><line x1="10" y1="0" x2="40" y2="0" />';
        case 'diode':
            return '<line x1="-40" y1="0" x2="-10" y2="0" /><path d="M -10 -10 L 10 0 L -10 10 Z" fill="none" /><line x1="10" y1="-10" x2="10" y2="10" /><line x1="10" y1="0" x2="40" y2="0" />';
        case 'inductor':
            return '<line x1="-40" y1="0" x2="-20" y2="0" /><path d="M -20 0 A 5 5 0 0 1 -10 0 A 5 5 0 0 1 0 0 A 5 5 0 0 1 10 0 A 5 5 0 0 1 20 0" fill="none" /><line x1="20" y1="0" x2="40" y2="0" />';
        case 'motor':
            return '<line x1="-40" y1="0" x2="-16" y2="0" /><line x1="16" y1="0" x2="40" y2="0" /><circle cx="0" cy="0" r="15" fill="none" /><text x="0" y="6" text-anchor="middle" font-size="18" font-weight="700">M</text>';
        case 'voltmeter':
            return '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="0" cy="0" r="15" fill="none" /><line x1="15" y1="0" x2="40" y2="0" /><text x="0" y="5" text-anchor="middle" font-size="14" font-weight="700">V</text>';
        case 'ammeter':
            return '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="0" cy="0" r="15" fill="none" /><line x1="15" y1="0" x2="40" y2="0" /><text x="0" y="5" text-anchor="middle" font-size="14" font-weight="700">A</text>';
        case 'capacitor':
            return '<line x1="-40" y1="0" x2="-5" y2="0" /><line x1="-5" y1="-10" x2="-5" y2="10" /><line x1="5" y1="-10" x2="5" y2="10" /><line x1="5" y1="0" x2="40" y2="0" />';
        default:
            return '<rect x="-18" y="-12" width="36" height="24" fill="none" />';
    }
}

function renderPinMarkers(comp) {
    const pins = [
        '<circle cx="-40" cy="0" r="2.5" fill="#111" stroke="none" />',
        '<circle cx="40" cy="0" r="2.5" fill="#111" stroke="none" />'
    ];
    if (comp.type === 'potentiometer') {
        pins.push('<circle cx="0" cy="-40" r="2.5" fill="#111" stroke="none" />');
    }
    return pins.join('');
}

function componentToSvg(comp, options = {}) {
    return `<g ${groupAttrs(comp, options)}>${renderComponentShape(comp)}${renderPinMarkers(comp)}</g>`;
}

function wireToSvg(wire) {
    const [x1, y1, x2, y2] = wire.points;
    return `<line class="circuit-wire" data-wire-id="${escapeXml(wire.id)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
}

function cloneExportableState(state) {
    return {
        experimentMode: state.experimentMode || 'standard',
        components: state.components.map((comp) => ({
            id: comp.id,
            type: comp.type,
            x: comp.x,
            y: comp.y,
            properties: { ...comp.properties }
        })),
        wires: state.wires.map((wire) => ({
            id: wire.id,
            points: [...wire.points]
        })),
        nextId: state.nextId
    };
}

function buildStateWithNextId(components, wires, extra = {}) {
    let maxId = 0;
    [...components, ...wires].forEach((item) => {
        const parts = String(item.id || '').split('_');
        const num = Number(parts[1]);
        if (Number.isFinite(num)) {
            maxId = Math.max(maxId, num);
        }
    });
    return { ...extra, components, wires, nextId: maxId + 1, experimentMode: extra.experimentMode || 'standard' };
}

export function exportCircuitSvg(state) {
    return exportStructuredCircuitSvg(state, { includeMetadata: true, format: EXPORT_VERSION });
}

export function exportStructuredCircuitSvg(state, options = {}) {
    const { includeMetadata = false, format = EXPORT_VERSION, useHint = false } = options;
    const cleanState = cloneExportableState(state);
    const bounds = getBounds(cleanState);
    const viewBox = `${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`;
    const metadata = includeMetadata ? encodeBase64Utf8(JSON.stringify(cleanState)) : '';

    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        `<svg xmlns="${SVG_NS}" viewBox="${viewBox}" width="${Math.round(bounds.width)}" height="${Math.round(bounds.height)}" data-format="${format}">`,
        includeMetadata ? `<metadata id="circuit-scene" data-format="${format}">${metadata}</metadata>` : '',
        '<rect width="100%" height="100%" fill="#fff" />',
        '<g id="circuit-export" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" stroke="#111">',
        cleanState.wires.map(wireToSvg).join(''),
        cleanState.components.map((comp) => componentToSvg(comp, { useHint })).join(''),
        '</g>',
        '</svg>'
    ].join('');
}

function parseNumber(value, fallback = 0) {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
}

function parsePropsAttr(value) {
    if (!value) return {};
    try {
        return JSON.parse(decodeBase64Utf8(value));
    } catch {
        return {};
    }
}

function parseSceneMetadata(doc) {
    const meta = doc.querySelector('metadata#circuit-scene');
    if (!meta || !meta.textContent) return null;
    try {
        const parsed = JSON.parse(decodeBase64Utf8(meta.textContent.trim()));
        if (parsed && Array.isArray(parsed.components) && Array.isArray(parsed.wires)) {
            return buildStateWithNextId(parsed.components, parsed.wires, { experimentMode: parsed.experimentMode || 'standard' });
        }
    } catch {
        return null;
    }
    return null;
}

function parseStructuredGroups(doc) {
    const groups = [...doc.querySelectorAll('g[data-component-type], g[data-component-hint]')];
    const components = groups.map((group, index) => ({
        id: group.getAttribute('data-component-id') || `comp_${index + 1}`,
        type: group.getAttribute('data-component-type') || group.getAttribute('data-component-hint') || inferTypeFromGroup(group),
        x: parseNumber(group.getAttribute('data-x')),
        y: parseNumber(group.getAttribute('data-y')),
        properties: {
            rotation: parseNumber(group.getAttribute('data-rotation')),
            ...parsePropsAttr(group.getAttribute('data-properties'))
        }
    })).filter((comp) => comp.type);

    const wires = [...doc.querySelectorAll('line.circuit-wire, line[data-wire-id], line[data-wire-role="circuit-wire"]')].map((line, index) => ({
        id: line.getAttribute('data-wire-id') || `wire_${index + 1}`,
        points: [
            parseNumber(line.getAttribute('x1')),
            parseNumber(line.getAttribute('y1')),
            parseNumber(line.getAttribute('x2')),
            parseNumber(line.getAttribute('y2'))
        ]
    }));

    if (!components.length) return null;
    return buildStateWithNextId(components, wires);
}

function getTranslateFromTransform(transform) {
    const match = /translate\(([-\d.]+)[ ,]([-\d.]+)\)/.exec(transform || '');
    if (!match) return null;
    return { x: parseNumber(match[1]), y: parseNumber(match[2]) };
}

function getRotationFromTransform(transform) {
    const match = /rotate\(([-\d.]+)/.exec(transform || '');
    if (!match) return 0;
    const rotation = parseNumber(match[1], 0);
    const normalized = ((rotation % 360) + 360) % 360;
    return normalized;
}

function inferTypeFromGroup(group) {
    const className = group.getAttribute('class') || '';
    const classType = [
        'battery',
        'ac_source',
        'switch',
        'resistor',
        'potentiometer',
        'bulb',
        'motor',
        'voltmeter',
        'ammeter',
        'capacitor',
        'diode',
        'inductor'
    ].find((type) => className.split(/\s+/).includes(type));
    if (classType) return classType;

    const text = [...group.querySelectorAll('text')].map((node) => node.textContent.trim()).join(' ');
    const circles = group.querySelectorAll('circle').length;
    const rects = group.querySelectorAll('rect').length;
    const paths = group.querySelectorAll('path').length;
    const lines = group.querySelectorAll('line').length;

    if (/\bA\b/.test(text) && circles >= 1) return 'ammeter';
    if (/\bV\b/.test(text) && circles >= 1) return 'voltmeter';
    if (/\bM\b/.test(text) && circles >= 1) return 'motor';
    if (circles >= 1 && lines >= 4) return 'bulb';
    if (rects >= 1 && circles >= 3) return 'potentiometer';
    if (rects >= 1) return 'resistor';
    if (paths >= 1 && circles >= 1) return 'ac_source';
    if (paths >= 1 && lines >= 3) return 'diode';
    if (paths >= 1) return 'inductor';
    if (lines >= 4) return 'capacitor';
    return null;
}

function parseHeuristicGroups(doc) {
    const groups = [...doc.querySelectorAll('g')].filter((group) => !group.hasAttribute('data-component-type'));
    const components = [];

    groups.forEach((group) => {
        const rawTransform = group.getAttribute('transform');
        const transform = getTranslateFromTransform(rawTransform);
        if (!transform) return;
        const type = inferTypeFromGroup(group);
        if (!type) return;
        const properties = { rotation: getRotationFromTransform(rawTransform) };
        if (type === 'battery') properties.value = 3;
        if (type === 'ac_source') {
            properties.value = 10;
            properties.unit = 'V';
            properties.freq = 50;
        }
        if (type === 'resistor') {
            properties.value = 10;
            properties.unit = 'Ω';
        }
        if (type === 'potentiometer') {
            properties.value = 20;
            properties.unit = 'Ω';
            properties.percent = 0.5;
            properties.currentRes = 10;
        }
        if (type === 'capacitor') {
            properties.value = 100;
            properties.unit = 'μF';
        }
        if (type === 'inductor') {
            properties.value = 50;
            properties.unit = 'mH';
            properties.resistance = 1;
        }
        if (type === 'voltmeter') {
            properties.value = 0;
            properties.unit = 'V';
            properties.internalResistance = 1000000;
        }
        if (type === 'ammeter') {
            properties.value = 0;
            properties.unit = 'A';
            properties.internalResistance = 0.01;
        }
        if (type === 'diode') {
            properties.value = 0;
            properties.unit = '';
        }
        if (type === 'motor') {
            properties.value = 0;
            properties.unit = 'W';
            properties.ratedV = 3;
            properties.ratedP = 1;
        }
        if (type === 'bulb') {
            properties.value = 3;
            properties.unit = 'V';
            properties.ratedV = 3;
            properties.ratedP = 1.8;
        }

        components.push({
            id: `comp_${components.length + 1}`,
            type,
            x: transform.x,
            y: transform.y,
            properties
        });
    });

    if (!components.length) return null;

    const topLevelLines = [...doc.querySelectorAll('line')].filter((line) => !line.closest('g'));
    const wires = topLevelLines.map((line, index) => ({
        id: `wire_${index + 1}`,
        points: [
            parseNumber(line.getAttribute('x1')),
            parseNumber(line.getAttribute('y1')),
            parseNumber(line.getAttribute('x2')),
            parseNumber(line.getAttribute('y2'))
        ]
    }));

    return buildStateWithNextId(components, wires);
}

export function loadCircuitFromSvg(svgText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, 'image/svg+xml');

    const parseError = doc.querySelector('parsererror');
    if (parseError) {
        throw new Error('SVG 解析失败');
    }

    const fromMetadata = parseSceneMetadata(doc);
    if (fromMetadata) {
        return fromMetadata;
    }

    const fromStructured = parseStructuredGroups(doc);
    if (fromStructured) {
        return fromStructured;
    }

    const fromHeuristic = parseHeuristicGroups(doc);
    if (fromHeuristic) {
        return fromHeuristic;
    }

    throw new Error('无法识别该 SVG 电路图');
}
