import { fetchJson, getBranchMeta, loadKnownDedupIds, parseCliArgs, parseYear, slugify, toTitleZh, writeOutput } from './_helpers.mjs';

const cli = parseCliArgs(process.argv.slice(2), {
  out: 'ingest/raw-met-cleveland.json',
  limit: 1400,
  branch: 'industrial',
  zone: 'materials-metallurgy',
});

const outPath = cli.out;
const targetLimit = cli.limit;
const targetBranch = cli.branch;
const targetZone = cli.zone;
const branchMeta = getBranchMeta(targetBranch);
const isMetallurgyZone = targetZone === 'materials-metallurgy';

const queryTokens = cli.query
  ? cli.query
      .split(',')
      .flatMap((s) => s.trim().toLowerCase().split(/\s+/))
      .filter((t) => t.length >= 4)
  : [];

const matchesQuery = (...fields) => {
  if (queryTokens.length === 0) return true;
  const hay = fields.filter(Boolean).join(' ').toLowerCase();
  return queryTokens.some((tok) => hay.includes(tok));
};

const { knownIds, knownPages } = await loadKnownDedupIds();
const items = [];
const seenIds = new Set();

// 1. Cleveland Museum of Art Open Access API (CC0, fast paginated)
const cmaQueries = cli.query
  ? cli.query.split(',').map((s) => s.trim()).filter(Boolean)
  : ['bronze', 'porcelain', 'ceramic', 'iron', 'brass', 'astrolabe', 'gold', 'silver', 'copper', 'vessel'];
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
      if (!enTitle || !officialPage || knownIds.has(id) || knownPages.has(officialPage.toLowerCase())) continue;
      if (!matchesQuery(enTitle, row.type, row.technique)) continue;

      const year = parseYear(row.creation_date_earliest ?? row.creation_date, 1500);
      seenIds.add(id);
      items.push({
        id,
        branch: targetBranch,
        zone: targetZone,
        museumId: 'cleveland-art',
        provenanceType: 'authoritative',
        year,
        yearLabel: row.creation_date || String(year),
        title: {
          zh: toTitleZh(enTitle, isMetallurgyZone ? '克利夫兰材质工艺' : `克利夫兰${branchMeta.archivePrefix}`),
          en: enTitle,
        },
        subtitle: {
          zh: isMetallurgyZone
            ? '克利夫兰艺术博物馆 CC0 开放冶金与陶瓷馆藏'
            : `克利夫兰艺术博物馆 CC0 开放${branchMeta.labelZh}馆藏`,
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
        summaryZh: isMetallurgyZone
          ? `收录自克利夫兰艺术博物馆（CMA）CC0 开放馆藏的「${enTitle}」（${row.creation_date || year}），展现古代冶金、合金铸造或陶瓷烧制工艺。`
          : `收录自克利夫兰艺术博物馆（CMA）CC0 开放馆藏的「${enTitle}」（${row.creation_date || year}），呈现${branchMeta.labelZh}相关的历史器物与工艺演进。`,
        tags: ['Cleveland', 'CC0', isMetallurgyZone ? 'Metallurgy-Ceramics' : branchMeta.tag, 'Batch-Ingest'],
      });
      if (items.length >= cmaTarget) break;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
}

// 2. The Met Open Access API (keyword search when --query is provided, else departments 6|12|14)
const metTarget = targetLimit - items.length;
console.log(`Fetching The Met Open Access CC0 (target=${metTarget})...`);
try {
  let allIds = [];
  if (cli.query) {
    const idSet = new Set();
    for (const q of cmaQueries) {
      try {
        const searchRes = await fetchJson(
          `https://collectionapi.metmuseum.org/public/collection/v1.1/search?hasImages=true&limit=40&q=${encodeURIComponent(q)}`,
          { headers: { 'User-Agent': 'CyberMuseumIngest/1.0' } }
        );
        for (const oid of (searchRes?.objectIDs || []).slice(0, 40)) {
          idSet.add(oid);
        }
      } catch (e) {
        console.warn(`The Met search "${q}" warning: ${e.message}`);
      }
      await new Promise((r) => setTimeout(r, 120));
    }
    allIds = [...idSet];
  } else {
    const objList = await fetchJson(
      'https://collectionapi.metmuseum.org/public/collection/v1/objects?departmentIds=6|12|14',
      { headers: { 'User-Agent': 'CyberMuseumIngest/1.0' } }
    );
    allIds = objList?.objectIDs || [];
  }
  const sampleCount = Math.min(allIds.length, Math.max(200, Math.ceil(metTarget * 1.6)));
  const step = cli.query ? 1 : Math.max(1, Math.floor(allIds.length / sampleCount));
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
      if (!matchesQuery(enTitle, obj.objectName, obj.classification)) continue;

      const id = `met-${obj.objectID}`;
      if (seenIds.has(id) || knownIds.has(id) || knownPages.has(obj.objectURL.toLowerCase())) continue;

      const year = parseYear(obj.objectBeginDate ?? obj.objectDate, 1600);
      const image = obj.primaryImageSmall || obj.primaryImage || null;

      seenIds.add(id);
      items.push({
        id,
        branch: targetBranch,
        zone: targetZone,
        museumId: 'met-museum',
        provenanceType: 'authoritative',
        year,
        yearLabel: obj.objectDate || String(year),
        title: {
          zh: toTitleZh(enTitle, isMetallurgyZone ? '大都会材质工艺' : `大都会${branchMeta.archivePrefix}`),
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
        tags: ['The-Met', 'CC0', isMetallurgyZone ? 'Metallurgy-Ceramics' : branchMeta.tag, 'Batch-Ingest'],
      });

      if (items.length >= targetLimit) break;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
} catch (e) {
  console.warn(`The Met fetch warning: ${e.message}`);
}

writeOutput(outPath, items, cli.dryRun);
console.log(`✓ Fetched ${items.length} Met + Cleveland items -> ${outPath}`);
