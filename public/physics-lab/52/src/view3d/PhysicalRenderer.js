import * as THREE from 'three';

export class PhysicalRenderer {
    constructor(id, sm) {
        this.container = document.getElementById(id);
        this.sm = sm;
        this.meshes = new Map();
        
        this.initThree();
        this.sm.subscribe((t, d) => {
            if(t==='COMPONENT_ADDED') this.add3D(d);
            else if(t==='COMPONENT_DELETED') { 
                const m = this.meshes.get(d); 
                if(m) { this.scene.remove(m); this.meshes.delete(d); }
            }
            else if(t==='COMPONENT_MOVED') this.updatePos(d.id, d.x, d.y); // 注意这里参数变化
            else if(t==='STATE_RESTORED') this.redraw(d);
            else if(t==='SIMULATION_UPDATE') this.updateSim(d);
        });
        
        window.addEventListener('resize', () => this.resize());
    }

    initThree() {
        const w = this.container.clientWidth;
        const h = this.container.clientHeight;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x222222);

        this.viewSize = 800;
        const asp = w/h;
        this.camera = new THREE.OrthographicCamera(-this.viewSize*asp/2, this.viewSize*asp/2, this.viewSize/2, -this.viewSize/2, 1, 2000);
        this.camera.position.set(0, 500, 0);
        this.camera.lookAt(0,0,0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(w, h);
        this.container.appendChild(this.renderer.domElement);

        this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
        const dir = new THREE.DirectionalLight(0xffffff, 0.8);
        dir.position.set(100, 200, 50);
        this.scene.add(dir);

        this.scene.add(new THREE.GridHelper(2000, 40, 0x444444, 0x333333));
        
        this.animate();
    }

    add3D(d) {
        let mesh;
        const matBody = new THREE.MeshStandardMaterial({color:0xaaaaaa});
        const matDark = new THREE.MeshStandardMaterial({color:0x222222});
        
        switch(d.type) {
            case 'resistor':
                mesh = new THREE.Group();
                mesh.add(new THREE.Mesh(new THREE.CylinderGeometry(4,4,30,16), new THREE.MeshStandardMaterial({color:0xe3cca8})));
                const r1 = new THREE.Mesh(new THREE.CylinderGeometry(4.1,4.1,4,16), new THREE.MeshBasicMaterial({color:'brown'})); r1.position.y=8;
                const r2 = new THREE.Mesh(new THREE.CylinderGeometry(4.1,4.1,4,16), new THREE.MeshBasicMaterial({color:'black'})); r2.position.y=0;
                const r3 = new THREE.Mesh(new THREE.CylinderGeometry(4.1,4.1,4,16), new THREE.MeshBasicMaterial({color:'red'})); r3.position.y=-8;
                mesh.add(r1,r2,r3);
                mesh.rotation.x = Math.PI/2;
                break;
            case 'potentiometer':
                mesh = new THREE.Group();
                const pBase = new THREE.Mesh(new THREE.BoxGeometry(40, 10, 15), matDark);
                const pBar = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 40, 8), matBody);
                pBar.rotation.z = Math.PI/2;
                pBar.position.y = 6;
                const wiper = new THREE.Mesh(new THREE.BoxGeometry(4, 6, 6), new THREE.MeshStandardMaterial({color: 0xffa500}));
                wiper.name = 'wiper';
                wiper.position.y = 8;
                mesh.add(pBase, pBar, wiper);
                break;
            case 'battery': 
                mesh = new THREE.Mesh(new THREE.CylinderGeometry(8,8,40,32), new THREE.MeshStandardMaterial({color:0x007bff}));
                mesh.rotation.x = Math.PI/2;
                break;
            case 'ac_source': // 新增：交流电源 (紫色圆柱)
                mesh = new THREE.Group();
                const acBody = new THREE.Mesh(new THREE.CylinderGeometry(15,15,10,32), new THREE.MeshStandardMaterial({color: 'purple'}));
                acBody.rotation.x = Math.PI/2;
                // 添加波浪符号
                const acSym = new THREE.Mesh(new THREE.TorusGeometry(8, 1, 8, 20, Math.PI), new THREE.MeshBasicMaterial({color: 'white'}));
                acSym.position.y = 6; acSym.rotation.x = -Math.PI/2;
                mesh.add(acBody, acSym);
                break;
            case 'switch': 
                mesh = new THREE.Group();
                const base = new THREE.Mesh(new THREE.BoxGeometry(40,4,20), matDark);
                const lever = new THREE.Mesh(new THREE.BoxGeometry(30,2,4), matBody);
                lever.position.set(0,5,0); lever.rotation.z = Math.PI/6;
                mesh.add(base, lever);
                break;
            case 'bulb': 
                mesh = new THREE.Group();
                const screw = new THREE.Mesh(new THREE.CylinderGeometry(6,6,10,16), matBody);
                const glass = new THREE.Mesh(new THREE.SphereGeometry(12,32,32), new THREE.MeshStandardMaterial({color:0xffffee, transparent:true, opacity:0.6}));
                glass.position.y = 12;
                const core = new THREE.PointLight(0xffaa00, 0, 50);
                core.position.y = 12;
                core.name = 'lightCore'; 
                glass.name = 'glassShell';
                mesh.add(screw, glass, core);
                break;
            case 'capacitor':
                mesh = new THREE.Mesh(new THREE.CylinderGeometry(6,6,20,32), matDark);
                mesh.position.y = 10;
                break;
            case 'inductor':
                mesh = new THREE.Mesh(new THREE.TorusGeometry(8,3,16,40), new THREE.MeshStandardMaterial({color:0xb87333}));
                mesh.rotation.x = Math.PI/2;
                break;
            case 'motor':
                mesh = new THREE.Group();
                const mBody = new THREE.Mesh(new THREE.CylinderGeometry(12,12,20,32), new THREE.MeshStandardMaterial({color:0x555555}));
                mBody.rotation.x = Math.PI/2;
                const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2,2,30,16), new THREE.MeshStandardMaterial({color:0xcccccc}));
                shaft.rotation.x = Math.PI/2;
                // 风扇叶片
                const blade = new THREE.Mesh(new THREE.BoxGeometry(36,2,4), new THREE.MeshStandardMaterial({color: 'white'}));
                blade.position.y = 12; // 稍高一点
                blade.name = 'fanBlade';
                mesh.add(mBody, shaft, blade);
                break;
            case 'voltmeter': 
                mesh = new THREE.Group();
                const vBase = new THREE.Mesh(new THREE.CylinderGeometry(15,15,5,32), matDark);
                const vFace = new THREE.Mesh(new THREE.CylinderGeometry(14,14,6,32), new THREE.MeshBasicMaterial({color:'white'}));
                mesh.add(vBase, vFace);
                mesh.position.y = 2.5;
                break;
            case 'ammeter':
                mesh = new THREE.Group();
                const aBase = new THREE.Mesh(new THREE.CylinderGeometry(15,15,5,32), matDark);
                const aFace = new THREE.Mesh(new THREE.CylinderGeometry(14,14,6,32), new THREE.MeshBasicMaterial({color:'lightblue'}));
                mesh.add(aBase, aFace);
                mesh.position.y = 2.5;
                break;
            default: 
                mesh = new THREE.Mesh(new THREE.BoxGeometry(10,10,10), matBody);
        }

        if(mesh) {
            const mx = d.x - this.container.clientWidth/2;
            const mz = d.y - this.container.clientHeight/2;
            mesh.position.set(mx, 5, mz);
            if(d.type==='bulb') mesh.position.y = 0; 
            
            this.scene.add(mesh);
            this.meshes.set(d.id, mesh);
        }
    }

    updatePos(id, x, y) {
        const m = this.meshes.get(id);
        if(m) {
            const mx = x - this.container.clientWidth/2;
            const mz = y - this.container.clientHeight/2;
            m.position.x = mx;
            m.position.z = mz;
        }
    }

    updateSim(res) {
        this.meshes.forEach((mesh, id) => {
            const r = res.get(id);
            if(!r) return;
            
            // 灯泡发光
            const light = mesh.getObjectByName('lightCore');
            const glass = mesh.getObjectByName('glassShell');
            if(light && glass) {
                const c = this.sm.getComponent(id);
                const rated = parseFloat(c.properties.ratedV)||3;
                const voltage = r.measurement?.terminalVoltage ?? r.v ?? 0;
                const ratio = Math.abs(voltage) / rated;
                light.intensity = ratio * 2; 
                glass.material.emissive.setHex(0xffaa00);
                glass.material.emissiveIntensity = Math.min(ratio, 1);
            }
            
            // 电机旋转 (3D)
            const fan = mesh.getObjectByName('fanBlade');
            if(fan) {
                const c = this.sm.getComponent(id);
                if(c && c.simData) {
                    const speed = c.simData.omega || 0;
                    fan.rotation.y += speed * 0.1; // 简单的旋转模拟
                }
            }

            // 滑动变阻器滑片位置更新
            const wiper = mesh.getObjectByName('wiper');
            if(wiper) {
                const c = this.sm.getComponent(id);
                wiper.position.x = -15 + (30 * (c.properties.percent || 0));
            }
        });
    }

    redraw(state) {
        this.meshes.forEach(m => this.scene.remove(m));
        this.meshes.clear();
        state.components.forEach(c => this.add3D(c));
    }

    resize() {
        const w = this.container.clientWidth;
        const h = this.container.clientHeight;
        const asp = w/h;
        this.camera.left = -this.viewSize*asp/2;
        this.camera.right = this.viewSize*asp/2;
        this.camera.top = this.viewSize/2;
        this.camera.bottom = -this.viewSize/2;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.renderer.render(this.scene, this.camera);
    }
}
