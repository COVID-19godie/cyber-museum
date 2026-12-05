import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

// Batch-ingest NASA 3D Resources (.glb) into sharded museum format
let raw;
try {
  raw = execSync(
    `${process.env.HOME}/.local/bin/gh api 'repos/nasa/NASA-3D-Resources/git/trees/master?recursive=1'`,
    { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }
  );
} catch {
  raw = execSync(
    `curl -sL --retry 2 -A "CyberMuseumIngest/1.0" "https://api.github.com/repos/nasa/NASA-3D-Resources/git/trees/master?recursive=1"`,
    { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }
  );
}

let treeData;
try {
  treeData = JSON.parse(raw);
} catch {
  console.error('Failed to parse GitHub API response');
  process.exit(1);
}

const glbs = (treeData.tree || []).filter((t) =>
  /\.glb$/i.test(t.path)
);

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

function classifyZone(name) {
  const n = name.toLowerCase();
  if (/apollo|saturn|gemini|mercury|skylab|lunar|lander|command/.test(n)) {
    return 'rocketry-apollo';
  }
  if (/hubble|webb|iss|shuttle|chandra|kepler|spitzer|tess|fermi|station|telescope|observatory/.test(n)) {
    return 'orbital-observatories';
  }
  if (/x-|plane|aircraft|wing|glider|drone|flyer/.test(n)) {
    return 'early-aviation';
  }
  return 'deep-space-probes';
}

const seen = new Set();
const items = [];

for (const entry of glbs) {
  const baseName = path.basename(entry.path, path.extname(entry.path));
  const id = `nasa3d-${slugify(baseName)}`;
  if (!id || seen.has(id)) continue;
  seen.add(id);

  const encodedPath = entry.path
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');

  const zone = classifyZone(baseName);

  items.push({
    id,
    branch: 'aerospace',
    zone,
    museumId: 'nasa-jpl',
    provenanceType: 'authoritative',
    year: 2000,
    yearLabel: 'NASA 3D Archive',
    title: { zh: `${baseName}（NASA 3D 模型）`, en: baseName },
    subtitle: { zh: 'NASA 官方开放 3D 航天与深空数字档案', en: 'NASA Open-Access 3D Spacecraft & Mission Model' },
    institutionName: 'NASA 3D Resources',
    mediaLayer: 'native-3d',
    model3d: `https://cdn.jsdelivr.net/gh/nasa/NASA-3D-Resources@master/${encodedPath}`,
    image: null,
    embedUrl: null,
    officialPage: 'https://science.nasa.gov/3d-resources/',
    license: 'Public Domain (NASA)',
    summaryZh: `收录自 NASA 官方 3D Resources 开放馆藏的「${baseName}」高精度三维数字模型，支持在馆内 3D 舞台直接旋转、缩放与检查结构细节。`,
    tags: ['NASA', '3D-GLB', 'Batch-Ingest'],
  });
}

fs.mkdirSync('ingest', { recursive: true });
fs.writeFileSync('ingest/nasa-3d-catalog.json', JSON.stringify(items, null, 2));
console.log(`✓ Ingested ${items.length} NASA 3D GLB models into ingest/nasa-3d-catalog.json`);
