import fs from 'node:fs';
import path from 'node:path';

const CHUNK_SIZE = 200;

function walk(dir, filename) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, filename));
    else if (entry.name === filename) results.push(full);
  }
  return results;
}

const byId = new Map();

// 1. Load flagship pluggable archives
for (const file of walk('archives', 'archive.json')) {
  const a = JSON.parse(fs.readFileSync(file, 'utf-8'));
  byId.set(a.id, {
    id: a.id,
    branch: a.branch,
    zone: a.zone || 'general',
    museumId: a.museumId,
    monthDay: a.monthDay,
    provenanceType: a.provenanceType || 'authoritative',
    year: a.year,
    yearLabel: a.yearLabel,
    title: a.title,
    subtitle: a.subtitle,
    institutionName: a.institution?.name || 'Museum',
    mediaLayer: a.mediaLayer,
    image: a.links?.image || null,
    model3d: a.links?.model3d || null,
    embedUrl: a.links?.embedUrl || null,
    officialPage: a.links?.officialPage,
    license: a.license,
    summaryZh: a.summary?.zh || '',
    tags: a.tags || [],
  });
}

// 2. Merge batch-ingested JSONs from ingest/*.json (flagship archives take precedence on ID collision)
if (fs.existsSync('ingest')) {
  for (const f of fs.readdirSync('ingest')) {
    if (!f.endsWith('.json')) continue;
    const list = JSON.parse(fs.readFileSync(path.join('ingest', f), 'utf-8'));
    for (const item of list) {
      if (!byId.has(item.id)) {
        byId.set(item.id, item);
      }
    }
  }
}

// 3. Group into branch/zone shards
const zoneBuckets = new Map();
const byBranch = {
  aerospace: 0,
  computing: 0,
  instruments: 0,
  industrial: 0,
  bioscience: 0,
};

for (const item of byId.values()) {
  byBranch[item.branch] = (byBranch[item.branch] || 0) + 1;
  const key = `${item.branch}/${item.zone}`;
  if (!zoneBuckets.has(key)) zoneBuckets.set(key, []);
  zoneBuckets.get(key).push(item);
}

const outRoot = path.join('public', 'data');
fs.rmSync(path.join(outRoot, 'shards'), { recursive: true, force: true });
fs.mkdirSync(path.join(outRoot, 'shards'), { recursive: true });

const zones = [];
for (const [key, items] of zoneBuckets.entries()) {
  items.sort((a, b) => a.year - b.year);
  const [branch, zone] = key.split('/');
  const zoneDir = path.join(outRoot, 'shards', branch, zone);
  fs.mkdirSync(zoneDir, { recursive: true });

  const chunks = [];
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const chunkName = `chunk-${String(Math.floor(i / CHUNK_SIZE)).padStart(3, '0')}.json`;
    fs.writeFileSync(
      path.join(zoneDir, chunkName),
      JSON.stringify(items.slice(i, i + CHUNK_SIZE))
    );
    chunks.push(`./data/shards/${branch}/${zone}/${chunkName}`);
  }

  zones.push({ branch, zone, count: items.length, chunks });
}

const manifest = {
  generatedAt: new Date().toISOString(),
  totalCount: byId.size,
  byBranch,
  zones,
};

fs.writeFileSync(
  path.join(outRoot, 'catalog-manifest.json'),
  JSON.stringify(manifest, null, 2)
);

console.log(
  `✓ Built ${zones.length} zone shards totaling ${byId.size} exhibits -> public/data/catalog-manifest.json`
);
