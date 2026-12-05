import fs from 'node:fs';
import { fetchJson, parseYear, writeOutput } from './_helpers.mjs';
import {
  UA,
  COUNTRY_ZH,
  licenseInfo,
  slugify,
  pickImage,
  resolveImage,
  mapLimit,
  seededShuffle,
  orgTitle,
} from './_gbif.mjs';

/**
 * GBIF Paleontology Ingest — 地球物理、深海与古生物（bioscience / earth-paleontology）
 *
 * 数据源：GBIF 开放 occurrence API 的 FOSSIL_SPECIMEN 记录（无需 API Key，CC0 / CC BY）
 * 目标：按采集年份分层抽样全球古生物标本，保留带高清化石影像、真实馆藏号与
 *       地层/地质年代上下文（formation / earliestPeriodOrLowestSystem）的记录。
 *
 * Usage:
 *   node scripts/ingest/gbif-paleontology.mjs --out ingest/gbif-paleontology.raw.json --target 400
 */

const args = process.argv.slice(2);
const argValue = (name, fallback) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const outPath = argValue('--out', 'ingest/paleontology.raw.json');
const target = Number(argValue('--target', 400));
// 种子与窗口偏移可调，便于在同一展区分批扩采而不重复命中同一批记录
const seed = Number(argValue('--seed', 6151));
const offsetBase = Number(argValue('--offset-base', 0));
const verify = !args.includes('--no-verify');

// 采集年份每 10 年一个窗口，保证批次在时间轴上均匀铺开
const WINDOWS = [];
for (let y = 1800; y < 1990; y += 10) WINDOWS.push([y, y + 10]);

// 地质年代（系）中文名
const PERIOD_ZH = {
  Ediacaran: '埃迪卡拉纪',
  Cambrian: '寒武纪',
  Ordovician: '奥陶纪',
  Silurian: '志留纪',
  Devonian: '泥盆纪',
  Carboniferous: '石炭纪',
  Permian: '二叠纪',
  Triassic: '三叠纪',
  Jurassic: '侏罗纪',
  Cretaceous: '白垩纪',
  Paleogene: '古近纪',
  Neogene: '新近纪',
  Quaternary: '第四纪',
  Pleistocene: '更新世',
  Holocene: '全新世',
  Miocene: '中新世',
  Oligocene: '渐新世',
  Eocene: '始新世',
  Paleocene: '古新世',
};

const ERA_ZH = {
  Paleozoic: '古生代',
  Mesozoic: '中生代',
  Cenozoic: '新生代',
  Precambrian: '前寒武纪',
};

// 门 / 纲 中文名，用于生成分类学可读的标题
const TAXON_ZH = {
  // 门
  Arthropoda: '节肢动物',
  Mollusca: '软体动物',
  Chordata: '脊索动物',
  Brachiopoda: '腕足动物',
  Echinodermata: '棘皮动物',
  Cnidaria: '刺胞动物',
  Bryozoa: '苔藓动物',
  Porifera: '海绵动物',
  Annelida: '环节动物',
  Hemichordata: '半索动物',
  Ochrophyta: '藻类',
  Foraminifera: '有孔虫',
  Radiolaria: '放射虫',
  Tracheophyta: '维管植物',
  Bryophyta: '苔藓植物',
  Chlorophyta: '绿藻',
  Cyanobacteria: '蓝细菌',
  Haptophyta: '定鞭藻',
  Tardigrada: '缓步动物',
  Prymnesiophyceae: '颗石藻类',
  Nematoda: '线虫',
  Platyhelminthes: '扁形动物',
  // 纲
  Trilobita: '三叶虫',
  Ammonoidea: '菊石',
  Bivalvia: '双壳类',
  Gastropoda: '腹足类',
  Cephalopoda: '头足类',
  Crinoidea: '海百合',
  Echinoidea: '海胆',
  Anthozoa: '珊瑚',
  Malacostraca: '甲壳类',
  Insecta: '昆虫',
  Reptilia: '爬行类',
  Mammalia: '哺乳类',
  Aves: '鸟类',
  Actinopterygii: '辐鳍鱼类',
  Chondrichthyes: '软骨鱼类',
  Graptolithina: '笔石',
  Ostracoda: '介形虫',
  Rhynchonellata: '小嘴贝腕足类',
  Strophomenata: '扭月贝腕足类',
  Lingulata: '舌形贝腕足类',
  Demospongiae: '寻常海绵',
  Hexactinellida: '六放海绵',
  Calcarea: '钙质海绵',
  Asteroidea: '海星',
  Ophiuroidea: '蛇尾',
  Holothuroidea: '海参',
  Blastoidea: '海蕾',
  Conodonta: '牙形石',
};

// 权威古生物收藏机构 → 中文名
const ORG_ZH = [
  [/natural history museum/i, '伦敦自然历史博物馆'],
  [/smithsonian|national museum of natural history/i, '史密森尼国家自然历史博物馆'],
  [/yale|peabody/i, '耶鲁大学皮博迪自然史博物馆'],
  [/university of texas|jackson school/i, '德克萨斯大学奥斯汀分校杰克逊地球史博物馆'],
  [/university of kansas/i, '堪萨斯大学生物多样性研究所'],
  [/luxembourg/i, '卢森堡国家自然历史博物馆'],
  [/new mexico museum/i, '新墨西哥自然历史与科学博物馆'],
  [/bavarian|staatliche naturwissenschaftliche sammlungen bayerns/i, '巴伐利亚州立自然科学收藏馆'],
  [/naturalis/i, '荷兰自然生物多样性中心'],
  [/university of colorado/i, '科罗拉多大学自然史博物馆'],
  [/burke museum|university of washington/i, '华盛顿大学伯克博物馆'],
  [/university of oregon/i, '俄勒冈大学自然与文化历史博物馆'],
  [/field museum/i, '芝加哥菲尔德自然史博物馆'],
  [/carnegie/i, '卡内基自然史博物馆'],
  [/denver museum/i, '丹佛自然与科学博物馆'],
  [/florida museum/i, '佛罗里达大学自然史博物馆'],
  [/michigan|university of michigan/i, '密歇根大学古生物博物馆'],
  [/cincinnati/i, '辛辛那提自然史与科学博物馆'],
  [/royal tyrrell|tyrrell/i, '加拿大皇家泰瑞尔古生物博物馆'],
  [/senckenberg/i, '法兰克福森肯堡自然研究学会'],
  [/museum f[uü]r naturkunde|berlin/i, '柏林自然史博物馆'],
  [/naturhistorisches museum wien|vienna/i, '维也纳自然史博物馆'],
  [/russian academy|borissiak|komarov/i, '俄罗斯科学院古生物研究所'],
  [/institute of vertebrate paleontology|chinese academy/i, '中国科学院古脊椎动物与古人类研究所'],
];

const ORDER_ZH = {
  Coleoptera: '鞘翅目',
  Decapoda: '十足目',
  Ammonoidea: '菊石目',
  Nautilida: '鹦鹉螺目',
  Belemnitida: '箭石目',
  Rugosa: '皱纹珊瑚目',
  Scleractinia: '石珊瑚目',
  Tabulata: '床板珊瑚目',
  Rhynchonellida: '小嘴贝目',
  Spiriferida: '石燕贝目',
  Productida: '长身贝目',
  Orthida: '正形贝目',
  Strophomenida: '扭月贝目',
  Graptoloidea: '笔石目',
  Dendroidea: '树笔石目',
  Primates: '灵长目',
  Proboscidea: '长鼻目',
  Carnivora: '食肉目',
  Artiodactyla: '偶蹄目',
  Perissodactyla: '奇蹄目',
  Rodentia: '啮齿目',
  Chiroptera: '翼手目',
  Cetacea: '鲸目',
  Sirenia: '海牛目',
  Testudines: '龟鳖目',
  Crocodylia: '鳄目',
  Squamata: '有鳞目',
  Pterosauria: '翼龙目',
  Saurischia: '蜥臀目',
  Ornithischia: '鸟臀目',
  Therapsida: '兽孔目',
  Temnospondyli: '离椎目',
  Ichthyosauria: '鱼龙目',
  Plesiosauria: '蛇颈龙目',
  Ophiuroidea: '蛇尾纲',
  Echinoidea: '海胆纲',
  Asteroidea: '海星纲',
  Holothuroidea: '海参纲',
  Nautiloidea: '鹦鹉螺亚纲',
  Coleoidea: '鞘形亚纲',
};

// 模式标本类型中文名
const TYPE_ZH = {
  Holotype: '正模标本',
  Syntype: '合模标本',
  Paratype: '副模标本',
  Lectotype: '选模标本',
  Neotype: '新模式标本',
  Topotype: '地模标本',
  Cotype: '副模标本',
  Isotype: '等模标本',
  Plastotype: '塑模标本',
  Plastoholotype: '塑型正模',
};

function orgZh(title) {
  for (const [re, zh] of ORG_ZH) if (re.test(title)) return zh;
  return '';
}

function taxonZh(rec) {
  const klass = String(rec.class || '').trim();
  const phylum = String(rec.phylum || '').trim();
  return TAXON_ZH[klass] || TAXON_ZH[phylum] || '';
}

function periodZh(rec) {
  const period = String(rec.earliestPeriodOrLowestSystem || rec.latestPeriodOrHighestSystem || '').trim();
  const era = String(rec.earliestEraOrLowestErathem || '').trim();
  return { period, era, periodZh: PERIOD_ZH[period] || '', eraZh: ERA_ZH[era] || '' };
}

function toCandidate(rec, window) {
  const sci = String(rec.scientificName || '').trim();
  const catalog = String(rec.catalogNumber || '').trim();
  const year = parseYear(rec.year ?? rec.eventDate, 0);
  if (!sci || !catalog || !year) return null;
  if (year < window[0] || year > window[1]) return null;
  const media = pickImage(rec.media);
  if (!media) return null;
  const lic = licenseInfo(rec.license);
  const license = lic.open ? lic.label : media.license;
  if (!license) return null;
  return { rec, sci, catalog, year, media, license };
}

console.log(`Fetching GBIF fossil specimens across ${WINDOWS.length} decade windows (target ${target})...`);

const queues = [];
for (const [wIdx, window] of WINDOWS.entries()) {
  const pool = [];
  for (const offset of [0, 400, 900, 1500].map((o) => (o + offsetBase) % 2000)) {
    const url =
      'https://api.gbif.org/v1/occurrence/search' +
      '?basisOfRecord=FOSSIL_SPECIMEN' +
      '&mediaType=StillImage' +
      `&year=${window[0]},${window[1]}` +
      '&limit=100' +
      `&offset=${offset}`;
    try {
      const data = await fetchJson(url, { headers: { 'User-Agent': UA } });
      for (const rec of data?.results || []) {
        const c = toCandidate(rec, window);
        if (c) pool.push(c);
      }
    } catch (e) {
      console.warn(`  ! window ${window[0]}-${window[1]} offset ${offset}: ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, 200));
    if (pool.length >= 130) break;
  }
  const seenKeys = new Set();
  queues.push(
    seededShuffle(pool, seed * (wIdx + 3)).filter((c) => {
      if (seenKeys.has(c.rec.key)) return false;
      seenKeys.add(c.rec.key);
      return true;
    })
  );
  console.log(`  · ${window[0]}–${window[1]}: ${queues[wIdx].length} candidates`);
}

const items = [];
const usedIds = new Set();
const usedCatalog = new Set();
const usedKeys = new Set();

async function takeBatch(maxCandidates) {
  const picked = [];
  let progressed = true;
  while (picked.length < maxCandidates && progressed) {
    progressed = false;
    for (const q of queues) {
      if (picked.length >= maxCandidates) break;
      const c = q.shift();
      if (!c) continue;
      progressed = true;
      if (usedKeys.has(c.rec.key)) continue;
      const code = String(c.rec.institutionCode || c.rec.collectionCode || 'fossil').toLowerCase();
      const slug = slugify(c.catalog.replace(new RegExp(`^${code}[\\s-]*`, 'i'), '')) || slugify(c.catalog);
      const id = `gbif-paleo-${code}-${slug}`;
      const catalogKey = `${code}:${c.catalog.toUpperCase().replace(/\s+/g, '')}`;
      if (usedIds.has(id) || usedCatalog.has(catalogKey)) continue;
      picked.push(c);
    }
  }
  return picked;
}

let round = 0;
while (items.length < target && round < 20) {
  round++;
  const need = Math.ceil((target - items.length) * 1.5);
  const batch = await takeBatch(need);
  if (batch.length === 0) break;
  console.log(`Round ${round}: validating ${batch.length} candidate images...`);

  const resolved = verify
    ? await mapLimit(batch, 10, async (c) => {
        try {
          return await resolveImage(c.media.url);
        } catch {
          return null;
        }
      })
    : batch.map((c) => c.media.url);

  let added = 0;
  for (let i = 0; i < batch.length; i++) {
    if (items.length >= target) break;
    if (!resolved[i]) continue;
    const c = batch[i];
    const code = String(c.rec.institutionCode || c.rec.collectionCode || 'fossil').toLowerCase();
    const slug = slugify(c.catalog.replace(new RegExp(`^${code}[\\s-]*`, 'i'), '')) || slugify(c.catalog);
    const id = `gbif-paleo-${code}-${slug}`;
    const catalogKey = `${code}:${c.catalog.toUpperCase().replace(/\s+/g, '')}`;
    if (usedIds.has(id) || usedCatalog.has(catalogKey)) continue;

    const instTitle = (await orgTitle(c.rec.publishingOrgKey, fetchJson)) || c.rec.publisher || 'Fossil Collection';
    const instZh = orgZh(instTitle);
    const countryZh = COUNTRY_ZH[c.rec.country] || c.rec.country || '';
    const phylum = String(c.rec.phylum || '').trim();
    const klass = String(c.rec.class || '').trim();
    const tZh = taxonZh(c.rec);
    const p = periodZh(c.rec);
    const formation = String(c.rec.formation || c.rec.group || '').trim();
    const typeStatus = String(c.rec.typeStatus || '').trim();
    const collector = String(c.rec.recordedBy || '').split('|')[0].trim();

    const rank = String(c.rec.taxonRank || '').toUpperCase();
    const orderZh = rank === 'ORDER' ? ORDER_ZH[c.sci] || '' : '';
    const head = [p.periodZh, orderZh || tZh].filter(Boolean).join('·');
    const summaryParts = [`「${c.sci}」的化石标本`];
    let label = '';
    if (klass && TAXON_ZH[klass]) label = `${TAXON_ZH[klass]}（${klass}）`;
    else if (phylum && TAXON_ZH[phylum]) label = `${TAXON_ZH[phylum]}（${phylum}）`;
    else label = [klass, phylum].filter(Boolean).join(' / ');
    if (label) summaryParts.push(`隶属${label}`);
    if (p.periodZh || p.eraZh) {
      const chain = [p.eraZh, p.periodZh].filter(Boolean).join(' / ');
      summaryParts.push(`地质年代 ${chain}${p.period && p.periodZh ? `（${p.period}）` : ''}`);
    }
    if (formation) summaryParts.push(`产出层位 ${formation}`);
    if (countryZh) summaryParts.push(`标本产地 ${countryZh}`);
    if (typeStatus) summaryParts.push(`${TYPE_ZH[typeStatus] || `模式标本（${typeStatus}）`}`);
    if (collector) summaryParts.push(`采集者 ${collector}`);
    summaryParts.push(`采集记录于 ${c.year} 年`);
    summaryParts.push(`现藏于${instZh || instTitle}（馆藏号 ${c.catalog}）`);

    items.push({
      id,
      branch: 'bioscience',
      zone: 'earth-paleontology',
      museumId: `gbif-${code}`,
      provenanceType: 'authoritative',
      year: c.year,
      yearLabel: String(c.year),
      title: {
        zh: head ? `化石·${head}：${c.sci}` : `化石标本：${c.sci}`,
        en: `${c.sci} · ${c.catalog}`,
      },
      subtitle: {
        zh: `${instZh || instTitle} · 化石标本`,
        en: `${instTitle} · Fossil Specimen`,
      },
      institutionName: instTitle,
      accessionNumber: c.catalog,
      mediaLayer: 'native-image',
      image: resolved[i],
      model3d: null,
      embedUrl: null,
      officialPage: `https://www.gbif.org/occurrence/${c.rec.key}`,
      license: c.license,
      summaryZh: summaryParts.join('，') + '。',
      tags: ['GBIF', 'Paleontology', 'Fossil', phylum, p.period, 'Batch-Ingest'].filter(Boolean),
    });

    usedIds.add(id);
    usedCatalog.add(catalogKey);
    usedKeys.add(c.rec.key);
    added++;
  }
  console.log(`  · accepted ${added} → ${items.length}/${target}`);
}

if (items.length === 0) {
  console.error('No items collected — aborting.');
  process.exit(1);
}

writeOutput(outPath, items);
const years = items.map((i) => i.year).sort((a, b) => a - b);
const orgs = new Map();
for (const it of items) orgs.set(it.institutionName, (orgs.get(it.institutionName) || 0) + 1);
console.log(`✓ Wrote ${items.length} fossil records (${years[0]}–${years[years.length - 1]}) -> ${outPath}`);
console.log(`  institutions: ${[...orgs.entries()].map(([n, c]) => `${n} (${c})`).join(' | ')}`);
console.log(`  file size: ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB`);
