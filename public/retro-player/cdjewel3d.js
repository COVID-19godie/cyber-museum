import * as THREE from './three.module.min.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
import { tweenAsync, Ease } from './tween.js';

const CD_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

// Light-anchored anisotropic CD diffraction shader (JesseVerboven/rimshot + PaulSlocum/3dplayer inspired)
const CD_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform vec3 uLightPos;
  uniform vec3 uDiscCenter;
  uniform float uOuterRadius;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;

  vec3 spectralRainbow(float t) {
    vec3 c = vec3(
      0.5 + 0.5 * cos(6.28318 * (t + 0.00)),
      0.5 + 0.5 * cos(6.28318 * (t + 0.33)),
      0.5 + 0.5 * cos(6.28318 * (t + 0.67))
    );
    return clamp(c, 0.0, 1.0);
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    if (!gl_FrontFacing) N = -N;
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 H = normalize(L + V);

    // World-space radial & tangent vectors on the disc plane so diffraction stays anchored to light/camera
    vec3 radialVec = vWorldPos - uDiscCenter;
    radialVec -= N * dot(radialVec, N);
    float rLen = length(radialVec);
    vec3 R_dir = rLen > 0.0001 ? radialVec / rLen : vec3(1.0, 0.0, 0.0);
    vec3 T_dir = normalize(cross(N, R_dir));

    // Classic CD bowtie diffraction lobes along the half-vector projection
    float hTan = dot(H, T_dir);
    float hRad = dot(H, R_dir);
    float fan = exp(-abs(hTan) * 5.5) * (0.45 + 0.55 * max(dot(N, H), 0.0));
    float spec = pow(max(dot(N, H), 0.0), 36.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    float normR = clamp(rLen / max(uOuterRadius, 0.001), 0.0, 1.0);
    float microGroove = 0.94 + 0.06 * sin(normR * 220.0);
    float phase = fract(abs(hTan) * 1.45 + hRad * 0.45 + normR * 0.35 + (1.0 - max(dot(N, V), 0.0)) * 0.4);
    vec3 rainbow = spectralRainbow(phase);

    vec3 baseSilver = vec3(0.84, 0.87, 0.92) * microGroove;
    vec3 color;
    if (uHasMap > 0.5) {
      vec3 art = texture2D(uMap, vUv).rgb * microGroove;
      float sheenMask = clamp(0.18 + 0.62 * fan + 0.25 * fresnel, 0.0, 0.85);
      color = mix(art, art * 0.65 + rainbow * 0.72, sheenMask * 0.55)
            + rainbow * (fan * 0.32)
            + vec3(0.38) * spec
            + vec3(0.14) * fresnel;
    } else {
      color = mix(baseSilver, rainbow, 0.38 + 0.52 * fan)
            + vec3(0.45) * spec
            + vec3(0.16) * fresnel;
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createOpticalCDMaterial(artworkTex = null) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: artworkTex },
      uHasMap: { value: artworkTex ? 1.0 : 0.0 },
      uLightPos: { value: new THREE.Vector3(3.2, 6.5, 4.2) },
      uDiscCenter: { value: new THREE.Vector3(0, 0, 0) },
      uOuterRadius: { value: 0.90 }
    },
    vertexShader: CD_VERTEX_SHADER,
    fragmentShader: CD_FRAGMENT_SHADER,
    side: THREE.DoubleSide
  });
}

function assignDiscPlanarUVs(geo, radius) {
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uvs[i * 2] = x / (2 * radius) + 0.5;
    uvs[i * 2 + 1] = -z / (2 * radius) + 0.5;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Creates a 3D optical CD disc lying flat in XZ (normal +Y) with printed artwork + light-anchored diffraction.
 */
export function createCDDisc3D(radius = 0.90, artworkTex = null) {
  const group = new THREE.Group();
  const mat = createOpticalCDMaterial(artworkTex);
  mat.uniforms.uOuterRadius.value = radius;

  const cdGeo = new THREE.RingGeometry(radius * 0.21, radius, 96, 1);
  cdGeo.rotateX(-Math.PI / 2);
  assignDiscPlanarUVs(cdGeo, radius);
  const cdMesh = new THREE.Mesh(cdGeo, mat);
  cdMesh.castShadow = true;

  // Transparent polycarbonate center clamping ring
  const innerGeo = new THREE.RingGeometry(radius * 0.115, radius * 0.21, 48);
  innerGeo.rotateX(-Math.PI / 2);
  const innerRing = new THREE.Mesh(
    innerGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0xeef3f8,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      clearcoat: 1.0,
      side: THREE.DoubleSide
    })
  );
  innerRing.position.y = 0.001;

  // Subtle mirror stacking ring
  const mirrorGeo = new THREE.RingGeometry(radius * 0.20, radius * 0.22, 48);
  mirrorGeo.rotateX(-Math.PI / 2);
  const mirrorRing = new THREE.Mesh(
    mirrorGeo,
    new THREE.MeshStandardMaterial({
      color: 0xdbe3ee,
      metalness: 0.95,
      roughness: 0.12,
      side: THREE.DoubleSide
    })
  );
  mirrorRing.position.y = 0.0015;

  group.add(cdMesh, innerRing, mirrorRing);

  const worldCenter = new THREE.Vector3();
  const updateShader = () => {
    group.getWorldPosition(worldCenter);
    mat.uniforms.uDiscCenter.value.copy(worldCenter);
    // Approximate world radius accounting for parent scale
    const worldScale = new THREE.Vector3();
    group.getWorldScale(worldScale);
    mat.uniforms.uOuterRadius.value = radius * Math.max(worldScale.x, worldScale.z);
  };

  const setArtworkTexture = (tex) => {
    if (tex) {
      tex.colorSpace = THREE.SRGBColorSpace;
      mat.uniforms.uMap.value = tex;
      mat.uniforms.uHasMap.value = 1.0;
    } else {
      mat.uniforms.uMap.value = null;
      mat.uniforms.uHasMap.value = 0.0;
    }
  };

  return {
    group,
    cdMesh,
    material: mat,
    updateShader,
    setArtworkTexture
  };
}

/**
 * Creates a 3D transparent acrylic CD Jewel Case (dmtrbrl/discography inspired)
 * with ribbed clear left spine, hinged transparent front cover + album booklet,
 * dark inner disc tray + center rosette hub, and an inside optical CD.
 */
export function createCDJewelCase3D(spec, artworkTex = null) {
  const { w, h, d } = spec; // default ~ 1.14 x 1.02 x 0.085
  const group = new THREE.Group();

  const clearAcrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f0fa,
    roughness: 0.08,
    metalness: 0.02,
    transparent: true,
    opacity: 0.30,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false
  });
  const spineAcrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce7f3,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.52,
    clearcoat: 1.0
  });
  const trayMat = new THREE.MeshStandardMaterial({
    color: 0x16181e,
    roughness: 0.45,
    metalness: 0.12
  });

  const spineW = 0.085;
  const bodyW = w - spineW;
  const bodyCenterX = spineW * 0.5;

  // Back/inner tray
  const tray = new THREE.Mesh(
    new RoundedBoxGeometry(bodyW, h, d * 0.55, 2, 0.008),
    trayMat
  );
  tray.position.set(bodyCenterX, 0, -d * 0.22);
  tray.castShadow = true;
  tray.receiveShadow = true;
  group.add(tray);

  // Recessed circular well ring
  const wellRing = new THREE.Mesh(
    new THREE.RingGeometry(0.445, 0.47, 48),
    new THREE.MeshStandardMaterial({ color: 0x262a34, roughness: 0.38, side: THREE.DoubleSide })
  );
  wellRing.position.set(bodyCenterX, 0, d * 0.06);
  group.add(wellRing);

  // Center rosette hub that holds the CD
  const hubGroup = new THREE.Group();
  hubGroup.position.set(bodyCenterX, 0, d * 0.06);
  const hubBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.065, 0.03, 20).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x2c313d, roughness: 0.3 })
  );
  hubGroup.add(hubBase);
  for (let i = 0; i < 6; i++) {
    const tooth = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.032, 0.034),
      new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.28 })
    );
    const a = (i / 6) * Math.PI * 2;
    tooth.position.set(Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0.005);
    tooth.rotation.z = a;
    hubGroup.add(tooth);
  }
  group.add(hubGroup);

  // Left ribbed clear spine
  const spine = new THREE.Mesh(
    new RoundedBoxGeometry(spineW, h, d, 2, 0.008),
    spineAcrylicMat
  );
  spine.position.set(-w / 2 + spineW / 2, 0, 0);
  group.add(spine);

  for (let i = -3; i <= 3; i++) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.006, h * 0.92, 0.008),
      spineAcrylicMat
    );
    rib.position.set(-w / 2 + spineW * 0.5 + i * 0.009, 0, d * 0.5 + 0.002);
    group.add(rib);
  }

  // Inside optical CD disc (lying upright inside the tray)
  const discRadius = Math.min(bodyW, h) * 0.425;
  const disc = createCDDisc3D(discRadius, artworkTex);
  disc.group.rotation.x = Math.PI / 2;
  disc.group.position.set(bodyCenterX, 0, d * 0.09);
  group.add(disc.group);

  // Hinged transparent front lid + album booklet
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-w / 2 + spineW, 0, d * 0.42);

  const bookletMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: artworkTex,
    roughness: 0.34,
    metalness: 0.04,
    side: THREE.DoubleSide
  });
  const booklet = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyW - 0.03, h - 0.03),
    bookletMat
  );
  booklet.position.set(bodyW / 2, 0, -0.006);
  lidPivot.add(booklet);

  const lidGlass = new THREE.Mesh(
    new RoundedBoxGeometry(bodyW, h, 0.022, 2, 0.008),
    clearAcrylicMat
  );
  lidGlass.position.set(bodyW / 2, 0, 0.008);
  lidGlass.renderOrder = 8;
  lidPivot.add(lidGlass);

  group.add(lidPivot);

  // Hit mesh for raycasting
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d + 0.04),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  group.add(hitMesh);

  let lidBusy = false;
  const openLid = async () => {
    if (lidBusy) return;
    lidBusy = true;
    await tweenAsync({
      from: lidPivot.rotation.y,
      to: -1.95,
      dur: 0.36,
      ease: Ease.outCubic,
      onUpdate: (v) => { lidPivot.rotation.y = v; }
    });
    lidBusy = false;
  };

  const closeLid = async () => {
    if (lidBusy) return;
    lidBusy = true;
    await tweenAsync({
      from: lidPivot.rotation.y,
      to: 0,
      dur: 0.32,
      ease: Ease.inOutCubic,
      onUpdate: (v) => { lidPivot.rotation.y = v; }
    });
    lidBusy = false;
  };

  const setDiscPresent = (present) => {
    disc.group.visible = Boolean(present);
  };

  const setArtworkTexture = (tex) => {
    if (tex) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    bookletMat.map = tex;
    bookletMat.needsUpdate = true;
    disc.setArtworkTexture(tex);
  };

  const getDiscWorldTransform = (posOut, quatOut) => {
    disc.group.updateWorldMatrix(true, false);
    disc.group.getWorldPosition(posOut);
    disc.group.getWorldQuaternion(quatOut);
  };

  return {
    group,
    hitMesh,
    lidPivot,
    disc,
    openLid,
    closeLid,
    setDiscPresent,
    setArtworkTexture,
    getDiscWorldTransform,
    updateDiscShader: () => disc.updateShader()
  };
}
