import { fetchJson, parseYear, slugify, toTitleZh, writeOutput } from './_helpers.mjs';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const limitIdx = args.indexOf('--limit');

const outPath = outIdx !== -1 ? args[outIdx + 1] : 'ingest/raw-met-cleveland.json';
const targetLimit = limitIdx !== -1 ? parseInt(args[limitIdx + 1], 10) : 1400;

const items = [];
const seenIds = new Set();

// 1. Cleveland Museum of Art Open Access API (CC0, fast paginated)
const cmaQueries = ['bronze', 'porcelain', 'ceramic', 'iron', 'brass', 'astrolabe', 'gold', 'silver', 'copper', 'vessel'];
const cmaTarget = Math.min(1000, Math.floor(targetLimit * 0.75));

console.log(`Fetching Cleveland Museum of Art CC0 (target=${cmaTarget})...`);
for (const q of cmaQueries) {
  if (items.length >= cmaTarget) break;
  for (const skip of [0, 100]) {
    if (items.length >= cmaTarget) break;
    const url = `https://openaccess-api.clevelandart.org/api/artworks/?q=${encodeURIComponent(q)}&cc0=1&has_image=1&limit=100&skip=${skip}`;
    let data;
    try {
      data = await fetchJson(url, { headers: { 'User-Agent': 'CyberMuseumIngest/1.0' } });
    } catch (e) {
      console.warn(`Cleveland query "${q}" skip=${skip} error: ${e.message}`);
      break;
    }

    const rows = data?.data || [];
    if (rows.length === 0) break;

    for (const row of rows) {
      const id = `cma-${slugify(row.accession_number || row.id)}`;
      if (!id || seenIds.has(id)) continue;

      const enTitle = String(row.title || '').trim();
      const officialPage = row.url;
      const image = row.images?.web?.url || null;
      if (!enTitle || !officialPage) continue;

      const year = parseYear(row.creation_date_earliest ?? row.creation_date, 1500);
      seenIds.add(id);
      items.push({
        id,
        branch: 'industrial',
        zone: 'materials-metallurgy',
        museumId: 'cleveland-art',
        provenanceType: 'authoritative',
        year,
        yearLabel: row.creation_date || String(year),
        title: {
          zh: toTitleZh(enTitle, '克利夫兰材质工艺'),
          en: enTitle,
        },
        subtitle: {
          zh: '克利夫兰艺术博物馆 CC0 开放冶金与陶瓷馆藏',
          en: row.department || 'Cleveland Museum of Art (CC0)',
        },
        institutionName: 'Cleveland Museum of Art',
        accessionNumber: row.accession_number || String(row.id),
        mediaLayer: image ? 'native-image' : 'external-dossier',
        image,
        model3d: null,
        embedUrl: null,
        officialPage,
        license: 'CC0',
        summaryZh: `收录自克利夫兰艺术博物馆（CMA）CC0 开放馆藏的「${enTitle}」（${row.creation_date || year}），展现古代冶金、合金铸造或陶瓷烧制工艺。`,
        tags: ['Cleveland', 'CC0', 'Metallurgy-Ceramics', 'Batch-Ingest'],
      });
      if (items.length >= cmaTarget) break;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
}

// 2. The Met Open Access API (via /objects?departmentIds=6|12|14)
const metTarget = targetLimit - items.length;
console.log(`Fetching The Met Open Access CC0 (target=${metTarget})...`);
try {
  const objList = await fetchJson(
    'https://collectionapi.metmuseum.org/public/collection/v1/objects?departmentIds=6|12|14',
    { headers: { 'User-Agent': 'CyberMuseumIngest/1.0' } }
  );
  const allIds = objList?.objectIDs || [];
  const sampleCount = Math.min(allIds.length, Math.max(200, Math.ceil(metTarget * 1.6)));
  const step = Math.max(1, Math.floor(allIds.length / sampleCount));
  const candidates = [];
  for (let i = 0; i < allIds.length && candidates.length < sampleCount; i += step) {
    candidates.push(allIds[i]);
  }

  const concurrency = 20;
  for (let i = 0; i < candidates.length && items.length < targetLimit; i += concurrency) {
    const batch = candidates.slice(i, i + concurrency);
    const results = await Promise.all(
      batch.map((oid) =>
        fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${oid}`, {
          headers: { 'User-Agent': 'CyberMuseumIngest/1.0' },
          signal: AbortSignal.timeout(5000),
        })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    );

    for (const obj of results) {
      if (!obj || !obj.isPublicDomain || !obj.objectURL) continue;
      const enTitle = String(obj.title || obj.objectName || '').trim();
      if (!enTitle) continue;

      const id = `met-${obj.objectID}`;
      if (seenIds.has(id)) continue;

      const year = parseYear(obj.objectBeginDate ?? obj.objectDate, 1600);
      const image = obj.primaryImageSmall || obj.primaryImage || null;

      seenIds.add(id);
      items.push({
        id,
        branch: 'industrial',
        zone: 'materials-metallurgy',
        museumId: 'met-museum',
        provenanceType: 'authoritative',
        year,
        yearLabel: obj.objectDate || String(year),
        title: {
          zh: toTitleZh(enTitle, '大都会材质工艺'),
          en: enTitle,
        },
        subtitle: {
          zh: '纽约大都会艺术博物馆 CC0 开放馆藏',
          en: obj.department || 'The Metropolitan Museum of Art (CC0)',
        },
        institutionName: 'The Metropolitan Museum of Art',
        accessionNumber: obj.accessionNumber || String(obj.objectID),
        mediaLayer: image ? 'native-image' : 'external-dossier',
        image,
        model3d: null,
        embedUrl: null,
        officialPage: obj.objectURL,
        license: 'CC0',
        summaryZh: `收录自纽约大都会艺术博物馆（The Met）CC0 开放馆藏的「${enTitle}」（${obj.medium || obj.classification || '历史工艺品'}，${obj.objectDate || year}）。`,
        tags: ['The-Met', 'CC0', 'Metallurgy-Ceramics', 'Batch-Ingest'],
      });

      if (items.length >= targetLimit) break;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
} catch (e) {
  console.warn(`The Met fetch warning: ${e.message}`);
}

writeOutput(outPath, items);
console.log(`✓ Fetched ${items.length} Met + Cleveland items -> ${outPath}`);
