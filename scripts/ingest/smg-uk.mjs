import { fetchJson, getBranchMeta, loadKnownDedupIds, parseCliArgs, parseYear, slugify, toTitleZh, writeOutput } from './_helpers.mjs';

const cli = parseCliArgs(process.argv.slice(2), {
  mode: 'computing',
  limit: 600,
});

const mode = cli.mode;
const outPath = cli.out || `ingest/raw-smg-${mode}.json`;
const targetLimit = cli.limit;
const targetBranch = cli.branch || (mode === 'medical' ? 'bioscience' : 'computing');
const targetZone = cli.zone || (mode === 'medical' ? 'medical-genetics' : 'ancient-mechanical-calc');
const branchMeta = getBranchMeta(targetBranch);

// 面向其他展区的检索配置：查询词 + 类目关键词过滤 + 中文标签
const MODE_EXTRA = {
  rail: {
    queries: [
      'steam locomotive',
      'locomotive',
      'railway carriage',
      'railway wagon',
      'railway signal',
      'railway turntable',
      'railway bridge',
      'ship model',
      'steamship',
      'paddle steamer',
      'marine engine',
      'lighthouse',
      'canal lock',
      'dock crane',
      'suspension bridge',
      'viaduct',
    ],
    filter:
      /(locomotiv|railway|railroad|waggon|wagon|carriage|tram|signal box|permanent way|turntable|steamship|steam ship|paddle steamer|marine engine|ship|vessel|boat|harbour|harbor|dock|crane|lighthouse|canal|lock gate|bridge|viaduct|tunnel)/i,
    maxYear: 1985,
    requireImage: true,
    labelZh: '英国科学博物馆铁路与航海档案',
    tag: 'RailMaritime',
    summary:
      '是蒸汽机车、船舶与土木桥梁工程谱系中的一手藏品，记录了 19 世纪以来运力扩张与跨海跨江工程的技术路径。',
  },
  optics: {
    queries: [
      'telescope',
      'refracting telescope',
      'reflecting telescope',
      'astronomical instrument',
      'celestial globe',
      'orrery',
      'planetarium model',
      'spectroscope',
      'spectrometer',
      'prism',
      'lens',
      'diffraction grating',
      'interferometer',
      'polarimeter',
      'camera obscura',
    ],
    filter:
      /(telescope|spectroscop|spectromet|prism|lens|optic|interferomet|diffraction|polarimet|celestial globe|orrery|planetarium|observatory|astronom|heliograph|photomet|sunspot)/i,
    maxYear: 1990,
    requireImage: true,
    labelZh: '英国科学博物馆天文与光学仪器档案',
    tag: 'Optics',
    summary:
      '是天文测绘与光学仪器谱系中的一手藏品，见证了从折射望远镜到光谱分析、干涉测量的观测手段演进。',
  },
};

// 铁路/航海与光学两类器物的中文类名，让标题不再千篇一律
const RAIL_ZH = [
  [/steam locomotive/i, '蒸汽机车'],
  [/locomotive/i, '机车'],
  [/railway carriage|railway coach|railway truck/i, '铁路车辆'],
  [/waggon|wagon/i, '铁路货车'],
  [/signal lamp/i, '铁路信号灯'],
  [/signal box|semaphore|signal frame/i, '铁路信号装置'],
  [/signal/i, '铁路信号装置'],
  [/train staff|token instrument/i, '铁路闭塞机'],
  [/turntable/i, '机车转盘'],
  [/paddle steamer|steamship|steam ship/i, '蒸汽船'],
  [/marine engine/i, '船用蒸汽机'],
  [/lighthouse/i, '灯塔'],
  [/canal|lock gate/i, '运河船闸'],
  [/dock|crane/i, '港口装卸机械'],
  [/suspension bridge|viaduct/i, '桥梁工程'],
  [/bridge/i, '桥梁工程'],
  [/tunnel/i, '隧道工程'],
  [/(ship|vessel|boat)/i, '船舶'],
];

const OPTICS_REQ =
  /(telescope|spectroscop|spectromet|prism|grating|interferomet|polarimet|celestial globe|terrestrial globe|\bglobe\b|orrery|planetarium|micrometer|speculum|object[- ]glass|heliostat|heliograph|photometer|\blens\b|camera obscura|astronomical dial|lunar dial|astronomical circle|optical model|refracting|reflecting)/i;

const OPTICS_ZH = [
  [/refracting telescope/i, '折射望远镜'],
  [/reflecting telescope/i, '反射望远镜'],
  [/telescope/i, '望远镜'],
  [/spyglass|prospect glass/i, '望远镜'],
  [/micrometer/i, '测微器'],
  [/speculum/i, '金属反射镜'],
  [/object[- ]glass/i, '光学镜头'],
  [/heliostat/i, '定日镜'],
  [/heliograph/i, '太阳摄影仪'],
  [/celestial globe/i, '天球仪'],
  [/orrery/i, '太阳系仪'],
  [/planetarium/i, '天象仪'],
  [/spectroscope|spectrometer/i, '光谱仪'],
  [/diffraction grating/i, '衍射光栅'],
  [/interferometer/i, '干涉仪'],
  [/polarimeter/i, '偏振仪'],
  [/prism/i, '棱镜'],
  [/lens/i, '光学镜头'],
  [/camera obscura/i, '暗箱'],
  [/observatory/i, '天文台仪器'],
];

function modeTitleZh(enTitle, m) {
  const table = m === 'rail' ? RAIL_ZH : m === 'optics' ? OPTICS_ZH : null;
  if (table) {
    for (const [re, zh] of table) if (re.test(enTitle)) return `${zh}：${enTitle}`;
    return `${m === 'rail' ? '铁路与航海藏品' : '天文与光学藏品'}：${enTitle}`;
  }
  return null;
}

// 剔除摄影复制品、服饰、纸本文献等非「器物」条目
const NEGATIVE_RE =
  /(photographic print|photograph\b|photo of|daguerreotype|glass plate|negative\b|poster|ticket|timetable|handbill|leaflet|letter|document|ledger|account book|drawing|watercolour|watercolor|painting|portrait|print|lithograph|etching|engraving|gelatine|albumen|print of|\bmap\b|\batlas\b|\bbook\b|\bvolume\b|uniform|cap\b|trade card|stereoview|nebula|telescopic study|lantern slide|\bview of\b|hat\b|badge|medal|apron|overalls|boots|souvenir|mug|teaspoon)/i;

function extraObjectText(attr) {
  const names = (attr.name || []).map((n) => n.value).join(' ');
  const desc = (attr.description || []).map((x) => x.value).join(' ').slice(0, 600);
  const cats = (attr.category || []).map((c) => c.name || c.value || '').join(' ');
  return `${names} ${cats} ${desc}`;
}


const EXTRA = MODE_EXTRA[mode] || null;

const QUERIES = cli.query
  ? cli.query.split(',').map((s) => s.trim()).filter(Boolean)
  : EXTRA
    ? EXTRA.queries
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
const titleSeen = new Map();

console.log(`Fetching Science Museum Group UK (mode=${mode}, target=${targetLimit})...`);

const perQueryCap =
  mode === 'horology' || EXTRA ? Math.ceil(targetLimit / QUERIES.length) + 6 : Infinity;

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
      if (EXTRA?.filter && !EXTRA.filter.test(extraObjectText(attr))) continue;
      if (mode === 'optics' && !OPTICS_REQ.test(enTitle)) continue;
      if (EXTRA && NEGATIVE_RE.test(enTitle)) continue;
      if (EXTRA) {
        const tKey = enTitle.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const seenCount = titleSeen.get(tKey) || 0;
        if (seenCount >= 2) continue;
        titleSeen.set(tKey, seenCount + 1);
      }
      if (EXTRA?.maxYear && year > EXTRA.maxYear) continue;

      const officialPage = d.links?.self;
      if (!officialPage || knownIds.has(id) || knownPages.has(officialPage.toLowerCase())) continue;

      if (EXTRA?.requireImage && !attr.multimedia?.[0]?.['@processed']) continue;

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
          zh: (EXTRA && modeTitleZh(enTitle, mode)) || toTitleZh(
            enTitle,
            EXTRA
              ? EXTRA.labelZh
              : mode === 'horology'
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
        summaryZh: EXTRA
          ? `收录自英国科学博物馆集团（Science Museum Group）开放馆藏的「${enTitle}」（${dateObj.value || year}），${EXTRA.summary}`
          : mode === 'horology'
            ? `收录自英国科学博物馆集团（Science Museum Group）开放馆藏的「${enTitle}」（${dateObj.value || year}），是精密计时、航海定位与大地测绘仪器谱系中的一手藏品。`
            : `收录自英国科学博物馆集团（Science Museum Group）开放馆藏的「${enTitle}」（${dateObj.value || year}），呈现近代科学与${branchMeta.labelZh}领域的关键演进。`,
        tags: ['SMG-UK', EXTRA ? EXTRA.tag : mode === 'horology' ? 'Horology' : branchMeta.tag, 'Batch-Ingest'],
      });

      qCount++;
      if (items.length >= targetLimit || qCount >= perQueryCap) break;
    }

    await new Promise((r) => setTimeout(r, 700));
  }
}

writeOutput(outPath, items, cli.dryRun);
console.log(`✓ Fetched ${items.length} SMG UK items -> ${outPath}`);
