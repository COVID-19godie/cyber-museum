// 所有元件的基类
export class BaseComponent {
    constructor(id, x, y, type) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.type = type; // 'resistor' or 'battery'
        this.group = new Konva.Group({
            x: x, y: y, draggable: true
        });
        
        // 存储图形引用
        this.schematicShape = null; // 原理图形状
        this.physicalShape = null;  // 实物图形状
        this.textLabel = null;
    }

    // 抽象方法，由子类实现
    createSchematic() {}
    createPhysical() {}

    // 更新视图模式
    updateView(isPhysicalMode) {
        if (isPhysicalMode) {
            this.schematicShape.hide();
            this.physicalShape.show();
        } else {
            this.physicalShape.hide();
            this.schematicShape.show();
        }
    }

    addToLayer(layer) {
        layer.add(this.group);
    }
}