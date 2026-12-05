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
 * GBIF Herbarium Ingest — 本草图谱、植物标本与博物学（bioscience / botany-natural-history）
 *
 * 数据源：GBIF 全球生物多样性信息网络开放 occurrence API（无需 API Key，CC0 / CC BY）
 * 目标：按 1800–1990 年代分层抽样，抓取全球权威植物标本馆带高清标本纸影像的
 *       PRESERVED_SPECIMEN 记录，产出符合 ingest/*.json 契约的候选展品。
 *
 * Usage:
 *   node scripts/ingest/gbif-herbaria.mjs --out ingest/gbif-herbaria.raw.json --target 500
 */

const args = process.argv.slice(2);
const argValue = (name, fallback) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const outPath = argValue('--out', 'ingest/gbif-herbaria.raw.json');
const target = Number(argValue('--target', 500));
const verify = !args.includes('--no-verify');

// 1800–1990，每 10 年一个收藏窗口，保证标本覆盖博物学的百年演进
const WINDOWS = [];
for (let y = 1800; y < 1990; y += 10) WINDOWS.push([y, y + 10]);

// 常见植物科中文名，用于生成可读的中文展品标题
const FAMILY_ZH = {
  Rosaceae: '蔷薇科',
  Asteraceae: '菊科',
  Compositae: '菊科',
  Fabaceae: '豆科',
  Leguminosae: '豆科',
  Poaceae: '禾本科',
  Gramineae: '禾本科',
  Orchidaceae: '兰科',
  Arecaceae: '棕榈科',
  Palmae: '棕榈科',
  Euphorbiaceae: '大戟科',
  Moraceae: '桑科',
  Rubiaceae: '茜草科',
  Lamiaceae: '唇形科',
  Labiatae: '唇形科',
  Apocynaceae: '夹竹桃科',
  Asclepiadaceae: '萝藦科',
  Malvaceae: '锦葵科',
  Solanaceae: '茄科',
  Brassicaceae: '十字花科',
  Cruciferae: '十字花科',
  Cyperaceae: '莎草科',
  Myrtaceae: '桃金娘科',
  Melastomataceae: '野牡丹科',
  Meliaceae: '楝科',
  Annonaceae: '番荔枝科',
  Lauraceae: '樟科',
  Piperaceae: '胡椒科',
  Araceae: '天南星科',
  Zingiberaceae: '姜科',
  Verbenaceae: '马鞭草科',
  Acanthaceae: '爵床科',
  Gesneriaceae: '苦苣苔科',
  Ericaceae: '杜鹃花科',
  Fagaceae: '壳斗科',
  Salicaceae: '杨柳科',
  Betulaceae: '桦木科',
  Ulmaceae: '榆科',
  Polygonaceae: '蓼科',
  Ranunculaceae: '毛茛科',
  Apiaceae: '伞形科',
  Umbelliferae: '伞形科',
  Campanulaceae: '桔梗科',
  Boraginaceae: '紫草科',
  Scrophulariaceae: '玄参科',
  Bignoniaceae: '紫葳科',
  Sapotaceae: '山榄科',
  Ebenaceae: '柿科',
  Sapindaceae: '无患子科',
  Rutaceae: '芸香科',
  Anacardiaceae: '漆树科',
  Myristicaceae: '肉豆蔻科',
  Dipterocarpaceae: '龙脑香科',
  Clusiaceae: '藤黄科',
  Guttiferae: '藤黄科',
  Malpighiaceae: '金虎尾科',
  Burseraceae: '橄榄科',
  Combretaceae: '使君子科',
  Lecythidaceae: '玉蕊科',
  Passifloraceae: '西番莲科',
  Vitaceae: '葡萄科',
  Cucurbitaceae: '葫芦科',
  Convolvulaceae: '旋花科',
  Amaranthaceae: '苋科',
  Caryophyllaceae: '石竹科',
  Plantaginaceae: '车前科',
  Crassulaceae: '景天科',
  Primulaceae: '报春花科',
  Gentianaceae: '龙胆科',
  Polemoniaceae: '花荵科',
  Onagraceae: '柳叶菜科',
  Proteaceae: '山龙眼科',
  Thymelaeaceae: '瑞香科',
  Santalaceae: '檀香科',
  Loranthaceae: '桑寄生科',
  Oleaceae: '木犀科',
  Aquifoliaceae: '冬青科',
  Celastraceae: '卫矛科',
  Rhamnaceae: '鼠李科',
  Violaceae: '堇菜科',
  Oxalidaceae: '酢浆草科',
  Geraniaceae: '牻牛儿苗科',
  Zamiaceae: '泽米科',
  Polypodiaceae: '水龙骨科',
  Dryopteridaceae: '鳞毛蕨科',
  Aspleniaceae: '铁角蕨科',
  Lycopodiaceae: '石松科',
  Selaginellaceae: '卷柏科',
  Sphagnaceae: '泥炭藓科',
  Pottiaceae: '丛藓科',
  Marchantiaceae: '地钱科',
  Symplocaceae: '山矾科',
  Styracaceae: '安息香科',
  Loganiaceae: '马钱科',
  Menispermaceae: '防己科',
  Magnoliaceae: '木兰科',
  Winteraceae: '林仙科',
  Aristolochiaceae: '马兜铃科',
  Nyctaginaceae: '紫茉莉科',
  Phytolaccaceae: '商陆科',
  Portulacaceae: '马齿苋科',
  Molluginaceae: '粟米草科',
  Amaryllidaceae: '石蒜科',
  Iridaceae: '鸢尾科',
  Liliaceae: '百合科',
  Asparagaceae: '天门冬科',
  Commelinaceae: '鸭跖草科',
  Eriocaulaceae: '谷精草科',
  Xyridaceae: '黄眼草科',
  Bromeliaceae: '凤梨科',
  Musaceae: '芭蕉科',
  Cannaceae: '美人蕉科',
  Marantaceae: '竹芋科',
  Typhaceae: '香蒲科',
  Juncaceae: '灯心草科',
  Connaraceae: '牛栓藤科',
  Icacinaceae: '茶茱萸科',
  Dilleniaceae: '五桠果科',
  Ochnaceae: '金莲木科',
  Theaceae: '山茶科',
  Actinidiaceae: '猕猴桃科',
  Pittosporaceae: '海桐花科',
  Cunoniaceae: '火把树科',
  Escalloniaceae: '南鼠刺科',
  Hydrangeaceae: '绣球花科',
  Loasaceae: '刺莲花科',
  Begoniaceae: '秋海棠科',
  Balsaminaceae: '凤仙花科',
  Orobanchaceae: '列当科',
  Lentibulariaceae: '狸藻科',
  Nepenthaceae: '猪笼草科',
  Droseraceae: '茅膏菜科',
  Cactaceae: '仙人掌科',
  Agavaceae: '龙舌兰科',
  Hypoxidaceae: '仙茅科',
  Dioscoreaceae: '薯蓣科',
  Smilacaceae: '菝葜科',
  Velloziaceae: '蜡烛果科',
};

// 权威标本馆机构名 → 中文名
const ORG_ZH = [
  [/royal botanic gardens,? kew|^kew$/i, '英国皇家植物园邱园'],
  [/smithsonian|national museum of natural history/i, '史密森尼国家自然历史博物馆·美国国家植物标本馆'],
  [/missouri botanical garden/i, '密苏里植物园'],
  [/harvard/i, '哈佛大学植物标本馆'],
  [/new york botanical garden/i, '纽约植物园'],
  [/natural history museum/i, '伦敦自然历史博物馆'],
  [/museum national d'?histoire naturelle|mnhn/i, '巴黎法国国家自然历史博物馆'],
  [/field museum/i, '芝加哥菲尔德自然史博物馆'],
  [/naturalis/i, '荷兰自然生物多样性中心'],
  [/royal botanic garden edinburgh/i, '爱丁堡皇家植物园'],
  [/conservatoire et jardin botaniques/i, '日内瓦植物园'],
  [/botanical museum berlin|botanischer garten|freie universit[äa]t berlin/i, '柏林植物园与植物博物馆'],
  [/university of aarhus|aarhus/i, '丹麦奥胡斯大学标本馆'],
  [/fairchild/i, '美国费尔柴尔德热带植物园'],
  [/california academy of sciences/i, '美国加州科学院'],
  [/university of kansas/i, '堪萨斯大学生物多样性研究所'],
  [/universit[ée] laval/i, '加拿大拉瓦尔大学标本馆'],
  [/staatliche naturwissenschaftliche sammlungen bayerns|bavarian state/i, '巴伐利亚州立自然科学收藏馆'],
  [/academy of natural sciences/i, '美国德雷塞尔自然科学院'],
  [/vermont/i, '佛蒙特大学普林格尔标本馆'],
  [/lomonosov|moscow state university/i, '莫斯科国立罗蒙诺索夫大学'],
  [/kunming institute of botany|kunming/i, '中国科学院昆明植物研究所'],
  [/institute of botany|chinese academy of sciences/i, '中国科学院植物研究所'],
  [/university of tokyo/i, '东京大学综合研究博物馆'],
  [/kyoto university/i, '京都大学植物标本馆'],
  [/komarov|russian academy/i, '俄罗斯科马罗夫植物研究所'],
  [/naturhistorisches museum wien|vienna/i, '维也纳自然史博物馆'],
  [/real jard[ií]n bot[aá]nico|madrid/i, '马德里皇家植物园'],
  [/institut bot[aà]nic de barcelona|barcelona/i, '巴塞罗那植物研究所'],
  [/university of copenhagen|natural history museum of denmark/i, '哥本哈根丹麦自然史博物馆'],
  [/swedish museum of natural history|naturhistoriska riksmuseet/i, '斯德哥尔摩瑞典自然史博物馆'],
  [/university of oslo/i, '奥斯陆大学自然史博物馆'],
  [/university of helsinki/i, '赫尔辛基大学植物博物馆'],
  [/warsaw|polish academy/i, '华沙波兰科学院植物标本馆'],
  [/national museum in prague|prague/i, '布拉格国家博物馆'],
  [/hungarian natural history museum|budapest/i, '布达佩斯匈牙利自然史博物馆'],
  [/university of graz/i, '格拉茨大学植物标本馆'],
  [/lund|university of gothenburg/i, '瑞典隆德大学植物标本馆'],
  [/meise|national botanic garden of belgium/i, '比利时梅瑟国家植物园'],
  [/university of leiden/i, '莱顿大学植物标本馆'],
  [/university of amsterdam/i, '阿姆斯特丹大学植物标本馆'],
  [/utrecht/i, '乌得勒支大学植物标本馆'],
  [/wageningen/i, '瓦赫宁根大学植物标本馆'],
  [/australian national herbarium|csiro/i, '澳大利亚国家植物标本馆'],
  [/royal botanic gardens/i, '澳大利亚皇家植物园'],
  [/new south wales|sydney/i, '悉尼新南威尔士州立植物标本馆'],
  [/queensland/i, '昆士兰植物标本馆'],
];

function orgZh(title) {
  for (const [re, zh] of ORG_ZH) if (re.test(title)) return zh;
  return '';
}

// 确定性洗牌，保证每次运行结果可复现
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

console.log(`Fetching GBIF herbarium sheets across ${WINDOWS.length} decade windows (target ${target})...`);

const queues = [];
for (const [wIdx, window] of WINDOWS.entries()) {
  const pool = [];
  for (const offset of [0, 400, 900, 1500]) {
    const url =
      'https://api.gbif.org/v1/occurrence/search' +
      '?basisOfRecord=PRESERVED_SPECIMEN' +
      '&kingdomKey=6' +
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
    seededShuffle(pool, 7919 * (wIdx + 1)).filter((c) => {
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
      const code = String(c.rec.institutionCode || 'herb').toLowerCase();
      const slug = slugify(c.catalog.replace(new RegExp(`^${code}[\\s-]*`, 'i'), '')) || slugify(c.catalog);
      const id = `gbif-${code}-${slug}`;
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
    const code = String(c.rec.institutionCode || 'herb').toLowerCase();
    const slug = slugify(c.catalog.replace(new RegExp(`^${code}[\\s-]*`, 'i'), '')) || slugify(c.catalog);
    const id = `gbif-${code}-${slug}`;
    const catalogKey = `${code}:${c.catalog.toUpperCase().replace(/\s+/g, '')}`;
    if (usedIds.has(id) || usedCatalog.has(catalogKey)) continue;

    const instTitle = (await orgTitle(c.rec.publishingOrgKey, fetchJson)) || c.rec.publisher || 'Herbarium';
    const instZh = orgZh(instTitle);
    const countryZh = COUNTRY_ZH[c.rec.country] || c.rec.country || '';
    const family = c.rec.family || '';
    const famZh = FAMILY_ZH[family] || '';
    const collector = String(c.rec.recordedBy || '').split('|')[0].trim();

    const summaryParts = [`「${c.sci}」的压制植物标本纸`];
    if (family) summaryParts.push(famZh ? `隶属${famZh}（${family}）` : `隶属 ${family} 科`);
    if (countryZh) summaryParts.push(`采自${countryZh}`);
    if (collector) summaryParts.push(`采集者 ${collector}`);
    summaryParts.push(`${c.year} 年采集`);
    summaryParts.push(`现藏于${instZh || instTitle}（馆藏号 ${c.catalog}）`);

    items.push({
      id,
      branch: 'bioscience',
      zone: 'botany-natural-history',
      museumId: `gbif-${code}`,
      provenanceType: 'authoritative',
      year: c.year,
      yearLabel: String(c.year),
      title: {
        zh: famZh ? `植物标本·${famZh}：${c.sci}` : `植物标本：${c.sci}`,
        en: `${c.sci} · ${c.catalog}`,
      },
      subtitle: {
        zh: `${instZh || instTitle} · 植物标本纸`,
        en: `${instTitle} · Herbarium Sheet`,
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
      tags: ['GBIF', 'Herbarium', 'Botany', family, 'Batch-Ingest'].filter(Boolean),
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
console.log(`✓ Wrote ${items.length} herbarium records (${years[0]}–${years[years.length - 1]}) -> ${outPath}`);
console.log(`  institutions: ${[...orgs.entries()].map(([n, c]) => `${n} (${c})`).join(' | ')}`);
console.log(`  file size: ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB`);
