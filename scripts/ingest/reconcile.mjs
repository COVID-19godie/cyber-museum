import fs from 'node:fs';
import path from 'node:path';
import { normalizeAccession, normalizeTitleYear, normalizeUrl } from '../lib/dedup.mjs';
import { classifyExhibit } from '../lib/classifier.mjs';

/**
 * Usage:
 *   node scripts/ingest/reconcile.mjs <raw-input.json> [--out ingest/clean.json] [--conflicts ingest/conflicts.json]
 *
 * Splits a raw candidate batch against public/data/dedup-index.json (0 LLM tokens),
 * drops duplicates, and deterministically routes non-conflicting items into pluggable zones.
 */
const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node scripts/ingest/reconcile.mjs <raw-input.json> [--out <path>] [--low <path>]');
  process.exit(1);
}

const inputPath = args[0];
const outIdx = args.indexOf('--out');
const lowIdx = args.indexOf('--low');
const outPath = outIdx !== -1 ? args[outIdx + 1] : inputPath.replace(/\.json$/i, '.reconciled.json');
const lowPath = lowIdx !== -1 ? args[lowIdx + 1] : null;

const dedup = fs.existsSync('public/data/dedup-index.json')
  ? JSON.parse(fs.readFileSync('public/data/dedup-index.json', 'utf-8'))
  : { ids: {}, urls: {}, accessions: {}, qids: {}, titleYears: {} };

const rawList = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));

const conflicts = [];
const unique = [];
const lowConfidence = [];

// Also track within-batch duplicates
const batchIds = new Set();
const batchUrls = new Set();
const batchAcc = new Set();

for (const item of rawList) {
  const id = item.id;
  const nu = normalizeUrl(item.officialPage || item.links?.officialPage);
  const na = normalizeAccession(
    item.institutionName || item.institution?.name,
    item.accessionNumber || item.institution?.accessionNumber
  );
  const qid = item.wikidataQid || '';
  const nty = normalizeTitleYear(item.title?.en || item.title?.zh, item.year);

  let conflictReason = null;
  if (id && (dedup.ids[id] || batchIds.has(id))) {
    conflictReason = `ID collision: ${dedup.ids[id] || id}`;
  } else if (nu && (dedup.urls[nu] || batchUrls.has(nu))) {
    conflictReason = `URL collision: ${dedup.urls[nu] || nu}`;
  } else if (na && (dedup.accessions[na] || batchAcc.has(na))) {
    conflictReason = `Accession collision: ${dedup.accessions[na] || na}`;
  } else if (qid && dedup.qids[qid]) {
    conflictReason = `Wikidata QID collision: ${dedup.qids[qid]}`;
  } else if (nty && dedup.titleYears[nty]) {
    conflictReason = `Title+Year collision: ${dedup.titleYears[nty]}`;
  }

  if (conflictReason) {
    conflicts.push({ id, title: item.title?.en || item.title?.zh, reason: conflictReason });
    continue;
  }

  if (id) batchIds.add(id);
  if (nu) batchUrls.add(nu);
  if (na) batchAcc.add(na);

  const routed = classifyExhibit(item);
  const normalized = {
    ...item,
    branch: item.branch || routed.branch,
    zone: item.zone || routed.zone,
    _routing: {
      confidence: routed.confidence,
      score: routed.score,
      matched: routed.matched,
    },
  };

  unique.push(normalized);
  if (routed.confidence === 'low' && !item.zone) {
    lowConfidence.push(normalized);
  }
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(unique, null, 2));

if (lowPath && lowConfidence.length > 0) {
  fs.mkdirSync(path.dirname(lowPath), { recursive: true });
  fs.writeFileSync(lowPath, JSON.stringify(lowConfidence, null, 2));
}

console.log(
  `✓ Reconciled ${rawList.length} candidates -> ${unique.length} unique (${conflicts.length} conflicts skipped, ${lowConfidence.length} low-confidence for optional LLM review).`
);
console.log(`  Output: ${outPath}`);
