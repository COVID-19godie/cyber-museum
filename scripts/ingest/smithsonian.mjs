import { fetchJson, getBranchMeta, loadKnownDedupIds, parseCliArgs, parseYear, slugify, toTitleZh, writeOutput } from './_helpers.mjs';

const cli = parseCliArgs(process.argv.slice(2), {
  out: 'ingest/raw-smithsonian-nasm.json',
  limit: 1500,
  query: 'unit_code:NASM AND (Apollo OR Saturn OR Rocket OR Gemini OR Mercury OR Spacecraft) AND online_media_type:Images',
  branch: 'aerospace',
  zone: 'rocketry-apollo',
});

const outPath = cli.out;
const targetLimit = cli.limit;
const baseQuery = cli.query;
const targetBranch = cli.branch;
const targetZone = cli.zone;
const branchMeta = getBranchMeta(targetBranch);
const isAerospace = targetBranch === 'aerospace';

const apiKey = process.env.SMITHSONIAN_API_KEY || 'DEMO_KEY';
const rowsPerPage = 100;

const { knownIds, knownPages } = await loadKnownDedupIds();
const items = [];
const seenIds = new Set();
let start = 0;

console.log(`Fetching Smithsonian Open Access: "${baseQuery}" (target=${targetLimit})...`);

while (items.length < targetLimit) {
  const url = `https://api.si.edu/openaccess/api/v1.0/search?q=${encodeURIComponent(baseQuery)}&rows=${rowsPerPage}&start=${start}&api_key=${encodeURIComponent(apiKey)}`;
  let data;
  try {
    data = await fetchJson(url, { headers: { 'User-Agent': 'CyberMuseumIngest/1.0' } });
  } catch (e) {
    console.warn(`Stopped Smithsonian fetch at start=${start}: ${e.message}`);
    break;
  }

  const rows = data?.response?.rows || [];
  if (rows.length === 0) break;

  for (const row of rows) {
    const dnr = row.content?.descriptiveNonRepeating || {};
    const freetext = row.content?.freetext || {};
    const mediaList = dnr.online_media?.media || [];
    const cc0Media = mediaList.find((m) => m.usage?.access === 'CC0') || mediaList[0];
    if (!cc0Media) continue;

    const recordId = dnr.record_ID || row.id;
    const id = `si-${slugify(recordId)}`;
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);

    const officialPage = dnr.record_link || (dnr.guid?.startsWith('http') ? dnr.guid : null);
    if (!officialPage || knownIds.has(id) || knownPages.has(officialPage.toLowerCase())) continue;

    const enTitle = String(row.title || dnr.title?.content || '').trim();
    if (!enTitle) continue;

    const dateStr = freetext.date?.[0]?.content || '';
    const year = parseYear(dateStr, 1969);
    const summaryText = freetext.notes?.find((n) => n.label === 'Summary')?.content || '';
    const image = cc0Media.content?.startsWith('http') ? cc0Media.content : cc0Media.thumbnail || null;

    const sourceLabel = dnr.data_source || (isAerospace ? 'Smithsonian National Air and Space Museum' : 'Smithsonian Institution');

    items.push({
      id,
      branch: targetBranch,
      zone: targetZone,
      museumId: 'smithsonian-nasm',
      provenanceType: 'authoritative',
      year,
      yearLabel: dateStr || String(year),
      title: {
        zh: toTitleZh(enTitle, isAerospace ? '史密森尼航天档案' : `史密森尼${branchMeta.archivePrefix}`),
        en: enTitle,
      },
      subtitle: {
        zh: isAerospace
          ? '史密森尼国家航空航天博物馆 CC0 开放馆藏'
          : `史密森尼学会（Smithsonian）CC0 开放${branchMeta.labelZh}馆藏`,
        en: dnr.data_source || 'Smithsonian National Air and Space Museum (CC0)',
      },
      institutionName: sourceLabel,
      accessionNumber: recordId,
      mediaLayer: image ? 'native-image' : 'external-dossier',
      image,
      model3d: null,
      embedUrl: null,
      officialPage,
      license: cc0Media.usage?.access === 'CC0' ? 'CC0' : 'Public Domain (Smithsonian)',
      summaryZh: summaryText
        ? `收录自${sourceLabel} CC0 开放馆藏：${enTitle}。${summaryText.slice(0, 140)}...`
        : `收录自${sourceLabel} CC0 开放馆藏的「${enTitle}」历史实物与影像档案。`,
      tags: ['Smithsonian', isAerospace ? 'NASM' : branchMeta.tag, 'CC0', 'Batch-Ingest'],
    });

    if (items.length >= targetLimit) break;
  }

  start += rows.length;
  if (start >= (data?.response?.rowCount || 0)) break;
  await new Promise((r) => setTimeout(r, 250));
}

writeOutput(outPath, items, cli.dryRun);
console.log(`✓ Fetched ${items.length} Smithsonian items -> ${outPath}`);
