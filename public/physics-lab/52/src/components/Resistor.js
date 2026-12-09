import { BaseComponent } from './BaseComponent.js';

export class Resistor extends BaseComponent {
    constructor(id, x, y, resistance = 10) {
        super(id, x, y, 'resistor');
        this.resistance = resistance;
        this.initGraphics();
    }

    initGraphics() {
        // 1. 绘制原理图 (锯齿状线条)
        this.schematicShape = new Konva.Shape({
            sceneFunc: (context, shape) => {
                context.beginPath();
                context.moveTo(-30, 0);
                context.lineTo(-20, 0);
                context.lineTo(-15, -10);
                context.lineTo(-5, 10);
                context.lineTo(5, -10);
                context.lineTo(15, 10);
                context.lineTo(20, 0);
                context.lineTo(30, 0);
                context.fillStrokeShape(shape);
            },
            stroke: 'black',
            strokeWidth: 2,
            hitStrokeWidth: 20 // 增加点击判定范围
        });

        // 2. 绘制实物图 (简单的圆角矩形模拟色环电阻)
        this.physicalShape = new Konva.Group({ visible: false });
        
        const body = new Konva.Rect({
            x: -25, y: -8, width: 50, height: 16,
            fill: '#e3cca8', cornerRadius: 5, stroke: '#999', strokeWidth: 1
        });
        // 模拟色环
        const band1 = new Konva.Rect({ x: -15, y: -8, width: 4, height: 16, fill: 'brown' });
        const band2 = new Konva.Rect({ x: -5, y: -8, width: 4, height: 16, fill: 'black' });
        const band3 = new Konva.Rect({ x: 5, y: -8, width: 4, height: 16, fill: 'red' });
        // 引脚
        const wireLeft = new Konva.Line({ points: [-40, 0, -25, 0], stroke: 'silver', strokeWidth: 3 });
        const wireRight = new Konva.Line({ points: [25, 0, 40, 0], stroke: 'silver', strokeWidth: 3 });

        this.physicalShape.add(wireLeft, wireRight, body, band1, band2, band3);

        // 标签
        this.textLabel = new Konva.Text({
            x: -20, y: 15, text: `${this.resistance}Ω`, fontSize: 12, fill: 'black'
        });

        this.group.add(this.schematicShape);
        this.group.add(this.physicalShape);
        this.group.add(this.textLabel);
    }
}