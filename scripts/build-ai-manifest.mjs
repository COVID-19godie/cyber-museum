import fs from 'node:fs';
import path from 'node:path';

function walk(dir, filename) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, filename));
    else if (!filename || entry.name === filename) results.push(full);
  }
  return results;
}

const catalogPath = path.join('public', 'data', 'catalog-manifest.json');
const catalog = fs.existsSync(catalogPath)
  ? JSON.parse(fs.readFileSync(catalogPath, 'utf-8'))
  : { totalCount: 0, zones: [] };

const countMap = new Map();
for (const z of catalog.zones ?? []) {
  countMap.set(`${z.branch}/${z.zone}`, z.count);
}

const zones = [];
for (const file of walk('zones', 'zone.json')) {
  const z = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const currentCount = countMap.get(`${z.branch}/${z.id}`) ?? 0;
  const targetCount = z.targetCount ?? 1000;
  zones.push({
    branch: z.branch,
    zone: z.id,
    name: z.name,
    currentCount,
    targetCount,
    gap: Math.max(0, targetCount - currentCount),
    recommendedSources: z.recommendedSources ?? [],
  });
}

zones.sort((a, b) => b.gap - a.gap);

const openClaims = [];
const todayIso = new Date().toISOString().slice(0, 10);
for (const file of walk('claims', null).filter((f) => f.endsWith('.json'))) {
  const c = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const isExpiredClaim = c.status === 'claimed' && c.expiresAt && c.expiresAt < todayIso;
  if (c.status === 'open' || isExpiredClaim) {
    openClaims.push({
      id: c.id,
      branch: c.branch,
      zone: c.zone,
      source: c.source,
      scope: c.scope,
      targetItems: c.targetItems,
      rewardXpEstimate: c.rewardXpEstimate ?? null,
      expiresAt: c.expiresAt ?? null,
      acceptanceCriteria: c.acceptanceCriteria ?? [],
    });
  }
}

const manifest = {
  schemaVersion: '1.0',
  generatedAt: new Date().toISOString(),
  repo: 'COVID-19godie/cyber-museum',
  studioHashRoute: '#/studio',
  totalIndexedExhibits: catalog.totalCount ?? 0,
  totalZones: zones.length,
  openClaims,
  topNeededZones: zones.slice(0, 6),
  commands: {
    reconcileZeroToken: 'node scripts/ingest/reconcile.mjs <raw.json> --out ingest/<zone>.json --low pending.json',
    validateAll: 'npm run validate:archives',
    buildAll: 'npm run build',
  },
  browserDomHooks: {
    contextScriptId: 'museum-ai-context',
    tabSelector: '[data-ai-tab="<tasks|gaps|rewards|dedup|claims|guide|github>"]',
    actionSelector: '[data-ai-action="<action-name>"]',
    fieldSelector: '[data-ai-field="<field-name>"]',
  },
};

fs.mkdirSync(path.join('public', 'data'), { recursive: true });
fs.writeFileSync(
  path.join('public', 'data', 'ai-agent-manifest.json'),
  JSON.stringify(manifest, null, 2)
);

console.log(
  `✓ Built ai-agent-manifest.json (${openClaims.length} open claims, ${zones.length} zones) -> public/data/ai-agent-manifest.json`
);
