import { buildExamGraphFromDsl, buildExamGraphFromScene } from './examGraph.js';
import { generateExamLayouts } from './examLayout.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function escapeXml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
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
                '<line x1="0" y1="-40" x2="0" y2="-20" />'
            ].join('');
        }
        case 'battery':
            return '<line x1="-40" y1="0" x2="-5" y2="0" /><line x1="-5" y1="-15" x2="-5" y2="15" /><line x1="5" y1="-8" x2="5" y2="8" /><line x1="5" y1="0" x2="40" y2="0" />';
        case 'ac_source':
            return '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="0" cy="0" r="15" fill="none" /><path d="M -8 2 Q -4 -6 0 0 Q 4 6 8 -2" fill="none" /><line x1="15" y1="0" x2="40" y2="0" />';
        case 'switch':
            return comp.properties?.isOpen
                ? '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="-15" cy="0" r="2" fill="#111" stroke="none" /><line x1="-15" y1="0" x2="10" y2="-15" /><circle cx="15" cy="0" r="2" fill="#111" stroke="none" /><line x1="15" y1="0" x2="40" y2="0" />'
                : '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="-15" cy="0" r="2" fill="#111" stroke="none" /><line x1="-15" y1="0" x2="15" y2="0" /><circle cx="15" cy="0" r="2" fill="#111" stroke="none" /><line x1="15" y1="0" x2="40" y2="0" />';
        case 'bulb':
            return '<line x1="-40" y1="0" x2="-10" y2="0" /><circle cx="0" cy="0" r="20" fill="none" /><line x1="-14" y1="-14" x2="14" y2="14" /><line x1="14" y1="-14" x2="-14" y2="14" /><line x1="20" y1="0" x2="40" y2="0" />';
        case 'diode':
            return '<line x1="-40" y1="0" x2="-12" y2="0" /><path d="M -12 -12 L 10 0 L -12 12 Z" fill="none" /><line x1="10" y1="-12" x2="10" y2="12" /><line x1="10" y1="0" x2="40" y2="0" />';
        case 'inductor':
            return '<line x1="-40" y1="0" x2="-20" y2="0" /><path d="M -20 0 A 5 5 0 0 1 -10 0 A 5 5 0 0 1 0 0 A 5 5 0 0 1 10 0 A 5 5 0 0 1 20 0" fill="none" /><line x1="20" y1="0" x2="40" y2="0" />';
        case 'motor':
            return '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="0" cy="0" r="16" fill="none" /><line x1="15" y1="0" x2="40" y2="0" /><text x="0" y="6" text-anchor="middle" font-size="18" font-weight="700">M</text>';
        case 'voltmeter':
            return '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="0" cy="0" r="16" fill="none" /><line x1="15" y1="0" x2="40" y2="0" /><text x="0" y="5" text-anchor="middle" font-size="15" font-weight="700">V</text>';
        case 'ammeter':
            return '<line x1="-40" y1="0" x2="-15" y2="0" /><circle cx="0" cy="0" r="16" fill="none" /><line x1="15" y1="0" x2="40" y2="0" /><text x="0" y="5" text-anchor="middle" font-size="15" font-weight="700">A</text>';
        case 'capacitor':
            return '<line x1="-40" y1="0" x2="-5" y2="0" /><line x1="-5" y1="-12" x2="-5" y2="12" /><line x1="5" y1="-12" x2="5" y2="12" /><line x1="5" y1="0" x2="40" y2="0" />';
        default:
            return '<rect x="-18" y="-12" width="36" height="24" fill="none" />';
    }
}

function formatValueLabel(comp) {
    if (comp.type === 'battery' || comp.type === 'ac_source' || comp.type === 'resistor' || comp.type === 'capacitor' || comp.type === 'inductor') {
        if (comp.properties?.value !== undefined && comp.properties?.unit) {
            return `${comp.properties.value}${comp.properties.unit}`;
        }
    }
    if (comp.type === 'bulb' && comp.properties?.ratedV && comp.properties?.ratedP) {
        return `${comp.properties.ratedV}V ${comp.properties.ratedP}W`;
    }
    return '';
}

function renderComponent(comp, options = {}) {
    const idText = options.showIds ? `<text x="0" y="42" text-anchor="middle" font-size="12">${escapeXml(comp.id)}</text>` : '';
    const valueText = options.showValues ? `<text x="0" y="-28" text-anchor="middle" font-size="12">${escapeXml(formatValueLabel(comp))}</text>` : '';
    const potAttrs = comp.type === 'potentiometer'
        ? ` data-potentiometer-mode="${escapeXml(comp.potentiometerMode || 'unsupported')}" data-fixed-pin="${escapeXml(comp.fixedPin ?? '')}"`
        : '';
    return `<g class="exam-component ${escapeXml(comp.type)}" data-component-id="${escapeXml(comp.id)}" data-component-type="${escapeXml(comp.type)}"${potAttrs} transform="translate(${comp.x} ${comp.y}) rotate(${comp.rotation || 0})">${renderComponentShape(comp)}${idText}${valueText}</g>`;
}

export function renderExamSvg(layout, options = {}) {
    const title = options.showTitle && options.title ? `<text x="${Math.round(layout.width / 2)}" y="36" text-anchor="middle" font-size="18" font-weight="700">${escapeXml(options.title)}</text>` : '';
    const wireSvg = layout.wires.map((wire, index) => `<line class="exam-wire" data-wire-id="wire_${index + 1}" x1="${wire.x1}" y1="${wire.y1}" x2="${wire.x2}" y2="${wire.y2}" />`).join('');
    const componentSvg = layout.components.map((comp) => renderComponent(comp, options)).join('');
    const junctionSvg = layout.junctions.map((junction) => `<circle class="exam-junction" data-node-id="${escapeXml(junction.nodeId)}" cx="${junction.x}" cy="${junction.y}" r="4.5" fill="#111" stroke="none" />`).join('');

    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        `<svg xmlns="${SVG_NS}" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}" data-format="exam-circuit-svg-v2" data-source-placement="${escapeXml(layout.sourcePlacement)}" data-branch-placement="${escapeXml(layout.branchPlacement)}" data-layout-mode="${escapeXml(layout.layoutMode || 'simple-trunk')}">`,
        '<rect width="100%" height="100%" fill="#fff" />',
        '<g id="exam-circuit" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">',
        wireSvg,
        componentSvg,
        junctionSvg,
        '</g>',
        title,
        '</svg>'
    ].join('');
}

function buildVariantPayload(graph, variant, options) {
    return {
        id: variant.id,
        svg: renderExamSvg(variant.layout, {
            showIds: options.showIds,
            showValues: options.showValues,
            showTitle: options.showTitle,
            title: graph.layoutHints?.title || ''
        }),
        sourcePlacement: variant.sourcePlacement,
        branchPlacement: variant.branchPlacement,
        aspect: variant.aspect,
        layoutMode: variant.layoutMode || variant.layout.layoutMode,
        componentOrder: variant.layout.componentOrder,
        warnings: variant.warnings
    };
}

function buildManifest(graph, layouts, variants, inputType) {
    return {
        inputType,
        sourceId: graph.sourceId,
        sourceNodes: graph.sourceNodes,
        mainPath: graph.mainPath,
        branches: graph.branches,
        seriesSegments: graph.seriesSegments,
        layoutMode: layouts.layoutMode,
        bridgeGroups: graph.bridgeGroups,
        parallelGroups: graph.parallelGroups,
        potentiometers: graph.potentiometers,
        warnings: [...new Set([...graph.warnings, ...layouts.warnings])],
        variants: variants.map((variant) => ({
            id: variant.id,
            sourcePlacement: variant.sourcePlacement,
            branchPlacement: variant.branchPlacement,
            aspect: variant.aspect,
            layoutMode: variant.layoutMode,
            componentOrder: variant.componentOrder,
            warnings: variant.warnings
        }))
    };
}

export function generateExamSvgFromScene(scene, options = {}) {
    const graph = buildExamGraphFromScene(scene);
    const layouts = generateExamLayouts(graph, options);
    const variants = layouts.variants.map((variant) => buildVariantPayload(graph, variant, options));
    return {
        svgFiles: variants,
        manifest: buildManifest(graph, layouts, variants, 'scene-json'),
        warnings: [...new Set([...graph.warnings, ...layouts.warnings])],
        graph
    };
}

export function generateExamSvgFromDsl(dsl, options = {}) {
    const graph = buildExamGraphFromDsl(dsl);
    const layouts = generateExamLayouts(graph, options);
    const variants = layouts.variants.map((variant) => buildVariantPayload(graph, variant, options));
    return {
        svgFiles: variants,
        manifest: buildManifest(graph, layouts, variants, 'exam-dsl'),
        warnings: [...new Set([...graph.warnings, ...layouts.warnings])],
        graph
    };
}
