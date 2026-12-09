export class CircuitSolver {
    constructor() {
        this.nodeMap = new Map();
        this.nodes = [];
        this.lastX = [];
        this.lastNodeVoltages = [];
        this.lastMeta = null;
        this.lastConvergedX = [];
        this.lastConvergedNodeVoltages = [];
        this.lastConvergedResults = null;
        this.directContactTolerance = 12;
        this.currentExperimentMode = "standard";
        this.solverConfig = {
            maxNewtonIterations: 20,
            maxSubstepDepth: 4,
            absoluteTolerance: 1e-6,
            relativeTolerance: 1e-4,
            residualTolerance: 1e-5,
            minimumTimeStep: 1e-5,
        };
    }

    solve(components, wires, time, dt, options = {}) {
        this.currentExperimentMode = options.experimentMode || "standard";
        return this.solvePrepared(components, () => this.buildTopology(components, wires), time, dt);
    }

    solveNetlist(netlist, time, dt, options = {}) {
        this.currentExperimentMode = options.experimentMode || "standard";
        const components = this.normalizeNetlist(netlist);
        return this.solvePrepared(components, () => this.buildNetlistTopology(components), time, dt);
    }

    solvePrepared(components, topologyBuilder, time, dt) {
        this.nodeMap.clear();
        topologyBuilder();
        if (!Array.isArray(components) || components.length === 0) {
            return this.decorateResultMap(new Map(), {
                converged: true,
                iterations: 0,
                timeStep: dt || 0,
                fallbackUsed: "none",
                reason: "",
                strictMeasurementMode: false,
                frozenFromLastConverged: false,
            }, []);
        }

        const strictMeasurementMode = this.shouldUseStrictMeasurementMode(components);
        const snapshot = this.captureComponentStates(components);
        const solved = this.solveWithAdaptiveSubsteps(components, time - dt, time, Math.max(dt || 0, 1e-6));

        if (!solved.converged) {
            this.restoreComponentStates(components, snapshot);
            const fallbackResults = this.lastConvergedResults
                ? this.cloneResultMap(this.lastConvergedResults)
                : this.buildFallbackResults(components);
            const meta = {
                converged: false,
                iterations: solved.iterations || 0,
                timeStep: solved.timeStep || dt || 0,
                fallbackUsed: solved.fallbackUsed || "none",
                reason: solved.reason || "未收敛，已保留上一收敛步读数。",
                strictMeasurementMode,
                frozenFromLastConverged: Boolean(this.lastConvergedResults),
            };
            this.lastMeta = meta;
            return this.decorateResultMap(
                fallbackResults,
                meta,
                this.lastConvergedNodeVoltages.length ? this.lastConvergedNodeVoltages : this.lastNodeVoltages
            );
        }

        const meta = {
            converged: true,
            iterations: solved.iterations || 0,
            timeStep: solved.timeStep || dt || 0,
            fallbackUsed: solved.fallbackUsed || "none",
            reason: solved.reason || "",
            strictMeasurementMode,
            frozenFromLastConverged: false,
        };
        this.lastX = [...solved.x];
        this.lastNodeVoltages = solved.x.slice(0, this.nodes.length);
        this.lastMeta = meta;
        this.lastConvergedX = [...solved.x];
        this.lastConvergedNodeVoltages = [...this.lastNodeVoltages];
        this.lastConvergedResults = this.cloneResultMap(solved.results);
        this.nodes = [...this.lastNodeVoltages];
        return this.decorateResultMap(solved.results, meta, this.lastNodeVoltages);
    }

    normalizeNetlist(netlist) {
        const components = Array.isArray(netlist?.components) ? netlist.components : [];
        return components.map((component, index) => this.normalizeNetlistComponent(component, index + 1));
    }

    normalizeNetlistComponent(component, index) {
        const params = component?.params || {};
        const labels = component?.labels || {};
        const type = String(component?.type || component?.kind || "").trim();
        const id = String(component?.id || `comp_${index}`);
        const pins = this.normalizeNetlistPins(component?.pins || {});
        const properties = this.defaultProperties(type);

        if (type === "resistor") {
            properties.value = parseFloat(params.value ?? params.resistance ?? properties.value) || properties.value;
            properties.unit = params.unit || properties.unit;
        } else if (type === "potentiometer") {
            properties.value = parseFloat(params.value ?? params.resistance ?? properties.value) || properties.value;
            properties.unit = params.unit || properties.unit;
            properties.percent = this.clamp(parseFloat(params.percent ?? params.position ?? properties.percent) || properties.percent, 0.0001, 0.9999);
            properties.currentRes = properties.value * properties.percent;
            properties.connectionMode = params.connectionMode || this.inferPotentiometerMode(pins);
            properties.fixedPin = Number.isFinite(Number(params.fixedPin))
                ? Number(params.fixedPin)
                : (pins.pin0 && pins.pin2 ? 0 : 1);
        } else if (type === "battery") {
            properties.value = parseFloat(params.value ?? params.voltage ?? properties.value) || properties.value;
            properties.unit = params.unit || properties.unit;
            properties.resistance = parseFloat(params.resistance ?? params.internalResistance ?? properties.resistance) || properties.resistance;
        } else if (type === "ac_source") {
            properties.value = parseFloat(params.value ?? params.voltage ?? params.amplitude ?? properties.value) || properties.value;
            properties.unit = params.unit || properties.unit;
            properties.freq = parseFloat(params.freq ?? params.frequency ?? properties.freq) || properties.freq;
        } else if (type === "bulb") {
            properties.ratedV = parseFloat(params.ratedV ?? params.ratedVoltage ?? params.voltage ?? properties.ratedV) || properties.ratedV;
            properties.ratedP = parseFloat(params.ratedP ?? params.ratedPower ?? params.power ?? properties.ratedP) || properties.ratedP;
        } else if (type === "switch") {
            properties.isOpen = Boolean(params.isOpen ?? params.open ?? properties.isOpen);
        } else if (type === "capacitor") {
            properties.value = parseFloat(params.value ?? params.capacitance ?? properties.value) || properties.value;
            properties.unit = params.unit || properties.unit;
        } else if (type === "inductor") {
            properties.value = parseFloat(params.value ?? params.inductance ?? properties.value) || properties.value;
            properties.unit = params.unit || properties.unit;
            properties.resistance = parseFloat(params.resistance ?? params.seriesResistance ?? properties.resistance) || properties.resistance;
        } else if (type === "voltmeter") {
            properties.unit = params.unit || properties.unit;
            properties.internalResistance = parseFloat(params.internalResistance ?? params.resistance ?? properties.internalResistance) || properties.internalResistance;
        } else if (type === "ammeter") {
            properties.unit = params.unit || properties.unit;
            properties.internalResistance = parseFloat(params.internalResistance ?? params.resistance ?? properties.internalResistance) || properties.internalResistance;
        }

        properties.rotation = parseFloat(labels.rotation ?? params.rotation ?? properties.rotation) || 0;
        return {
            id,
            type,
            kind: type,
            pins,
            params: { ...params },
            labels: { ...labels },
            properties,
        };
    }

    normalizeNetlistPins(pins) {
        const alias = {
            pin0: "pin0",
            left: "pin0",
            a: "pin0",
            "1": "pin0",
            p1: "pin0",
            start: "pin0",
            anode: "pin0",
            positive: "pin0",
            pin1: "pin1",
            right: "pin1",
            b: "pin1",
            "2": "pin1",
            "3": "pin1",
            p2: "pin1",
            p3: "pin1",
            end: "pin1",
            cathode: "pin1",
            negative: "pin1",
            pin2: "pin2",
            mid: "pin2",
            middle: "pin2",
            slider: "pin2",
            wiper: "pin2",
            cursor: "pin2",
        };
        const normalized = {};
        Object.entries(pins || {}).forEach(([rawPin, nodeId]) => {
            if (nodeId === null || nodeId === undefined) return;
            const key = String(rawPin).trim().toLowerCase().replace(/[\s-]+/g, "_");
            normalized[alias[key] || rawPin] = String(nodeId);
        });
        return normalized;
    }

    inferPotentiometerMode(pins) {
        const used = new Set(Object.keys(pins || {}));
        if (used.has("pin0") && used.has("pin1") && used.has("pin2")) return "divider";
        return "rheostat";
    }

    defaultProperties(type) {
        switch (type) {
            case "resistor": return { value: 10, unit: "Ω", rotation: 0 };
            case "potentiometer": return { value: 100, unit: "Ω", percent: 0.5, currentRes: 50, connectionMode: "rheostat", fixedPin: 0, rotation: 0 };
            case "battery": return { value: 3, unit: "V", resistance: 0.5, rotation: 0 };
            case "ac_source": return { value: 10, unit: "V", freq: 50, rotation: 0 };
            case "bulb": return { ratedV: 3, ratedP: 1.8, rotation: 0 };
            case "switch": return { value: 0, unit: "", isOpen: true, rotation: 0 };
            case "capacitor": return { value: 100, unit: "uF", rotation: 0 };
            case "inductor": return { value: 50, unit: "mH", resistance: 1, rotation: 0 };
            case "motor": return { value: 0, unit: "W", ratedV: 3, ratedP: 1, rotation: 0 };
            case "voltmeter": return { value: 0, unit: "V", rotation: 0, internalResistance: 1000000 };
            case "ammeter": return { value: 0, unit: "A", rotation: 0, internalResistance: 0.01 };
            case "diode": return { value: 0, unit: "", rotation: 0 };
            default: return { value: 0, unit: "", rotation: 0 };
        }
    }

    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    isJuniorIdealMode() {
        return this.currentExperimentMode === "junior_ideal";
    }

    getBulbBaseResistance(component) {
        const ratedVoltage = parseFloat(component.properties.ratedV) || 3;
        const ratedPower = parseFloat(component.properties.ratedP) || 1.8;
        return (ratedVoltage * ratedVoltage) / ratedPower;
    }

    getMeterResistance(component) {
        const configured = parseFloat(component.properties.internalResistance);
        if (component.type === "voltmeter") {
            if (this.isJuniorIdealMode()) return 1e12;
            return configured > 0 ? configured : 1000000;
        }
        if (component.type === "ammeter") {
            if (this.isJuniorIdealMode()) return 1e-9;
            return configured >= 0 ? Math.max(configured, 1e-9) : 0.01;
        }
        return 1;
    }

    getComponentPinAnchors(component) {
        const rotation = component.properties.rotation || 0;
        const radians = (rotation * Math.PI) / 180;
        const cos = Math.round(Math.cos(radians));
        const sin = Math.round(Math.sin(radians));
        const pins = [
            {
                componentId: component.id,
                key: `${component.id}_0`,
                x: component.x + (-40 * cos),
                y: component.y + (-40 * sin),
            },
            {
                componentId: component.id,
                key: `${component.id}_1`,
                x: component.x + (40 * cos),
                y: component.y + (40 * sin),
            }
        ];

        if (component.type === "potentiometer") {
            pins.push({
                componentId: component.id,
                key: `${component.id}_2`,
                x: component.x + (40 * sin),
                y: component.y + (-40 * cos),
            });
        }

        return pins;
    }

    shouldUseStrictMeasurementMode(components) {
        return components.some((component) => ["bulb", "diode", "capacitor", "inductor"].includes(component.type));
    }

    solveWithAdaptiveSubsteps(components, startTime, endTime, dt, depth = 0) {
        const snapshot = this.captureComponentStates(components);
        const single = this.solveSingleStep(components, endTime, dt);
        if (single.converged) return single;

        this.restoreComponentStates(components, snapshot);
        if (depth >= this.solverConfig.maxSubstepDepth || dt <= this.solverConfig.minimumTimeStep) {
            return {
                converged: false,
                iterations: single.iterations || 0,
                timeStep: dt,
                fallbackUsed: single.fallbackUsed || "substep-limit",
                reason: single.reason || "达到最小步长后仍未收敛。",
            };
        }

        const midTime = startTime + dt / 2;
        const left = this.solveWithAdaptiveSubsteps(components, startTime, midTime, dt / 2, depth + 1);
        if (!left.converged) {
            this.restoreComponentStates(components, snapshot);
            return left;
        }

        const right = this.solveWithAdaptiveSubsteps(components, midTime, endTime, dt / 2, depth + 1);
        if (!right.converged) {
            this.restoreComponentStates(components, snapshot);
            return right;
        }

        return {
            ...right,
            iterations: (left.iterations || 0) + (right.iterations || 0),
            timeStep: dt,
            fallbackUsed: "time-step-split",
            reason: "通过时间步细分完成收敛。",
        };
    }

    solveSingleStep(components, time, dt) {
        const scenarios = [
            { label: "newton", gmin: 1e-9, sourceScaleSequence: [1] },
            { label: "gmin", gmin: 1e-7, sourceScaleSequence: [1] },
            { label: "gmin-strong", gmin: 1e-5, sourceScaleSequence: [1] },
            { label: "source-stepping", gmin: 1e-7, sourceScaleSequence: [0.25, 0.5, 0.75, 1] },
        ];
        let lastFailure = { converged: false, iterations: 0, timeStep: dt, fallbackUsed: "newton", reason: "牛顿迭代未收敛。" };

        for (const scenario of scenarios) {
            const scenarioSnapshot = this.captureComponentStates(components);
            let guess = this.createInitialGuess(components);
            let staged = null;
            let totalIterations = 0;
            let failed = false;

            for (const sourceScale of scenario.sourceScaleSequence) {
                const step = this.runNewtonSolve(components, time, dt, guess, { gmin: scenario.gmin, sourceScale });
                totalIterations += step.iterations || 0;
                if (!step.converged) {
                    failed = true;
                    lastFailure = {
                        converged: false,
                        iterations: totalIterations,
                        timeStep: dt,
                        fallbackUsed: scenario.label,
                        reason: step.reason || "牛顿迭代未收敛。",
                    };
                    break;
                }
                staged = step;
                guess = [...step.x];
            }

            if (!failed && staged) {
                components.forEach((component) => this.postStep(component, staged.results.get(component.id), dt));
                return {
                    converged: true,
                    iterations: totalIterations,
                    timeStep: dt,
                    fallbackUsed: scenario.label === "newton" ? "none" : scenario.label,
                    reason: scenario.label === "newton" ? "" : `采用 ${scenario.label} 完成收敛。`,
                    x: staged.x,
                    results: staged.results,
                };
            }

            this.restoreComponentStates(components, scenarioSnapshot);
        }

        return lastFailure;
    }

    runNewtonSolve(components, time, dt, initialGuess, options = {}) {
        const stateSize = this.getUnknownCount(components);
        let x = Array.isArray(initialGuess) && initialGuess.length === stateSize
            ? [...initialGuess]
            : new Array(stateSize).fill(0);

        for (let iteration = 0; iteration < this.solverConfig.maxNewtonIterations; iteration += 1) {
            const { A, B } = this.buildMatrix(components, time, dt, x, options);
            const solved = this.gauss(A, B);
            if (!this.isFiniteVector(solved)) {
                return { converged: false, iterations: iteration + 1, reason: "线性方程求解出现非有限值。" };
            }

            const next = this.applyLineSearch(components, time, dt, x, solved, options);
            const delta = this.maxDelta(x, next);
            const magnitude = this.maxAbs(next);
            const residual = this.computeResidualNorm(next, components, time, dt, options);
            x = next;

            const tolerance = this.solverConfig.absoluteTolerance + this.solverConfig.relativeTolerance * Math.max(1, magnitude);
            if (delta <= tolerance && residual <= this.solverConfig.residualTolerance) {
                return {
                    converged: true,
                    iterations: iteration + 1,
                    x,
                    results: this.extractResults(x, components, time, dt),
                };
            }
        }

        return { converged: false, iterations: this.solverConfig.maxNewtonIterations, reason: "牛顿迭代达到上限仍未收敛。" };
    }

    createInitialGuess(components) {
        const size = this.getUnknownCount(components);
        if (Array.isArray(this.lastConvergedX) && this.lastConvergedX.length === size) return [...this.lastConvergedX];
        if (Array.isArray(this.lastX) && this.lastX.length === size) return [...this.lastX];
        return new Array(size).fill(0);
    }

    getUnknownCount(components) {
        return this.nodes.length + components.filter((component) => ["battery", "ac_source"].includes(component.type)).length;
    }

    captureComponentStates(components) {
        const snapshot = new Map();
        components.forEach((component) => {
            snapshot.set(component.id, JSON.parse(JSON.stringify(component.simState || { v: 0, i: 0, omega: 0, R: 0, isOn: false })));
        });
        return snapshot;
    }

    restoreComponentStates(components, snapshot) {
        components.forEach((component) => {
            component.simState = JSON.parse(JSON.stringify(snapshot.get(component.id) || { v: 0, i: 0, omega: 0, R: 0, isOn: false }));
        });
    }

    buildFallbackResults(components) {
        const results = new Map();
        components.forEach((component) => {
            const result = this.createMeasurementResult(component, component.simState?.v || 0, component.simState?.i || 0);
            if (component.type === "bulb") result.currentR = component.simState?.R || this.getBulbResistance(component, component.simState?.v || 0);
            results.set(component.id, result);
        });
        return results;
    }

    decorateResultMap(results, meta, nodeVoltages) {
        results.meta = { ...meta };
        results.nodeVoltages = Array.isArray(nodeVoltages) ? [...nodeVoltages] : [];
        return results;
    }

    cloneResultMap(results) {
        const clone = new Map();
        results.forEach((value, key) => clone.set(key, JSON.parse(JSON.stringify(value))));
        clone.meta = results.meta ? JSON.parse(JSON.stringify(results.meta)) : {};
        clone.nodeVoltages = Array.isArray(results.nodeVoltages) ? [...results.nodeVoltages] : [];
        return clone;
    }

    postStep(c, res, dt) {
        if (!c.simState) c.simState = { v: 0, i: 0, omega: 0, R: 0, isOn: false };
        if (!res) return;
        c.simState.v = Number.isFinite(res.v) ? res.v : 0;
        c.simState.i = Number.isFinite(res.i) ? res.i : 0;
        if (c.type === "bulb") {
            c.simState.R = res.currentR || this.getBulbResistance(c, res.v);
        }
        if (c.type === "diode") {
            c.simState.isOn = res.v > 0.55;
        }
        if (c.type === "motor") {
            const torqueConstant = 0.05;
            const drag = 0.001 * c.simState.omega;
            const inertia = 0.01;
            const torque = torqueConstant * c.simState.i;
            c.simState.omega += ((torque - drag) / inertia) * dt;
            c.simState.omega = Math.max(-800, Math.min(800, c.simState.omega));
            if (!Number.isFinite(c.simState.omega)) c.simState.omega = 0;
        }
    }

    buildMatrix(components, time, dt, xGuess, options = {}) {
        const vSources = components.filter((component) => ["battery", "ac_source"].includes(component.type));
        const size = this.nodes.length + vSources.length;
        const A = Array(size).fill(0).map(() => Array(size).fill(0));
        const B = Array(size).fill(0);
        const getId = (id, pin) => this.nodeMap.get(`${id}_${pin}`);
        const gmin = Math.max(options.gmin || 0, 1e-12);
        const sourceScale = options.sourceScale ?? 1;

        for (let i = 0; i < this.nodes.length; i += 1) A[i][i] += gmin;

        const addG = (n1, n2, g) => {
            if (n1 >= 0) A[n1][n1] += g;
            if (n2 >= 0) A[n2][n2] += g;
            if (n1 >= 0 && n2 >= 0) {
                A[n1][n2] -= g;
                A[n2][n1] -= g;
            }
        };
        const addJ = (n, j) => {
            if (n >= 0) B[n] += j;
        };

        components.forEach((component) => {
            if (component.type === "potentiometer") {
                const nLeft = getId(component.id, 0);
                const nRight = getId(component.id, 1);
                const nWiper = getId(component.id, 2);
                const totalResistance = Math.max(parseFloat(component.properties.value) || 100, 1e-6);
                const percent = this.clamp(component.properties.percent ?? 0.5, 0.001, 0.999);
                const leftResistance = Math.max(totalResistance * percent, 1e-6);
                const rightResistance = Math.max(totalResistance * (1 - percent), 1e-6);
                addG(nLeft, nWiper, 1 / leftResistance);
                addG(nRight, nWiper, 1 / rightResistance);
                return;
            }

            if (["battery", "ac_source"].includes(component.type)) return;

            const n1 = getId(component.id, 0);
            const n2 = getId(component.id, 1);
            const voltage = this.getVoltageFromSolution(xGuess || [], n1, n2);
            const linearized = this.linearizeBranch(component, voltage, dt);
            addG(n1, n2, linearized.conductance);
            addJ(n2, linearized.currentOffset);
            addJ(n1, -linearized.currentOffset);
        });

        let idx = this.nodes.length;
        vSources.forEach((component) => {
            const n1 = getId(component.id, 0);
            const n2 = getId(component.id, 1);
            let voltage = 0;
            if (component.type === "battery") {
                voltage = parseFloat(component.properties.value) || 0;
            } else if (component.type === "ac_source") {
                const amplitude = parseFloat(component.properties.value) || 220;
                const frequency = parseFloat(component.properties.freq) || 50;
                voltage = amplitude * Math.sin(2 * Math.PI * frequency * time);
            }
            voltage *= sourceScale;

            if (n1 >= 0) {
                A[idx][n1] = 1;
                A[n1][idx] = 1;
            }
            if (n2 >= 0) {
                A[idx][n2] = -1;
                A[n2][idx] = -1;
            }
            if (component.type === "battery" && !this.isJuniorIdealMode()) {
                const resistance = parseFloat(component.properties.resistance) || 0;
                if (resistance > 0) A[idx][idx] -= resistance;
            }
            B[idx] = voltage;
            idx += 1;
        });

        return { A, B };
    }

    extractResults(x, components, time, dt) {
        const results = new Map();
        const getId = (id, pin) => this.nodeMap.get(`${id}_${pin}`);
        const sourceIndices = new Map();
        components
            .filter((component) => ["battery", "ac_source"].includes(component.type))
            .forEach((component, index) => sourceIndices.set(component.id, this.nodes.length + index));

        components.forEach((component) => {
            const n1 = getId(component.id, 0);
            const n2 = getId(component.id, 1);
            const v1 = (n1 >= 0 && n1 < x.length) ? x[n1] : 0;
            const v2 = (n2 >= 0 && n2 < x.length) ? x[n2] : 0;

            if (component.type === "potentiometer") {
                const nW = getId(component.id, 2);
                const vW = (nW >= 0 && nW < x.length) ? x[nW] : 0;
                const totalResistance = Math.max(parseFloat(component.properties.value) || 100, 1e-6);
                const percent = this.clamp(component.properties.percent ?? 0.5, 0.001, 0.999);
                const current = (v1 - vW) / (totalResistance * percent);
                results.set(component.id, this.createMeasurementResult(component, v1 - v2, current));
                return;
            }

            let current = 0;
            const voltage = v1 - v2;
            if (sourceIndices.has(component.id)) {
                current = x[sourceIndices.get(component.id)] || 0;
            } else {
                current = this.evaluateBranch(component, voltage, dt).current;
            }
            const result = this.createMeasurementResult(component, voltage, current);
            if (component.type === "bulb") result.currentR = this.getBulbResistance(component, voltage);
            results.set(component.id, result);
        });
        return results;
    }

    linearizeBranch(component, voltage, dt) {
        const branch = this.evaluateBranch(component, voltage, dt);
        let conductance = branch.conductance;
        if (!Number.isFinite(conductance)) {
            conductance = this.numericDerivative((value) => this.evaluateBranch(component, value, dt).current, voltage);
        }
        if (!Number.isFinite(conductance)) conductance = 1e-9;
        return {
            conductance,
            currentOffset: branch.current - conductance * voltage,
        };
    }

    evaluateBranch(component, voltage, dt) {
        if (component.type === "resistor") {
            const resistance = Math.max(parseFloat(component.properties.value) || 1e-3, 1e-6);
            const conductance = 1 / resistance;
            return { current: conductance * voltage, conductance };
        }
        if (component.type === "switch") {
            const conductance = component.properties.isOpen ? 1e-9 : 1e3;
            return { current: conductance * voltage, conductance };
        }
        if (component.type === "voltmeter" || component.type === "ammeter") {
            const conductance = 1 / this.getMeterResistance(component);
            return { current: conductance * voltage, conductance };
        }
        if (component.type === "bulb") {
            const resistance = this.getBulbResistance(component, voltage);
            return {
                current: voltage / resistance,
                conductance: this.numericDerivative((value) => value / this.getBulbResistance(component, value), voltage),
            };
        }
        if (component.type === "diode") {
            return this.getDiodeModel(component, voltage);
        }
        if (component.type === "motor") {
            const ratedV = parseFloat(component.properties.ratedV) || 3;
            const ratedP = parseFloat(component.properties.ratedP) || 1;
            let resistance = (ratedV * ratedV) / Math.max(5 * ratedP, 1e-6);
            if (resistance < 0.1) resistance = 0.1;
            const conductance = 1 / resistance;
            const backEmf = (component.simState?.omega || 0) * 0.05;
            return { current: conductance * (voltage - backEmf), conductance };
        }
        if (component.type === "capacitor") {
            const capacitance = Math.max((parseFloat(component.properties.value) || 100) * 1e-6, 1e-12);
            const conductance = capacitance / Math.max(dt, 1e-9);
            const previousVoltage = component.simState?.v || 0;
            return { current: conductance * (voltage - previousVoltage), conductance };
        }
        if (component.type === "inductor") {
            const inductance = Math.max((parseFloat(component.properties.value) || 50) * 1e-3, 1e-9);
            const resistance = Math.max(parseFloat(component.properties.resistance) || 0.1, 0);
            const conductance = 1 / (resistance + (inductance / Math.max(dt, 1e-9)));
            const previousCurrent = component.simState?.i || 0;
            const equivalentCurrent = previousCurrent * (inductance / Math.max(dt, 1e-9)) * conductance;
            return { current: conductance * voltage + equivalentCurrent, conductance };
        }
        return { current: 0, conductance: 0 };
    }

    getBulbResistance(component, voltage = 0) {
        const baseResistance = this.getBulbBaseResistance(component);
        if (this.isJuniorIdealMode()) return baseResistance;
        const ratedVoltage = Math.max(parseFloat(component.properties.ratedV) || 3, 1e-6);
        const smoothMagnitude = Math.sqrt((voltage * voltage) + 1e-6);
        const ratio = Math.min(smoothMagnitude / ratedVoltage, 2);
        if (ratio <= 1) {
            const eased = ratio * ratio * (3 - 2 * ratio);
            return baseResistance * (0.78 + 0.22 * eased);
        }
        const overdrive = ratio - 1;
        return baseResistance * (1 + 0.35 * overdrive + 0.15 * overdrive * overdrive);
    }

    getDiodeModel(component, voltage) {
        const saturationCurrent = Math.max(parseFloat(component.properties.saturationCurrent) || 1e-9, 1e-12);
        const thermalVoltage = Math.max(parseFloat(component.properties.thermalVoltage) || 0.026, 1e-4);
        const ideality = Math.max(parseFloat(component.properties.ideality) || 1.8, 1);
        const scaledVoltage = this.clamp(voltage / (ideality * thermalVoltage), -40, 40);
        const expTerm = Math.exp(scaledVoltage);
        const leakageConductance = 1e-8;
        return {
            current: saturationCurrent * (expTerm - 1) + leakageConductance * voltage,
            conductance: (saturationCurrent * expTerm) / (ideality * thermalVoltage) + leakageConductance,
        };
    }

    createMeasurementResult(component, voltage, current) {
        const cleanVoltage = Number.isFinite(voltage) && Math.abs(voltage) > 1e-8 ? voltage : 0;
        const cleanCurrent = Number.isFinite(current) && Math.abs(current) > 1e-8 ? current : 0;
        return {
            v: cleanVoltage,
            i: cleanCurrent,
            measurement: {
                terminalVoltage: cleanVoltage,
                branchCurrent: cleanCurrent,
                displayValue: component.type === "ammeter" ? cleanCurrent : cleanVoltage,
            },
        };
    }

    buildTopology(comps, wires) {
        const parent = new Map();
        const find = (id) => {
            if (parent.get(id) === id) return id;
            parent.set(id, find(parent.get(id)));
            return parent.get(id);
        };
        const union = (a, b) => {
            const rootA = find(a);
            const rootB = find(b);
            if (rootA !== rootB) parent.set(rootA, rootB);
        };
        const initSet = (id) => {
            if (!parent.has(id)) parent.set(id, id);
        };
        const key = (x, y) => `${Math.round(x)},${Math.round(y)}`;
        const pinAnchors = [];

        wires.forEach((wire) => {
            const start = key(wire.points[0], wire.points[1]);
            const end = key(wire.points[2], wire.points[3]);
            initSet(start);
            initSet(end);
            union(start, end);
        });

        comps.forEach((component) => {
            this.getComponentPinAnchors(component).forEach((pin) => {
                const anchorKey = key(pin.x, pin.y);
                initSet(pin.key);
                initSet(anchorKey);
                union(pin.key, anchorKey);
                pinAnchors.push({ ...pin, anchorKey });
            });
        });

        for (let index = 0; index < pinAnchors.length; index += 1) {
            const current = pinAnchors[index];
            for (let nextIndex = index + 1; nextIndex < pinAnchors.length; nextIndex += 1) {
                const other = pinAnchors[nextIndex];
                if (current.componentId === other.componentId) continue;
                const distance = Math.hypot(current.x - other.x, current.y - other.y);
                if (distance <= this.directContactTolerance) {
                    union(current.anchorKey, other.anchorKey);
                }
            }
        }

        let nodeId = 0;
        const rootToIndex = new Map();
        const groundRoots = new Set();
        comps.forEach((component) => {
            if (["battery", "ac_source"].includes(component.type)) {
                groundRoots.add(find(`${component.id}_1`));
            }
        });
        groundRoots.forEach((root) => rootToIndex.set(root, -1));

        const roots = new Set();
        comps.forEach((component) => {
            const r0 = find(`${component.id}_0`);
            const r1 = find(`${component.id}_1`);
            if (!rootToIndex.has(r0)) roots.add(r0);
            if (!rootToIndex.has(r1)) roots.add(r1);
            if (component.type === "potentiometer") {
                const r2 = find(`${component.id}_2`);
                if (!rootToIndex.has(r2)) roots.add(r2);
            }
        });

        roots.forEach((root) => {
            if (!rootToIndex.has(root)) {
                rootToIndex.set(root, nodeId);
                nodeId += 1;
            }
        });

        this.nodes = new Array(nodeId).fill(0);
        comps.forEach((component) => {
            this.nodeMap.set(`${component.id}_0`, rootToIndex.get(find(`${component.id}_0`)));
            this.nodeMap.set(`${component.id}_1`, rootToIndex.get(find(`${component.id}_1`)));
            if (component.type === "potentiometer") {
                this.nodeMap.set(`${component.id}_2`, rootToIndex.get(find(`${component.id}_2`)));
            }
        });
    }

    buildNetlistTopology(comps) {
        const nodeIds = new Set();
        const groundNodeIds = new Set();

        comps.forEach((component) => {
            Object.values(component.pins || {}).forEach((nodeId) => {
                if (nodeId !== null && nodeId !== undefined) nodeIds.add(String(nodeId));
            });
            if (["battery", "ac_source"].includes(component.type) && component.pins?.pin1) {
                groundNodeIds.add(String(component.pins.pin1));
            }
        });

        let nextIndex = 0;
        const nodeIdToIndex = new Map();
        [...nodeIds].sort().forEach((nodeId) => {
            if (groundNodeIds.has(nodeId)) nodeIdToIndex.set(nodeId, -1);
            else {
                nodeIdToIndex.set(nodeId, nextIndex);
                nextIndex += 1;
            }
        });

        this.nodes = new Array(nextIndex).fill(0);
        comps.forEach((component) => {
            this.nodeMap.set(`${component.id}_0`, nodeIdToIndex.get(String(component.pins?.pin0)) ?? -1);
            this.nodeMap.set(`${component.id}_1`, nodeIdToIndex.get(String(component.pins?.pin1)) ?? -1);
            if (component.type === "potentiometer") {
                this.nodeMap.set(`${component.id}_2`, nodeIdToIndex.get(String(component.pins?.pin2)) ?? -1);
            }
        });
    }

    getNodeVoltage(compId, pinIndex) {
        const nodeIdx = this.nodeMap.get(`${compId}_${pinIndex}`);
        if (nodeIdx === -1 || nodeIdx === undefined) return 0;
        if (nodeIdx >= 0 && nodeIdx < this.lastNodeVoltages.length) return this.lastNodeVoltages[nodeIdx];
        return 0;
    }

    getNodeVoltageFromVector(x, nodeIdx) {
        if (nodeIdx === -1 || nodeIdx === undefined) return 0;
        if (nodeIdx >= 0 && nodeIdx < x.length) return x[nodeIdx] || 0;
        return 0;
    }

    getVoltageFromSolution(x, nodeA, nodeB) {
        return this.getNodeVoltageFromVector(x, nodeA) - this.getNodeVoltageFromVector(x, nodeB);
    }

    applyLineSearch(components, time, dt, current, candidate, options = {}) {
        let alpha = 1;
        const baseResidual = this.computeResidualNorm(current, components, time, dt, options);
        let best = [...candidate];
        let bestResidual = this.computeResidualNorm(candidate, components, time, dt, options);
        while (alpha > 1 / 32) {
            const trial = current.map((value, index) => value + alpha * (candidate[index] - value));
            const trialResidual = this.computeResidualNorm(trial, components, time, dt, options);
            if (trialResidual <= bestResidual || trialResidual <= baseResidual) {
                best = trial;
                bestResidual = trialResidual;
                break;
            }
            alpha *= 0.5;
        }
        return best;
    }

    computeResidualNorm(x, components, time, dt, options = {}) {
        return this.computeResidualVector(x, components, time, dt, options)
            .reduce((maxValue, value) => Math.max(maxValue, Math.abs(value)), 0);
    }

    computeResidualVector(x, components, time, dt, options = {}) {
        const size = this.getUnknownCount(components);
        const residual = new Array(size).fill(0);
        const getId = (id, pin) => this.nodeMap.get(`${id}_${pin}`);
        const gmin = Math.max(options.gmin || 0, 1e-12);
        const sourceScale = options.sourceScale ?? 1;

        for (let index = 0; index < this.nodes.length; index += 1) {
            residual[index] += gmin * (x[index] || 0);
        }

        components.forEach((component) => {
            if (component.type === "potentiometer") {
                const nLeft = getId(component.id, 0);
                const nRight = getId(component.id, 1);
                const nWiper = getId(component.id, 2);
                const totalResistance = Math.max(parseFloat(component.properties.value) || 100, 1e-6);
                const percent = this.clamp(component.properties.percent ?? 0.5, 0.001, 0.999);
                const leftCurrent = (this.getVoltageFromSolution(x, nLeft, nWiper)) / Math.max(totalResistance * percent, 1e-6);
                const rightCurrent = (this.getVoltageFromSolution(x, nRight, nWiper)) / Math.max(totalResistance * (1 - percent), 1e-6);
                if (nLeft >= 0) residual[nLeft] += leftCurrent;
                if (nWiper >= 0) residual[nWiper] -= leftCurrent;
                if (nRight >= 0) residual[nRight] += rightCurrent;
                if (nWiper >= 0) residual[nWiper] -= rightCurrent;
                return;
            }
            if (["battery", "ac_source"].includes(component.type)) return;
            const n1 = getId(component.id, 0);
            const n2 = getId(component.id, 1);
            const branchCurrent = this.evaluateBranch(component, this.getVoltageFromSolution(x, n1, n2), dt).current;
            if (n1 >= 0) residual[n1] += branchCurrent;
            if (n2 >= 0) residual[n2] -= branchCurrent;
        });

        components
            .filter((component) => ["battery", "ac_source"].includes(component.type))
            .forEach((component, index) => {
                const branchIndex = this.nodes.length + index;
                const n1 = getId(component.id, 0);
                const n2 = getId(component.id, 1);
                const branchCurrent = x[branchIndex] || 0;
                if (n1 >= 0) residual[n1] += branchCurrent;
                if (n2 >= 0) residual[n2] -= branchCurrent;
                const sourceVoltage = (component.type === "battery"
                    ? (parseFloat(component.properties.value) || 0)
                    : ((parseFloat(component.properties.value) || 220) * Math.sin(2 * Math.PI * (parseFloat(component.properties.freq) || 50) * time))) * sourceScale;
                const resistance = component.type === "battery" && !this.isJuniorIdealMode()
                    ? Math.max(parseFloat(component.properties.resistance) || 0, 0)
                    : 0;
                residual[branchIndex] = this.getVoltageFromSolution(x, n1, n2) - resistance * branchCurrent - sourceVoltage;
            });

        return residual;
    }

    numericDerivative(fn, value) {
        const delta = Math.max(1e-6, Math.abs(value) * 1e-4);
        const hi = fn(value + delta);
        const lo = fn(value - delta);
        if (!Number.isFinite(hi) || !Number.isFinite(lo)) return 0;
        return (hi - lo) / (2 * delta);
    }

    isFiniteVector(values) {
        return Array.isArray(values) && values.every((value) => Number.isFinite(value));
    }

    maxDelta(a, b) {
        let maxValue = 0;
        for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
            maxValue = Math.max(maxValue, Math.abs((a[index] || 0) - (b[index] || 0)));
        }
        return maxValue;
    }

    maxAbs(values) {
        return values.reduce((maxValue, value) => Math.max(maxValue, Math.abs(value || 0)), 0);
    }

    gauss(A, B) {
        const n = A.length;
        if (n === 0) return [];

        for (let i = 0; i < n; i += 1) {
            let maxElement = Math.abs(A[i][i]);
            let maxRow = i;
            for (let k = i + 1; k < n; k += 1) {
                if (Math.abs(A[k][i]) > maxElement) {
                    maxElement = Math.abs(A[k][i]);
                    maxRow = k;
                }
            }

            [A[maxRow], A[i]] = [A[i], A[maxRow]];
            [B[maxRow], B[i]] = [B[i], B[maxRow]];

            if (Math.abs(A[i][i]) < 1e-12) continue;

            for (let k = i + 1; k < n; k += 1) {
                const factor = -A[k][i] / A[i][i];
                for (let j = i; j < n; j += 1) {
                    A[k][j] = (i === j) ? 0 : (A[k][j] + factor * A[i][j]);
                }
                B[k] += factor * B[i];
            }
        }

        const x = new Array(n).fill(0);
        for (let i = n - 1; i >= 0; i -= 1) {
            if (Math.abs(A[i][i]) < 1e-12) {
                x[i] = 0;
                continue;
            }
            let sum = 0;
            for (let j = i + 1; j < n; j += 1) sum += A[i][j] * x[j];
            x[i] = (B[i] - sum) / A[i][i];
            if (!Number.isFinite(x[i])) x[i] = 0;
        }
        return x;
    }
}
