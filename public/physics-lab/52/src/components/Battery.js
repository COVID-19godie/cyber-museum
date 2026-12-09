import { BaseComponent } from './BaseComponent.js';

export class Battery extends BaseComponent {
    constructor(id, x, y, voltage = 3) {
        super(id, x, y, 'battery');
        this.voltage = voltage;
        this.initGraphics();
    }

    initGraphics() {
        // 1. 原理图 (长短线)
        this.schematicShape = new Konva.Group();
        const lineLong = new Konva.Line({ points: [-5, -15, -5, 15], stroke: 'black', strokeWidth: 2 });
        const lineShort = new Konva.Line({ points: [5, -8, 5, 8], stroke: 'black', strokeWidth: 4 });
        const wireL = new Konva.Line({ points: [-30, 0, -5, 0], stroke: 'black', strokeWidth: 2 });
        const wireR = new Konva.Line({ points: [5, 0, 30, 0], stroke: 'black', strokeWidth: 2 });
        
        this.schematicShape.add(wireL, wireR, lineLong, lineShort);

        // 2. 实物图 (干电池外观)
        this.physicalShape = new Konva.Group({ visible: false });
        const body = new Konva.Rect({
            x: -25, y: -12, width: 50, height: 24,
            fill: '#2c3e50', cornerRadius: 2
        });
        const head = new Konva.Rect({ // 正极凸起
            x: -29, y: -6, width: 4, height: 12, fill: '#bdc3c7'
        });
        const label = new Konva.Text({
            x: -10, y: -5, text: 'AAA', fontSize: 10, fill: 'white'
        });

        this.physicalShape.add(head, body, label);

        this.textLabel = new Konva.Text({
            x: -20, y: 15, text: `${this.voltage}V`, fontSize: 12, fill: 'blue'
        });

        this.group.add(this.schematicShape);
        this.group.add(this.physicalShape);
        this.group.add(this.textLabel);
    }
}