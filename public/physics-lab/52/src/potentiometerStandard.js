function asNode(pinMap, index) {
    return pinMap?.[`pin${index}`] || null;
}

function clampPercent(percent, fallback = 0.5) {
    const numeric = Number(percent);
    if (!Number.isFinite(numeric)) return fallback;
    return Math.max(0.001, Math.min(0.999, numeric));
}

export function classifyPotentiometerPins(pinMap, availablePinsInput) {
    const availablePins = availablePinsInput instanceof Set
        ? availablePinsInput
        : new Set(Array.isArray(availablePinsInput) ? availablePinsInput : []);

    const has = (index) => availablePins.has(index) && asNode(pinMap, index);
    const node0 = asNode(pinMap, 0);
    const node1 = asNode(pinMap, 1);
    const node2 = asNode(pinMap, 2);

    if (has(0) && has(2) && !has(1) && node0 !== node2) {
        return {
            potentiometerMode: 'rheostat',
            activePins: [0, 2],
            unusedPins: [1],
            fixedPin: 0,
            nodeA: node0,
            nodeB: node2,
            sliderNode: node2,
            resistorStartNode: node0,
            resistorEndNode: null
        };
    }

    if (has(1) && has(2) && !has(0) && node1 !== node2) {
        return {
            potentiometerMode: 'rheostat',
            activePins: [1, 2],
            unusedPins: [0],
            fixedPin: 1,
            nodeA: node1,
            nodeB: node2,
            sliderNode: node2,
            resistorStartNode: null,
            resistorEndNode: node1
        };
    }

    if (has(0) && has(1) && has(2) && node0 !== node1 && node2 !== node0 && node2 !== node1) {
        return {
            potentiometerMode: 'divider',
            activePins: [0, 1, 2],
            unusedPins: [],
            fixedPin: null,
            nodeA: node0,
            nodeB: node1,
            sliderNode: node2,
            resistorStartNode: node0,
            resistorEndNode: node1
        };
    }

    return null;
}

export function canonicalizePotentiometerProperties(properties = {}, mode, fixedPin = 0) {
    const next = { ...properties };
    const totalR = Number(next.value) || 100;
    const originalPercent = clampPercent(next.percent, 0.5);

    if (mode === 'rheostat') {
        const canonicalPercent = fixedPin === 1 ? 1 - originalPercent : originalPercent;
        next.percent = canonicalPercent;
        next.currentRes = totalR * canonicalPercent;
        next.connectionMode = 'rheostat';
        next.fixedPin = 0;
        next.originalFixedPin = fixedPin;
        return next;
    }

    if (mode === 'divider') {
        next.percent = originalPercent;
        next.currentRes = totalR * originalPercent;
        next.connectionMode = 'divider';
        next.fixedPin = null;
        return next;
    }

    next.percent = originalPercent;
    next.currentRes = totalR * originalPercent;
    next.connectionMode = 'unsupported';
    next.fixedPin = null;
    return next;
}

export function buildPotentiometerWarning(sourceLabel, compId, reason = 'unsupported') {
    if (reason === 'unstable') {
        return `${sourceLabel} potentiometer ${compId} does not match the standard rheostat/divider textbook wiring and was skipped.`;
    }
    return `${sourceLabel} potentiometer ${compId} is not wired as a standard rheostat or divider and was skipped.`;
}
