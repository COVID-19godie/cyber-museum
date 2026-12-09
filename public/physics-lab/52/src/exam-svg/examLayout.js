import { clampVariantCount } from './examGraph.js';

function roundToGrid(value, grid = 20) {
    return Math.round(value / grid) * grid;
}

function makeWire(x1, y1, x2, y2) {
    return {
        x1: roundToGrid(x1),
        y1: roundToGrid(y1),
        x2: roundToGrid(x2),
        y2: roundToGrid(y2)
    };
}

function addWire(wires, x1, y1, x2, y2) {
    if (Math.round(x1) === Math.round(x2) && Math.round(y1) === Math.round(y2)) return;
    wires.push(makeWire(x1, y1, x2, y2));
}

function unique(values) {
    return [...new Set(values)];
}

function getOppositeSide(side) {
    return side === 'above' ? 'below' : 'above';
}

function buildVariantSpecs(policy, requestedCount) {
    const count = clampVariantCount(requestedCount);
    const candidates = [
        { sourcePlacement: 'top', aspect: 'wide', branchPlacement: 'above', meterSide: 'below' },
        { sourcePlacement: 'top', aspect: 'compact', branchPlacement: 'above', meterSide: 'below' },
        { sourcePlacement: 'left', aspect: 'wide', branchPlacement: 'above', meterSide: 'below' },
        { sourcePlacement: 'left', aspect: 'compact', branchPlacement: 'below', meterSide: 'above' },
        { sourcePlacement: 'top', aspect: 'tall', branchPlacement: 'below', meterSide: 'above' },
        { sourcePlacement: 'left', aspect: 'tall', branchPlacement: 'above', meterSide: 'below' },
        { sourcePlacement: 'top', aspect: 'wide', branchPlacement: 'below', meterSide: 'above' },
        { sourcePlacement: 'top', aspect: 'compact', branchPlacement: 'below', meterSide: 'above' },
        { sourcePlacement: 'left', aspect: 'wide', branchPlacement: 'below', meterSide: 'above' },
        { sourcePlacement: 'left', aspect: 'compact', branchPlacement: 'above', meterSide: 'below' },
        { sourcePlacement: 'top', aspect: 'tall', branchPlacement: 'above', meterSide: 'below' },
        { sourcePlacement: 'left', aspect: 'tall', branchPlacement: 'below', meterSide: 'above' },
        { sourcePlacement: 'top', aspect: 'wide', branchPlacement: 'above', meterSide: 'above' },
        { sourcePlacement: 'top', aspect: 'compact', branchPlacement: 'below', meterSide: 'below' },
        { sourcePlacement: 'left', aspect: 'wide', branchPlacement: 'above', meterSide: 'above' },
        { sourcePlacement: 'left', aspect: 'compact', branchPlacement: 'below', meterSide: 'below' }
    ];

    const filtered = policy === 'mixed'
        ? candidates
        : candidates.filter((item) => item.sourcePlacement === policy);

    const pool = filtered.length ? filtered : candidates;
    const result = [];
    while (result.length < count) result.push(pool[result.length % pool.length]);
    return result.slice(0, count).map((item, index) => ({ ...item, id: `variant_${index + 1}` }));
}

function intervalOverlaps(a, b) {
    return Math.max(a.start, b.start) < Math.min(a.end, b.end);
}

function findFirstFreeLane(sideOccupancy, span, minLane = 0) {
    let lane = minLane;
    while ((sideOccupancy[lane] || []).some((existing) => intervalOverlaps(existing, span))) {
        lane += 1;
    }
    return lane;
}

function getBranchPriority(branch) {
    if (branch.kind === 'slider_branch') return 4;
    if (branch.isMeterBridge) return 3;
    if (branch.hasVoltmeter) return 2;
    return 1;
}

function assignBranchPlacements(branches, variant, layoutMode) {
    const occupancy = { above: [], below: [] };
    const sorted = [...branches].sort((a, b) => {
        const priority = getBranchPriority(a) - getBranchPriority(b);
        if (priority !== 0) return priority;
        return b.span - a.span || b.componentIds.length - a.componentIds.length;
    });

    const placements = new Map();
    sorted.forEach((branch) => {
        const span = {
            start: Math.min(branch.attachPositions[0], branch.attachPositions[1]),
            end: Math.max(branch.attachPositions[0], branch.attachPositions[1])
        };

        let candidateSides;
        if (branch.kind === 'slider_branch') {
            candidateSides = ['above', getOppositeSide(variant.branchPlacement)];
        } else if (layoutMode === 'parallel-stacked' && !branch.isMeterBridge) {
            candidateSides = [variant.branchPlacement, getOppositeSide(variant.branchPlacement)];
        } else if (branch.isMeterBridge) {
            candidateSides = unique([variant.meterSide, getOppositeSide(variant.branchPlacement), variant.branchPlacement]);
        } else if (branch.hasVoltmeter) {
            candidateSides = unique([getOppositeSide(variant.branchPlacement), variant.branchPlacement]);
        } else {
            candidateSides = unique([variant.branchPlacement, getOppositeSide(variant.branchPlacement)]);
        }

        let best = null;
        candidateSides.forEach((side, candidateIndex) => {
            const minLane = branch.isMeterBridge ? 1 : 0;
            const lane = findFirstFreeLane(occupancy[side], span, minLane);
            let penalty = lane * (layoutMode === 'parallel-stacked' ? 6 : 10);
            penalty += candidateIndex * 24;
            if (variant.sourcePlacement === 'top' && side === 'above') penalty += lane * 14;
            if (branch.isMeterBridge && side === variant.branchPlacement) penalty += 20;
            if (layoutMode === 'parallel-stacked' && side !== variant.branchPlacement && !branch.isMeterBridge) penalty += 16;
            if (best === null || penalty < best.penalty) best = { side, lane, penalty };
        });

        if (!occupancy[best.side][best.lane]) occupancy[best.side][best.lane] = [];
        occupancy[best.side][best.lane].push(span);
        placements.set(branch.id, { ...branch, side: best.side, lane: best.lane });
    });

    return branches.map((branch) => placements.get(branch.id));
}

function getAspectStep(aspect, layoutMode) {
    if (layoutMode === 'parallel-stacked') return aspect === 'compact' ? 160 : 190;
    if (aspect === 'compact') return 140;
    if (aspect === 'tall') return 180;
    return 160;
}

function getBranchOffset(metrics, branch) {
    let offset = metrics.branchBaseOffset + (branch.lane * metrics.branchLaneStep);
    if (branch.isMeterBridge) offset += metrics.meterExtraOffset;
    else if (branch.hasVoltmeter) offset += 20;
    return offset;
}

function getBranchExtents(branchPlacements, metrics) {
    const extents = { above: 0, below: 0 };
    branchPlacements.forEach((branch) => {
        extents[branch.side] = Math.max(extents[branch.side], getBranchOffset(metrics, branch));
    });
    return extents;
}

function getVariantMetrics(sourcePlacement, aspect, mainCount, branchPlacements, layoutMode) {
    const step = getAspectStep(aspect, layoutMode);
    const branchBaseMetrics = {
        branchBaseOffset: layoutMode === 'parallel-stacked' ? 120 : (aspect === 'compact' ? 90 : 110),
        branchLaneStep: layoutMode === 'parallel-stacked' ? 95 : (aspect === 'compact' ? 75 : 90),
        meterExtraOffset: 40
    };
    const extents = getBranchExtents(branchPlacements, branchBaseMetrics);

    if (sourcePlacement === 'top') {
        const topY = 120;
        const firstCenterX = 220;
        const leftBusX = firstCenterX - 100;
        const rightBusX = firstCenterX + ((mainCount - 1) * step) + 100;
        const trunkY = roundToGrid(topY + (aspect === 'compact' ? 180 : 220) + extents.above);
        const height = roundToGrid(trunkY + 180 + extents.below);
        return {
            width: roundToGrid(rightBusX + 160),
            height,
            topY,
            trunkY,
            leftBusX,
            rightBusX,
            firstCenterX,
            step,
            ...branchBaseMetrics
        };
    }

    const firstCenterX = 300;
    const leftBusX = 140;
    const rightBusX = firstCenterX + ((mainCount - 1) * step) + 100;
    const trunkY = roundToGrid(220 + extents.above);
    const returnY = roundToGrid(trunkY + (aspect === 'compact' ? 180 : 220) + extents.below);
    return {
        width: roundToGrid(rightBusX + 160),
        height: roundToGrid(returnY + 140),
        trunkY,
        returnY,
        leftBusX,
        rightBusX,
        firstCenterX,
        step,
        ...branchBaseMetrics
    };
}

function placeMainComponents(graph, metrics) {
    const componentMap = new Map(graph.components.map((component) => [component.id, component]));
    return graph.mainPath.componentIds.map((componentId, index) => {
        const component = componentMap.get(componentId);
        return {
            ...component,
            x: roundToGrid(metrics.firstCenterX + (index * metrics.step)),
            y: roundToGrid(metrics.trunkY),
            rotation: 0
        };
    });
}

function buildMainNodeAnchors(mainComponents, metrics) {
    const anchors = [{ x: metrics.leftBusX, y: metrics.trunkY, position: 0 }];
    for (let index = 0; index < mainComponents.length - 1; index += 1) {
        const currentRight = mainComponents[index].x + 40;
        const nextLeft = mainComponents[index + 1].x - 40;
        anchors.push({ x: roundToGrid((currentRight + nextLeft) / 2), y: metrics.trunkY, position: index + 1 });
    }
    anchors.push({ x: metrics.rightBusX, y: metrics.trunkY, position: mainComponents.length });
    return anchors;
}

function buildAnchorMap(graph, mainComponents, metrics) {
    const anchorMap = new Map();
    const nodeAnchors = buildMainNodeAnchors(mainComponents, metrics);
    graph.mainPath.nodeIds.forEach((nodeId, index) => {
        anchorMap.set(nodeId, { key: nodeId, x: nodeAnchors[index].x, y: nodeAnchors[index].y, position: index, kind: 'node' });
    });

    mainComponents.forEach((component, index) => {
        if (component.type === 'potentiometer' && component.potentiometerMode === 'divider' && component.sliderNode) {
            anchorMap.set(component.sliderNode, {
                key: component.sliderNode,
                x: component.x,
                y: component.y - 40,
                position: index + 0.5,
                kind: 'slider',
                componentId: component.id
            });
        }
    });

    return { anchorMap, nodeAnchors };
}

function addOrthogonalWire(wires, start, end, bendAxis = 'x-first') {
    if (!start || !end) return;
    if (start.x === end.x || start.y === end.y) {
        addWire(wires, start.x, start.y, end.x, end.y);
        return;
    }
    if (bendAxis === 'y-first') {
        addWire(wires, start.x, start.y, start.x, end.y);
        addWire(wires, start.x, end.y, end.x, end.y);
        return;
    }
    addWire(wires, start.x, start.y, end.x, start.y);
    addWire(wires, end.x, start.y, end.x, end.y);
}

function getPlacedComponentPorts(component, orientation = 'horizontal') {
    const horizontal = orientation === 'horizontal';
    const base = horizontal
        ? {
            pin0: { x: component.x - 40, y: component.y },
            pin1: { x: component.x + 40, y: component.y },
            pin2: { x: component.x, y: component.y - 40 }
        }
        : {
            pin0: { x: component.x, y: component.y - 40 },
            pin1: { x: component.x, y: component.y + 40 },
            pin2: { x: component.x + 40, y: component.y }
        };

    if (component.type !== 'potentiometer') {
        return { nodeA: base.pin0, nodeB: base.pin1, slider: null };
    }

    if (component.potentiometerMode === 'divider') {
        return { nodeA: base.pin0, nodeB: base.pin1, slider: base.pin2 };
    }

    if (component.potentiometerMode === 'rheostat') {
        const fixedPin = component.properties?.fixedPin ?? component.fixedPin ?? 0;
        const fixedKey = fixedPin === 1 ? 'pin1' : 'pin0';
        return {
            nodeA: base[fixedKey],
            nodeB: base.pin2,
            slider: base.pin2
        };
    }

    return { nodeA: base.pin0, nodeB: base.pin1, slider: base.pin2 };
}

function connectSeriesWires(wires, placedComponents, nodeAnchors, orientation) {
    if (!placedComponents.length) return;
    placedComponents.forEach((component, index) => {
        const nodeA = nodeAnchors[index];
        const nodeB = nodeAnchors[index + 1];
        const ports = getPlacedComponentPorts(component, orientation);
        const bendAxis = orientation === 'horizontal' ? 'x-first' : 'y-first';
        addOrthogonalWire(wires, nodeA, ports.nodeA, bendAxis);
        addOrthogonalWire(wires, ports.nodeB, nodeB, bendAxis);
    });
}

function addTopPlacementWires(layout, sourceComponent, metrics, nodeAnchors, mainComponents) {
    const sourceCenterX = roundToGrid((metrics.leftBusX + metrics.rightBusX) / 2);
    layout.components.push({ ...sourceComponent, x: sourceCenterX, y: metrics.topY, rotation: 0 });

    addWire(layout.wires, metrics.leftBusX, metrics.topY, sourceCenterX - 40, metrics.topY);
    addWire(layout.wires, sourceCenterX + 40, metrics.topY, metrics.rightBusX, metrics.topY);
    addWire(layout.wires, metrics.leftBusX, metrics.topY, metrics.leftBusX, metrics.trunkY);
    addWire(layout.wires, metrics.rightBusX, metrics.topY, metrics.rightBusX, metrics.trunkY);
    connectSeriesWires(layout.wires, mainComponents, nodeAnchors, 'horizontal');
}

function addLeftPlacementWires(layout, sourceComponent, metrics, nodeAnchors, mainComponents) {
    const sourceCenterY = roundToGrid((metrics.trunkY + metrics.returnY) / 2);
    layout.components.push({ ...sourceComponent, x: metrics.leftBusX, y: sourceCenterY, rotation: 90 });

    addWire(layout.wires, metrics.leftBusX, sourceCenterY - 40, metrics.leftBusX, metrics.trunkY);
    addWire(layout.wires, metrics.rightBusX, metrics.trunkY, metrics.rightBusX, metrics.returnY);
    addWire(layout.wires, metrics.rightBusX, metrics.returnY, metrics.leftBusX, metrics.returnY);
    addWire(layout.wires, metrics.leftBusX, metrics.returnY, metrics.leftBusX, sourceCenterY + 40);
    connectSeriesWires(layout.wires, mainComponents, nodeAnchors, 'horizontal');
}
function computeBranchCenters(branchComponents, attachA, attachB) {
    if (branchComponents.length === 1) {
        return [roundToGrid((attachA.x + attachB.x) / 2)];
    }

    const innerPadding = 80;
    const minSpacing = 120;
    let innerStart = attachA.x + innerPadding;
    let innerEnd = attachB.x - innerPadding;
    const neededWidth = minSpacing * Math.max(1, branchComponents.length - 1);

    if ((innerEnd - innerStart) < neededWidth) {
        const midX = (attachA.x + attachB.x) / 2;
        innerStart = midX - (neededWidth / 2);
        innerEnd = midX + (neededWidth / 2);
    }

    const step = (innerEnd - innerStart) / Math.max(1, branchComponents.length - 1);
    return branchComponents.map((_, index) => roundToGrid(innerStart + (index * step)));
}

function addBranch(layout, graph, anchorMap, branch, metrics, warnings) {
    const componentMap = new Map(graph.components.map((component) => [component.id, component]));
    const attachA = anchorMap.get(branch.attachKeyA);
    const attachB = anchorMap.get(branch.attachKeyB);
    if (!attachA || !attachB) {
        warnings.push(`Branch ${branch.id} could not find both attach anchors.`);
        return;
    }

    const direction = branch.side === 'above' ? -1 : 1;
    const branchY = roundToGrid(metrics.trunkY + (direction * getBranchOffset(metrics, branch)));
    const branchComponents = branch.componentIds.map((componentId) => componentMap.get(componentId)).filter(Boolean);
    const orderedAnchors = [attachA, attachB].sort((a, b) => a.position - b.position);
    const centers = computeBranchCenters(branchComponents, orderedAnchors[0], orderedAnchors[1]);

    branchComponents.forEach((component, index) => {
        layout.components.push({
            ...component,
            x: centers[index],
            y: branchY,
            rotation: 0
        });
    });

    [attachA, attachB].forEach((anchor) => {
        addWire(layout.wires, anchor.x, anchor.y, anchor.x, branchY);
    });
    addWire(layout.wires, orderedAnchors[0].x, branchY, centers[0] - 40, branchY);
    for (let index = 0; index < centers.length - 1; index += 1) {
        addWire(layout.wires, centers[index] + 40, branchY, centers[index + 1] - 40, branchY);
    }
    addWire(layout.wires, centers[centers.length - 1] + 40, branchY, orderedAnchors[1].x, branchY);
}

function buildTrunkJunctions(graph, anchorMap) {
    const nodeMap = new Map(graph.nodes.map((node) => [node.id, node]));
    return graph.mainPath.nodeIds
        .map((nodeId) => {
            const node = nodeMap.get(nodeId);
            const anchor = anchorMap.get(nodeId);
            if (!node || !anchor || node.degree < 3) return null;
            return { x: anchor.x, y: anchor.y, degree: node.degree, nodeId };
        })
        .filter(Boolean);
}

function buildNamedJunctions(graph, anchorMap, nodeIds) {
    const nodeMap = new Map(graph.nodes.map((node) => [node.id, node]));
    return nodeIds
        .map((nodeId) => {
            const node = nodeMap.get(nodeId);
            const anchor = anchorMap.get(nodeId);
            if (!node || !anchor || node.degree < 3) return null;
            return { x: anchor.x, y: anchor.y, degree: node.degree, nodeId };
        })
        .filter(Boolean);
}

function isDedicatedDividerLayout(graph) {
    if (graph.mainPath.componentIds.length !== 1) return false;
    const mainId = graph.mainPath.componentIds[0];
    const component = graph.components.find((item) => item.id === mainId);
    return component?.type === 'potentiometer' && component?.potentiometerMode === 'divider';
}

function getDividerMetrics(sourcePlacement, aspect) {
    if (sourcePlacement === 'top') {
        return {
            width: roundToGrid(aspect === 'compact' ? 820 : 900),
            height: roundToGrid(aspect === 'compact' ? 860 : 940),
            topY: 120,
            trunkY: roundToGrid(aspect === 'compact' ? 340 : 380),
            leftBusX: 160,
            rightBusX: roundToGrid(aspect === 'compact' ? 660 : 740),
            potX: roundToGrid(aspect === 'compact' ? 360 : 420),
            branchBaseOffset: 140,
            branchLaneStep: 100,
            meterExtraOffset: 50
        };
    }

    return {
        width: roundToGrid(aspect === 'compact' ? 860 : 940),
        height: roundToGrid(aspect === 'compact' ? 860 : 940),
        trunkY: roundToGrid(aspect === 'compact' ? 280 : 320),
        returnY: roundToGrid(aspect === 'compact' ? 520 : 580),
        leftBusX: 140,
        rightBusX: roundToGrid(aspect === 'compact' ? 700 : 780),
        potX: roundToGrid(aspect === 'compact' ? 380 : 440),
        branchBaseOffset: 140,
        branchLaneStep: 100,
        meterExtraOffset: 50
    };
}

function layoutPotDivider(graph, variant) {
    const warnings = [];
    const sourceComponent = graph.components.find((component) => component.id === graph.sourceId);
    const pot = graph.components.find((component) => component.id === graph.mainPath.componentIds[0]);
    const metrics = getDividerMetrics(variant.sourcePlacement, variant.aspect);
    const layout = {
        width: metrics.width,
        height: metrics.height,
        sourcePlacement: variant.sourcePlacement,
        branchPlacement: 'above',
        aspect: variant.aspect,
        layoutMode: 'simple-trunk',
        components: [{ ...pot, x: metrics.potX, y: metrics.trunkY, rotation: 0 }],
        wires: [],
        junctions: [],
        componentOrder: [pot.id],
        branchOrder: []
    };

    const nodeAnchors = [
        { x: metrics.leftBusX, y: metrics.trunkY },
        { x: metrics.rightBusX, y: metrics.trunkY }
    ];

    if (variant.sourcePlacement === 'top') {
        const sourceCenterX = roundToGrid((metrics.leftBusX + metrics.rightBusX) / 2);
        layout.components.push({ ...sourceComponent, x: sourceCenterX, y: metrics.topY, rotation: 0 });
        addWire(layout.wires, metrics.leftBusX, metrics.topY, sourceCenterX - 40, metrics.topY);
        addWire(layout.wires, sourceCenterX + 40, metrics.topY, metrics.rightBusX, metrics.topY);
        addWire(layout.wires, metrics.leftBusX, metrics.topY, metrics.leftBusX, metrics.trunkY);
        addWire(layout.wires, metrics.rightBusX, metrics.topY, metrics.rightBusX, metrics.trunkY);
    } else {
        const sourceCenterY = roundToGrid((metrics.trunkY + metrics.returnY) / 2);
        layout.components.push({ ...sourceComponent, x: metrics.leftBusX, y: sourceCenterY, rotation: 90 });
        addWire(layout.wires, metrics.leftBusX, sourceCenterY - 40, metrics.leftBusX, metrics.trunkY);
        addWire(layout.wires, metrics.rightBusX, metrics.trunkY, metrics.rightBusX, metrics.returnY);
        addWire(layout.wires, metrics.rightBusX, metrics.returnY, metrics.leftBusX, metrics.returnY);
        addWire(layout.wires, metrics.leftBusX, metrics.returnY, metrics.leftBusX, sourceCenterY + 40);
    }

    connectSeriesWires(layout.wires, layout.components.slice(0, 1), nodeAnchors, 'horizontal');

    const anchorMap = new Map([
        [graph.mainPath.nodeIds[0], { key: graph.mainPath.nodeIds[0], x: metrics.leftBusX, y: metrics.trunkY, position: 0, kind: 'node' }],
        [graph.mainPath.nodeIds[1], { key: graph.mainPath.nodeIds[1], x: metrics.rightBusX, y: metrics.trunkY, position: 1, kind: 'node' }],
        [pot.sliderNode, { key: pot.sliderNode, x: metrics.potX, y: metrics.trunkY - 40, position: 0.5, kind: 'slider', componentId: pot.id }]
    ]);

    const branchPlacements = graph.branches.map((branch, index) => ({
        ...branch,
        side: branch.kind === 'slider_branch' ? 'above' : 'below',
        lane: branch.kind === 'slider_branch' ? 0 : 1 + index
    }));

    branchPlacements.forEach((branch) => addBranch(layout, graph, anchorMap, branch, metrics, warnings));
    layout.junctions = buildNamedJunctions(graph, anchorMap, [graph.mainPath.nodeIds[0], graph.mainPath.nodeIds[1], pot.sliderNode]);
    layout.branchOrder = branchPlacements.map((branch) => ({
        id: branch.id,
        kind: branch.kind,
        attachPositions: branch.attachPositions,
        lane: branch.lane,
        side: branch.side,
        componentIds: branch.componentIds,
        isMeterBridge: branch.isMeterBridge,
        hasVoltmeter: branch.hasVoltmeter,
        hasAmmeter: branch.hasAmmeter
    }));

    return { layout, warnings, layoutMode: 'simple-trunk' };
}

function placeSeriesAlongLine(componentIds, componentMap, startPoint, endPoint, orientation) {
    const components = [];
    const nodeAnchors = [];
    const count = componentIds.length;
    if (!count) return { components, nodeAnchors };

    for (let i = 0; i <= count; i += 1) {
        const ratio = i / count;
        nodeAnchors.push({
            x: roundToGrid(startPoint.x + ((endPoint.x - startPoint.x) * ratio)),
            y: roundToGrid(startPoint.y + ((endPoint.y - startPoint.y) * ratio))
        });
    }

    componentIds.forEach((componentId, index) => {
        const component = componentMap.get(componentId);
        const nodeA = nodeAnchors[index];
        const nodeB = nodeAnchors[index + 1];
        components.push({
            ...component,
            x: roundToGrid((nodeA.x + nodeB.x) / 2),
            y: roundToGrid((nodeA.y + nodeB.y) / 2),
            rotation: orientation === 'horizontal' ? 0 : 90
        });
    });

    return { components, nodeAnchors };
}

function layoutSimpleTrunk(graph, variant, layoutMode = 'simple-trunk') {
    const warnings = [];
    const sourceComponent = graph.components.find((component) => component.id === graph.sourceId);
    const mainCount = graph.mainPath.componentIds.length;
    if (!mainCount) throw new Error('The trunk path is empty.');
    if (layoutMode === 'simple-trunk' && isDedicatedDividerLayout(graph)) {
        return layoutPotDivider(graph, variant);
    }

    const branchPlacements = assignBranchPlacements(graph.branches, variant, layoutMode);
    const metrics = getVariantMetrics(variant.sourcePlacement, variant.aspect, mainCount, branchPlacements, layoutMode);
    const mainComponents = placeMainComponents(graph, metrics);
    const { anchorMap, nodeAnchors } = buildAnchorMap(graph, mainComponents, metrics);
    const layout = {
        width: metrics.width,
        height: metrics.height,
        sourcePlacement: variant.sourcePlacement,
        branchPlacement: variant.branchPlacement,
        aspect: variant.aspect,
        layoutMode,
        components: [...mainComponents],
        wires: [],
        junctions: [],
        componentOrder: [...graph.mainPath.componentIds],
        branchOrder: []
    };

    if (variant.sourcePlacement === 'top') addTopPlacementWires(layout, sourceComponent, metrics, nodeAnchors, mainComponents);
    else addLeftPlacementWires(layout, sourceComponent, metrics, nodeAnchors, mainComponents);

    branchPlacements
        .sort((a, b) => {
            if (a.side !== b.side) return a.side === 'above' ? -1 : 1;
            return a.lane - b.lane || a.attachPositions[0] - b.attachPositions[0];
        })
        .forEach((branch) => addBranch(layout, graph, anchorMap, branch, metrics, warnings));

    layout.junctions = buildTrunkJunctions(graph, anchorMap);
    layout.branchOrder = branchPlacements.map((branch) => ({
        id: branch.id,
        kind: branch.kind,
        attachPositions: branch.attachPositions,
        lane: branch.lane,
        side: branch.side,
        componentIds: branch.componentIds,
        isMeterBridge: branch.isMeterBridge,
        hasVoltmeter: branch.hasVoltmeter,
        hasAmmeter: branch.hasAmmeter
    }));

    return { layout, warnings, layoutMode };
}

function buildBridgeJunctions(graph, nodeAnchors) {
    const nodeMap = new Map(graph.nodes.map((node) => [node.id, node]));
    return [...nodeAnchors.entries()]
        .map(([nodeId, anchor]) => {
            const node = nodeMap.get(nodeId);
            if (!node || node.degree < 3) return null;
            return { x: anchor.x, y: anchor.y, degree: node.degree, nodeId };
        })
        .filter(Boolean);
}

function layoutBridgeSymmetric(graph, variant) {
    const warnings = [];
    const sourceComponent = graph.components.find((component) => component.id === graph.sourceId);
    const bridge = graph.bridgeGroups[0];
    const componentMap = new Map(graph.components.map((component) => [component.id, component]));
    const layout = {
        width: variant.sourcePlacement === 'top' ? 820 : 760,
        height: variant.sourcePlacement === 'top' ? 620 : 720,
        sourcePlacement: variant.sourcePlacement,
        branchPlacement: variant.branchPlacement,
        aspect: variant.aspect,
        layoutMode: 'bridge-symmetric',
        components: [],
        wires: [],
        junctions: [],
        componentOrder: [...bridge.leftArm.componentIds, ...bridge.crossBranch.componentIds, ...bridge.rightArm.componentIds],
        branchOrder: []
    };
    const nodeAnchors = new Map();

    if (variant.sourcePlacement === 'top') {
        const leftNode = { x: 180, y: 340 };
        const rightNode = { x: 620, y: 340 };
        const topStart = { x: 180, y: 220 };
        const topEnd = { x: 620, y: 220 };
        const bottomStart = { x: 180, y: 460 };
        const bottomEnd = { x: 620, y: 460 };
        const sourceCenter = { x: 400, y: 100 };

        layout.components.push({ ...sourceComponent, x: sourceCenter.x, y: sourceCenter.y, rotation: 0 });
        addWire(layout.wires, leftNode.x, sourceCenter.y, sourceCenter.x - 40, sourceCenter.y);
        addWire(layout.wires, sourceCenter.x + 40, sourceCenter.y, rightNode.x, sourceCenter.y);
        addWire(layout.wires, leftNode.x, sourceCenter.y, leftNode.x, leftNode.y);
        addWire(layout.wires, rightNode.x, sourceCenter.y, rightNode.x, rightNode.y);
        addWire(layout.wires, leftNode.x, leftNode.y, topStart.x, topStart.y);
        addWire(layout.wires, leftNode.x, leftNode.y, bottomStart.x, bottomStart.y);
        addWire(layout.wires, rightNode.x, rightNode.y, topEnd.x, topEnd.y);
        addWire(layout.wires, rightNode.x, rightNode.y, bottomEnd.x, bottomEnd.y);

        const topSeries = placeSeriesAlongLine(bridge.leftArm.componentIds, componentMap, topStart, topEnd, 'horizontal');
        const bottomSeries = placeSeriesAlongLine(bridge.rightArm.componentIds, componentMap, bottomStart, bottomEnd, 'horizontal');
        layout.components.push(...topSeries.components, ...bottomSeries.components);
        connectSeriesWires(layout.wires, topSeries.components, topSeries.nodeAnchors, 'horizontal');
        connectSeriesWires(layout.wires, bottomSeries.components, bottomSeries.nodeAnchors, 'horizontal');
        bridge.leftArm.nodeIds.forEach((nodeId, index) => nodeAnchors.set(nodeId, topSeries.nodeAnchors[index]));
        bridge.rightArm.nodeIds.forEach((nodeId, index) => nodeAnchors.set(nodeId, bottomSeries.nodeAnchors[index]));
        nodeAnchors.set(bridge.outerNodes[0], leftNode);
        nodeAnchors.set(bridge.outerNodes[1], rightNode);

        const crossStart = nodeAnchors.get(bridge.crossBranch.nodeIds[0]);
        const crossEnd = nodeAnchors.get(bridge.crossBranch.nodeIds[bridge.crossBranch.nodeIds.length - 1]);
        const crossX = roundToGrid((crossStart.x + crossEnd.x) / 2);
        addWire(layout.wires, crossStart.x, crossStart.y, crossX, crossStart.y);
        addWire(layout.wires, crossX, crossEnd.y, crossEnd.x, crossEnd.y);
        const crossSeries = placeSeriesAlongLine(bridge.crossBranch.componentIds, componentMap, { x: crossX, y: crossStart.y }, { x: crossX, y: crossEnd.y }, 'vertical');
        layout.components.push(...crossSeries.components);
        connectSeriesWires(layout.wires, crossSeries.components, crossSeries.nodeAnchors, 'vertical');
        bridge.crossBranch.nodeIds.forEach((nodeId, index) => nodeAnchors.set(nodeId, crossSeries.nodeAnchors[index]));
    } else {
        const topNode = { x: 380, y: 160 };
        const bottomNode = { x: 380, y: 560 };
        const leftStart = { x: 260, y: 160 };
        const leftEnd = { x: 260, y: 560 };
        const rightStart = { x: 500, y: 160 };
        const rightEnd = { x: 500, y: 560 };
        const sourceCenter = { x: 100, y: 360 };

        layout.components.push({ ...sourceComponent, x: sourceCenter.x, y: sourceCenter.y, rotation: 90 });
        addWire(layout.wires, sourceCenter.x, topNode.y, sourceCenter.x, sourceCenter.y - 40);
        addWire(layout.wires, sourceCenter.x, sourceCenter.y + 40, sourceCenter.x, bottomNode.y);
        addWire(layout.wires, sourceCenter.x, topNode.y, topNode.x, topNode.y);
        addWire(layout.wires, sourceCenter.x, bottomNode.y, bottomNode.x, bottomNode.y);
        addWire(layout.wires, topNode.x, topNode.y, leftStart.x, leftStart.y);
        addWire(layout.wires, topNode.x, topNode.y, rightStart.x, rightStart.y);
        addWire(layout.wires, bottomNode.x, bottomNode.y, leftEnd.x, leftEnd.y);
        addWire(layout.wires, bottomNode.x, bottomNode.y, rightEnd.x, rightEnd.y);

        const leftSeries = placeSeriesAlongLine(bridge.leftArm.componentIds, componentMap, leftStart, leftEnd, 'vertical');
        const rightSeries = placeSeriesAlongLine(bridge.rightArm.componentIds, componentMap, rightStart, rightEnd, 'vertical');
        layout.components.push(...leftSeries.components, ...rightSeries.components);
        connectSeriesWires(layout.wires, leftSeries.components, leftSeries.nodeAnchors, 'vertical');
        connectSeriesWires(layout.wires, rightSeries.components, rightSeries.nodeAnchors, 'vertical');
        bridge.leftArm.nodeIds.forEach((nodeId, index) => nodeAnchors.set(nodeId, leftSeries.nodeAnchors[index]));
        bridge.rightArm.nodeIds.forEach((nodeId, index) => nodeAnchors.set(nodeId, rightSeries.nodeAnchors[index]));
        nodeAnchors.set(bridge.outerNodes[0], topNode);
        nodeAnchors.set(bridge.outerNodes[1], bottomNode);

        const crossStart = nodeAnchors.get(bridge.crossBranch.nodeIds[0]);
        const crossEnd = nodeAnchors.get(bridge.crossBranch.nodeIds[bridge.crossBranch.nodeIds.length - 1]);
        const crossY = roundToGrid((crossStart.y + crossEnd.y) / 2);
        addWire(layout.wires, crossStart.x, crossStart.y, crossStart.x, crossY);
        addWire(layout.wires, crossEnd.x, crossY, crossEnd.x, crossEnd.y);
        const crossSeries = placeSeriesAlongLine(bridge.crossBranch.componentIds, componentMap, { x: crossStart.x, y: crossY }, { x: crossEnd.x, y: crossY }, 'horizontal');
        layout.components.push(...crossSeries.components);
        connectSeriesWires(layout.wires, crossSeries.components, crossSeries.nodeAnchors, 'horizontal');
        bridge.crossBranch.nodeIds.forEach((nodeId, index) => nodeAnchors.set(nodeId, crossSeries.nodeAnchors[index]));
    }

    layout.junctions = buildBridgeJunctions(graph, nodeAnchors);
    return { layout, warnings, layoutMode: 'bridge-symmetric' };
}

function chooseLayoutMode(graph) {
    if (graph.bridgeGroups?.length) return 'bridge-symmetric';
    if ((graph.parallelGroups || []).some((group) => group.branchIds.length > 2) || graph.branches.length > 3) return 'parallel-stacked';
    return 'simple-trunk';
}

function buildVariantLayout(graph, variant) {
    const layoutMode = chooseLayoutMode(graph);
    if (layoutMode === 'bridge-symmetric') return layoutBridgeSymmetric(graph, variant);
    if (layoutMode === 'parallel-stacked') return layoutSimpleTrunk(graph, variant, 'parallel-stacked');
    return layoutSimpleTrunk(graph, variant, 'simple-trunk');
}

export function generateExamLayouts(graph, options = {}) {
    const variants = buildVariantSpecs(graph.layoutHints?.sourcePlacementPolicy || 'mixed', options.variants || 4);
    const layouts = variants.map((variant, index) => {
        const { layout, warnings, layoutMode } = buildVariantLayout(graph, variant);
        return {
            id: `variant-${String(index + 1).padStart(2, '0')}`,
            ...variant,
            layout,
            warnings,
            layoutMode
        };
    });

    return {
        variants: layouts,
        warnings: unique(layouts.flatMap((item) => item.warnings)),
        layoutMode: layouts[0]?.layoutMode || 'simple-trunk'
    };
}



