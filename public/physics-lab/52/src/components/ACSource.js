// electric_circuit/src/componets/ACSource.js
import { BaseComponent } from './BaseComponent.js';

export class ACSource extends BaseComponent {
    constructor(id, x, y) {
        super(id, x, y, 'ac_source');
        this.initGraphics();
    }

    initGraphics() {
        this.schematicShape = new Konva.Group();
        // 圆圈 + 波浪线
        const circle = new Konva.Circle({ radius: 15, stroke: 'black', strokeWidth: 2 });
        const wave = new Konva.Shape({
            sceneFunc: (ctx, shape) => {
                ctx.beginPath();
                ctx.moveTo(-8, 0);
                ctx.bezierCurveTo(-4, -8, 0, -8, 4, 0);
                ctx.bezierCurveTo(8, 8, 12, 8, 16, 0); // 简单的波浪
                ctx.strokeShape(shape);
            },
            stroke: 'black', strokeWidth: 2, x: -4
        });
        
        const wireL = new Konva.Line({ points: [-40, 0, -15, 0], stroke: 'black', strokeWidth: 2 });
        const wireR = new Konva.Line({ points: [15, 0, 40, 0], stroke: 'black', strokeWidth: 2 });

        this.schematicShape.add(wireL, wireR, circle, wave);

        this.textLabel = new Konva.Text({
            x: -20, y: 20, text: `~220V`, fontSize: 10, fill: 'purple'
        });

        this.group.add(this.schematicShape);
        this.group.add(this.textLabel);
    }
}