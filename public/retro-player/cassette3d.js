import * as THREE from './three.module.min.js';

export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

export function roundedRectPath(w, h, r, cx = 0, cy = 0) {
  const p = new THREE.Path();
  const x = cx - w / 2, y = cy - h / 2;
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  p.lineTo(x + w, y + h - r);
  p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  p.lineTo(x + r, y + h);
  p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  p.lineTo(x, y + r);
  p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return p;
}

function drawCoverImageContainOrCover(ctx, img, x, y, w, h) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/**
 * Draws a full-face cassette sticker (1024x640) that wraps around the center tape window.
 * Window cutout in cassette coords: center (0, -0.32), size (3.5, 1.55) inside (5.56, 3.45).
 */
export function drawFullCassetteSticker(cv, title, artist, artworkImg, fallbackIndex = 0) {
  const c = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  c.clearRect(0, 0, W, H);

  const palettes = [
    ['#e05a47', '#261420'],
    ['#3b82f6', '#0f172a'],
    ['#f59e0b', '#271a0c'],
    ['#10b981', '#0b261e'],
    ['#a855f7', '#1e1030'],
    ['#ec4899', '#2b0f1e']
  ];
  const [accent, darkBg] = palettes[fallbackIndex % palettes.length];

  if (artworkImg) {
    c.save();
    drawCoverImageContainOrCover(c, artworkImg, 0, 0, W, H);
    c.restore();

    // Soft dark-warm paper tint so typography remains crisp over any album art
    const overlay = c.createLinearGradient(0, 0, 0, H);
    overlay.addColorStop(0, 'rgba(18, 16, 15, 0.72)');
    overlay.addColorStop(0.32, 'rgba(18, 16, 15, 0.28)');
    overlay.addColorStop(0.75, 'rgba(18, 16, 15, 0.25)');
    overlay.addColorStop(1, 'rgba(18, 16, 15, 0.78)');
    c.fillStyle = overlay;
    c.fillRect(0, 0, W, H);
  } else {
    const grd = c.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, '#f4efe4');
    grd.addColorStop(0.55, '#e8e0cf');
    grd.addColorStop(1, '#d8ceb9');
    c.fillStyle = grd;
    c.fillRect(0, 0, W, H);

    // Subtle accent stripe
    c.fillStyle = accent;
    c.fillRect(0, 0, W, H * 0.24);
    c.fillStyle = darkBg;
    c.globalAlpha = 0.08;
    c.beginPath();
    c.arc(W * 0.82, H * 0.55, H * 0.34, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }

  // Top retro header strip
  const headerH = H * 0.165;
  const barGrad = c.createLinearGradient(0, 0, W, 0);
  barGrad.addColorStop(0, artworkImg ? 'rgba(255, 158, 61, 0.92)' : '#ff9e3d');
  barGrad.addColorStop(1, artworkImg ? 'rgba(255, 118, 56, 0.92)' : '#ff7a3d');
  c.fillStyle = barGrad;
  c.fillRect(0, 0, W, headerH);

  c.fillStyle = '#141313';
  c.font = `800 ${Math.round(H * 0.075)}px "Space Grotesk", -apple-system, sans-serif`;
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillText('SIDE A', W * 0.035, headerH * 0.52);

  c.textAlign = 'right';
  c.font = `600 ${Math.round(H * 0.056)}px "SF Mono", Menlo, monospace`;
  c.fillText('STEREO · CrO₂ · 90', W * 0.965, headerH * 0.52);

  // Track title & artist right above the cassette window
  const textColor = artworkImg ? '#ffffff' : '#232019';
  const subColor = artworkImg ? 'rgba(255,255,255,0.82)' : 'rgba(35,32,25,0.68)';
  c.textAlign = 'left';
  c.fillStyle = textColor;
  c.font = `700 ${Math.round(H * 0.085)}px -apple-system, "Space Grotesk", sans-serif`;
  c.fillText((title || "MIXTAPE '26").slice(0, 26), W * 0.04, H * 0.255);

  if (artist) {
    c.fillStyle = subColor;
    c.font = `500 ${Math.round(H * 0.052)}px -apple-system, sans-serif`;
    c.fillText(artist.slice(0, 34), W * 0.04, H * 0.335);
  }

  // Bottom edge spec line
  c.fillStyle = artworkImg ? 'rgba(255,255,255,0.78)' : 'rgba(35,32,25,0.58)';
  c.font = `600 ${Math.round(H * 0.044)}px "SF Mono", Menlo, monospace`;
  c.textAlign = 'center';
  c.fillText('W-26 · HIGH BIAS · TYPE II · 70µs EQ', W * 0.5, H * 0.925);

  // Thin border frame
  c.strokeStyle = artworkImg ? 'rgba(255,255,255,0.28)' : 'rgba(35,32,25,0.18)';
  c.lineWidth = 4;
  c.strokeRect(6, 6, W - 12, H - 12);
}

function assignPlanarStickerUVs(geo, w, h) {
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + w / 2) / w;
    uvs[i * 2 + 1] = (y + h / 2) / h;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Builds the 3D Walkman-style cassette (6.0 x 3.85 x 0.82 local units)
 * with window cutout, transparent glass, dual 6-tooth reels, bottom holes, and full-cover sticker.
 */
export function createCassette3D(options = {}) {
  const g = new THREE.Group();
  const W = 6.0, H = 3.85, D = 0.82;
  const winW = 3.5, winH = 1.55, winY = -0.32;

  const matShell = new THREE.MeshStandardMaterial({
    color: options.shellColor ?? 0xd6d1c4,
    metalness: 0.04,
    roughness: 0.55
  });
  const matSpool = new THREE.MeshStandardMaterial({ color: 0x25201b, metalness: 0.15, roughness: 0.32 });
  const matHub = new THREE.MeshStandardMaterial({ color: 0xf6f3ec, metalness: 0.1, roughness: 0.4 });

  // Extruded shell with window cutout
  const shape = roundedRectShape(W, H, 0.14);
  shape.holes.push(roundedRectPath(winW, winH, 0.18, 0, winY));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: D,
    curveSegments: 16,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3
  });
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  geo.translate(0, 0, -(bb.min.z + bb.max.z) / 2);
  const shellHalfD = (bb.max.z - bb.min.z) / 2;
  const shell = new THREE.Mesh(geo, matShell);
  shell.castShadow = true;
  shell.receiveShadow = true;
  g.add(shell);

  // Dark internal backplate
  const backplate = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.3, H - 0.3),
    new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.9 })
  );
  backplate.position.z = -shellHalfD + 0.06;
  g.add(backplate);

  // Dual reels (left supply, right take-up)
  const reels = [];
  for (const side of [-1, 1]) {
    const reel = new THREE.Group();
    reel.position.set(side * 1.13, winY, 0);
    const spool = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 0.34, 40).rotateX(Math.PI / 2),
      matSpool
    );
    const hub = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.075, 10, 24),
      matHub
    );
    hub.position.z = 0.2;
    for (let i = 0; i < 6; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.1), matHub);
      const a = (i / 6) * Math.PI * 2;
      tooth.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.2);
      tooth.rotation.z = a;
      hub.add(tooth);
    }
    reel.add(spool, hub);
    reel.userData.spool = spool;
    reel.userData.side = side;
    g.add(reel);
    reels.push(reel);
  }

  // Clear window glass
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(winW, winH),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.05
    })
  );
  winGlass.position.set(0, winY, shellHalfD - 0.02);
  winGlass.renderOrder = 9;
  g.add(winGlass);

  // Full-face sticker with window hole
  const labelW = 5.56, labelH = 3.45;
  const stickerShape = roundedRectShape(labelW, labelH, 0.10);
  stickerShape.holes.push(roundedRectPath(winW + 0.14, winH + 0.12, 0.20, 0, winY));
  const stickerGeo = new THREE.ShapeGeometry(stickerShape, 16);
  assignPlanarStickerUVs(stickerGeo, labelW, labelH);

  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 1024;
  labelCanvas.height = 640;
  drawFullCassetteSticker(
    labelCanvas,
    options.title || "MIXTAPE '26",
    options.artist || '',
    options.artworkImg || null,
    options.fallbackIndex || 0
  );
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.anisotropy = 8;

  const stickerMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.72,
    metalness: 0.02
  });
  const stickerMesh = new THREE.Mesh(stickerGeo, stickerMat);
  stickerMesh.position.set(0, 0, shellHalfD + 0.012);
  g.add(stickerMesh);

  // Bottom two alignment holes
  for (const side of [-1, 1]) {
    const holeRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 20), matShell);
    holeRing.position.set(side * 2.2, -1.45, shellHalfD - 0.01);
    const hole = new THREE.Mesh(
      new THREE.CircleGeometry(0.11, 20),
      new THREE.MeshBasicMaterial({ color: 0x0a0a0a })
    );
    hole.position.set(side * 2.2, -1.45, shellHalfD + 0.016);
    g.add(holeRing, hole);
  }

  const updateLabel = (title, artist, artworkImg, fallbackIndex = 0) => {
    drawFullCassetteSticker(labelCanvas, title, artist, artworkImg, fallbackIndex);
    labelTex.needsUpdate = true;
  };

  return {
    group: g,
    shell,
    reels,
    labelCanvas,
    labelTex,
    updateLabel,
    dimensions: { W, H, D, shellHalfD }
  };
}
