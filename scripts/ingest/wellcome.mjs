import { fetchJson, parseYear, slugify, toTitleZh, writeOutput } from './_helpers.mjs';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const limitIdx = args.indexOf('--limit');

const outPath = outIdx !== -1 ? args[outIdx + 1] : 'ingest/raw-wellcome-medical.json';
const targetLimit = limitIdx !== -1 ? parseInt(args[limitIdx + 1], 10) : 700;

const QUERIES = [
  'microscope',
  'x-ray',
  'bacteria',
  'vaccine',
  'stethoscope',
  'surgical instrument',
  'genetics',
  'pasteur',
  'penicillin',
  'cell biology',
];

const items = [];
const seenIds = new Set();

console.log(`Fetching Wellcome Collection images (target=${targetLimit})...`);

for (const q of QUERIES) {
  if (items.length >= targetLimit) break;
  for (let page = 1; page <= 4 && items.length < targetLimit; page++) {
    const url = `https://api.wellcomecollection.org/catalogue/v2/images?query=${encodeURIComponent(q)}&pageSize=50&page=${page}`;
    let data;
    try {
      data = await fetchJson(url, { headers: { 'User-Agent': 'CyberMuseumIngest/1.0' } });
    } catch (e) {
      console.warn(`Wellcome query "${q}" page=${page} error: ${e.message}`);
      break;
    }

    const results = data?.results || [];
    if (results.length === 0) break;

    for (const img of results) {
      const loc = img.locations?.[0];
      const licenseId = loc?.license?.id || '';
      if (!['cc0', 'pdm', 'cc-by'].includes(licenseId)) continue;

      const workId = img.source?.id || img.id;
      const id = `wellcome-${slugify(img.id)}`;
      if (!id || seenIds.has(id)) continue;

      const enTitle = String(img.source?.title || '').trim();
      if (!enTitle) continue;

      const iiifUrl = loc?.url;
      const image = iiifUrl
        ? iiifUrl.replace(/\/info\.json$/i, '/full/800,/0/default.jpg')
        : null;
      const officialPage = `https://wellcomecollection.org/works/${workId}`;
      const year = parseYear(enTitle, 1900);

      seenIds.add(id);
      items.push({
        id,
        branch: 'bioscience',
        zone: 'medical-genetics',
        museumId: 'wellcome-collection',
        provenanceType: 'authoritative',
        year,
        yearLabel: String(year),
        title: {
          zh: toTitleZh(enTitle, '威康医学档案'),
          en: enTitle,
        },
        subtitle: {
          zh: '威康收藏馆（Wellcome Collection）开放医学影像档案',
          en: 'Wellcome Collection Open Medical Archive',
        },
        institutionName: 'Wellcome Collection',
        accessionNumber: img.id,
        mediaLayer: image ? 'native-image' : 'external-dossier',
        image,
        model3d: null,
        embedUrl: null,
        officialPage,
        license: loc.license?.label || licenseId.toUpperCase(),
        summaryZh: `收录自伦敦威康收藏馆（Wellcome Collection）开放医学数字档案的「${enTitle}」，以 ${licenseId.toUpperCase()} 协议开放研究。`,
        tags: ['Wellcome', 'Medical', licenseId.toUpperCase(), 'Batch-Ingest'],
      });

      if (items.length >= targetLimit) break;
    }

    await new Promise((r) => setTimeout(r, 200));
  }
}

writeOutput(outPath, items);
console.log(`✓ Fetched ${items.length} Wellcome Collection items -> ${outPath}`);
