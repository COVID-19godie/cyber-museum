import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const archiveSchema = JSON.parse(
  fs.readFileSync('schemas/archive.schema.json', 'utf-8')
);
const curationSchema = JSON.parse(
  fs.readFileSync('schemas/curation.schema.json', 'utf-8')
);

const validateArchive = ajv.compile(archiveSchema);
const validateCuration = ajv.compile(curationSchema);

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

const archiveFiles = walk('archives', 'archive.json');
const ids = new Set();
let hasError = false;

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
  `✓ Validated ${archiveFiles.length} archives and ${curationFiles.length} curations cleanly.`
);
