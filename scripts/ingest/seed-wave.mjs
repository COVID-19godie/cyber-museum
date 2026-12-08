import fs from 'node:fs';
import path from 'node:path';
import { normalizeTitleYear as sharedTitleYear, normalizeUrl as sharedUrl } from '../lib/dedup.mjs';

/**
 * Generic seed-wave collector for any pluggable zone.
 *
 *   node scripts/ingest/seed-wave.mjs resolve --seed scripts/ingest/seeds/<name>.seed.json
 *   node scripts/ingest/seed-wave.mjs emit    --seed scripts/ingest/seeds/<name>.seed.json
 *
 * 设计原则：种子里的英文标签是不可信的输入，QID 必须经标签校验；
 * 校验不通过（< 0.9）一律不落库，只进复核清单，严禁像旧批量那样静默错配。
 * 落盘文件名为 ingest/<zone>-<wave>.json，wave 取自种子文件的 wave 字段。
 */

const argv = process.argv.slice(2);
const COMMAND = argv[0];
const seedArgIdx = argv.indexOf('--seed');
const SEED_PATH = seedArgIdx !== -1 ? argv[seedArgIdx + 1] : null;
if (!COMMAND || !SEED_PATH) {
  console.log('Usage: node scripts/ingest/seed-wave.mjs resolve|emit --seed scripts/ingest/seeds/<name>.seed.json');
  process.exit(1);
}
const SEED = JSON.parse(fs.readFileSync(SEED_PATH, 'utf-8'));
const WAVE = SEED.wave || 'wave8';
const BRANCH = SEED.branch || 'algorithms';
const RESOLVED_PATH = SEED_PATH.replace(/\.seed\.json$/, '.resolved.json');
const DEDUP_PATH = 'public/data/dedup-index.json';
const UA = 'cyber-museum-seed-collector/1.0 (https://github.com/COVID-19godie/cyber-museum)';

const ACCEPT_THRESHOLD = 0.9;

function zoneUnit(branch, zone) {
  const p = path.join('zones', branch, zone, 'zone.json');
  if (!fs.existsSync(p)) return { unit: zone, tag: zone, file: `ingest/${zone}-${WAVE}.json` };
  const z = JSON.parse(fs.readFileSync(p, 'utf-8'));
  return {
    unit: z.name?.zh || zone,
    tag: z.name?.zh || zone,
    file: `ingest/${zone}-${WAVE}.json`,
  };
}

function resolveZoneOutput(seedItems) {
  const map = {};
  const zones = [...new Set(seedItems.map((i) => i.zone))];
  for (const zone of zones) {
    const meta = zoneUnit(BRANCH, zone);
    if (!fs.existsSync(path.join('zones', BRANCH, zone, 'zone.json'))) {
      console.error(`未知展区 ${BRANCH}/${zone}`);
      process.exit(1);
    }
    map[zone] = meta;
  }
  return map;
}

const ZONE_OUTPUT = resolveZoneOutput(SEED.items || []);
for (const [zone, tag] of Object.entries(SEED.zoneTags || {})) {
  if (ZONE_OUTPUT[zone]) ZONE_OUTPUT[zone].tag = tag;
}

function normalize(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
    .trim();
}

function tokens(text) {
  return normalize(text).split(/\s+/).filter((t) => t.length > 1);
}

async function fetchWithRetry(url, { tries = 4, headers = {} } = {}) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json', ...headers },
        signal: AbortSignal.timeout(45000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1200 * (i + 1)));
    }
  }
  throw lastErr;
}

function scoreCandidate(seedLabels, candidateLabel) {
  const want = normalize(seedLabels);
  const got = normalize(candidateLabel);
  if (!got) return 0;
  if (want === got) return 1;
  const wantTokens = tokens(seedLabels);
  const gotTokens = tokens(candidateLabel);
  if (!wantTokens.length) return 0;
  const shared = wantTokens.filter((t) => gotTokens.includes(t)).length;
  const coverage = shared / wantTokens.length;
  if (got.startsWith(want) || want.startsWith(got)) return 0.95;
  if (coverage === 1 && gotTokens.length <= wantTokens.length + 3) return 0.92;
  if (coverage >= 0.6) return 0.75;
  return 0.1 * coverage;
}

async function verifyPinned(item) {
  const url =
    'https://www.wikidata.org/w/api.php?action=wbgetentities' +
    `&ids=${item.qid}&props=labels|descriptions&languages=en|zh&format=json`;
  const data = await fetchWithRetry(url);
  const ent = data.entities?.[item.qid] || {};
  const label = ent.labels?.en?.value || ent.labels?.zh?.value || '';
  const description = ent.descriptions?.en?.value || ent.descriptions?.zh?.value || '';
  const score = scoreCandidate(item.en, label);
  // 极少数条目在 Wikidata 上只有 description、没有 labels（如 glTF Q28135989），
  // 或标签是缩写的全称展开（如 BERT、MMLU、GLUE），标签校验必然不过；
  // 种子可显式 accept=true 表示「已人工逐条核对」，但必须留下 note 说明理由。
  const manual = item.accept === true && Boolean(item.note);
  const ok = score >= ACCEPT_THRESHOLD || manual;
  if (manual) console.log(`[人工确认] ${item.qid} ${item.zh} —— 标签校验未通过（${label || '无 labels'}），按 accept=true 落库`);
  return {
    ...item,
    candidates: [{ qid: item.qid, label, description, score }],
    qid: item.qid,
    status: ok ? 'ok' : 'needs-review',
    score: Number(score.toFixed(2)),
  };
}

async function resolveOne(item) {
  if (item.qid) return verifyPinned(item);
  const search = item.q || item.en;
  const url =
    'https://www.wikidata.org/w/api.php?action=wbsearchentities' +
    `&search=${encodeURIComponent(search)}&language=en&uselang=en&type=item&limit=7&format=json`;
  const data = await fetchWithRetry(url);
  const candidates = (data.search || []).map((c) => ({
    qid: c.id,
    label: c.label,
    description: c.description || '',
    score: scoreCandidate(item.en, c.label),
  }));
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  return {
    ...item,
    candidates,
    qid: best && best.score >= ACCEPT_THRESHOLD ? best.qid : null,
    status: best && best.score >= ACCEPT_THRESHOLD ? 'ok' : 'needs-review',
    score: best ? Number(best.score.toFixed(2)) : 0,
  };
}

async function resolveAll() {
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf-8'));
  const force = argv.includes('--force');
  const prev = new Map();
  if (!force && fs.existsSync(RESOLVED_PATH)) {
    for (const r of JSON.parse(fs.readFileSync(RESOLVED_PATH, 'utf-8')).items || []) {
      prev.set(`${r.zh}|${r.en}|${r.year}`, r);
    }
  }
  const resolved = [];
  for (const item of seed.items) {
    // 显式 qid 是人工钉死的结论，优先级高于缓存：否则改对了 QID 也会被旧缓存里的错配覆盖
    const cached = item.qid ? null : prev.get(`${item.zh}|${item.en}|${item.year}`);
    if (cached && cached.status === 'ok' && cached.qid) {
      resolved.push({ ...cached, ...item, candidates: cached.candidates, qid: cached.qid, status: 'ok' });
      console.log(`--- 复用 ${cached.qid}  ${item.zh}`);
      continue;
    }
    let r;
    try {
      r = await resolveOne(item);
    } catch (err) {
      console.log(`!!  ${item.zh} 解析失败：${err.message}`);
      resolved.push({ ...item, candidates: [], qid: null, status: 'error' });
      continue;
    }
    resolved.push(r);
    const mark = r.status === 'ok' ? 'ok ' : '?? ';
    console.log(
      `${mark}${r.qid || '----'}  ${String(r.year).padStart(6)}  ${r.zh}  <=  ${
        r.candidates[0] ? r.candidates[0].label + ' (' + r.score + ')' : 'no hit'
      }`
    );
    await new Promise((r2) => setTimeout(r2, 220));
  }
  fs.writeFileSync(RESOLVED_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), items: resolved }, null, 2));
  const pending = resolved.filter((r) => r.status !== 'ok');
  console.log(`\n解析完成：${resolved.length} 条，自动通过 ${resolved.length - pending.length} 条，待复核 ${pending.length} 条`);
  if (pending.length) {
    console.log('待复核清单见 ' + RESOLVED_PATH);
  }
}

function sparqlQuery(qids) {
  const values = qids.map((q) => `wd:${q}`).join(' ');
  return `
    SELECT ?item ?labelEn ?labelZh ?descEn ?descZh ?image ?date WHERE {
      VALUES ?item { ${values} }
      OPTIONAL { ?item rdfs:label ?labelEn . FILTER(LANG(?labelEn) = "en") }
      OPTIONAL { ?item rdfs:label ?labelZh . FILTER(LANG(?labelZh) IN ("zh", "zh-hans", "zh-cn")) }
      OPTIONAL { ?item schema:description ?descEn . FILTER(LANG(?descEn) = "en") }
      OPTIONAL { ?item schema:description ?descZh . FILTER(LANG(?descZh) IN ("zh", "zh-hans", "zh-cn")) }
      OPTIONAL { ?item wdt:P18 ?image }
      OPTIONAL { ?item wdt:P571 ?inception }
      OPTIONAL { ?item wdt:P577 ?published }
      BIND(COALESCE(?inception, ?published) AS ?date)
    }
  `;
}

function yearFromIso(iso) {
  if (!iso) return null;
  const m = /^(-?\d{1,6})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  const y = Number(m[1]);
  return y;
}

async function fetchDetails(qids) {
  const details = new Map();
  for (let i = 0; i < qids.length; i += 40) {
    const chunk = qids.slice(i, i + 40);
    const url =
      'https://query.wikidata.org/sparql?format=json&query=' +
      encodeURIComponent(sparqlQuery(chunk));
    const data = await fetchWithRetry(url, { headers: { Accept: 'application/sparql-results+json' } });
    for (const b of data.results.bindings) {
      const qid = b.item.value.split('/').pop();
      const rec = details.get(qid) || { qid };
      if (b.labelEn && !rec.labelEn) rec.labelEn = b.labelEn.value;
      if (b.labelZh && !rec.labelZh) rec.labelZh = b.labelZh.value;
      if (b.descEn && !rec.descEn) rec.descEn = b.descEn.value;
      if (b.descZh && !rec.descZh) rec.descZh = b.descZh.value;
      if (b.image && !rec.image) {
        rec.image = b.image.value.replace(/^http:/, 'https:');
      }
      if (b.date && !rec.date) rec.date = b.date.value;
      details.set(qid, rec);
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return details;
}

function yearLabel(year) {
  return year < 0 ? `${Math.abs(year)} BCE` : String(year);
}

function loadDedup() {
  if (!fs.existsSync(DEDUP_PATH)) {
    return { ids: {}, urls: {}, accessions: {}, qids: {}, titleYears: {} };
  }
  return JSON.parse(fs.readFileSync(DEDUP_PATH, 'utf-8'));
}

// 与 build-shards 共用同一套归一化，避免「本批内部」与「跨批」判定口径不一致
const normalizeUrl = (u) => {
  const s = sharedUrl(u);
  return s || String(u || '').toLowerCase().replace(/[?#].*$/, '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');
};

const normalizeTitleYear = (title, year) => sharedTitleYear(title, year);

function loadOwnedIds() {
  const owned = new Set();
  for (const meta of Object.values(ZONE_OUTPUT)) {
    if (!fs.existsSync(meta.file)) continue;
    for (const item of JSON.parse(fs.readFileSync(meta.file, 'utf-8'))) {
      if (item.id) owned.add(item.id);
    }
  }
  return owned;
}

async function emit() {
  const resolved = JSON.parse(fs.readFileSync(RESOLVED_PATH, 'utf-8')).items;
  const accepted = resolved.filter((r) => r.qid && (r.status === 'ok' || r.accept === true));
  if (!accepted.length) {
    console.error('没有可落库条目。');
    process.exit(1);
  }
  const details = await fetchDetails([...new Set(accepted.map((r) => r.qid))]);
  const ownedIds = loadOwnedIds();
  const dedup = loadDedup();
  const seenQids = new Set(Object.keys(dedup.qids || {}));
  const seenIds = new Set(Object.keys(dedup.ids || {}));
  const seenUrls = new Set(Object.keys(dedup.urls || {}));
  const seenTitleYears = new Set(Object.keys(dedup.titleYears || {}));

  const buckets = Object.fromEntries(Object.keys(ZONE_OUTPUT).map((z) => [z, []]));
  const skipped = [];

  for (const r of accepted) {
    const d = details.get(r.qid) || {};
    const id = `wd-${r.qid.toLowerCase()}`;
    // 部分标准类展品需要指向 RFC / FIPS / IACR 原始出处，种子可用 page 覆盖
    const officialPage = r.page || `https://www.wikidata.org/wiki/${r.qid}`;
    const tTitle = normalizeTitleYear(r.en, r.year);
    const owned = ownedIds.has(id);
    const dupReason = !owned && seenQids.has(r.qid)
      ? 'qid'
      : !owned && seenIds.has(id)
        ? 'id'
        : !owned && !r.page && seenUrls.has(normalizeUrl(officialPage))
          ? 'url'
          : !owned && seenTitleYears.has(tTitle)
            ? 'titleYear'
            : null;
    if (dupReason) {
      skipped.push({ id, zh: r.zh, reason: dupReason });
      continue;
    }

    const wdYear = yearFromIso(d.date);
    if (wdYear !== null && Math.abs(wdYear - r.year) > 5) {
      console.log(`  ! 年份核对差异 ${id} 种子 ${r.year} / Wikidata ${wdYear}（${r.zh}）`);
    }

    const meta = ZONE_OUTPUT[r.zone];
    const descZh = (d.descZh || d.descEn || '').trim();
    const descEn = (d.descEn || '').trim();
    const item = {
      id,
      branch: 'algorithms',
      zone: r.zone,
      provenanceType: 'authoritative',
      year: r.year,
      yearLabel: yearLabel(r.year),
      title: { zh: r.zh, en: r.en },
      subtitle: {
        zh: descZh ? `${descZh}（Wikidata ${r.qid}）` : `Wikidata 权威词条 ${r.qid} · ${meta.unit}`,
        en: descEn || r.en,
      },
      institutionName: 'Wikidata / Wikimedia Commons',
      accessionNumber: r.qid,
      wikidataQid: r.qid,
      mediaLayer: d.image ? 'native-image' : 'external-dossier',
      image: d.image || null,
      officialPage,
      license: r.page ? 'CC0 (Wikidata) / 标准原文公开可读' : 'CC0 (Wikidata) / CC BY-SA (Wikimedia Commons)',
      summaryZh: r.summary,
      tags: ['Wikidata', SEED.tagLabel || 'Mathematics', meta.tag],
    };
    buckets[r.zone].push(item);
    seenQids.add(r.qid);
    seenIds.add(id);
    seenUrls.add(normalizeUrl(officialPage));
    seenTitleYears.add(tTitle);
  }

  for (const [zone, items] of Object.entries(buckets)) {
    const meta = ZONE_OUTPUT[zone];
    items.sort((a, b) => a.year - b.year);
    fs.writeFileSync(meta.file, JSON.stringify(items, null, 2) + '\n');
    console.log(`${meta.file}: ${items.length} 条`);
  }

  if (skipped.length) {
    console.log(`\n去重跳过 ${skipped.length} 条：`);
    for (const s of skipped) console.log(`  - ${s.id} ${s.zh} (${s.reason})`);
  }
  const total = Object.values(buckets).reduce((n, arr) => n + arr.length, 0);
  console.log(`\n合计落库 ${total} 条`);
}

if (COMMAND === 'resolve') await resolveAll();
else if (COMMAND === 'emit') await emit();
else {
  console.log('Usage: node scripts/ingest/seed-wave.mjs resolve|emit --seed <path>');
  process.exit(1);
}
