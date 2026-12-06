import * as THREE from './three.module.min.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
import { createCassette3D } from './cassette3d.js';
import { createCDJewelCase3D } from './cdjewel3d.js';
import { tweenAsync, Ease } from './tween.js';

/**
 * 3D physical media crate/rack for crate-digging beside the active player.
 * Adapts enclosure and media geometry to `vinyl` (walnut wood crate),
 * `cassette` (smoked acrylic organizer), or `cd`/`ipod`/`radio` (brushed aluminum CD stand).
 */
export class MediaCrate3D {
  constructor() {
    this.group = new THREE.Group();
    this.enclosureGroup = new THREE.Group();
    this.itemsGroup = new THREE.Group();
    this.group.add(this.enclosureGroup);
    this.group.add(this.itemsGroup);

    this.mode = 'vinyl';
    this.tracks = [];
    this.items = []; // { id, title, artist, group, frontMat, hitMesh, baseZ }
    this.hitTargets = [];
    this.textureCache = new Map(); // id -> { artKey, tex }
    this.imageCache = new Map(); // id -> { artKey, img }
    this.pulledItemId = null;
    this.loadedCDTrackId = null;

    this.targetIndex = 0;
    this.scrollIndex = 0;
    this.hoveredId = null;
    this.activeTrackId = null;
    this.hiddenTrackId = null;
    this._layoutSignature = '';

    this.buildEnclosure('vinyl');
  }

  _specForMode(mode) {
    if (mode === 'cassette') {
      return {
        kind: 'cassette',
        w: 0.96,
        h: 0.64,
        d: 0.13,
        spacing: 0.25,
        liftY: 0.34,
        crateW: 1.12,
        crateH: 0.26,
        crateD: 2.30
      };
    }
    if (mode === 'cd' || mode === 'ipod' || mode === 'radio') {
      return {
        kind: 'cd',
        w: 1.14,
        h: 1.02,
        d: 0.085,
        spacing: 0.22,
        liftY: 0.38,
        crateW: 1.30,
        crateH: 0.30,
        crateD: 2.35
      };
    }
    // vinyl
    return {
      kind: 'vinyl',
      w: 1.56,
      h: 1.56,
      d: 0.048,
      spacing: 0.22,
      liftY: 0.48,
      crateW: 1.74,
      crateH: 0.56,
      crateD: 2.50
    };
  }

  buildEnclosure(mode) {
    while (this.enclosureGroup.children.length > 0) {
      this.enclosureGroup.remove(this.enclosureGroup.children[0]);
    }
    const spec = this._specForMode(mode);

    const addWireRail = (x1, y1, z1, x2, y2, z2, r, mat) => {
      const p1 = new THREE.Vector3(x1, y1, z1);
      const p2 = new THREE.Vector3(x2, y2, z2);
      const dir = p2.clone().sub(p1);
      const len = dir.length();
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), mat);
      rod.position.copy(p1).addScaledVector(dir, 0.5);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      rod.castShadow = true;
      this.enclosureGroup.add(rod);
    };

    const addCornerCap = (x, y, z, r, mat) => {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), mat);
      sphere.position.set(x, y, z);
      this.enclosureGroup.add(sphere);
    };

    if (spec.kind === 'vinyl') {
      // Minimalist walnut plinth + slim brushed-brass wireframe rails
      const woodTex = new THREE.TextureLoader().load('./wood.jpg');
      woodTex.colorSpace = THREE.SRGBColorSpace;
      const darkWoodMat = new THREE.MeshStandardMaterial({
        map: woodTex,
        color: 0x5c3a22,
        roughness: 0.62,
        metalness: 0.05
      });
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd8b162,
        roughness: 0.28,
        metalness: 0.85
      });

      const base = new THREE.Mesh(
        new RoundedBoxGeometry(spec.crateW, 0.045, spec.crateD, 3, 0.016),
        darkWoodMat
      );
      base.position.set(0, 0.022, 0);
      base.receiveShadow = true;
      this.enclosureGroup.add(base);

      const rx = spec.crateW / 2 - 0.04;
      const rz = spec.crateD / 2 - 0.05;
      const ry = spec.crateH;
      const r = 0.014;
      for (const side of [-1, 1]) {
        addWireRail(side * rx, 0.04, -rz, side * rx, ry, -rz, r, brassMat);
        addWireRail(side * rx, 0.04, rz, side * rx, ry * 0.45, rz, r, brassMat);
        addWireRail(side * rx, ry, -rz, side * rx, ry * 0.45, rz, r, brassMat);
        addCornerCap(side * rx, ry, -rz, r, brassMat);
        addCornerCap(side * rx, ry * 0.45, rz, r, brassMat);
      }
      addWireRail(-rx, ry, -rz, rx, ry, -rz, r, brassMat);
      addWireRail(-rx, ry * 0.45, rz, rx, ry * 0.45, rz, r, brassMat);
    } else if (spec.kind === 'cassette') {
      // Sleek anodized graphite dock + subtle amber accent + slim aluminum guide rails
      const dockMat = new THREE.MeshStandardMaterial({
        color: 0x181a20,
        roughness: 0.36,
        metalness: 0.45
      });
      const aluMat = new THREE.MeshStandardMaterial({
        color: 0xb8bec8,
        roughness: 0.24,
        metalness: 0.88
      });
      const amberTrimMat = new THREE.MeshStandardMaterial({
        color: 0xff9e3d,
        emissive: 0xff8a24,
        emissiveIntensity: 0.35,
        roughness: 0.35
      });

      const base = new THREE.Mesh(
        new RoundedBoxGeometry(spec.crateW, 0.036, spec.crateD, 3, 0.014),
        dockMat
      );
      base.position.set(0, 0.018, 0);
      base.receiveShadow = true;
      this.enclosureGroup.add(base);

      const trim = new THREE.Mesh(
        new RoundedBoxGeometry(spec.crateW - 0.06, 0.01, 0.02, 2, 0.004),
        amberTrimMat
      );
      trim.position.set(0, 0.038, spec.crateD / 2 - 0.03);
      this.enclosureGroup.add(trim);

      const rx = spec.crateW / 2 - 0.035;
      const rz = spec.crateD / 2 - 0.05;
      const ry = spec.crateH;
      const r = 0.011;
      for (const side of [-1, 1]) {
        addWireRail(side * rx, 0.035, -rz, side * rx, ry, -rz, r, aluMat);
        addWireRail(side * rx, 0.035, rz, side * rx, ry * 0.62, rz, r, aluMat);
        addWireRail(side * rx, ry, -rz, side * rx, ry * 0.62, rz, r, aluMat);
        addCornerCap(side * rx, ry, -rz, r, aluMat);
        addCornerCap(side * rx, ry * 0.62, rz, r, aluMat);
      }
      addWireRail(-rx, ry, -rz, rx, ry, -rz, r, aluMat);
    } else {
      // Minimalist brushed-aluminum & matte-graphite desktop CD stand
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x1b1e25,
        roughness: 0.34,
        metalness: 0.50
      });
      const chromeMat = new THREE.MeshStandardMaterial({
        color: 0xd4dae4,
        roughness: 0.16,
        metalness: 0.92
      });

      const base = new THREE.Mesh(
        new RoundedBoxGeometry(spec.crateW, 0.034, spec.crateD, 3, 0.014),
        baseMat
      );
      base.position.set(0, 0.017, 0);
      base.receiveShadow = true;
      this.enclosureGroup.add(base);

      const rx = spec.crateW / 2 - 0.035;
      const rz = spec.crateD / 2 - 0.05;
      const ry = spec.crateH;
      const r = 0.011;
      for (const side of [-1, 1]) {
        addWireRail(side * rx, 0.03, -rz, side * rx, ry, -rz, r, chromeMat);
        addWireRail(side * rx, 0.03, rz, side * rx, ry * 0.58, rz, r, chromeMat);
        addWireRail(side * rx, ry, -rz, side * rx, ry * 0.58, rz, r, chromeMat);
        addCornerCap(side * rx, ry, -rz, r, chromeMat);
        addCornerCap(side * rx, ry * 0.58, rz, r, chromeMat);
      }
      addWireRail(-rx, ry, -rz, rx, ry, -rz, r, chromeMat);
    }

    // Invisible broad hit-plane on the crate enclosure so scrolling/clicking the crate always registers
    const crateHit = new THREE.Mesh(
      new THREE.BoxGeometry(spec.crateW + 0.25, spec.crateH + 1.2, spec.crateD + 0.3),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    crateHit.position.set(0, 0.75, 0);
    crateHit.userData = { crateBg: true };
    this.enclosureGroup.add(crateHit);
    this.crateHitMesh = crateHit;
  }

  _makeFallbackCoverTexture(title, artist, index, kind) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = kind === 'cassette' ? 340 : 512;
    const ctx = c.getContext('2d');

    const palettes = [
      ['#e05a47', '#261420'],
      ['#3b82f6', '#0f172a'],
      ['#f59e0b', '#271a0c'],
      ['#10b981', '#0b261e'],
      ['#a855f7', '#1e1030'],
      ['#ec4899', '#2b0f1e']
    ];
    const [accent, bg] = palettes[index % palettes.length];
    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, accent);
    grad.addColorStop(1, bg);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle graphic vinyl/cassette motif
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(c.width * 0.5, c.height * 0.44, Math.min(c.width, c.height) * 0.24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(0, c.height - 118, c.width, 118);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px -apple-system, sans-serif';
    ctx.fillText((title || 'Unknown Track').slice(0, 22), 24, c.height - 66);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '20px -apple-system, sans-serif';
    ctx.fillText((artist || 'Retro Collection').slice(0, 28), 24, c.height - 28);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _loadMediaArtwork(track, index, kind, item) {
    const art = track.artwork || '';
    if (kind === 'cassette') {
      const cachedImg = this.imageCache.get(track.id);
      if (cachedImg && cachedImg.artKey === art) {
        item.cassetteApi.updateLabel(track.title, track.artist, cachedImg.img, index);
        return;
      }
      if (!art) {
        item.cassetteApi.updateLabel(track.title, track.artist, null, index);
        return;
      }
      const img = new Image();
      img.onload = () => {
        this.imageCache.set(track.id, { artKey: art, img });
        item.cassetteApi.updateLabel(track.title, track.artist, img, index);
      };
      img.src = art;
      return;
    }

    const cached = this.textureCache.get(track.id);
    if (cached && cached.artKey === art) {
      if (kind === 'cd') item.jewelApi.setArtworkTexture(cached.tex);
      else if (item.frontMat) {
        item.frontMat.map = cached.tex;
        item.frontMat.needsUpdate = true;
      }
      return;
    }

    if (!art) {
      const tex = this._makeFallbackCoverTexture(track.title, track.artist, index, kind);
      this.textureCache.set(track.id, { artKey: '', tex });
      if (kind === 'cd') item.jewelApi.setArtworkTexture(tex);
      else if (item.frontMat) {
        item.frontMat.map = tex;
        item.frontMat.needsUpdate = true;
      }
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      this.textureCache.set(track.id, { artKey: art, tex });
      if (kind === 'cd') item.jewelApi.setArtworkTexture(tex);
      else if (item.frontMat) {
        item.frontMat.map = tex;
        item.frontMat.needsUpdate = true;
      }
    };
    img.onerror = () => {
      const tex = this._makeFallbackCoverTexture(track.title, track.artist, index, kind);
      this.textureCache.set(track.id, { artKey: art, tex });
      if (kind === 'cd') item.jewelApi.setArtworkTexture(tex);
      else if (item.frontMat) {
        item.frontMat.map = tex;
        item.frontMat.needsUpdate = true;
      }
    };
    img.src = art;
  }

  setTracks(mode, tracks, activeTitle, activeArtist) {
    const modeChanged = mode !== this.mode;
    if (modeChanged) {
      this.mode = mode;
      this.buildEnclosure(mode);
    }

    const sig = mode + '|' + tracks.map(t => t.id).join(',');
    const activeIdx = tracks.findIndex(t => t.title === activeTitle && t.artist === activeArtist);
    this.activeTrackId = activeIdx >= 0 ? tracks[activeIdx].id : null;

    if (sig !== this._layoutSignature) {
      this._layoutSignature = sig;
      this.tracks = tracks;
      this._rebuildItems();
      if (activeIdx >= 0) {
        this.targetIndex = activeIdx;
        this.scrollIndex = activeIdx;
      } else {
        this.targetIndex = Math.min(Math.max(0, this.targetIndex), Math.max(0, tracks.length - 1));
        this.scrollIndex = this.targetIndex;
      }
    } else {
      // Update any newly arrived artwork textures without tearing down meshes
      const spec = this._specForMode(this.mode);
      tracks.forEach((t, idx) => {
        const item = this.items[idx];
        if (item && t.artwork) {
          if (spec.kind === 'cassette') {
            const cachedImg = this.imageCache.get(t.id);
            if (!cachedImg || cachedImg.artKey !== t.artwork) {
              this._loadMediaArtwork(t, idx, spec.kind, item);
            }
          } else {
            const cached = this.textureCache.get(t.id);
            if (!cached || cached.artKey !== t.artwork) {
              this._loadMediaArtwork(t, idx, spec.kind, item);
            }
          }
        }
      });
    }
  }

  _rebuildItems() {
    while (this.itemsGroup.children.length > 0) {
      this.itemsGroup.remove(this.itemsGroup.children[0]);
    }
    this.items = [];
    this.hitTargets = [];
    if (this.crateHitMesh) this.hitTargets.push(this.crateHitMesh);

    const spec = this._specForMode(this.mode);
    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x1a1715,
      roughness: 0.72,
      metalness: 0.0
    });

    this.tracks.forEach((track, idx) => {
      const cardGroup = new THREE.Group();
      let itemRecord = null;

      if (spec.kind === 'cassette') {
        const cassetteApi = createCassette3D({
          title: track.title,
          artist: track.artist,
          artworkImg: null,
          fallbackIndex: idx
        });
        const scale = spec.w / 6.0;
        cassetteApi.group.scale.setScalar(scale);
        cassetteApi.group.position.y = spec.h / 2;
        cardGroup.add(cassetteApi.group);

        const hitMesh = new THREE.Mesh(
          new THREE.BoxGeometry(spec.w, spec.h, spec.d + 0.04),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hitMesh.position.y = spec.h / 2;
        hitMesh.userData = { crateItemIndex: idx, trackId: track.id };
        cardGroup.add(hitMesh);

        itemRecord = { id: track.id, title: track.title, artist: track.artist, group: cardGroup, cassetteApi, hitMesh };
        this._loadMediaArtwork(track, idx, spec.kind, itemRecord);
        this.hitTargets.push(hitMesh);
      } else if (spec.kind === 'cd') {
        const jewelApi = createCDJewelCase3D(spec, null);
        jewelApi.group.position.y = spec.h / 2;
        jewelApi.setDiscPresent(track.id !== this.loadedCDTrackId);
        jewelApi.hitMesh.userData = { crateItemIndex: idx, trackId: track.id };
        cardGroup.add(jewelApi.group);

        itemRecord = { id: track.id, title: track.title, artist: track.artist, group: cardGroup, jewelApi, hitMesh: jewelApi.hitMesh };
        this._loadMediaArtwork(track, idx, spec.kind, itemRecord);
        this.hitTargets.push(jewelApi.hitMesh);
      } else {
        const frontMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.48,
          metalness: 0.05
        });
        const geom = new RoundedBoxGeometry(spec.w, spec.h, spec.d, 2, 0.008);
        const mats = [sideMat, sideMat, sideMat, sideMat, frontMat, frontMat];
        const mesh = new THREE.Mesh(geom, mats);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.position.y = spec.h / 2;
        mesh.userData = { crateItemIndex: idx, trackId: track.id };
        cardGroup.add(mesh);

        // Add peek-out black vinyl disc rim at the top edge for authentic sleeve feel
        const discRim = new THREE.Mesh(
          new THREE.CylinderGeometry(spec.w * 0.44, spec.w * 0.44, 0.012, 36),
          new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.35 })
        );
        discRim.rotation.x = Math.PI / 2;
        discRim.position.set(0, spec.h * 0.62, -0.002);
        cardGroup.add(discRim);

        itemRecord = { id: track.id, title: track.title, artist: track.artist, group: cardGroup, frontMat, hitMesh: mesh };
        this._loadMediaArtwork(track, idx, spec.kind, itemRecord);
        this.hitTargets.push(mesh);
      }

      this.itemsGroup.add(cardGroup);
      this.items.push(itemRecord);
    });
  }

  findItemByTrackId(trackId) {
    return this.items.find(i => i.id === trackId) || null;
  }

  findItemByMeta(title, artist) {
    return this.items.find(i => i.title === title && i.artist === artist) || null;
  }

  async pullOutCase(item) {
    if (!item || !item.jewelApi) return;
    this.pulledItemId = item.id;
    const idx = this.items.indexOf(item);
    if (idx >= 0) {
      this.focusIndex(idx);
    }
    const p0 = item.group.position.clone();
    const r0 = item.group.rotation.x;
    const s0 = item.group.scale.x;
    // Step 1: lift vertically out of the crate slot so it never clips through rear cases
    const liftPos = new THREE.Vector3(p0.x, Math.max(p0.y + 0.95, 1.15), p0.z);
    await tweenAsync({
      from: 0,
      to: 1,
      dur: 0.22,
      ease: Ease.outCubic,
      onUpdate: (k) => {
        item.group.position.lerpVectors(p0, liftPos, k);
        item.group.rotation.x = r0 * (1 - k);
      }
    });
    // Step 2: bring forward to front presentation pose (+z)
    const targetPos = new THREE.Vector3(0, 1.05, 1.52);
    await tweenAsync({
      from: 0,
      to: 1,
      dur: 0.28,
      ease: Ease.outCubic,
      onUpdate: (k) => {
        item.group.position.lerpVectors(liftPos, targetPos, k);
        item.group.rotation.x = -0.22 * k;
        item.group.scale.setScalar(s0 + (1.18 - s0) * k);
      }
    });
    await item.jewelApi.openLid();
  }

  async returnCase(item) {
    if (!item || !item.jewelApi) return;
    await item.jewelApi.closeLid();
    const p0 = item.group.position.clone();
    const r0 = item.group.rotation.x;
    const s0 = item.group.scale.x;
    const idx = this.items.indexOf(item);
    const slot = this._computeSlotTransform(idx >= 0 ? idx : 0);
    await tweenAsync({
      from: 0,
      to: 1,
      dur: 0.34,
      ease: Ease.inOutCubic,
      onUpdate: (k) => {
        item.group.position.lerpVectors(p0, slot.pos, k);
        item.group.rotation.x = r0 * (1 - k) + slot.tiltX * k;
        item.group.scale.setScalar(s0 + (slot.scale - s0) * k);
      }
    });
    this.pulledItemId = null;
  }

  _computeSlotTransform(i) {
    const spec = this._specForMode(this.mode);
    const n = this.items.length;
    const maxSpan = Math.max(spec.crateD - 0.55, 1.2);
    const stepZ = n > 1 ? Math.min(spec.spacing, maxSpan / (n - 1)) : 0;
    const rel = i - this.scrollIndex;
    const absRel = Math.abs(rel);

    let z = -rel * stepZ;
    if (rel > 0.05) z -= Math.min(0.28, rel * 0.14);
    else if (rel < -0.05) z += Math.min(0.22, -rel * 0.12);

    const leanAngle = Math.PI / 11;
    let tiltX = 0.05;
    if (rel < -0.15) tiltX = Math.min(leanAngle + 0.06, (-rel * 0.10) + leanAngle * 0.7);
    else if (rel > 0.15) tiltX = -Math.min(leanAngle, (rel * 0.06) + leanAngle * 0.6);

    const focusWeight = Math.max(0, 1.0 - absRel * 1.15);
    const item = this.items[i];
    const hoverBoost = item && this.hoveredId === item.id ? 0.12 : 0.0;
    const y = 0.08 + focusWeight * spec.liftY + hoverBoost;
    const scale = 1.0 + focusWeight * 0.07;
    return { pos: new THREE.Vector3(0, y, z), tiltX, scale };
  }

  step(delta) {
    if (this.items.length === 0) return;
    this.targetIndex = Math.max(0, Math.min(this.items.length - 1, this.targetIndex + delta));
  }

  focusIndex(idx) {
    if (this.items.length === 0) return;
    this.targetIndex = Math.max(0, Math.min(this.items.length - 1, idx));
  }

  getFocusedTrack() {
    if (this.items.length === 0) return null;
    const idx = Math.round(Math.max(0, Math.min(this.items.length - 1, this.targetIndex)));
    return this.items[idx] || null;
  }

  getItemWorldPose(item) {
    if (!item) return null;
    this.group.updateMatrixWorld(true);
    const spec = this._specForMode(this.mode);
    const pos = new THREE.Vector3(0, spec.h * 0.5, 0);
    item.group.localToWorld(pos);
    const quat = new THREE.Quaternion();
    item.group.getWorldQuaternion(quat);
    const scale = new THREE.Vector3();
    item.group.getWorldScale(scale);
    return { pos, quat, scale, spec, track: item };
  }

  getFocusedWorldPose() {
    return this.getItemWorldPose(this.getFocusedTrack());
  }

  setHiddenTrack(trackId) {
    this.hiddenTrackId = trackId;
    for (const item of this.items) {
      item.group.visible = (item.id !== trackId);
    }
  }

  update(dt) {
    if (this.items.length === 0) return;
    // Spring-like damping for crate flipping
    this.scrollIndex += (this.targetIndex - this.scrollIndex) * Math.min(1.0, dt * 11.0);

    const n = this.items.length;
    for (let i = 0; i < n; i++) {
      const item = this.items[i];
      if (item.jewelApi) {
        item.jewelApi.updateDiscShader();
      }
      if (item.id === this.pulledItemId) continue;

      const slot = this._computeSlotTransform(i);
      item.group.position.copy(slot.pos);
      item.group.rotation.set(slot.tiltX, 0, 0);
      item.group.scale.setScalar(slot.scale);
    }
  }
}
