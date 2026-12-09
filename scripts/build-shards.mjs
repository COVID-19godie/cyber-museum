import fs from 'node:fs';
import path from 'node:path';
import { normalizeAccession, normalizeTitleYear, normalizeUrl } from './lib/dedup.mjs';
import { isOffTopic, loadValidZoneSet, stripNoisyTags } from './lib/classifier.mjs';
import { consolidateParts } from './lib/partsConsolidator.mjs';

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
const flagshipIds = new Set();
const dedupIds = {};
const dedupUrls = {};
const dedupAccessions = {};
const dedupQids = {};
const dedupTitleYears = {};

// 馆藏号裸键：忽略机构名写法差异（如 "Science Museum Group UK" 与
// "Science Museum Group (National Science and Media Museum, Bradford)"），
// 用于防止同一件馆藏在「精编档案」与「批量采集」中同时出现。
const dedupBareAccessions = {};
function normalizeBareAccession(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

function indexDedup(id, { officialPage, institutionName, accessionNumber, wikidataQid, titleEn, titleZh, year }) {
  dedupIds[id] = id;
  const u = normalizeUrl(officialPage);
  if (u && !dedupUrls[u]) dedupUrls[u] = id;
  const a = normalizeAccession(institutionName, accessionNumber);
  if (a && !dedupAccessions[a]) dedupAccessions[a] = id;
  const bare = normalizeBareAccession(accessionNumber);
  if (bare && !dedupBareAccessions[bare]) dedupBareAccessions[bare] = id;
  if (wikidataQid && !dedupQids[wikidataQid]) dedupQids[wikidataQid] = id;
  const ty = normalizeTitleYear(titleEn || titleZh, year);
  if (ty && !dedupTitleYears[ty]) dedupTitleYears[ty] = id;
}

// 1. Load flagship pluggable archives
for (const file of walk('archives', 'archive.json')) {
  const a = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const item = {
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
    accessionNumber: a.institution?.accessionNumber || null,
    mediaLayer: a.mediaLayer,
    image: a.links?.image || null,
    model3d: a.links?.model3d || null,
    embedUrl: a.links?.embedUrl || null,
    officialPage: a.links?.officialPage,
    license: a.license,
    summaryZh: a.summary?.zh || '',
    tags: a.tags || [],
  };
  byId.set(a.id, item);
  flagshipIds.add(a.id);
  indexDedup(a.id, {
    officialPage: a.links?.officialPage,
    institutionName: a.institution?.name,
    accessionNumber: a.institution?.accessionNumber,
    wikidataQid: a.wikidataQid,
    titleEn: a.title?.en,
    titleZh: a.title?.zh,
    year: a.year,
  });
}

// 2. Merge batch-ingested JSONs from ingest/*.json
//    旗舰档案优先：同 ID 直接覆写；不同 ID 但同馆藏号/同页面同样让位给档案，
//    否则同一件藏品会在前台出现「精编卡 + 采集卡」两张重复条目。
const suppressedByArchive = [];
let skippedOffTopic = 0;
const validZones = loadValidZoneSet('zones');
// 只在「档案层」建快照：批量条目之间可能合法共享馆藏号（同一号下的多种部件），
// 不能互相抑制，只有档案才有资格接管批量条目。
const flagshipBareAccessions = { ...dedupBareAccessions };
const flagshipUrls = { ...dedupUrls };
// 同一个 Wikidata QID 同样代表同一件藏品：精编档案声明 wikidataQid 后，
// 采集批里指向同一实体的桩条目（官方页往往是 wikidata.org，与档案的期刊/arXiv 页不同）也要让位。
const flagshipQids = { ...dedupQids };
if (fs.existsSync('ingest')) {
  for (const f of fs.readdirSync('ingest')) {
    if (!f.endsWith('.json')) continue;
    const list = JSON.parse(fs.readFileSync(path.join('ingest', f), 'utf-8'));
    for (const item of list) {
      if (byId.has(item.id)) continue;
      const offTopicCheck = isOffTopic(item);
      if (offTopicCheck.offTopic) {
        skippedOffTopic++;
        continue;
      }
      const bare = normalizeBareAccession(item.accessionNumber);
      const pageUrl = normalizeUrl(item.officialPage);
      const owner =
        (bare && flagshipBareAccessions[bare]) ||
        (pageUrl && flagshipUrls[pageUrl]) ||
        (item.wikidataQid && flagshipQids[item.wikidataQid]);
      if (owner) {
        suppressedByArchive.push(`${item.id} => ${owner}`);
        continue;
      }
      const sanitizedItem = {
        ...item,
        accessionNumber: item.accessionNumber || null,
        tags: stripNoisyTags(item.tags, validZones),
      };
      byId.set(sanitizedItem.id, sanitizedItem);
      indexDedup(sanitizedItem.id, {
        officialPage: sanitizedItem.officialPage,
        institutionName: sanitizedItem.institutionName,
        accessionNumber: sanitizedItem.accessionNumber,
        wikidataQid: sanitizedItem.wikidataQid,
        titleEn: sanitizedItem.title?.en,
        titleZh: sanitizedItem.title?.zh,
        year: sanitizedItem.year,
      });
    }
  }
  if (suppressedByArchive.length > 0) {
    console.log(`  ↳ ${suppressedByArchive.length} 条批量条目已由精编档案接管（同馆藏号/同页面）`);
  }
  if (skippedOffTopic > 0) {
    console.log(`  ↳ ${skippedOffTopic} 条离题批量条目已在构建阶段过滤`);
  }
}

// 2.5. Consolidate parts/components into parent exhibits & quarantine orphan spare parts
const consolidation = consolidateParts(byId, {
  flagshipIds,
  quarantinePath: path.join('public', 'data', 'orphan-parts-quarantine.json'),
});
console.log(
  `  ↳ 部件归并完成: ${consolidation.beforeCount} -> ${consolidation.afterCount} 条` +
    ` (馆藏号归并 ${consolidation.mergedByAccession}, 标题匹配 ${consolidation.mergedByTitle}, ` +
    `含部件展品 ${consolidation.parentsWithParts}, 隔离零散备件 ${consolidation.quarantinedCount})`
);

// 3. Group into branch/zone shards
const zoneBuckets = new Map();
const byBranch = {
  aerospace: 0,
  computing: 0,
  instruments: 0,
  industrial: 0,
  bioscience: 0,
  algorithms: 0,
  physics: 0,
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

const now = new Date().toISOString();
const manifest = {
  generatedAt: now,
  totalCount: byId.size,
  byBranch,
  zones,
};

fs.writeFileSync(
  path.join(outRoot, 'catalog-manifest.json'),
  JSON.stringify(manifest, null, 2)
);

const dedupIndex = {
  generatedAt: now,
  totalRecords: byId.size,
  ids: dedupIds,
  urls: dedupUrls,
  accessions: dedupAccessions,
  qids: dedupQids,
  titleYears: dedupTitleYears,
};

fs.writeFileSync(
  path.join(outRoot, 'dedup-index.json'),
  JSON.stringify(dedupIndex)
);

console.log(
  `✓ Built ${zones.length} zone shards totaling ${byId.size} exhibits + dedup-index.json -> public/data/`
);
