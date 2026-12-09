import * as Shapes from './SchematicComponents.js';
import { exportCircuitSvg } from '../svgCircuitIo.js';
import { generateExamSvgFromScene } from '../examSvgRenderer.js';
const GRID = 20;
const DIRECT_CONTACT_TOLERANCE = 12;

export class SchematicRenderer {
    constructor(id, sm) {
        this.sm = sm;
        if (window.devicePixelRatio > 1.5) {
            Konva.pixelRatio = 1.25;
        }
        this.stage = new Konva.Stage({ container: id, width: window.innerWidth-260, height: window.innerHeight-50 });
        this.bgLayer = new Konva.Layer();
        this.layer = new Konva.Layer();
        this.potentialLayer = new Konva.Layer({ listening: false });
        this.junctionLayer = new Konva.Layer();
        this.stage.add(this.bgLayer);
        this.stage.add(this.layer);
        this.stage.add(this.potentialLayer);
        this.stage.add(this.junctionLayer);
        
        this.comps = new Map();
        this.wires = new Map();
        
        this.isWireMode = false;
        this.drawWire = null;
        this.startAnc = null;
        this.isDarkMode = false;
        this.showPotentialLabels = false;
        this.simRenderIntervalMs = 33;
        this.lastSimRenderTs = 0;
        this.potentialRenderIntervalMs = 120;
        this.lastPotentialRenderTs = 0;
        this.potentialLayer.visible(false);
        
        this.snap = new Konva.Circle({ 
            radius: 6, stroke: '#2ecc71', strokeWidth: 3, fill: 'transparent', 
            visible: false, listening: false 
        });
        this.layer.add(this.snap);

        this.drawBreadboard();
        this.initEvents();
        
        this.sm.subscribe((t, d) => {
            if (t==='COMPONENT_ADDED') this.addC(d);
            else if (t==='WIRE_ADDED') this.addW(d);
            else if (t==='COMPONENT_DELETED') {
                const group = this.comps.get(d);
                this.clearPotentialLabelsForGroup(group);
                group?.destroy();
                this.comps.delete(d);
                this.layer.batchDraw();
                this.potentialLayer.batchDraw();
                this.updateJunctionDots();
            }
            else if (t==='WIRE_DELETED') { this.wires.get(d)?.destroy(); this.wires.delete(d); this.layer.batchDraw(); this.updateJunctionDots(); }
            else if (t==='STATE_RESTORED') this.redraw(d);
            else if (t==='SIMULATION_UPDATE') this.updateSim(d);
            else if (t==='PROPERTY_CHANGED') {
                // 修复：如果是滑动变阻器，属性改变（滑片位置）需要重绘形状，而不仅仅是更新文字
                if (d.type === 'potentiometer') {
                    this.refreshC(d);
                } else {
                    this.updateLbl(d);
                }
            }
            else if (t==='COMPONENT_CHANGED') this.refreshC(d); 
        });
        
        window.addEventListener('resize', () => {
            this.stage.width(window.innerWidth-260);
            this.stage.height(window.innerHeight-50);
            this.drawBreadboard();
            this.updateJunctionDots();
        });

        this.anim = new Konva.Animation((frame) => {
            this.sm.getAllComponents().forEach(c => {
                if(c.type === 'motor') {
                    const group = this.comps.get(c.id);
                    if(group) {
                        const rotor = group.findOne('.motorRotor');
                        const speed = c.simData ? (c.simData.omega || 0) : 0;
                        if(rotor && Math.abs(speed) > 1) { rotor.rotate(speed * (frame.timeDiff / 1000) * 10); }
                    }
                }
            });
        }, this.layer);
        this.anim.start();
    }

    clearPotentialLabelsForGroup(group) {
        if (!group?.potentialLabels) return;
        Object.values(group.potentialLabels).forEach((label) => label?.destroy());
        group.potentialLabels = {};
    }

    setPotentialLabelsVisible(visible) {
        this.showPotentialLabels = !!visible;
        this.lastPotentialRenderTs = 0;
        this.potentialLayer.visible(this.showPotentialLabels);
        this.potentialLayer.batchDraw();
    }

    setDarkMode(isDark) {
        this.isDarkMode = isDark;
        this.drawBreadboard(); 
        this.layer.batchDraw();
        if (shouldRefreshPotentials) this.potentialLayer.batchDraw();
    }

    drawBreadboard() {
        this.bgLayer.destroyChildren();
        const bgColor = this.isDarkMode ? '#1e1e1e' : '#f7f6f2';
        const gridColor = this.isDarkMode ? '#333' : '#bbb';
        const guideLine = this.isDarkMode ? 'rgba(130, 144, 160, 0.55)' : 'rgba(122, 132, 145, 0.5)';
        const railBg = this.isDarkMode ? '#2c2c2c' : '#e0e0d0';
        const hintFill = this.isDarkMode ? 'rgba(24, 28, 32, 0.92)' : 'rgba(255, 255, 255, 0.92)';
        const hintBorder = this.isDarkMode ? '#4f5b66' : '#c4ccd6';
        const hintTitle = this.isDarkMode ? '#f6f8fa' : '#22303c';
        const hintBody = this.isDarkMode ? '#d8dee4' : '#51606e';

        this.bgLayer.add(new Konva.Rect({ width: this.stage.width(), height: this.stage.height(), fill: bgColor }));
        
        const shape = new Konva.Shape({
            sceneFunc: (ctx, shape) => {
                const w = this.stage.width(), h = this.stage.height();
                const hole = (x, y) => { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI*2); ctx.fillStyle = gridColor; ctx.fill(); };
                const line = (y) => {
                    ctx.save();
                    ctx.beginPath();
                    ctx.setLineDash([10, 8]);
                    ctx.moveTo(0, y);
                    ctx.lineTo(w, y);
                    ctx.strokeStyle = guideLine;
                    ctx.lineWidth = 2;
                    ctx.stroke();
                    ctx.restore();
                };
                for (let y = GRID; y < h; y += GRID) {
                    const row = (y/GRID) % 18;
                    if (row === 1 || row === 17) line(y + GRID/2); 
                    if (row === 2 || row === 16) line(y - GRID/2); 
                    if (row === 9) { ctx.fillStyle = railBg; ctx.fillRect(0, y-5, w, 10); continue; }
                    for (let x = GRID; x < w; x += GRID) hole(x, y);
                }
            },
            listening: false
        });
        this.bgLayer.add(shape);

        const hintBox = new Konva.Group({
            x: 14,
            y: 14,
            visible: false,
            listening: false
        });
        hintBox.add(new Konva.Rect({
            width: 248,
            height: 48,
            fill: hintFill,
            stroke: hintBorder,
            strokeWidth: 1,
            cornerRadius: 10,
            shadowColor: '#000',
            shadowBlur: 8,
            shadowOpacity: this.isDarkMode ? 0.35 : 0.12,
            shadowOffset: { x: 0, y: 2 }
        }));
        hintBox.add(new Konva.Text({
            x: 12,
            y: 9,
            width: 224,
            text: '背景孔板仅作定位参考',
            fontSize: 13,
            fontStyle: 'bold',
            fill: hintTitle
        }));
        hintBox.add(new Konva.Text({
            x: 12,
            y: 26,
            width: 224,
            text: '只有绿色导线和元件引脚参与导通',
            fontSize: 12,
            fill: hintBody
        }));
        this.bgLayer.add(hintBox);
        this.bgLayer.batchDraw();
    }

    getSmartPath(x1, y1, x2, y2) { if (Math.abs(x1-x2)<1 || Math.abs(y1-y2)<1) return [x1,y1,x2,y2]; const mx = Math.round((x1+x2)/2/GRID)*GRID; return [x1,y1, mx,y1, mx,y2, x2,y2]; }

    getComponentPins(c) {
        const rot = c.properties.rotation || 0;
        const rad = (rot * Math.PI) / 180;
        const cos = Math.round(Math.cos(rad)), sin = Math.round(Math.sin(rad));

        const pins = [
            { x: c.x + (-40 * cos), y: c.y + (-40 * sin) },
            { x: c.x + (40 * cos), y: c.y + (40 * sin) }
        ];

        if (c.type === 'potentiometer') {
            pins.push({ x: c.x + (40 * sin), y: c.y + (-40 * cos) });
        }
        return pins;
    }

    getDirectContactSnap(componentId, x, y) {
        const component = this.sm.getComponent(componentId);
        if (!component) return null;

        const moved = {
            ...component,
            x,
            y,
            properties: { ...component.properties }
        };
        const ownPins = this.getComponentPins(moved);
        let best = null;

        this.sm.getAllComponents().forEach((other) => {
            if (other.id === componentId) return;
            const otherPins = this.getComponentPins(other);

            ownPins.forEach((ownPin) => {
                otherPins.forEach((otherPin) => {
                    const dx = otherPin.x - ownPin.x;
                    const dy = otherPin.y - ownPin.y;
                    const distance = Math.hypot(dx, dy);
                    if (distance > DIRECT_CONTACT_TOLERANCE) return;
                    if (!best || distance < best.distance) {
                        best = {
                            x: x + dx,
                            y: y + dy,
                            distance
                        };
                    }
                });
            });
        });

        return best;
    }

    updateJunctionDots() {
        this.junctionLayer.destroyChildren();

        const dots = new Map();
        const addDot = (x, y) => {
            const key = `${Math.round(x)},${Math.round(y)}`;
            dots.set(key, { x: Math.round(x), y: Math.round(y) });
        };

        this.sm.getAllWires().forEach((wire) => {
            addDot(wire.points[0], wire.points[1]);
            addDot(wire.points[2], wire.points[3]);
        });

        dots.forEach(({ x, y }) => {
            this.junctionLayer.add(new Konva.Circle({
                x,
                y,
                radius: 2.5,
                fill: '#8a8a8a',
                stroke: '#8a8a8a',
                strokeWidth: 0.5,
                listening: false
            }));
        });

        this.junctionLayer.batchDraw();
    }

    findAnchor(x, y) {
        let min = 20, best = null;
        this.sm.getAllComponents().forEach(c => {
            const rot = c.properties.rotation || 0;
            const rad = (rot * Math.PI) / 180;
            const cos = Math.round(Math.cos(rad)), sin = Math.round(Math.sin(rad));

            const p0x = c.x + (-40 * cos), p0y = c.y + (-40 * sin);
            const p1x = c.x + (40 * cos), p1y = c.y + (40 * sin);
            let pts = [{x:p0x, y:p0y, id:c.id}, {x:p1x, y:p1y, id:c.id}];

            // 增加滑动变阻器的第三个引脚 (滑片)
            if (c.type === 'potentiometer') {
                // local(0, -40) -> global
                // x' = x*cos - y*sin = 0 - (-40)*sin = 40*sin
                // y' = x*sin + y*cos = 0 + (-40)*cos = -40*cos
                const p2x = c.x + (40 * sin);
                const p2y = c.y + (-40 * cos);
                pts.push({x: p2x, y: p2y, id: c.id});
            }

            pts.forEach(p => {
                const d=Math.hypot(x-p.x,y-p.y);
                if(d<min){min=d;best={x:p.x,y:p.y,id:c.id};}
            });
        });
        return best;
    }
    
    initEvents() { 
        this.stage.on('mousedown', (e) => { 
            if (e.target === this.stage || e.target.getParent() === this.bgLayer) { if(!this.isWireMode) this.sm.selectObject(null, null); } 
            if(!this.isWireMode) return; 
            const pos = this.stage.getPointerPosition(); 
            const anc = this.findAnchor(pos.x, pos.y); 
            const tx = anc ? anc.x : Math.round(pos.x/GRID)*GRID; 
            const ty = anc ? anc.y : Math.round(pos.y/GRID)*GRID; 
            this.startAnc = {x:tx, y:ty}; 
            this.drawWire = new Konva.Line({ points:[tx,ty,tx,ty], stroke:'#2980b9', strokeWidth:2, dash:[5,5], listening:false }); 
            this.layer.add(this.drawWire); 
        }); 
        this.stage.on('mousemove', () => { 
            if(!this.isWireMode) return; 
            const pos = this.stage.getPointerPosition(); 
            const anc = this.findAnchor(pos.x, pos.y); 
            if(anc) { this.snap.position(anc); this.snap.show(); this.stage.container().style.cursor='crosshair'; } 
            else { this.snap.hide(); this.stage.container().style.cursor='default'; } 
            if(this.drawWire && this.startAnc) { 
                const tx = anc ? anc.x : Math.round(pos.x/GRID)*GRID; 
                const ty = anc ? anc.y : Math.round(pos.y/GRID)*GRID; 
                this.drawWire.points(this.getSmartPath(this.startAnc.x, this.startAnc.y, tx, ty)); 
                this.layer.batchDraw(); 
            } 
        }); 
        this.stage.on('mouseup', () => { 
            if(!this.isWireMode || !this.drawWire) return; 
            const pos = this.stage.getPointerPosition(); 
            const end = this.findAnchor(pos.x, pos.y); 
            const tx = end ? end.x : Math.round(pos.x/GRID)*GRID; 
            const ty = end ? end.y : Math.round(pos.y/GRID)*GRID; 
            if(tx !== this.startAnc.x || ty !== this.startAnc.y) this.sm.addWire(this.startAnc.x, this.startAnc.y, tx, ty); 
            this.drawWire.destroy(); this.drawWire=null; this.startAnc=null; this.snap.hide(); this.layer.draw(); 
        }); 
        this.stage.on('contentContextmenu', (e)=>{ if(this.drawWire){e.evt.preventDefault();this.drawWire.destroy();this.drawWire=null;this.layer.draw();} }); 
    }
    
    addC(d) {
        let lbl = d.properties.value ? `${d.properties.value}${d.properties.unit}` : d.type.toUpperCase();
        if(d.type==='voltmeter') lbl='0.00V'; if(d.type==='ammeter') lbl='0.00A';
        const types = { 'resistor': Shapes.ResistorShape, 'battery': Shapes.BatteryShape, 'ac_source': Shapes.ACSourceShape, 'bulb': Shapes.BulbShape, 'capacitor': Shapes.CapacitorShape, 'inductor': Shapes.InductorShape, 'diode': Shapes.DiodeShape, 'motor': Shapes.MotorShape, 'voltmeter': Shapes.VoltmeterShape, 'ammeter': Shapes.AmmeterShape, 'potentiometer': Shapes.PotentiometerShape };
        let shape;
        if(d.type === 'switch') shape = Shapes.SwitchShape(lbl, d.properties.isOpen);
        else if(d.type === 'potentiometer') shape = Shapes.PotentiometerShape(lbl, d.properties.percent || 0.5); // 这里使用了 percent
        else if(types[d.type]) shape = types[d.type](lbl);
        else return;
        shape.id(d.id).position({x:d.x, y:d.y}).rotation(d.properties.rotation || 0).draggable(!this.isWireMode);
        shape.dragBoundFunc(p => ({ x:Math.round(p.x/GRID)*GRID, y:Math.round(p.y/GRID)*GRID }));
        shape.on('dragstart', ()=>this.sm.recordAction());
        shape.on('dragend', (e)=>{
            const snapped = this.getDirectContactSnap(d.id, e.target.x(), e.target.y());
            if (snapped) {
                e.target.position({ x: snapped.x, y: snapped.y });
            }
            this.sm.updateComponentPosition(d.id, e.target.x(), e.target.y());
            this.updateJunctionDots();
            this.layer.batchDraw();
        });
        shape.on('click', (e)=>{ e.cancelBubble=true; if(!this.isWireMode){ if(d.type==='switch')this.sm.toggleSwitch(d.id); this.sm.selectObject(d.id,'component'); } });
        shape.on('contextmenu', (e) => { e.evt.preventDefault(); e.cancelBubble = true; if(!this.isWireMode) this.sm.rotateComponent(d.id); });
        shape.on('mouseenter', ()=> { if(!this.isWireMode) this.stage.container().style.cursor='move'; });
        shape.on('mouseleave', ()=> { if(!this.isWireMode) this.stage.container().style.cursor='default'; });
        shape.vis = { v: 0, i: 0 };
        shape.potentialLabels = {};
        this.layer.add(shape); this.comps.set(d.id, shape); this.layer.batchDraw(); this.updateJunctionDots();
    }
    refreshC(d) {
        const old = this.comps.get(d.id);
        if (old) {
            this.clearPotentialLabelsForGroup(old);
            old.destroy();
        }
        this.addC(d);
    }
    addW(d) { const line = new Konva.Line({ points: this.getSmartPath(...d.points), stroke: '#27ae60', strokeWidth: 3, lineCap: 'round', lineJoin: 'round', hitStrokeWidth: 15 }); line.on('click', (e)=>{ e.cancelBubble=true; if(!this.isWireMode){ this.sm.selectObject(d.id,'wire'); line.stroke('orange'); this.layer.draw(); setTimeout(()=>line.stroke('#27ae60'),200); }}); line.on('mouseenter', ()=> { if(!this.isWireMode){line.strokeWidth(5); this.stage.container().style.cursor='pointer';} }); line.on('mouseleave', ()=> { if(!this.isWireMode){line.strokeWidth(3); this.stage.container().style.cursor='default';} }); this.layer.add(line); this.wires.set(d.id, line); this.layer.batchDraw(); this.updateJunctionDots(); }
    
    updateSim(res) {
        const now = performance.now();
        if (now - this.lastSimRenderTs < this.simRenderIntervalMs) return;
        this.lastSimRenderTs = now;
        const strictMeasurementMode = Boolean(res?.meta?.strictMeasurementMode);
        const nodeVoltages = Array.isArray(res?.nodeVoltages) ? res.nodeVoltages : [];
        const shouldRenderPotentials = this.showPotentialLabels;
        const shouldRefreshPotentials = shouldRenderPotentials
            && (this.lastPotentialRenderTs === 0 || (now - this.lastPotentialRenderTs >= this.potentialRenderIntervalMs));
        if (shouldRefreshPotentials) this.lastPotentialRenderTs = now;

        this.comps.forEach((grp, id) => {
            const r = res.get(id);
            if(!r) return;
            const c = this.sm.getComponent(id);
            const alpha = 0.1;
            if(!grp.vis) grp.vis = { v: 0, i: 0 };
            const voltage = r.measurement?.terminalVoltage ?? r.v ?? 0;
            const current = r.measurement?.branchCurrent ?? r.i ?? 0;
            grp.vis.v = grp.vis.v * (1-alpha) + voltage * alpha;
            grp.vis.i = grp.vis.i * (1-alpha) + current * alpha;

            // --- 节点电势标注逻辑 ---
            // 获取当前组件两个引脚的节点索引
            let nodeIdx0;
            let nodeIdx1;
            let nodeIdx2;

            // 从 solver 的结果向量 x 中提取电势
            let pot1 = 0;
            let pot2 = 0;
            let pot3 = 0;

            if (shouldRefreshPotentials) {
                const nodeIdx0 = this.sm.solver.nodeMap.get(`${id}_0`);
                const nodeIdx1 = this.sm.solver.nodeMap.get(`${id}_1`);
                const nodeIdx2 = c.type === 'potentiometer' ? this.sm.solver.nodeMap.get(`${id}_2`) : undefined;
                const pot1 = (nodeIdx0 === -1) ? 0 : (nodeVoltages[nodeIdx0] || 0);
                const pot2 = (nodeIdx1 === -1) ? 0 : (nodeVoltages[nodeIdx1] || 0);
                const pot3 = (nodeIdx2 === -1 || nodeIdx2 === undefined) ? 0 : (nodeVoltages[nodeIdx2] || 0);
                this.drawPotentialLabel(grp, 'pot_0', pot1, -45, -10, strictMeasurementMode);
                this.drawPotentialLabel(grp, 'pot_1', pot2, 45, -10, strictMeasurementMode);
                if (c.type === 'potentiometer') this.drawPotentialLabel(grp, 'pot_2', pot3, 0, -40, strictMeasurementMode);
            }

            if(c.type === 'bulb') {
                // 更新画布上的电阻读数标签
                if(c.simState && c.simState.R) {
                    const label = grp.findOne('.labelText');
                    if(label) label.text(`${c.simState.R.toFixed(1)}Ω`);
                }

                const glow = grp.findOne('.bulbGlow');
                const rated = parseFloat(c.properties.ratedV) || 3;
                const ratio = Math.abs(grp.vis.v) / rated;
                const brightness = Math.min(ratio * 1.5, 1);

                if(glow) {
                    glow.opacity(brightness);
                    const scale = 1 + (brightness * 0.4);
                    glow.scale({x: scale, y: scale});
                }
                const litColor = this.isDarkMode ? '#ffeb3b' : '#d35400';
                const dimColor = this.isDarkMode ? '#888' : '#555';
                grp.findOne('.labelText').fill(brightness > 0.1 ? litColor : dimColor);
            }
            if(c.type === 'voltmeter') grp.findOne('.labelText').text(`${grp.vis.v.toFixed(2)}V`);
            if(c.type === 'ammeter') grp.findOne('.labelText').text(`${Math.abs(grp.vis.i).toFixed(2)}A`);
        });
        this.layer.batchDraw();
    }

    updateNodeLabel(group, name, volt, x, y) {
        let txt = group.findOne('.' + name);
        // 隐藏 0V 标签
        if (volt === 0) {
            if (txt) txt.visible(false);
            return;
        }
        if (!txt) {
            txt = new Konva.Text({
                name: name,
                fontSize: 9,
                fill: '#00ff00',
                background: 'black',
                padding: 2,
                x: x - 10,
                y: y - 15
            });
            group.add(txt);
        }
        txt.text(`${volt.toFixed(1)}V`);
        txt.visible(true);
    }

    // 辅助方法：绘制电势标签
    drawPotentialLabelLegacy(group, name, val, x, y, isReferenceOnly = false) {
        if (!group.potentialLabels) group.potentialLabels = {};
        let label = group.potentialLabels[name];
        if (!label) {
            label = new Konva.Text({
                name: name,
                fontSize: 12,
                fill: '#FF0000', // 红色醒目标注
                fontStyle: 'bold',
                shadowColor: 'white',
                shadowBlur: 4, // 增加白色发光底色，防止被导线干扰
                listening: false
            });
            group.add(label);
            group.potentialLabels[name] = label;
        }
        // 优化位置：放在引脚斜上方 45 度，避免压线
        label.position({ x: x - 25, y: y - 28 });
        label.fill(isReferenceOnly ? '#d97706' : '#FF0000');
        label.text(isReferenceOnly ? `${val.toFixed(2)}V*` : `${val.toFixed(2)}V`);
        label.visible(true);
        return label;
        label.visible(val !== 0 || name === 'pot_1'); // 负极也标 0.00V
    }
    
    drawPotentialLabel(group, name, val, x, y, isReferenceOnly = false) {
        if (!group.potentialLabels) group.potentialLabels = {};
        let label = group.potentialLabels[name];
        if (!label) {
            label = new Konva.Text({
                name,
                fontSize: 12,
                fill: '#FF0000',
                fontStyle: 'bold',
                listening: false
            });
            this.potentialLayer.add(label);
            group.potentialLabels[name] = label;
        }
        const anchor = group.getAbsoluteTransform().point({ x, y });
        const nextX = anchor.x - 25;
        const nextY = anchor.y - 28;
        const nextFill = isReferenceOnly ? '#d97706' : '#FF0000';
        const nextText = isReferenceOnly ? `${val.toFixed(2)}V*` : `${val.toFixed(2)}V`;
        if (label.x() !== nextX || label.y() !== nextY) label.position({ x: nextX, y: nextY });
        if (label.fill() !== nextFill) label.fill(nextFill);
        if (label.text() !== nextText) label.text(nextText);
        if (!label.visible()) label.visible(true);
        return label;
    }

    updateLbl(d) { const g = this.comps.get(d.id); if(g) g.findOne('.labelText').text(`${d.properties.value}${d.properties.unit}`); this.layer.batchDraw(); }
    redraw(s) {
        this.layer.destroyChildren();
        this.layer.add(this.snap);
        this.potentialLayer.destroyChildren();
        this.potentialLayer.visible(this.showPotentialLabels);
        this.junctionLayer.destroyChildren();
        this.comps.clear();
        this.wires.clear();
        s.components.forEach(c => this.addC(c));
        s.wires.forEach(w => this.addW(w));
        this.drawBreadboard();
        this.updateJunctionDots();
        this.potentialLayer.batchDraw();
    }
    setWireMode(e) { this.isWireMode=e; this.stage.container().style.cursor=e?'crosshair':'default'; this.comps.forEach(c=>c.draggable(!e)); if(!e){this.snap.hide();if(this.drawWire)this.drawWire.destroy();this.startAnc=null;} }
    
    exportSvg() {
        const svg = exportCircuitSvg(this.sm.state);
        return this.downloadSvg(svg, 'circuit.svg');
    }

    exportExamSvg() {
        const generated = generateExamSvgFromScene(this.sm.state, { variants: 4 });
        const primary = generated.svgFiles[0];
        if (!primary?.svg) {
            throw new Error('题图版 SVG 生成失败。');
        }
        this.downloadSvg(primary.svg, 'circuit-exam.svg');
        return generated;
    }

    downloadSvg(svg, fileName) {
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const uri = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = fileName;
        link.href = uri;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(uri);
        return { fileName };
    }

    exportImage() {
        return this.exportExamSvg();
    }
}
