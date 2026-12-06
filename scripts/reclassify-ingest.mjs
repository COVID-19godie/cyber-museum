import fs from 'node:fs';
import path from 'node:path';
import { classifyExhibit, loadValidZoneSet } from './lib/classifier.mjs';

const INGEST_DIR = 'ingest';
const QUARANTINE_DIR = path.join(INGEST_DIR, '_quarantine');
const QUARANTINE_FILE = path.join(QUARANTINE_DIR, 'off-topic.json');

const validZones = loadValidZoneSet('zones');
const validZoneSlugs = new Set([...validZones].map((k) => k.split('/')[1]));

const ALWAYS_DROP_TAGS = new Set([
  '博物馆藏品',
  '科技历史',
  'CC0',
  'CC-BY',
  'PDM',
  'Batch-Ingest',
  'Wave2-Ingest',
]);

const ZONE_SPECIFIC_TAGS = new Map([
  ['互联网与人工智能', 'internet-protocols-ai'],
  ['网络与AI', 'internet-protocols-ai'],
]);

function cleanTags(tags, currentZone) {
  if (!Array.isArray(tags)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of tags) {
    if (typeof raw !== 'string') continue;
    const t = raw.trim();
    if (!t) continue;
    if (ALWAYS_DROP_TAGS.has(t)) continue;
    if (validZoneSlugs.has(t) || validZones.has(t)) continue;
    const requiredZone = ZONE_SPECIFIC_TAGS.get(t);
    if (requiredZone && requiredZone !== currentZone) continue;
    if (!seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  }
  return out;
}

const files = fs
  .readdirSync(INGEST_DIR, { withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.json'))
  .map((e) => e.name)
  .sort();

let totalRead = 0;
let totalKept = 0;
let totalMoved = 0;
let totalQuarantined = 0;
let totalTagsRemoved = 0;

const existingQuarantine = fs.existsSync(QUARANTINE_FILE)
  ? JSON.parse(fs.readFileSync(QUARANTINE_FILE, 'utf-8'))
  : [];
const quarantinedById = new Map(existingQuarantine.map((x) => [x.id, x]));
const moveSummary = new Map();

for (const file of files) {
  const filePath = path.join(INGEST_DIR, file);
  const items = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  if (!Array.isArray(items)) continue;

  const kept = [];
  for (const item of items) {
    totalRead++;
    const res = classifyExhibit(item);

    if (res.offTopic) {
      totalQuarantined++;
      quarantinedById.set(item.id, {
        ...item,
        _quarantineReason: res.offTopicReason,
        _originalFile: file,
      });
      continue;
    }

    const targetKey = `${res.branch}/${res.zone}`;
    if (
      res.score >= 2 &&
      validZones.has(targetKey) &&
      (res.branch !== item.branch || res.zone !== item.zone)
    ) {
      const fromKey = `${item.branch}/${item.zone}`;
      const pair = `${fromKey} -> ${targetKey}`;
      moveSummary.set(pair, (moveSummary.get(pair) || 0) + 1);

      item.branch = res.branch;
      item.zone = res.zone;
      item._routing = {
        confidence: res.confidence,
        score: res.score,
        matched: res.matched,
      };
      if (typeof item.summaryZh === 'string') {
        item.summaryZh = item.summaryZh.replace(
          /是互联网与人工智能领域的代表性实物藏品/g,
          '是科技与工业史领域的代表性实物藏品'
        );
      }
      totalMoved++;
    }

    const prevLen = Array.isArray(item.tags) ? item.tags.length : 0;
    item.tags = cleanTags(item.tags, item.zone);
    totalTagsRemoved += Math.max(0, prevLen - item.tags.length);

    kept.push(item);
    totalKept++;
  }

  fs.writeFileSync(filePath, JSON.stringify(kept, null, 2));
}

fs.mkdirSync(QUARANTINE_DIR, { recursive: true });
fs.writeFileSync(QUARANTINE_FILE, JSON.stringify([...quarantinedById.values()], null, 2));

console.log(`✓ Reclassified ${totalRead} items across ${files.length} ingest/*.json files`);
console.log(`  Kept: ${totalKept} | Moved: ${totalMoved} | Quarantined: ${totalQuarantined} | Noisy tags removed: ${totalTagsRemoved}`);
console.log(`  Quarantine file: ${QUARANTINE_FILE}`);

const topMoves = [...moveSummary.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);
if (topMoves.length > 0) {
  console.log('  Top zone moves:');
  for (const [pair, count] of topMoves) {
    console.log(`    ${count.toString().padStart(4)}  ${pair}`);
  }
}
