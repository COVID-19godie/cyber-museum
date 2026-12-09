import { buildPotentiometerWarning, canonicalizePotentiometerProperties, classifyPotentiometerPins } from '../potentiometerStandard.js';

const SOURCE_TYPES = new Set(['battery', 'ac_source']);
const EXCLUDED_MAIN_PATH_TYPES = new Set(['voltmeter']);
const MAIN_PATH_TYPE_WEIGHT = {
    ammeter: 7,
    bulb: 8,
    capacitor: 6,
    diode: 6,
    inductor: 6,
    motor: 6,
    potentiometer: 7,
    resistor: 7,
    switch: 5,
    voltmeter: -100
};

function unique(values) {
    return [...new Set(values)];
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function coordKey(x, y) {
    return `${Math.round(x)},${Math.round(y)}`;
}

function getRotation(comp) {
    return Number(comp?.properties?.rotation) || 0;
}

export function getComponentPins(comp) {
    const rot = getRotation(comp);
    const rad = (rot * Math.PI) / 180;
    const cos = Math.round(Math.cos(rad));
    const sin = Math.round(Math.sin(rad));
    const pins = [
        { index: 0, x: comp.x + (-40 * cos), y: comp.y + (-40 * sin) },
        { index: 1, x: comp.x + (40 * cos), y: comp.y + (40 * sin) }
    ];
    if (comp.type === 'potentiometer') {
        pins.push({ index: 2, x: comp.x + (40 * sin), y: comp.y + (-40 * cos) });
    }
    return pins;
}

function getSceneLayoutHints(scene) {
    const hints = scene?.layoutHints || {};
    return {
        mainPath: Array.isArray(hints.mainPath) ? hints.mainPath.map(String) : null,
        branchOrder: Array.isArray(hints.branchOrder) ? hints.branchOrder.map((group) => Array.isArray(group) ? group.map(String) : []) : [],
        sourcePlacementPolicy: ['top', 'left', 'mixed'].includes(hints.sourcePlacementPolicy) ? hints.sourcePlacementPolicy : 'mixed',
        title: typeof hints.title === 'string' ? hints.title : ''
    };
}

function getDslLayoutHints(dsl) {
    const hints = dsl?.layoutHints || {};
    return {
        mainPath: Array.isArray(hints.mainPath) ? hints.mainPath.map(String) : null,
        branchOrder: Array.isArray(hints.branchOrder) ? hints.branchOrder.map((group) => Array.isArray(group) ? group.map(String) : []) : [],
        sourcePlacementPolicy: ['top', 'left', 'mixed'].includes(hints.sourcePlacementPolicy) ? hints.sourcePlacementPolicy : 'mixed',
        title: typeof hints.title === 'string' ? hints.title : ''
    };
}

function pinCountForType(type) {
    return type === 'potentiometer' ? 3 : 2;
}

function createNodeMap() {
    return new Map();
}

function ensureNode(nodes, nodeId) {
    if (!nodes.has(nodeId)) {
        nodes.set(nodeId, {
            id: nodeId,
            isGround: nodeId === 'node_gnd',
            connectedComponents: new Set(),
            degree: 0
        });
    }
    return nodes.get(nodeId);
}

function finalizeNodeDegrees(nodes, components) {
    components.forEach((component) => {
        unique(Object.values(component.pins || {}).filter(Boolean)).forEach((nodeId) => {
            const node = ensureNode(nodes, nodeId);
            node.connectedComponents.add(component.id);
            node.degree += 1;
        });
    });
    return [...nodes.values()].map((node) => ({
        ...node,
        connectedComponents: [...node.connectedComponents]
    }));
}

function normalizeComponentBase(raw) {
    return {
        id: String(raw.id),
        type: String(raw.type),
        properties: { ...(raw.properties || {}) }
    };
}

function collectSceneConnectivity(scene) {
    const wireEndpointCounts = new Map();
    const pinOccupancyCounts = new Map();
    (scene.wires || []).forEach((wire) => {
        const endpoints = [
            coordKey(wire.points[0], wire.points[1]),
            coordKey(wire.points[2], wire.points[3])
        ];
        endpoints.forEach((key) => {
            wireEndpointCounts.set(key, (wireEndpointCounts.get(key) || 0) + 1);
        });
    });
    (scene.components || []).forEach((comp) => {
        getComponentPins(comp).forEach((pin) => {
            const key = coordKey(pin.x, pin.y);
            pinOccupancyCounts.set(key, (pinOccupancyCounts.get(key) || 0) + 1);
        });
    });
    return { wireEndpointCounts, pinOccupancyCounts, wires: scene.wires || [] };
}

function pointOnSegment(px, py, x1, y1, x2, y2) {
    const cross = ((px - x1) * (y2 - y1)) - ((py - y1) * (x2 - x1));
    if (Math.abs(cross) > 1e-6) return false;
    const withinX = px >= Math.min(x1, x2) - 1e-6 && px <= Math.max(x1, x2) + 1e-6;
    const withinY = py >= Math.min(y1, y2) - 1e-6 && py <= Math.max(y1, y2) + 1e-6;
    return withinX && withinY;
}

function getConnectedPinsForSceneComponent(comp, connectivity) {
    const connected = new Set();
    getComponentPins(comp).forEach((pin) => {
        const key = coordKey(pin.x, pin.y);
        const onWire = connectivity.wires.some((wire) => pointOnSegment(pin.x, pin.y, wire.points[0], wire.points[1], wire.points[2], wire.points[3]));
        if ((connectivity.wireEndpointCounts.get(key) || 0) > 0 || (connectivity.pinOccupancyCounts.get(key) || 0) > 1 || onWire) {
            connected.add(pin.index);
        }
    });
    return connected;
}

function buildSceneNodeTopology(scene) {
    const parent = new Map();
    const rootStats = new Map();
    const allPinKeys = new Set();
    const allWireKeys = new Set();

    const init = (key) => {
        if (!parent.has(key)) parent.set(key, key);
    };
    const find = (key) => {
        const current = parent.get(key);
        if (current === key) return current;
        const root = find(current);
        parent.set(key, root);
        return root;
    };
    const union = (a, b) => {
        init(a);
        init(b);
        const rootA = find(a);
        const rootB = find(b);
        if (rootA !== rootB) parent.set(rootA, rootB);
    };

    const pinRecords = [];

    (scene.wires || []).forEach((wire, index) => {
        const startKey = coordKey(wire.points[0], wire.points[1]);
        const endKey = coordKey(wire.points[2], wire.points[3]);
        init(startKey);
        init(endKey);
        union(startKey, endKey);
        const wireKey = `wire_${index}`;
        allWireKeys.add(wireKey);
        init(wireKey);
        union(wireKey, startKey);
    });

    (scene.components || []).forEach((comp) => {
        getComponentPins(comp).forEach((pin) => {
            const pinKey = `${comp.id}_${pin.index}`;
            const pointKey = coordKey(pin.x, pin.y);
            allPinKeys.add(pinKey);
            init(pinKey);
            init(pointKey);
            union(pinKey, pointKey);
            (scene.wires || []).forEach((wire, index) => {
                if (pointOnSegment(pin.x, pin.y, wire.points[0], wire.points[1], wire.points[2], wire.points[3])) {
                    union(pinKey, `wire_${index}`);
                }
            });
            pinRecords.push({ compId: comp.id, pinIndex: pin.index, pinKey });
        });
    });

    parent.forEach((_, key) => {
        const root = find(key);
        if (!rootStats.has(root)) {
            rootStats.set(root, { pinRefs: new Set(), coordRefs: new Set(), wireRefs: new Set() });
        }
        const stats = rootStats.get(root);
        if (allWireKeys.has(key)) stats.wireRefs.add(key);
        else if (allPinKeys.has(key)) stats.pinRefs.add(key);
        else stats.coordRefs.add(key);
    });

    const rootToNodeId = new Map();
    let nextNode = 0;
    [...rootStats.keys()].sort().forEach((root) => {
        rootToNodeId.set(root, `node_${nextNode++}`);
    });

    let negativeSourceRoot = null;
    (scene.components || []).forEach((comp) => {
        if (!SOURCE_TYPES.has(comp.type)) return;
        negativeSourceRoot = negativeSourceRoot || find(`${comp.id}_1`);
    });
    if (negativeSourceRoot) {
        rootToNodeId.set(negativeSourceRoot, 'node_gnd');
    }

    const pinNodeMap = new Map();
    pinRecords.forEach((record) => {
        pinNodeMap.set(`${record.compId}_${record.pinIndex}`, rootToNodeId.get(find(record.pinKey)));
    });

    return { pinNodeMap };
}
function classifyPotentiometer(compId, pinMap, availablePins, warnings, sourceLabel) {
    const classified = classifyPotentiometerPins(pinMap, availablePins);
    if (!classified) {
        warnings.push(buildPotentiometerWarning(sourceLabel, compId, 'unstable'));
        return null;
    }
    return classified;
}

function buildSceneNormalizedComponents(scene, warnings) {
    const nodes = createNodeMap();
    const connectivity = collectSceneConnectivity(scene);
    const topology = buildSceneNodeTopology(scene);
    const normalized = [];

    (scene.components || []).forEach((rawComp) => {
        const comp = normalizeComponentBase(rawComp);
        const pinCount = pinCountForType(comp.type);
        const connectedPins = SOURCE_TYPES.has(comp.type)
            ? new Set(Array.from({ length: pinCount }, (_, index) => index))
            : getConnectedPinsForSceneComponent(rawComp, connectivity);

        const pinMap = {};
        Array.from({ length: pinCount }, (_, index) => index).forEach((index) => {
            const nodeId = topology.pinNodeMap.get(`${comp.id}_${index}`);
            if (nodeId) pinMap[`pin${index}`] = nodeId;
        });

        if (comp.type === 'potentiometer') {
            const classified = classifyPotentiometer(comp.id, pinMap, connectedPins, warnings, 'scene');
            if (!classified) return;
            ensureNode(nodes, classified.nodeA);
            ensureNode(nodes, classified.nodeB);
            if (classified.sliderNode) ensureNode(nodes, classified.sliderNode);
            normalized.push({
                ...comp,
                properties: canonicalizePotentiometerProperties(comp.properties, classified.potentiometerMode, classified.fixedPin),
                original: {
                    x: rawComp.x,
                    y: rawComp.y,
                    rotation: getRotation(rawComp)
                },
                pins: pinMap,
                nodeA: classified.nodeA,
                nodeB: classified.nodeB,
                sliderNode: classified.sliderNode,
                activePins: classified.activePins,
                unusedPins: classified.unusedPins,
                fixedPin: classified.fixedPin,
                potentiometerMode: classified.potentiometerMode,
                usedPins: classified.activePins
            });
            return;
        }

        if (connectedPins.size < 2 || !pinMap.pin0 || !pinMap.pin1) {
            warnings.push(`Component ${comp.id} (${comp.type}) does not have a stable two-terminal connection and was skipped.`);
            return;
        }

        ensureNode(nodes, pinMap.pin0);
        ensureNode(nodes, pinMap.pin1);
        normalized.push({
            ...comp,
            original: {
                x: rawComp.x,
                y: rawComp.y,
                rotation: getRotation(rawComp)
            },
            pins: pinMap,
            nodeA: pinMap.pin0,
            nodeB: pinMap.pin1,
            sliderNode: null,
            activePins: [0, 1],
            potentiometerMode: null,
            usedPins: [0, 1]
        });
    });

    return { components: normalized, nodes: finalizeNodeDegrees(nodes, normalized) };
}

function buildDslNormalizedComponents(dsl, warnings) {
    const nodes = createNodeMap();
    const normalized = [];

    (dsl.components || []).forEach((rawComp) => {
        const comp = normalizeComponentBase(rawComp);
        const declaredPins = rawComp.pins || {};
        const pinMap = Object.fromEntries(
            Object.entries(declaredPins)
                .filter(([key, value]) => /^pin\d+$/.test(key) && value !== undefined && value !== null)
                .map(([key, value]) => [key, String(value)])
        );
        const availablePins = new Set(
            Object.keys(pinMap)
                .map((key) => Number(key.slice(3)))
                .filter((value) => Number.isFinite(value))
        );

        if (comp.type === 'potentiometer') {
            const classified = classifyPotentiometer(comp.id, pinMap, availablePins, warnings, 'dsl');
            if (!classified) return;
            ensureNode(nodes, classified.nodeA);
            ensureNode(nodes, classified.nodeB);
            if (classified.sliderNode) ensureNode(nodes, classified.sliderNode);
            normalized.push({
                ...comp,
                properties: canonicalizePotentiometerProperties(comp.properties, classified.potentiometerMode, classified.fixedPin),
                pins: pinMap,
                nodeA: classified.nodeA,
                nodeB: classified.nodeB,
                sliderNode: classified.sliderNode,
                activePins: classified.activePins,
                unusedPins: classified.unusedPins,
                fixedPin: classified.fixedPin,
                potentiometerMode: classified.potentiometerMode,
                usedPins: classified.activePins
            });
            return;
        }

        if (!pinMap.pin0 || !pinMap.pin1) {
            warnings.push(`DSL component ${comp.id} (${comp.type}) is missing pin0/pin1 and was skipped.`);
            return;
        }

        ensureNode(nodes, pinMap.pin0);
        ensureNode(nodes, pinMap.pin1);
        normalized.push({
            ...comp,
            pins: pinMap,
            nodeA: pinMap.pin0,
            nodeB: pinMap.pin1,
            sliderNode: null,
            activePins: [0, 1],
            potentiometerMode: null,
            usedPins: [0, 1]
        });
    });

    return { components: normalized, nodes: finalizeNodeDegrees(nodes, normalized) };
}

function buildAdjacency(components) {
    const adjacency = new Map();
    components.forEach((component) => {
        if (!adjacency.has(component.nodeA)) adjacency.set(component.nodeA, []);
        if (!adjacency.has(component.nodeB)) adjacency.set(component.nodeB, []);
        adjacency.get(component.nodeA).push(component);
        adjacency.get(component.nodeB).push(component);
    });
    return adjacency;
}

function scoreMainPath(path, adjacency) {
    const componentWeight = path.componentIds.reduce((total, component) => total + (MAIN_PATH_TYPE_WEIGHT[component.type] ?? 4), 0);
    const usedIds = new Set(path.componentIds.map((component) => component.id));
    const attachBonus = path.nodeIds.reduce((total, nodeId) => {
        const branchEdges = (adjacency.get(nodeId) || []).filter((component) => !usedIds.has(component.id) && !SOURCE_TYPES.has(component.type));
        return total + (branchEdges.length * 2);
    }, 0);
    return componentWeight + attachBonus + path.componentIds.length;
}

function enumeratePaths(currentNodeId, endNodeId, adjacency, options, state, results) {
    if (currentNodeId === endNodeId) {
        results.push({ componentIds: [...state.componentIds], nodeIds: [...state.nodeIds] });
        return;
    }

    const incident = adjacency.get(currentNodeId) || [];
    incident.forEach((component) => {
        if (state.usedComponentIds.has(component.id)) return;
        if (options.excludeTypes.has(component.type)) return;
        const nextNodeId = component.nodeA === currentNodeId ? component.nodeB : component.nodeA;
        if (state.visitedNodeIds.has(nextNodeId) && nextNodeId !== endNodeId) return;

        state.usedComponentIds.add(component.id);
        state.componentIds.push(component);
        const inserted = !state.visitedNodeIds.has(nextNodeId);
        if (inserted) state.visitedNodeIds.add(nextNodeId);
        state.nodeIds.push(nextNodeId);

        enumeratePaths(nextNodeId, endNodeId, adjacency, options, state, results);

        state.nodeIds.pop();
        if (inserted) state.visitedNodeIds.delete(nextNodeId);
        state.componentIds.pop();
        state.usedComponentIds.delete(component.id);
    });
}

function orientHintPath(componentIds, startNodeId, endNodeId, componentMap) {
    const attempt = (orderedIds) => {
        const nodeIds = [startNodeId];
        let cursor = startNodeId;
        const components = [];
        for (const componentId of orderedIds) {
            const component = componentMap.get(componentId);
            if (!component) return null;
            if (component.nodeA === cursor) cursor = component.nodeB;
            else if (component.nodeB === cursor) cursor = component.nodeA;
            else return null;
            components.push(component);
            nodeIds.push(cursor);
        }
        if (cursor !== endNodeId) return null;
        return { componentIds: components.map((component) => component.id), nodeIds };
    };

    return attempt(componentIds) || attempt([...componentIds].reverse());
}

function inferMainPath(sourceComponent, components, layoutHints, warnings) {
    const componentMap = new Map(components.map((component) => [component.id, component]));
    const mainCandidates = components.filter((component) => component.id !== sourceComponent.id);
    const adjacency = buildAdjacency(mainCandidates);

    if (layoutHints.mainPath?.length) {
        const normalizedHint = layoutHints.mainPath.filter((componentId) => componentId !== sourceComponent.id && componentMap.has(componentId));
        if (normalizedHint.length) {
            const hinted = orientHintPath(normalizedHint, sourceComponent.nodeA, sourceComponent.nodeB, componentMap);
            if (hinted) {
                return {
                    ...hinted,
                    provided: true,
                    score: scoreMainPath({
                        componentIds: hinted.componentIds.map((id) => componentMap.get(id)),
                        nodeIds: hinted.nodeIds
                    }, adjacency)
                };
            }
            warnings.push('layoutHints.mainPath could not be routed from the source endpoints; falling back to automatic trunk inference.');
        }
    }

    const results = [];
    enumeratePaths(
        sourceComponent.nodeA,
        sourceComponent.nodeB,
        adjacency,
        { excludeTypes: EXCLUDED_MAIN_PATH_TYPES },
        {
            componentIds: [],
            nodeIds: [sourceComponent.nodeA],
            usedComponentIds: new Set(),
            visitedNodeIds: new Set([sourceComponent.nodeA])
        },
        results
    );

    if (!results.length) return null;

    return results
        .map((result) => {
            const expanded = result.componentIds.map((component) => componentMap.get(component.id) || component);
            return {
                componentIds: expanded.map((component) => component.id),
                nodeIds: result.nodeIds,
                score: scoreMainPath({ componentIds: expanded, nodeIds: result.nodeIds }, adjacency),
                provided: false
            };
        })
        .sort((a, b) => b.score - a.score || b.componentIds.length - a.componentIds.length)[0];
}

function orientBranchPath(edges, startNodeId, endNodeId) {
    const adjacency = buildAdjacency(edges);
    const results = [];
    enumeratePaths(
        startNodeId,
        endNodeId,
        adjacency,
        { excludeTypes: new Set() },
        {
            componentIds: [],
            nodeIds: [startNodeId],
            usedComponentIds: new Set(),
            visitedNodeIds: new Set([startNodeId])
        },
        results
    );

    const matching = results
        .filter((result) => result.componentIds.length === edges.length)
        .sort((a, b) => a.componentIds.length - b.componentIds.length)[0];

    if (!matching) return null;
    return {
        componentIds: matching.componentIds.map((component) => component.id),
        nodeIds: matching.nodeIds
    };
}

function branchOrderRank(branch, branchOrderHints) {
    const branchSet = new Set(branch.componentIds);
    const matchIndex = branchOrderHints.findIndex((group) => group.every((componentId) => branchSet.has(componentId)));
    return matchIndex === -1 ? Number.MAX_SAFE_INTEGER : matchIndex;
}

function buildLinearBranchFromSeed(seedComponent, adjacency, unassignedIds, attachNodeSet) {
    const pathComponents = [seedComponent];
    const pathIds = new Set([seedComponent.id]);
    let headNode = seedComponent.nodeA;
    let tailNode = seedComponent.nodeB;

    const extend = (atHead) => {
        const currentNode = atHead ? headNode : tailNode;
        if (attachNodeSet.has(currentNode)) return true;

        const candidates = (adjacency.get(currentNode) || [])
            .filter((component) => unassignedIds.has(component.id) && !pathIds.has(component.id));

        if (candidates.length !== 1) return false;

        const next = candidates[0];
        pathIds.add(next.id);
        if (atHead) pathComponents.unshift(next);
        else pathComponents.push(next);

        const nextNode = next.nodeA === currentNode ? next.nodeB : next.nodeA;
        if (atHead) headNode = nextNode;
        else tailNode = nextNode;
        return true;
    };

    while (!attachNodeSet.has(headNode)) {
        if (!extend(true)) return null;
    }
    while (!attachNodeSet.has(tailNode)) {
        if (!extend(false)) return null;
    }

    if (headNode === tailNode) return null;
    return { components: pathComponents, attachNodes: [headNode, tailNode] };
}

function buildAttachDescriptors(graph, componentMap) {
    const descriptors = new Map();
    graph.mainPath.nodeIds.forEach((nodeId, index) => {
        descriptors.set(nodeId, {
            key: nodeId,
            attachNodeId: nodeId,
            position: index,
            kind: 'node'
        });
    });

    graph.mainPath.componentIds.forEach((componentId, index) => {
        const component = componentMap.get(componentId);
        if (component?.type === 'potentiometer' && component.potentiometerMode === 'divider' && component.sliderNode) {
            descriptors.set(component.sliderNode, {
                key: component.sliderNode,
                attachNodeId: component.sliderNode,
                position: index + 0.5,
                kind: 'slider',
                componentId: component.id
            });
        }
    });

    return descriptors;
}

function detectParallelGroups(branches) {
    const grouped = new Map();
    branches.forEach((branch) => {
        const key = `${branch.attachKeyA}|${branch.attachKeyB}`;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(branch);
    });
    return [...grouped.entries()]
        .filter(([, items]) => items.length > 1)
        .map(([key, items], index) => ({
            id: `parallel_group_${index + 1}`,
            key,
            attachNodes: items[0].attachNodes,
            attachPositions: items[0].attachPositions,
            branchIds: items.map((item) => item.id)
        }));
}

function findBridgeCrossPath(adjacency, startNodeIds, endNodeIds, excludedIds) {
    const remainingAdjacency = new Map();
    adjacency.forEach((items, nodeId) => {
        const filtered = items.filter((component) => !excludedIds.has(component.id));
        if (filtered.length) remainingAdjacency.set(nodeId, filtered);
    });

    const candidates = [];
    startNodeIds.forEach((startNodeId) => {
        endNodeIds.forEach((endNodeId) => {
            const results = [];
            enumeratePaths(
                startNodeId,
                endNodeId,
                remainingAdjacency,
                { excludeTypes: new Set(['voltmeter']) },
                {
                    componentIds: [],
                    nodeIds: [startNodeId],
                    usedComponentIds: new Set(),
                    visitedNodeIds: new Set([startNodeId])
                },
                results
            );
            results
                .filter((result) => result.componentIds.length > 0)
                .forEach((result) => candidates.push(result));
        });
    });

    return candidates.sort((a, b) => a.componentIds.length - b.componentIds.length)[0] || null;
}

function detectBridgeGroups(components, sourceComponent) {
    const candidates = components.filter((component) => component.id !== sourceComponent.id && component.type !== 'voltmeter');
    const adjacency = buildAdjacency(candidates);
    const results = [];
    enumeratePaths(
        sourceComponent.nodeA,
        sourceComponent.nodeB,
        adjacency,
        { excludeTypes: new Set(['voltmeter']) },
        {
            componentIds: [],
            nodeIds: [sourceComponent.nodeA],
            usedComponentIds: new Set(),
            visitedNodeIds: new Set([sourceComponent.nodeA])
        },
        results
    );

    const paths = results
        .filter((path) => path.componentIds.length >= 2)
        .sort((a, b) => b.componentIds.length - a.componentIds.length);

    for (let i = 0; i < paths.length; i += 1) {
        for (let j = i + 1; j < paths.length; j += 1) {
            const pathA = paths[i];
            const pathB = paths[j];
            const componentSetA = new Set(pathA.componentIds.map((component) => component.id));
            const componentSetB = new Set(pathB.componentIds.map((component) => component.id));
            if ([...componentSetA].some((id) => componentSetB.has(id))) continue;

            const innerNodesA = pathA.nodeIds.slice(1, -1);
            const innerNodesB = pathB.nodeIds.slice(1, -1);
            if (!innerNodesA.length || !innerNodesB.length) continue;
            if (innerNodesA.some((nodeId) => innerNodesB.includes(nodeId))) continue;

            const excludedIds = new Set([...componentSetA, ...componentSetB]);
            const crossPath = findBridgeCrossPath(adjacency, innerNodesA, innerNodesB, excludedIds);
            if (!crossPath) continue;

            return [{
                id: 'bridge_group_1',
                outerNodes: [sourceComponent.nodeA, sourceComponent.nodeB],
                leftArm: {
                    componentIds: pathA.componentIds.map((component) => component.id),
                    nodeIds: pathA.nodeIds
                },
                rightArm: {
                    componentIds: pathB.componentIds.map((component) => component.id),
                    nodeIds: pathB.nodeIds
                },
                crossBranch: {
                    componentIds: crossPath.componentIds.map((component) => component.id),
                    nodeIds: crossPath.nodeIds
                },
                outerPath: [sourceComponent.id]
            }];
        }
    }

    return [];
}

function extractBranches(components, sourceComponent, mainPath, layoutHints, warnings) {
    const componentMap = new Map(components.map((component) => [component.id, component]));
    const mainPathSet = new Set(mainPath.componentIds);
    const remaining = components.filter((component) => component.id !== sourceComponent.id && !mainPathSet.has(component.id));
    const adjacency = buildAdjacency(remaining);
    const unassignedIds = new Set(remaining.map((component) => component.id));
    const descriptors = buildAttachDescriptors({ mainPath }, componentMap);
    const attachNodeSet = new Set(descriptors.keys());
    const branches = [];
    let branchIndex = 1;

    const finalizeBranch = (groupComponents, rawAttachNodes) => {
        const attach = rawAttachNodes
            .map((nodeId) => descriptors.get(nodeId))
            .filter(Boolean)
            .sort((a, b) => a.position - b.position);
        if (attach.length !== 2 || attach[0].key === attach[1].key) return;

        const oriented = orientBranchPath(groupComponents, attach[0].attachNodeId, attach[1].attachNodeId);
        if (!oriented) {
            warnings.push(`Branch branch_${branchIndex} could not be oriented as a linear textbook branch and was skipped.`);
            return;
        }

        const orientedComponents = oriented.componentIds.map((id) => componentMap.get(id)).filter(Boolean);
        const componentTypes = orientedComponents.map((component) => component.type);
        const branchKind = componentTypes.length > 0 && componentTypes.every((type) => type === 'voltmeter')
            ? 'meter_bridge'
            : attach.some((item) => item.kind === 'slider')
                ? 'slider_branch'
                : 'series_branch';

        branches.push({
            id: `branch_${branchIndex++}`,
            kind: branchKind,
            componentIds: oriented.componentIds,
            nodeIds: oriented.nodeIds,
            attachNodes: attach.map((item) => item.attachNodeId),
            attachKeys: attach.map((item) => item.key),
            attachKeyA: attach[0].key,
            attachKeyB: attach[1].key,
            attachPositions: attach.map((item) => item.position),
            attachIndices: attach.map((item) => item.position),
            span: Math.abs(attach[1].position - attach[0].position),
            componentTypes,
            isMeterBridge: branchKind === 'meter_bridge',
            hasVoltmeter: componentTypes.includes('voltmeter'),
            hasAmmeter: componentTypes.includes('ammeter')
        });

        groupComponents.forEach((component) => unassignedIds.delete(component.id));
    };

    remaining
        .filter((component) => attachNodeSet.has(component.nodeA) && attachNodeSet.has(component.nodeB))
        .forEach((component) => {
            if (!unassignedIds.has(component.id)) return;
            finalizeBranch([component], [component.nodeA, component.nodeB]);
        });

    while (unassignedIds.size) {
        const seed = remaining
            .filter((component) => unassignedIds.has(component.id))
            .sort((a, b) => {
                const aAttachCount = Number(attachNodeSet.has(a.nodeA)) + Number(attachNodeSet.has(a.nodeB));
                const bAttachCount = Number(attachNodeSet.has(b.nodeA)) + Number(attachNodeSet.has(b.nodeB));
                return bAttachCount - aAttachCount;
            })[0];

        if (!seed) break;

        const built = buildLinearBranchFromSeed(seed, adjacency, unassignedIds, attachNodeSet);
        if (!built) {
            warnings.push(`Branch seed ${seed.id} could not be reduced to a stable linear branch and was skipped.`);
            unassignedIds.delete(seed.id);
            continue;
        }

        finalizeBranch(built.components, built.attachNodes);
    }

    return branches.sort((a, b) => {
        const rankA = branchOrderRank(a, layoutHints.branchOrder || []);
        const rankB = branchOrderRank(b, layoutHints.branchOrder || []);
        if (rankA !== rankB) return rankA - rankB;
        return a.span - b.span || a.attachPositions[0] - b.attachPositions[0];
    });
}

function buildSeriesSegments(mainPath, branches) {
    const branchBoundaries = unique(
        branches
            .flatMap((branch) => branch.attachPositions)
            .filter((value) => Number.isInteger(value))
    ).sort((a, b) => a - b);
    const boundaries = unique([0, ...branchBoundaries, mainPath.componentIds.length]).sort((a, b) => a - b);
    const segments = [];
    for (let index = 0; index < boundaries.length - 1; index += 1) {
        const start = boundaries[index];
        const end = boundaries[index + 1];
        const componentIds = mainPath.componentIds.slice(start, end);
        if (!componentIds.length) continue;
        segments.push({
            id: `segment_${segments.length + 1}`,
            startNodeId: mainPath.nodeIds[start],
            endNodeId: mainPath.nodeIds[end],
            componentIds
        });
    }
    return segments;
}

function summarizePotentiometers(components) {
    return components
        .filter((component) => component.type === 'potentiometer')
        .map((component) => ({
            id: component.id,
            mode: component.potentiometerMode || 'unsupported',
            activePins: component.activePins || [],
            unusedPins: component.unusedPins || [],
            fixedPin: component.fixedPin ?? null,
            sliderNode: component.sliderNode || null
        }));
}

function finalizeExamGraph(normalized, layoutHints, warnings) {
    const nodes = normalized.nodes;
    const components = normalized.components;
    const sourceComponent = components.find((component) => SOURCE_TYPES.has(component.type));

    if (!sourceComponent) throw new Error('The exam SVG generator needs at least one battery or AC source.');

    const mainPath = inferMainPath(sourceComponent, components, layoutHints, warnings);
    if (!mainPath || !mainPath.componentIds.length) {
        if (warnings.some((item) => item.toLowerCase().includes('potentiometer'))) {
            throw new Error('Could not build an exam diagram because the potentiometer wiring is not a standard rheostat or divider.');
        }
        throw new Error('Could not infer a stable trunk path from the source endpoints.');
    }

    const branches = extractBranches(components, sourceComponent, mainPath, layoutHints, warnings);
    const bridgeGroups = detectBridgeGroups(components, sourceComponent);
    const parallelGroups = detectParallelGroups(branches);
    const seriesSegments = buildSeriesSegments(mainPath, branches);
    const potentiometers = summarizePotentiometers(components);
    const renderWarnings = [];

    branches.forEach((branch) => {
        if (branch.attachPositions.some((position) => position === undefined || position === null)) {
            renderWarnings.push(`Branch ${branch.id} could not be anchored to the trunk.`);
        }
    });
    potentiometers
        .filter((item) => item.mode === 'unsupported')
        .forEach((item) => renderWarnings.push(`Potentiometer ${item.id} is outside the supported rheostat/divider cases.`));

    return {
        format: 'exam-graph-v2',
        sourceId: sourceComponent.id,
        sourceNodes: [sourceComponent.nodeA, sourceComponent.nodeB],
        nodes,
        components,
        mainPath,
        branches,
        bridgeGroups,
        parallelGroups,
        potentiometers,
        seriesSegments,
        layoutHints,
        warnings: unique([...warnings, ...renderWarnings]),
        summary: {
            componentCount: components.length,
            branchCount: branches.length,
            bridgeGroupCount: bridgeGroups.length,
            parallelGroupCount: parallelGroups.length,
            mainPathCount: mainPath.componentIds.length
        }
    };
}

export function buildExamGraphFromScene(scene) {
    const warnings = [];
    const normalized = buildSceneNormalizedComponents(scene, warnings);
    return finalizeExamGraph(normalized, getSceneLayoutHints(scene), warnings);
}

export function buildExamGraphFromDsl(dsl) {
    if (!dsl || dsl.format !== 'exam-circuit-v1') {
        throw new Error('exam-dsl input must include format: "exam-circuit-v1".');
    }
    const warnings = [];
    const normalized = buildDslNormalizedComponents(dsl, warnings);
    return finalizeExamGraph(normalized, getDslLayoutHints(dsl), warnings);
}

export function summarizeExamGraph(graph) {
    return {
        sourceId: graph.sourceId,
        mainPath: graph.mainPath.componentIds,
        branches: graph.branches.map((branch) => ({
            id: branch.id,
            kind: branch.kind,
            attachPositions: branch.attachPositions,
            componentIds: branch.componentIds
        })),
        bridgeGroups: graph.bridgeGroups,
        parallelGroups: graph.parallelGroups,
        potentiometers: graph.potentiometers,
        warnings: graph.warnings
    };
}

export function clampVariantCount(value) {
    return clamp(Number(value) || 4, 3, 16);
}
