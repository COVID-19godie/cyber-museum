// electric_circuit/src/view2d/SchematicComponents.js

// 辅助函数：创建组
function createGroup(shapeFunc, label, color='#555') {
    const group = new Konva.Group();
    const hit = new Konva.Rect({x:-40,y:-30,width:80,height:60,fill:'transparent'});
    const shape = new Konva.Shape({ sceneFunc: shapeFunc, stroke: 'black', strokeWidth: 2, hitStrokeWidth: 10 });
    const txt = new Konva.Text({ name: 'labelText', text: label, fontSize: 12, fontStyle: 'bold', y: -40, x: -20, width: 40, align: 'center', fill: color });
    group.add(hit, shape, txt);
    return group;
}

// 辅助函数：画引脚
function drawPins(ctx) {
    // Connection dots are rendered centrally by SchematicRenderer.
}

// --- 元件定义 ---

export function ResistorShape(lbl) {
    return createGroup((ctx, s) => {
        ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-15,0);
        ctx.rect(-15,-6,30,12); ctx.moveTo(15,0); ctx.lineTo(40,0);
        ctx.fillStrokeShape(s); drawPins(ctx);
    }, lbl);
}

export function PotentiometerShape(lbl, percent = 0.5) {
    const g = createGroup((ctx, s) => {
        ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-15,0);
        ctx.rect(-15,-6,30,12); ctx.moveTo(15,0); ctx.lineTo(40,0);
        ctx.fillStrokeShape(s);

        // 绘制箭头 (滑片)
        const arrowX = -15 + (30 * percent);
        ctx.beginPath();
        ctx.moveTo(arrowX, -20);
        ctx.lineTo(arrowX, -8);
        ctx.lineTo(arrowX - 3, -12);
        ctx.moveTo(arrowX, -8);
        ctx.lineTo(arrowX + 3, -12);
        ctx.strokeStyle = '#e67e22';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 绘制滑片引线：从箭头上方连接到顶部引脚
        ctx.beginPath();
        ctx.moveTo(arrowX, -20);
        ctx.lineTo(0, -40); // 连到正上方 (0, -40)
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 1;
        ctx.stroke();

        drawPins(ctx);

    }, lbl);
    return g;
}

export function BatteryShape(lbl) {
    return createGroup((ctx, s) => {
        ctx.beginPath();
        // 左长(正), 右短(负)
        ctx.moveTo(-40,0); ctx.lineTo(-5,0); ctx.moveTo(-5,-15); ctx.lineTo(-5,15); 
        ctx.moveTo(5,-8); ctx.lineTo(5,8); ctx.moveTo(5,0); ctx.lineTo(40,0);     
        ctx.fillStrokeShape(s); drawPins(ctx);
    }, lbl);
}

export function ACSourceShape(lbl) {
    return createGroup((ctx, s) => {
        ctx.beginPath(); 
        ctx.moveTo(-40,0); ctx.lineTo(-15,0); 
        ctx.arc(0,0,15,0,Math.PI*2);
        // 画波浪
        ctx.moveTo(-8, 2); 
        ctx.quadraticCurveTo(-4, -6, 0, 0);
        ctx.quadraticCurveTo(4, 6, 8, -2);
        ctx.moveTo(15,0); ctx.lineTo(40,0); 
        ctx.fillStrokeShape(s); drawPins(ctx);
    }, lbl, 'purple');
}

export function SwitchShape(lbl, isOpen) {
    const open = (isOpen === undefined) ? true : isOpen;
    return createGroup((ctx, s) => {
        ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-15,0); ctx.arc(-15,0,2,0,Math.PI*2);
        if(open) { ctx.moveTo(-15,0); ctx.lineTo(10,-15); } else { ctx.moveTo(-15,0); ctx.lineTo(15,0); }       
        ctx.moveTo(15,0); ctx.arc(15,0,2,0,Math.PI*2); ctx.moveTo(15,0); ctx.lineTo(40,0); 
        ctx.fillStrokeShape(s); drawPins(ctx);
    }, 'S');
}

export function BulbShape(lbl, isOn, brightness) {
    const g = createGroup((ctx, s) => {
        ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-10,0); ctx.arc(0,0,10,0,Math.PI*2);
        if(!isOn) { ctx.moveTo(-7,-7); ctx.lineTo(7,7); ctx.moveTo(7,-7); ctx.lineTo(-7,7); }
        ctx.moveTo(10,0); ctx.lineTo(40,0); ctx.fillStrokeShape(s); drawPins(ctx);
    }, lbl);
    const glow = new Konva.Circle({ name: 'bulbGlow', radius: 15, fill: 'yellow', opacity: isOn ? Math.min(brightness, 1) : 0, listening:false });
    g.add(glow); glow.moveToBottom();
    if(isOn) g.findOne('.labelText').fill('#d35400');
    return g;
}

export function DiodeShape(lbl) {
    return createGroup((ctx, s) => {
        ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-10,0); 
        // 左阳右阴
        ctx.moveTo(-10,-10); ctx.lineTo(10,0); ctx.lineTo(-10,10); ctx.closePath();
        ctx.moveTo(10,-10); ctx.lineTo(10,10); // 阴极竖线
        ctx.moveTo(10,0); ctx.lineTo(40,0);
        ctx.fillStrokeShape(s); drawPins(ctx);
    }, lbl);
}

export function InductorShape(lbl) {
    return createGroup((ctx, s) => {
        ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-20, 0);
        // 4个半圆
        for(let i=0; i<4; i++) { ctx.arc(-20 + i*10 + 5, 0, 5, Math.PI, 0); }
        ctx.moveTo(20, 0); ctx.lineTo(40, 0);
        ctx.fillStrokeShape(s); drawPins(ctx);
    }, lbl);
}

export function MotorShape(lbl) {
    const g = new Konva.Group();
    const hit = new Konva.Rect({x:-40,y:-30,width:80,height:60,fill:'transparent'});
    const txt = new Konva.Text({ name: 'labelText', text: lbl, fontSize: 12, fontStyle: 'bold', y: -40, x: -20, width: 40, align: 'center', fill: '#555' });
    
    const base = new Konva.Shape({
        sceneFunc: (ctx, s) => {
            ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-16,0); ctx.moveTo(16,0); ctx.lineTo(40,0);
            ctx.fillStrokeShape(s); drawPins(ctx);
        }, stroke: 'black', strokeWidth: 2
    });

    const rotor = new Konva.Group({ name: 'motorRotor', x: 0, y: 0 });
    rotor.add(new Konva.Circle({ radius: 15, stroke: 'black', strokeWidth: 2, fill: 'white' }));
    rotor.add(new Konva.Text({ text: 'M', fontSize: 18, fontStyle: 'bold', fill: 'black', x: -9, y: -9 }));
    
    g.add(hit, base, rotor, txt);
    return g;
}

export function VoltmeterShape(lbl) { 
    const g = createGroup((ctx, s) => { 
        ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-15,0); ctx.arc(0,0,15,0,Math.PI*2); 
        ctx.moveTo(15,0); ctx.lineTo(40,0); ctx.fillStrokeShape(s); drawPins(ctx); 
    }, lbl, 'blue'); 
    g.add(new Konva.Text({ text: 'V', fontSize: 16, fontStyle: 'bold', x: -6, y: -8, fill: 'black', listening: false }));
    return g;
}

export function AmmeterShape(lbl) { 
    const g = createGroup((ctx, s) => { 
        ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-15,0); ctx.arc(0,0,15,0,Math.PI*2); 
        ctx.moveTo(15,0); ctx.lineTo(40,0); ctx.fillStrokeShape(s); drawPins(ctx); 
    }, lbl, 'red'); 
    g.add(new Konva.Text({ text: 'A', fontSize: 16, fontStyle: 'bold', x: -6, y: -8, fill: 'black', listening: false }));
    return g;
}

export function CapacitorShape(lbl) { 
    return createGroup((ctx, s) => { 
        ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-5,0); ctx.moveTo(-5,-10); ctx.lineTo(-5,10); 
        ctx.moveTo(5,-10); ctx.lineTo(5,10); ctx.moveTo(5,0); ctx.lineTo(40,0); 
        ctx.fillStrokeShape(s); drawPins(ctx); 
    }, lbl); 
}
