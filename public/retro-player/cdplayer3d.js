import * as THREE from './three.module.min.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
import { brushedMaps } from './vinyl_textures.js';
import { tweenAsync, Ease } from './tween.js';
import { createCDDisc3D } from './cdjewel3d.js';

/// Circular Sony CD Walkman (D-EJ01 / D-NE20 inspired) with hinged transparent lid,
/// GLSL optical rainbow disc, crescent transport controls, and disc swap animation.
export class StudioCDPlayer {
  constructor() {
    this.group = new THREE.Group();
    this.busy = false;
    this.lidOpen = false;
    this.hitTargets = [];
    this.discGroup = new THREE.Group();
    this.lidPivot = new THREE.Group();
    this.artMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a6fb0,
      roughness: 0.35,
      metalness: 0.12
    });
    this.ledMaterial = new THREE.MeshStandardMaterial({
      color: 0x22ff66,
      emissive: 0x22ff66,
      emissiveIntensity: 0.25
    });
    this.lcdCanvas = document.createElement('canvas');
    this.lcdCanvas.width = 256;
    this.lcdCanvas.height = 64;
    this.lcdTex = new THREE.CanvasTexture(this.lcdCanvas);
    this.lcdTex.colorSpace = THREE.SRGBColorSpace;

    this._build();
  }

  _build() {
    const brush = brushedMaps(11, [2, 2]);
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xd6dbe3,
      map: brush.map,
      roughnessMap: brush.roughnessMap,
      metalness: 0.90,
      roughness: 0.24
    });
    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x1d2026,
      metalness: 0.55,
      roughness: 0.34
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xedf1f7,
      metalness: 0.96,
      roughness: 0.10
    });

    // Sleek circular CD Walkman body
    const lowerBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.22, 1.18, 0.16, 72),
      gunmetalMat
    );
    lowerBody.position.y = -0.02;
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    this.group.add(lowerBody);

    const upperBezel = new THREE.Mesh(
      new THREE.CylinderGeometry(1.16, 1.22, 0.08, 72),
      silverMat
    );
    upperBezel.position.y = 0.08;
    upperBezel.castShadow = true;
    this.group.add(upperBezel);

    // Recessed disc bay
    const well = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.96, 0.04, 64),
      new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: 0.65 })
    );
    well.position.set(0, 0.105, 0);
    this.group.add(well);

    // Chrome spindle hub
    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.095, 0.075, 32),
      chromeMat
    );
    spindle.position.set(0, 0.135, 0);
    this.group.add(spindle);

    // Printed Picture CD with light-anchored optical rainbow diffraction shader
    this.discGroup.position.set(0, 0.135, 0);
    this.cdDisc = createCDDisc3D(0.90, null);
    this.discGroup.add(this.cdDisc.group);
    this.group.add(this.discGroup);

    // Circular Hinged Transparent Top Lid
    this.lidPivot.position.set(0, 0.12, -1.04);
    const lidRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.036, 16, 72),
      silverMat
    );
    lidRing.rotation.x = Math.PI / 2;
    lidRing.position.set(0, 0.035, 1.04);

    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.016, 72),
      new THREE.MeshPhysicalMaterial({
        color: 0xdbe8f5,
        transparent: true,
        opacity: 0.22,
        roughness: 0.05,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04
      })
    );
    glass.position.set(0, 0.035, 1.04);
    glass.userData.action = 'lid';
    this.lidPivot.add(lidRing, glass);
    this.group.add(this.lidPivot);
    this.hitTargets.push(glass);

    // Front Crescent Control Pod (Mini LCD + Transport Keys)
    const controlPod = new THREE.Mesh(
      new RoundedBoxGeometry(1.18, 0.07, 0.36, 4, 0.06),
      gunmetalMat
    );
    controlPod.position.set(0, 0.125, 1.08);
    this.group.add(controlPod);

    this._drawLCD('CD WALKMAN', false);
    const lcd = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.11),
      new THREE.MeshBasicMaterial({ map: this.lcdTex })
    );
    lcd.rotation.x = -Math.PI / 2;
    lcd.position.set(-0.32, 0.162, 1.08);
    this.group.add(lcd);

    const btnConfigs = [
      { action: 'prev', x: 0.02 },
      { action: 'play', x: 0.20 },
      { action: 'stop', x: 0.36 },
      { action: 'next', x: 0.52 }
    ];
    for (const b of btnConfigs) {
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.062, 0.065, 0.035, 24),
        b.action === 'play' ? chromeMat : silverMat
      );
      btn.position.set(b.x, 0.165, 1.08);
      btn.userData.action = b.action;
      this.group.add(btn);
      this.hitTargets.push(btn);
    }

    const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), this.ledMaterial);
    led.position.set(-0.56, 0.162, 1.08);
    this.group.add(led);
  }

  _drawLCD(title, playing) {
    const ctx = this.lcdCanvas.getContext('2d');
    ctx.fillStyle = playing ? '#18324a' : '#121820';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = playing ? '#63b3ed' : '#718096';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(playing ? '▶ 01  ' + (title || 'DISC').slice(0, 10) : '❚❚ CD READY', 12, 40);
    this.lcdTex.needsUpdate = true;
  }

  setArtworkTexture(tex) {
    if (this.cdDisc) {
      this.cdDisc.setArtworkTexture(tex);
    }
  }

  setDiscVisible(visible) {
    if (this.cdDisc) {
      this.cdDisc.group.visible = Boolean(visible);
    }
  }

  getSpindleWorldTransform(posOut, quatOut) {
    this.discGroup.updateWorldMatrix(true, false);
    this.discGroup.getWorldPosition(posOut);
    this.discGroup.getWorldQuaternion(quatOut);
  }

  async openLid() {
    if (this.lidOpen) return;
    this.lidOpen = true;
    await tweenAsync({
      from: this.lidPivot.rotation.x,
      to: -0.78,
      dur: 0.28,
      ease: Ease.outCubic,
      onUpdate: (v) => { this.lidPivot.rotation.x = v; }
    });
  }

  async closeLid() {
    if (!this.lidOpen) return;
    await tweenAsync({
      from: this.lidPivot.rotation.x,
      to: 0,
      dur: 0.28,
      ease: Ease.inOutCubic,
      onUpdate: (v) => { this.lidPivot.rotation.x = v; }
    });
    this.lidOpen = false;
  }

  async swapDisc(onSwapped) {
    if (this.busy) return;
    this.busy = true;
    await this.openLid();
    await tweenAsync({
      from: 0, to: 1, dur: 0.24, ease: Ease.inCubic,
      onUpdate: (v) => {
        this.discGroup.position.y = 0.135 + v * 0.55;
        this.discGroup.position.z = v * 0.72;
      }
    });
    if (onSwapped) onSwapped();
    await tweenAsync({
      from: 1, to: 0, dur: 0.30, ease: Ease.outCubic,
      onUpdate: (v) => {
        this.discGroup.position.y = 0.135 + v * 0.55;
        this.discGroup.position.z = v * 0.72;
      }
    });
    await this.closeLid();
    this.busy = false;
  }

  update(dt, playing, elapsed, title) {
    if (this._lastPlaying !== playing || this._lastTitle !== title) {
      this._lastPlaying = playing;
      this._lastTitle = title;
      this._drawLCD(title, playing);
    }
    if (playing && !this.lidOpen && !this.busy) {
      this.discGroup.rotation.y += dt * 4.2;
      this.ledMaterial.emissiveIntensity = 1.4 + Math.sin(elapsed * 5) * 0.45;
    } else {
      this.ledMaterial.emissiveIntensity = 0.25;
    }
    if (this.cdDisc) {
      this.cdDisc.updateShader();
    }
  }
}
