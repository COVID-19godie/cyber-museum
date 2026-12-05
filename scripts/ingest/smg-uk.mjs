import { fetchJson, loadKnownDedupIds, parseCliArgs, parseYear, slugify, toTitleZh, writeOutput } from './_helpers.mjs';

const cli = parseCliArgs(process.argv.slice(2), {
  mode: 'computing',
  limit: 600,
});

const mode = cli.mode;
const outPath = cli.out || (mode === 'medical' ? 'ingest/raw-smg-medical.json' : 'ingest/raw-smg-computing.json');
const targetLimit = cli.limit;
const targetBranch = cli.branch || (mode === 'medical' ? 'bioscience' : 'computing');
const targetZone = cli.zone || (mode === 'medical' ? 'medical-genetics' : 'ancient-mechanical-calc');

const QUERIES = cli.query
  ? cli.query.split(',').map((s) => s.trim()).filter(Boolean)
  : mode === 'medical'
    ? [
        'microscope',
        'x-ray',
        'stethoscope',
        'vaccine',
        'surgical instrument',
        'thermometer medical',
        'genetics',
        'pasteur',
      ]
    : [
        'calculator',
        'abacus',
        'slide rule',
        'arithmometer',
        'difference engine',
        'calculating machine',
        'astrolabe',
        'sundial',
        'planimeter',
        'sector mathematical',
      ];

const HEADERS = {
  Accept: 'application/json',
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

const { knownIds, knownPages } = await loadKnownDedupIds();
const items = [];
const seenIds = new Set();

console.log(`Fetching Science Museum Group UK (mode=${mode}, target=${targetLimit})...`);

for (const q of QUERIES) {
  if (items.length >= targetLimit) break;
  for (let page = 0; page < 5 && items.length < targetLimit; page++) {
    const url = `https://collection.sciencemuseumgroup.org.uk/search/objects?q=${encodeURIComponent(q)}&page[size]=50&page[number]=${page}`;
    let data;
    try {
      data = await fetchJson(url, { headers: HEADERS });
    } catch (e) {
      console.warn(`SMG query "${q}" page=${page} error: ${e.message}`);
      break;
    }

    const rows = data?.data || [];
    if (rows.length === 0) break;

    for (const d of rows) {
      const id = `smg-${slugify(d.id)}`;
      if (!id || seenIds.has(id)) continue;

      const attr = d.attributes || {};
      const enTitle =
        attr.title?.find((t) => t.primary)?.value ||
        attr.title?.[0]?.value ||
        attr.summary_title ||
        '';
      if (!enTitle) continue;

      const dateObj = attr.creation?.date?.[0] || {};
      const year = parseYear(dateObj.from || dateObj.value, mode === 'medical' ? 1900 : 1880);
      if (mode === 'computing' && year > 1935) continue;

      const officialPage = d.links?.self;
      if (!officialPage || knownIds.has(id) || knownPages.has(officialPage.toLowerCase())) continue;

      const mm = attr.multimedia?.[0]?.['@processed'];
      let image = mm?.large_thumbnail?.location || mm?.medium?.location || null;
      if (image && !image.startsWith('http')) {
        image = `https://coimages.sciencemuseumgroup.org.uk/${image.replace(/^\/+/, '')}`;
      }

      const acc =
        attr.identifier?.find((i) => i.type === 'accession number')?.value || d.id;

      seenIds.add(id);
      items.push({
        id,
        branch: targetBranch,
        zone: targetZone,
        museumId: 'smg-uk',
        provenanceType: 'authoritative',
        year,
        yearLabel: dateObj.value || String(year),
        title: {
          zh: toTitleZh(enTitle, mode === 'medical' ? '英国科学博物馆医学档案' : '英国科学博物馆计算器物'),
          en: enTitle,
        },
        subtitle: {
          zh: '英国科学博物馆集团（SMG）开放数字馆藏',
          en: 'Science Museum Group UK Open Collection',
        },
        institutionName: 'Science Museum Group UK',
        accessionNumber: acc,
        mediaLayer: image ? 'native-image' : 'external-dossier',
        image,
        model3d: null,
        embedUrl: null,
        officialPage,
        license: 'CC-BY-NC-SA / Open Data (SMG UK)',
        summaryZh: `收录自英国科学博物馆集团（Science Museum Group）开放馆藏的「${enTitle}」（${dateObj.value || year}），呈现近代科学与计算/医学仪器的关键演进。`,
        tags: ['SMG-UK', mode === 'medical' ? 'Medical' : 'Computing', 'Batch-Ingest'],
      });

      if (items.length >= targetLimit) break;
    }

    await new Promise((r) => setTimeout(r, 200));
  }
}

writeOutput(outPath, items, cli.dryRun);
console.log(`✓ Fetched ${items.length} SMG UK items -> ${outPath}`);
