import { fetchJson, getBranchMeta, loadKnownDedupIds, parseCliArgs, parseYear, slugify, toTitleZh, writeOutput } from './_helpers.mjs';

const cli = parseCliArgs(process.argv.slice(2), {
  out: 'ingest/raw-wellcome-medical.json',
  limit: 700,
  branch: 'bioscience',
  zone: 'medical-genetics',
});

const outPath = cli.out;
const targetLimit = cli.limit;
const targetBranch = cli.branch;
const targetZone = cli.zone;
const branchMeta = getBranchMeta(targetBranch);
const isMedicalArchive = targetBranch === 'bioscience';

const QUERIES = cli.query
  ? cli.query.split(',').map((s) => s.trim()).filter(Boolean)
  : [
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

const { knownIds, knownPages } = await loadKnownDedupIds();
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
      if (knownIds.has(id) || knownPages.has(officialPage.toLowerCase())) continue;
      const year = parseYear(enTitle, 1900);

      seenIds.add(id);
      items.push({
        id,
        branch: targetBranch,
        zone: targetZone,
        museumId: 'wellcome-collection',
        provenanceType: 'authoritative',
        year,
        yearLabel: String(year),
        title: {
          zh: toTitleZh(enTitle, isMedicalArchive ? '威康医学档案' : `威康${branchMeta.archivePrefix}`),
          en: enTitle,
        },
        subtitle: {
          zh: isMedicalArchive
            ? '威康收藏馆（Wellcome Collection）开放医学影像档案'
            : `威康收藏馆（Wellcome Collection）开放${branchMeta.labelZh}影像档案`,
          en: isMedicalArchive
            ? 'Wellcome Collection Open Medical Archive'
            : 'Wellcome Collection Open Science Archive',
        },
        institutionName: 'Wellcome Collection',
        accessionNumber: img.id,
        mediaLayer: image ? 'native-image' : 'external-dossier',
        image,
        model3d: null,
        embedUrl: null,
        officialPage,
        license: loc.license?.label || licenseId.toUpperCase(),
        summaryZh: `收录自伦敦威康收藏馆（Wellcome Collection）开放${isMedicalArchive ? '医学' : branchMeta.labelZh}数字档案的「${enTitle}」，以 ${licenseId.toUpperCase()} 协议开放研究。`,
        tags: ['Wellcome', isMedicalArchive ? 'Medical' : branchMeta.tag, licenseId.toUpperCase(), 'Batch-Ingest'],
      });

      if (items.length >= targetLimit) break;
    }

    await new Promise((r) => setTimeout(r, 200));
  }
}

writeOutput(outPath, items, cli.dryRun);
console.log(`✓ Fetched ${items.length} Wellcome Collection items -> ${outPath}`);
