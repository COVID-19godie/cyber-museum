import { fetchJson, getBranchMeta, loadKnownDedupIds, parseCliArgs, parseYear, slugify, toTitleZh, writeOutput } from './_helpers.mjs';

const cli = parseCliArgs(process.argv.slice(2), {
  mode: 'computing',
  limit: 600,
});

const mode = cli.mode;
const outPath = cli.out || (mode === 'medical' ? 'ingest/raw-smg-medical.json' : 'ingest/raw-smg-computing.json');
const targetLimit = cli.limit;
const targetBranch = cli.branch || (mode === 'medical' ? 'bioscience' : 'computing');
const targetZone = cli.zone || (mode === 'medical' ? 'medical-genetics' : 'ancient-mechanical-calc');
const branchMeta = getBranchMeta(targetBranch);

const QUERIES = cli.query
  ? cli.query.split(',').map((s) => s.trim()).filter(Boolean)
  : mode === 'horology'
    ? [
        'marine chronometer',
        'chronometer',
        'regulator clock',
        'longcase clock',
        'pendulum clock',
        'watch movement',
        'sextant',
        'octant',
        'quadrant instrument',
        'astrolabe',
        'armillary sphere',
        'theodolite',
        'surveying instrument',
        'sundial',
        'deck watch',
      ]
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

async function fetchSearch(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      return await fetchJson(url, { headers: HEADERS });
    } catch (e) {
      if (e.status === 429 || /HTTP 429/.test(e.message)) {
        await new Promise((r) => setTimeout(r, 4000 * (i + 1)));
        continue;
      }
      throw e;
    }
  }
  throw new Error(`SMG rate limited: ${url}`);
}

const HEADERS = {
  Accept: 'application/json',
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

const HOROLOGY_RE =
  /(clock|watch|timepiece|timekeeper|chronomet|horolog|escapement|pendulum|regulator|sextant|octant|quadrant|astrolabe|armillar|theodolit|sundial|compass|meridian|surveying|plane table|spirit level)/i;

function isHorologyObject(attr) {
  const names = (attr.name || []).map((n) => n.value).join(' ');
  const desc = (attr.description || []).map((x) => x.value).join(' ').slice(0, 600);
  const cats = (attr.category || []).map((c) => c.name || c.value || '').join(' ');
  return HOROLOGY_RE.test(`${names} ${cats} ${desc}`);
}

const { knownIds, knownPages } = await loadKnownDedupIds();
const items = [];
const seenIds = new Set();

console.log(`Fetching Science Museum Group UK (mode=${mode}, target=${targetLimit})...`);

const perQueryCap = mode === 'horology' ? Math.ceil(targetLimit / QUERIES.length) + 6 : Infinity;

for (const q of QUERIES) {
  if (items.length >= targetLimit) break;
  let qCount = 0;
  for (let page = 0; page < 5 && items.length < targetLimit && qCount < perQueryCap; page++) {
    const url = `https://collection.sciencemuseumgroup.org.uk/search/objects?q=${encodeURIComponent(q)}&page[size]=50&page[number]=${page}`;
    let data;
    try {
      data = await fetchSearch(url);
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
      const defaultYear =
        targetZone === 'ancient-mechanical-calc' || mode === 'horology' ? 1880 : 1900;
      const year = parseYear(dateObj.from || dateObj.value, defaultYear);
      if (targetZone === 'ancient-mechanical-calc' && year > 1935) continue;
      if (mode === 'horology' && year > 1975) continue;

      if (mode === 'horology' && !isHorologyObject(attr)) continue;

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
          zh: toTitleZh(
            enTitle,
            mode === 'horology'
              ? '英国科学博物馆精密计时与导航仪器'
              : `英国科学博物馆${branchMeta.archivePrefix}`
          ),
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
        summaryZh:
          mode === 'horology'
            ? `收录自英国科学博物馆集团（Science Museum Group）开放馆藏的「${enTitle}」（${dateObj.value || year}），是精密计时、航海定位与大地测绘仪器谱系中的一手藏品。`
            : `收录自英国科学博物馆集团（Science Museum Group）开放馆藏的「${enTitle}」（${dateObj.value || year}），呈现近代科学与${branchMeta.labelZh}领域的关键演进。`,
        tags: ['SMG-UK', mode === 'horology' ? 'Horology' : branchMeta.tag, 'Batch-Ingest'],
      });

      qCount++;
      if (items.length >= targetLimit || qCount >= perQueryCap) break;
    }

    await new Promise((r) => setTimeout(r, 700));
  }
}

writeOutput(outPath, items, cli.dryRun);
console.log(`✓ Fetched ${items.length} SMG UK items -> ${outPath}`);
