import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { normalizeAccession, normalizeUrl } from './lib/dedup.mjs';

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const archiveSchema = JSON.parse(fs.readFileSync('schemas/archive.schema.json', 'utf-8'));
const curationSchema = JSON.parse(fs.readFileSync('schemas/curation.schema.json', 'utf-8'));
const zoneSchema = JSON.parse(fs.readFileSync('schemas/zone.schema.json', 'utf-8'));
const claimSchema = JSON.parse(fs.readFileSync('schemas/claim.schema.json', 'utf-8'));
const branchSchema = JSON.parse(fs.readFileSync('schemas/branch.schema.json', 'utf-8'));

const validateArchive = ajv.compile(archiveSchema);
const validateCuration = ajv.compile(curationSchema);
const validateZone = ajv.compile(zoneSchema);
const validateClaim = ajv.compile(claimSchema);
const validateBranch = ajv.compile(branchSchema);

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

let hasError = false;

// 0. Validate pluggable branches
const branchFiles = walk('branches', 'branch.json');
const branchIds = new Set();
for (const file of branchFiles) {
  const b = JSON.parse(fs.readFileSync(file, 'utf-8'));
  if (!validateBranch(b)) {
    console.error(`[BRANCH SCHEMA ERROR] ${file}:`, validateBranch.errors);
    hasError = true;
  }
  if (branchIds.has(b.id)) {
    console.error(`[DUPLICATE BRANCH] ${b.id} in ${file}`);
    hasError = true;
  }
  branchIds.add(b.id);
}

// 1. Validate pluggable zones
const zoneFiles = walk('zones', 'zone.json');
const zoneKeys = new Set();
for (const file of zoneFiles) {
  const z = JSON.parse(fs.readFileSync(file, 'utf-8'));
  if (!validateZone(z)) {
    console.error(`[ZONE SCHEMA ERROR] ${file}:`, validateZone.errors);
    hasError = true;
  }
  if (branchIds.size > 0 && !branchIds.has(z.branch)) {
    console.error(`[ZONE UNKNOWN BRANCH] ${file} references unknown branch "${z.branch}"`);
    hasError = true;
  }
  const key = `${z.branch}/${z.id}`;
  if (zoneKeys.has(key)) {
    console.error(`[DUPLICATE ZONE] ${key} in ${file}`);
    hasError = true;
  }
  zoneKeys.add(key);
}

// 2. Validate claim locks
const claimFiles = walk('claims', null).filter((f) => f.endsWith('.json'));
const claimIds = new Set();
for (const file of claimFiles) {
  const c = JSON.parse(fs.readFileSync(file, 'utf-8'));
  if (!validateClaim(c)) {
    console.error(`[CLAIM SCHEMA ERROR] ${file}:`, validateClaim.errors);
    hasError = true;
  }
  if (claimIds.has(c.id)) {
    console.error(`[DUPLICATE CLAIM ID] ${c.id} in ${file}`);
    hasError = true;
  }
  claimIds.add(c.id);
  if (zoneKeys.size > 0 && !zoneKeys.has(`${c.branch}/${c.zone}`)) {
    console.error(`[CLAIM UNKNOWN ZONE] ${file} references unknown zone "${c.branch}/${c.zone}"`);
    hasError = true;
  }
}

// 3. Validate archives + deduplication fingerprints
const archiveFiles = walk('archives', 'archive.json');
const ids = new Set();
const seenUrls = new Map();
const seenAccessions = new Map();

for (const file of archiveFiles) {
  const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
  if (!validateArchive(data)) {
    console.error(`[ARCHIVE SCHEMA ERROR] ${file}:`, validateArchive.errors);
    hasError = true;
  }
  if (ids.has(data.id)) {
    console.error(`[DUPLICATE ID] ${data.id} in ${file}`);
    hasError = true;
  }
  ids.add(data.id);

  if (data.zone && zoneKeys.size > 0 && !zoneKeys.has(`${data.branch}/${data.zone}`)) {
    console.error(`[ARCHIVE UNKNOWN ZONE] ${file} references unknown zone "${data.branch}/${data.zone}"`);
    hasError = true;
  }

  const normUrl = normalizeUrl(data.links?.officialPage);
  if (normUrl) {
    if (seenUrls.has(normUrl)) {
      console.error(`[DUPLICATE URL] ${file} shares officialPage "${normUrl}" with ${seenUrls.get(normUrl)}`);
      hasError = true;
    } else {
      seenUrls.set(normUrl, data.id);
    }
  }

  const acc = normalizeAccession(data.institution?.name, data.institution?.accessionNumber);
  if (acc) {
    if (seenAccessions.has(acc)) {
      console.error(`[DUPLICATE ACCESSION] ${file} shares accession "${acc}" with ${seenAccessions.get(acc)}`);
      hasError = true;
    } else {
      seenAccessions.set(acc, data.id);
    }
  }
}

for (const file of archiveFiles) {
  const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
  for (const refId of [...(data.lineage?.follows ?? []), ...(data.lineage?.precedes ?? [])]) {
    if (!ids.has(refId)) {
      console.error(`[BROKEN LINEAGE] ${file} references unknown id "${refId}"`);
      hasError = true;
    }
  }
}

// 4. Validate curations
const curationFiles = walk('curations', 'curation.json');
for (const file of curationFiles) {
  const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
  if (!validateCuration(data)) {
    console.error(`[CURATION SCHEMA ERROR] ${file}:`, validateCuration.errors);
    hasError = true;
  }
  for (const ch of data.chapters ?? []) {
    for (const eid of ch.exhibitIds ?? []) {
      if (!ids.has(eid)) {
        console.error(`[BROKEN CURATION REF] ${file} references unknown exhibit "${eid}"`);
        hasError = true;
      }
    }
  }
}

if (hasError) process.exit(1);
console.log(
  `✓ Validated ${branchFiles.length} branches, ${zoneFiles.length} zones, ${claimFiles.length} claims, ${archiveFiles.length} archives, and ${curationFiles.length} curations cleanly.`
);
