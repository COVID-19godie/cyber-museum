import { loadCircuitFromSvg } from '../svgCircuitIo.js';

const DEFAULT_RECOGNITION_RULES = {
    snapToGrid: 20,
    normalizeRotationToRightAngles: true,
    mergeNearbyPinsPx: 12,
    meterDefaults: {
        voltmeterInternalResistance: 1000000,
        ammeterInternalResistance: 0.01
    },
    batteryPolarityHeuristics: true,
    seriesMeterPlacementStrict: false
};

function report(onProgress, phase, message, extra = {}) {
    if (typeof onProgress === 'function') onProgress({ phase, message, ...extra });
}

function looksLikeSvgText(text) {
    return /<svg[\s>]/i.test(String(text || ''));
}

function isRasterFile(file) {
    if (!file) return false;
    const name = file.name?.toLowerCase() || '';
    return (file.type.startsWith('image/') && file.type !== 'image/svg+xml') || /\.(png|jpg|jpeg|bmp|webp)$/i.test(name);
}

function isSvgFile(file) {
    if (!file) return false;
    return file.type === 'image/svg+xml' || /\.svg$/i.test(file.name || '');
}

function buildSvgResult(source, svgText) {
    const scene = loadCircuitFromSvg(svgText);
    return {
        source,
        netlist: null,
        scene,
        state: scene,
        topologyStatus: 'reliable',
        warnings: [],
        rules: { ...DEFAULT_RECOGNITION_RULES },
        debug: {
            source,
            intermediateSvg: svgText,
            stageTimings: { totalMs: 0 }
        }
    };
}

function mergeRules(override = {}) {
    return {
        ...DEFAULT_RECOGNITION_RULES,
        ...(override || {}),
        meterDefaults: {
            ...DEFAULT_RECOGNITION_RULES.meterDefaults,
            ...((override && override.meterDefaults) || {})
        }
    };
}

async function loadCircuitFromRasterFile(file, options = {}) {
    const { onProgress, rules } = options;
    const effectiveRules = mergeRules(rules);
    report(onProgress, 'upload', '正在上传电路图片...');

    const formData = new FormData();
    formData.append('image', file, file.name || 'circuit.png');
    formData.append('rules', JSON.stringify(effectiveRules));

    report(onProgress, 'recognition', '视觉 AI 正在识别电路元件与连线...');
    const response = await fetch('/api/circuit-recognize', {
        method: 'POST',
        body: formData
    });

    let payload = null;
    try {
        payload = await response.json();
    } catch {
        if (!response.ok) {
            throw new Error(`识别服务返回了 ${response.status}，且响应不是 JSON。`);
        }
        throw new Error('识别服务返回了无法解析的 JSON。');
    }

    if (!response.ok) {
        throw new Error(payload?.error || `识别服务返回 ${response.status}`);
    }

    if (!payload?.scene || !Array.isArray(payload.scene.components) || !Array.isArray(payload.scene.wires)) {
        throw new Error('识别服务返回的 scene 结构无效。');
    }

    report(onProgress, 'normalize', '识别结果已返回，正在搭建实验平台...');
    return {
        ...payload,
        source: payload.source || 'vision-ai',
        netlist: null,
        scene: payload.scene,
        state: payload.scene,
        warnings: Array.isArray(payload.warnings) ? payload.warnings : [],
        rules: mergeRules(payload.rules || effectiveRules),
        debug: payload.debug || {}
    };
}

export async function loadCircuitFromImage(input, options = {}) {
    const { onProgress } = options;

    if (typeof input === 'string' && looksLikeSvgText(input)) {
        report(onProgress, 'svg', '正在解析 SVG 电路图...');
        return buildSvgResult('svg-text', input);
    }

    if (input instanceof File && isSvgFile(input)) {
        report(onProgress, 'svg', '正在解析 SVG 电路图...');
        return buildSvgResult('svg-file', await input.text());
    }

    if (input instanceof File && isRasterFile(input)) {
        return loadCircuitFromRasterFile(input, options);
    }

    throw new Error('当前仅支持导入 JSON、SVG 或电路图片文件。');
}

export { DEFAULT_RECOGNITION_RULES };
