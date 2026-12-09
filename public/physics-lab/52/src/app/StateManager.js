import { CircuitSolver } from '../core/CircuitSolver.js';

const SUPPORTED_EXPERIMENT_MODES = new Set(['standard', 'junior_ideal']);

function deepClone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
}

function normalizeExperimentMode(mode) {
    return SUPPORTED_EXPERIMENT_MODES.has(mode) ? mode : 'standard';
}

function normalizeSceneState(input) {
    const source = (input && typeof input === 'object') ? deepClone(input) : {};
    return {
        ...source,
        components: Array.isArray(source.components) ? source.components : [],
        wires: Array.isArray(source.wires) ? source.wires : [],
        nextId: Number.isFinite(Number(source.nextId)) ? Number(source.nextId) : 1,
        experimentMode: normalizeExperimentMode(source.experimentMode),
    };
}

function withExperimentModeFallback(scene, fallbackMode) {
    const source = (scene && typeof scene === 'object') ? deepClone(scene) : {};
    if (!SUPPORTED_EXPERIMENT_MODES.has(source.experimentMode)) {
        source.experimentMode = normalizeExperimentMode(fallbackMode);
    }
    return source;
}

function normalizeSnapshot(input) {
    if (input && typeof input === 'object' && input.state && Array.isArray(input.state.components) && Array.isArray(input.state.wires)) {
        return {
            state: normalizeSceneState(input.state),
            netlistState: deepClone(input.netlistState || null),
            simulationSource: input.simulationSource || (input.netlistState ? 'netlist' : 'scene'),
            simulationBlockedReason: input.simulationBlockedReason || null,
        };
    }
    return {
        state: normalizeSceneState(input),
        netlistState: null,
        simulationSource: 'scene',
        simulationBlockedReason: null,
    };
}

function syncPotentiometerProperties(properties) {
    if (!properties) return properties;
    properties.connectionMode = properties.connectionMode || 'rheostat';
    properties.fixedPin = properties.fixedPin ?? 0;
    if (properties.currentRes === undefined) {
        properties.currentRes = (parseFloat(properties.value) || 100) * (properties.percent || 0.5);
    }
    return properties;
}

function defaultComponentProps(type) {
    const props = { value: 0, unit: '', rotation: 0 };
    switch (type) {
        case 'resistor': return { ...props, value: 10, unit: 'Ω' };
        case 'potentiometer': return { ...props, value: 100, unit: 'Ω', percent: 0.5, currentRes: 50, connectionMode: 'rheostat', fixedPin: 0 };
        case 'battery': return { ...props, value: 3, unit: 'V', resistance: 0.5 };
        case 'ac_source': return { ...props, value: 10, unit: 'V', freq: 50 };
        case 'bulb': return { ...props, ratedV: 3, ratedP: 1.8 };
        case 'switch': return { ...props, value: 0, unit: '', isOpen: true };
        case 'capacitor': return { ...props, value: 100, unit: 'uF' };
        case 'inductor': return { ...props, value: 50, unit: 'mH', resistance: 1 };
        case 'motor': return { ...props, value: 0, unit: 'W', ratedV: 3, ratedP: 1 };
        case 'voltmeter': return { ...props, value: 0, unit: 'V', internalResistance: 1000000 };
        case 'ammeter': return { ...props, value: 0, unit: 'A', internalResistance: 0.01 };
        case 'diode': return { ...props, value: 0, unit: '' };
        default: return props;
    }
}

function cloneSimulationPayload(payload) {
    const clone = new Map();
    if (!(payload instanceof Map)) return clone;
    payload.forEach((value, key) => clone.set(key, deepClone(value)));
    clone.meta = deepClone(payload.meta || {});
    clone.nodeVoltages = Array.isArray(payload.nodeVoltages) ? [...payload.nodeVoltages] : [];
    return clone;
}

export class StateManager {
    constructor() {
        this.state = normalizeSceneState({ components: [], wires: [], nextId: 1, experimentMode: 'standard' });
        this.netlistState = null;
        this.simulationSource = 'scene';
        this.simulationBlockedReason = null;
        this.history = [];
        this.historyIndex = -1;
        this.listeners = [];
        this.selectedId = null;
        this.solver = new CircuitSolver();
        this.lastConvergedSimulation = null;
        this.lastSimulationMeta = null;

        this.isPlaying = true;
        this.simTime = 0;
        this.lastFrameTime = 0;
        this.simSubSteps = 2;
        this.simNotifyIntervalMs = 33;
        this.lastSimNotifyTime = 0;
        this.startLoop();
    }

    subscribe(fn) { this.listeners.push(fn); }
    notify(evt, data) { this.listeners.forEach((fn) => fn(evt, data)); }

    createSnapshot() {
        return {
            state: deepClone(this.state),
            netlistState: deepClone(this.netlistState),
            simulationSource: this.simulationSource,
            simulationBlockedReason: this.simulationBlockedReason,
        };
    }

    saveState() {
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        this.history.push(JSON.stringify(this.createSnapshot()));
        this.historyIndex += 1;
        if (this.history.length > 50) {
            this.history.shift();
            this.historyIndex -= 1;
        }
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex -= 1;
            this.restoreState(this.history[this.historyIndex]);
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex += 1;
            this.restoreState(this.history[this.historyIndex]);
        }
    }

    restoreState(json) {
        const parsed = typeof json === 'string' ? JSON.parse(json) : json;
        const snapshot = normalizeSnapshot(parsed);
        this.state = normalizeSceneState(snapshot.state);
        this.netlistState = snapshot.netlistState;
        this.simulationSource = snapshot.simulationSource;
        this.simulationBlockedReason = snapshot.simulationBlockedReason;
        this.selectedId = null;

        this.state.components.forEach((component) => {
            component.simData = { v: 0, i: 0, measurement: { terminalVoltage: 0, branchCurrent: 0, displayValue: 0 } };
            if (!component.simState) {
                component.simState = { v: 0, i: 0, omega: 0, R: 0, isOn: false };
            }
            if (component.type === 'potentiometer') syncPotentiometerProperties(component.properties);
        });
        this.lastConvergedSimulation = null;
        this.lastSimulationMeta = null;

        this.notify('STATE_RESTORED', this.state);
        this.notify('EXPERIMENT_MODE_CHANGED', { mode: this.state.experimentMode, source: 'restore' });
    }

    getExportData() {
        return JSON.stringify(this.state, null, 2);
    }

    getNetlistExportData() {
        return JSON.stringify(this.netlistState || { nodes: [], components: [] }, null, 2);
    }

    getNetlistState() {
        return deepClone(this.netlistState);
    }

    getSimulationBlockedReason() {
        return this.simulationBlockedReason;
    }

    getExperimentMode() {
        return normalizeExperimentMode(this.state.experimentMode);
    }

    setExperimentMode(mode) {
        const nextMode = normalizeExperimentMode(mode);
        if (this.state.experimentMode === nextMode) return false;
        this.saveState();
        this.state.experimentMode = nextMode;
        this.notify('EXPERIMENT_MODE_CHANGED', { mode: nextMode, source: 'user' });
        return true;
    }

    loadFromData(data) {
        try {
            const parsed = typeof data === 'string' ? JSON.parse(data) : data;
            if (parsed && parsed.netlist && parsed.scene) {
                this.loadFromNetlist(parsed.netlist, parsed.scene);
                return;
            }

            const targetState = withExperimentModeFallback(parsed.experiments ? parsed.experiments[0].data : parsed, this.getExperimentMode());
            if (!targetState.components || !targetState.wires) {
                throw new Error('JSON 格式不正确');
            }

            this.saveState();
            this.restoreState({
                state: targetState,
                netlistState: null,
                simulationSource: 'scene',
                simulationBlockedReason: null,
            });

            let maxId = 0;
            [...targetState.components, ...targetState.wires].forEach((item) => {
                const num = parseInt(String(item.id).split('_')[1], 10);
                if (Number.isFinite(num)) maxId = Math.max(maxId, num);
            });
            this.state.nextId = maxId + 1;
        } catch (error) {
            console.error(error);
            alert('加载失败：请检查 JSON 格式');
        }
    }

    loadFromNetlist(netlist, scene = null, options = {}) {
        const nextScene = normalizeSceneState(withExperimentModeFallback(scene || { components: [], wires: [], nextId: 1 }, this.getExperimentMode()));
        if (!Array.isArray(nextScene.components) || !Array.isArray(nextScene.wires)) {
            throw new Error('loadFromNetlist requires a valid scene payload.');
        }

        const nextNetlist = deepClone(netlist || { nodes: [], components: [] });
        if (!Array.isArray(nextNetlist.components) || !Array.isArray(nextNetlist.nodes)) {
            throw new Error('loadFromNetlist requires a valid netlist payload.');
        }

        const componentPairs = [];
        for (let index = 0; index < Math.min(nextNetlist.components.length, nextScene.components.length); index += 1) {
            componentPairs.push([nextNetlist.components[index], nextScene.components[index]]);
        }
        componentPairs.forEach(([netComponent, sceneComponent]) => {
            netComponent.id = sceneComponent.id;
            netComponent.type = sceneComponent.type;
            netComponent.kind = netComponent.kind || sceneComponent.type;
            netComponent.properties = deepClone(sceneComponent.properties || defaultComponentProps(sceneComponent.type));
            netComponent.params = { ...(netComponent.params || {}) };
            netComponent.labels = { ...(netComponent.labels || {}) };
        });

        this.saveState();
        this.restoreState({
            state: nextScene,
            netlistState: nextNetlist,
            simulationSource: 'netlist',
            simulationBlockedReason: options.simulationBlockedReason || null,
        });

        let maxId = 0;
        [...nextScene.components, ...nextScene.wires].forEach((item) => {
            const num = parseInt(String(item.id).split('_')[1], 10);
            if (Number.isFinite(num)) maxId = Math.max(maxId, num);
        });
        this.state.nextId = maxId + 1;
    }

    getSimulationSource() {
        return this.simulationSource;
    }

    setSimulationBlocked(reason = null) {
        this.simulationBlockedReason = reason || null;
        this.notify('SIMULATION_BLOCKED', { reason: this.simulationBlockedReason });
    }

    resetSimulationSnapshots() {
        this.lastConvergedSimulation = null;
        this.lastSimulationMeta = null;
    }

    invalidateNetlistState(reason = 'scene-edit') {
        if (!this.netlistState) return;
        this.netlistState = null;
        this.simulationSource = 'scene';
        this.simulationBlockedReason = null;
        this.resetSimulationSnapshots();
        this.notify('NETLIST_INVALIDATED', { reason });
    }

    syncNetlistComponentProps(id, patch) {
        if (!this.netlistState?.components) return;
        const component = this.netlistState.components.find((item) => item.id === id);
        if (!component) return;
        component.params = { ...(component.params || {}), ...patch };
        component.properties = { ...(component.properties || {}), ...patch };
        if (component.type === 'potentiometer' || component.kind === 'potentiometer') {
            syncPotentiometerProperties(component.properties);
            component.params.percent = component.properties.percent;
            component.params.connectionMode = component.properties.connectionMode;
            component.params.fixedPin = component.properties.fixedPin;
        }
        if (patch.rotation !== undefined) {
            component.labels = { ...(component.labels || {}), rotation: patch.rotation };
        }
    }

    startLoop() {
        const loop = (timestamp) => {
            if (!this.lastFrameTime) this.lastFrameTime = timestamp;
            const dt = Math.min((timestamp - this.lastFrameTime) / 1000, 0.05);
            this.lastFrameTime = timestamp;

            if (this.isPlaying && dt > 0) {
                if (this.state.components.length === 0) {
                    this.animationFrameId = requestAnimationFrame(loop);
                    return;
                }
                if (this.simulationBlockedReason) {
                    this.animationFrameId = requestAnimationFrame(loop);
                    return;
                }

                this.simTime += dt;
                const stepDt = dt / this.simSubSteps;
                let result;
                for (let index = 0; index < this.simSubSteps; index += 1) {
                    result = this.netlistState
                        ? this.solver.solveNetlist(this.netlistState, this.simTime + index * stepDt, stepDt, { experimentMode: this.getExperimentMode() })
                        : this.solver.solve(this.state.components, this.state.wires, this.simTime + index * stepDt, stepDt, { experimentMode: this.getExperimentMode() });
                }

                if (result) {
                    let displayResult = result;
                    const converged = result.meta?.converged !== false;
                    if (converged) {
                        this.lastConvergedSimulation = cloneSimulationPayload(result);
                    } else if (this.lastConvergedSimulation) {
                        displayResult = cloneSimulationPayload(this.lastConvergedSimulation);
                        displayResult.meta = {
                            ...(this.lastConvergedSimulation.meta || {}),
                            ...(result.meta || {}),
                            frozenFromLastConverged: true,
                        };
                        displayResult.nodeVoltages = Array.isArray(result.nodeVoltages) && result.nodeVoltages.length
                            ? [...result.nodeVoltages]
                            : [...(this.lastConvergedSimulation.nodeVoltages || [])];
                    }
                    this.lastSimulationMeta = deepClone(displayResult.meta || {});

                    this.state.components.forEach((component) => {
                        const solved = displayResult.get(component.id);
                        if (solved) {
                            component.simData = solved;
                            if (component.type === 'bulb' || component.type === 'potentiometer') {
                                component.simData.currentR = component.simState.R || component.properties.currentRes;
                            }
                        }
                        if (component.type === 'motor' && component.simState) {
                            component.simData.omega = component.simState.omega;
                        }
                    });

                    if (!this.lastSimNotifyTime || (timestamp - this.lastSimNotifyTime >= this.simNotifyIntervalMs)) {
                        this.lastSimNotifyTime = timestamp;
                        this.notify('SIMULATION_UPDATE', displayResult);
                    }
                }
            }

            this.animationFrameId = requestAnimationFrame(loop);
        };

        this.animationFrameId = requestAnimationFrame(loop);
    }

    addComponent(type, x, y) {
        this.saveState();
        this.invalidateNetlistState('add-component');
        this.resetSimulationSnapshots();
        const component = {
            id: `comp_${this.state.nextId++}`,
            type,
            x,
            y,
            properties: defaultComponentProps(type),
            simData: null,
            simState: { v: 0, i: 0, omega: 0, R: 0, isOn: false }
        };
        this.state.components.push(component);
        this.notify('COMPONENT_ADDED', component);
    }

    toggleSwitch(id) {
        const component = this.state.components.find((item) => item.id === id);
        if (component && component.type === 'switch') {
            this.saveState();
            component.properties.isOpen = !component.properties.isOpen;
            this.syncNetlistComponentProps(id, { isOpen: component.properties.isOpen });
            this.notify('COMPONENT_CHANGED', component);
        }
    }

    rotateComponent(id) {
        const component = this.state.components.find((item) => item.id === id);
        if (component) {
            this.saveState();
            component.properties.rotation = (component.properties.rotation + 90) % 360;
            this.syncNetlistComponentProps(id, { rotation: component.properties.rotation });
            this.notify('COMPONENT_CHANGED', component);
        }
    }

    rotateSelected() {
        if (this.selectedId) this.rotateComponent(this.selectedId);
    }

    addWire(x1, y1, x2, y2) {
        this.saveState();
        this.invalidateNetlistState('add-wire');
        this.resetSimulationSnapshots();
        const wire = { id: `wire_${this.state.nextId++}`, points: [x1, y1, x2, y2] };
        this.state.wires.push(wire);
        this.notify('WIRE_ADDED', wire);
    }

    updateComponentPosition(id, x, y) {
        const component = this.state.components.find((item) => item.id === id);
        if (component) {
            component.x = x;
            component.y = y;
        }
    }

    updateComponentProperty(id, value) {
        this.updateComponentProps(id, { value });
    }

    updateComponentProps(id, patch) {
        const component = this.state.components.find((item) => item.id === id);
        if (component) {
            this.saveState();
            component.properties = { ...component.properties, ...patch };
            if (component.type === 'potentiometer') syncPotentiometerProperties(component.properties);
            if (component.simState) {
                component.simState.v = 0;
                component.simState.i = 0;
            }
            this.resetSimulationSnapshots();
            this.syncNetlistComponentProps(id, patch);
            this.notify('PROPERTY_CHANGED', component);
        }
    }

    updatePotentiometer(id, percent) {
        const component = this.state.components.find((item) => item.id === id);
        if (component && component.type === 'potentiometer') {
            this.saveState();
            const safePercent = Math.max(0.0001, parseFloat(percent));
            const maxR = parseFloat(component.properties.value) || 100;
            component.properties.percent = safePercent;
            component.properties.currentRes = maxR * safePercent;
            syncPotentiometerProperties(component.properties);
            this.resetSimulationSnapshots();
            this.syncNetlistComponentProps(id, {
                percent: component.properties.percent,
                currentRes: component.properties.currentRes,
                connectionMode: component.properties.connectionMode,
                fixedPin: component.properties.fixedPin,
            });
            this.notify('PROPERTY_CHANGED', component);
        }
    }

    selectObject(id, type) {
        this.selectedId = id;
        this.notify('OBJECT_SELECTED', { id, type });
        if (type === 'component') {
            this.notify('COMPONENT_PROPS_READY', this.state.components.find((component) => component.id === id));
        }
    }

    deleteSelected() {
        if (!this.selectedId) return;
        this.saveState();
        this.invalidateNetlistState('delete-selected');
        this.resetSimulationSnapshots();
        this.state.components = this.state.components.filter((component) => component.id !== this.selectedId);
        this.state.wires = this.state.wires.filter((wire) => wire.id !== this.selectedId);
        this.notify('COMPONENT_DELETED', this.selectedId);
        this.notify('WIRE_DELETED', this.selectedId);
        this.selectedId = null;
    }

    clearAll() {
        this.saveState();
        this.state.components = [];
        this.state.wires = [];
        this.netlistState = null;
        this.simulationSource = 'scene';
        this.simulationBlockedReason = null;
        this.resetSimulationSnapshots();
        this.selectedId = null;
        this.notify('STATE_RESTORED', this.state);
    }

    recordAction() {
        this.saveState();
    }

    getComponent(id) {
        return this.state.components.find((component) => component.id === id);
    }

    getAllComponents() {
        return this.state.components;
    }

    getAllWires() {
        return this.state.wires;
    }
}
