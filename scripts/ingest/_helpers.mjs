import fs from 'node:fs';
import path from 'node:path';
import { loadValidZoneSet, sanitizeArchiveItem } from '../lib/classifier.mjs';

export function slugify(str, maxLen = 56) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
}

export function parseYear(val, fallback = 1900) {
  if (typeof val === 'number' && Number.isFinite(val)) return Math.round(val);
  const s = String(val || '');
  const m = s.match(/\b(1[0-9]{3}|20[0-2][0-9]|[5-9][0-9]{2})\b/);
  if (m) return parseInt(m[1], 10);
  const bc = s.match(/(\d{1,4})\s*(?:BCE|BC|B\.C\.)/i);
  if (bc) return -parseInt(bc[1], 10);
  return fallback;
}

export const BRANCH_META = {
  computing: { labelZh: '计算与信息技术', tag: 'Computing', archivePrefix: '计算档案' },
  aerospace: { labelZh: '航空航天', tag: 'Aerospace', archivePrefix: '航空航天档案' },
  industrial: { labelZh: '工业动力与机械', tag: 'Industrial', archivePrefix: '工业动力档案' },
  instruments: { labelZh: '精密科学仪器', tag: 'Instruments', archivePrefix: '科学仪器档案' },
  bioscience: { labelZh: '生命科学与博物', tag: 'Bioscience', archivePrefix: '生命科学档案' },
  algorithms: { labelZh: '数学与算法演进', tag: 'Algorithms', archivePrefix: '算法演进档案' },
  physics: { labelZh: '物理学定律与实验', tag: 'Physics', archivePrefix: '物理档案' },
};

export function getBranchMeta(branch) {
  return (
    BRANCH_META[branch] || {
      labelZh: '科学技术',
      tag: 'Science',
      archivePrefix: '科技馆藏档案',
    }
  );
}

const TERM_ZH = [
  [/apollo/i, '阿波罗计划'],
  [/saturn\s*v|saturn/i, '土星火箭'],
  [/lunar\s*module|lander/i, '登月舱'],
  [/command\s*(?:and\s*service)?\s*module/i, '指令服务舱'],
  [/rocket|booster|thruster|engine/i, '火箭推进器'],
  [/spacesuit|helmet|glove/i, '航天服装备'],
  [/spacecraft|capsule|probe|satellite/i, '航天器'],
  [/abacus/i, '算盘'],
  [/slide\s*rule/i, '计算尺'],
  [/calculat(?:or|ing)|arithmometer|comptometer/i, '机械计算器'],
  [/difference\s*engine|analytical\s*engine/i, '差分机/分析机'],
  [/computer|mainframe|microprocessor/i, '早期计算机'],
  [/astrolabe|armillary/i, '星盘/浑仪'],
  [/sundial|chronometer|clock/i, '计时仪器'],
  [/microscope/i, '显微镜'],
  [/x-?ray|radiograph|roentgen/i, 'X射线影像'],
  [/stethoscope/i, '听诊器'],
  [/syringe|scalpel|forceps|surgical/i, '外科医疗器械'],
  [/dna|genetics|chromosome/i, '遗传学档案'],
  [/vaccine|bacteria|microb|penicillin/i, '微生物与疫苗'],
  [/bronze/i, '青铜冶金器物'],
  [/porcelain|ceramic|pottery|stoneware|earthenware|vase|jar|bowl/i, '陶瓷工艺器物'],
  [/iron|steel|brass|copper|gold|silver|metalwork|alloy/i, '古代金属工艺'],
  [/telescope/i, '望远镜'],
  [/steam\s*engine|locomotive/i, '蒸汽动力机械'],
  [/spectromet|spectroscop/i, '光谱分析仪器'],
  [/bunsen\s*burner/i, '本生灯'],
  [/alembic|distill/i, '蒸馏器皿'],
  [/chromatograph/i, '色谱分析仪'],
  [/ph\s*meter/i, '酸度计'],
  [/baromet|barograph/i, '气压计'],
  [/calorimet/i, '量热器'],
  [/synthesizer/i, '电子合成器'],
  [/gramophone|phonograph/i, '留声机'],
  [/oscilloscope|cathode\s*ray/i, '示波器/阴极射线管'],
  [/microphone/i, '麦克风'],
  [/amplifier/i, '音频放大器'],
  [/gyroscope/i, '陀螺仪'],
  [/sextant/i, '六分仪'],
  [/compass/i, '罗盘/航向仪'],
  [/altimeter/i, '高度表'],
  [/radar/i, '雷达系统'],
  [/anemometer/i, '风速计'],
];

export function toTitleZh(enTitle, fallbackPrefix = '数字馆藏') {
  const clean = String(enTitle || '').trim();
  if (!clean) return fallbackPrefix;
  for (const [re, label] of TERM_ZH) {
    if (re.test(clean)) {
      return `${label}：${clean}`;
    }
  }
  return `${fallbackPrefix}：${clean}`;
}

export async function fetchJson(url, options = {}, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} for ${url}`);
        err.status = res.status;
        throw err;
      }
      return await res.json();
    } catch (e) {
      if (i === retries || e.status === 403 || e.status === 404 || e.status === 410 || e.status === 429) {
        throw e;
      }
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
}

export function sanitizeIngestItems(items, validZones = loadValidZoneSet('zones')) {
  if (!Array.isArray(items)) return [];
  const kept = [];
  let filtered = 0;
  for (const raw of items) {
    const res = sanitizeArchiveItem(raw, validZones);
    if (!res.keep) {
      filtered++;
      continue;
    }
    kept.push(res.item);
  }
  if (filtered > 0) {
    console.log(`  ↳ Filtered ${filtered} off-topic items via sanitizeArchiveItem`);
  }
  return kept;
}

export { sanitizeArchiveItem };

export function writeOutput(outPath, items, dryRun = false) {
  const sanitized = sanitizeIngestItems(items);
  if (dryRun) {
    console.log(`[dry-run] Would write ${sanitized.length} items -> ${outPath}`);
    return;
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(sanitized, null, 2));
}

export function parseCliArgs(argv, defaults = {}) {
  const getFlag = (name) => {
    const idx = argv.indexOf(name);
    return idx !== -1 && idx + 1 < argv.length && !argv[idx + 1].startsWith('--') ? argv[idx + 1] : undefined;
  };
  const limitRaw = getFlag('--limit');
  return {
    out: getFlag('--out') ?? defaults.out,
    limit: limitRaw !== undefined ? parseInt(limitRaw, 10) : defaults.limit,
    query: getFlag('--query') ?? defaults.query,
    mode: getFlag('--mode') ?? defaults.mode,
    branch: getFlag('--branch') ?? defaults.branch,
    zone: getFlag('--zone') ?? defaults.zone,
    dryRun: argv.includes('--dry-run'),
  };
}

export async function loadKnownDedupIds(
  remoteUrl = 'https://covid-19godie.github.io/cyber-museum/data/dedup-index.json'
) {
  const knownIds = new Set();
  const knownPages = new Set();
  const ingest = (idx) => {
    const idList = Array.isArray(idx?.ids) ? idx.ids : Object.keys(idx?.ids || {});
    for (const id of idList) knownIds.add(id);
    const pageList = Array.isArray(idx?.officialPages)
      ? idx.officialPages
      : Object.keys(idx?.urls || {});
    for (const url of pageList) {
      const lower = String(url).toLowerCase();
      knownPages.add(lower);
      if (!lower.startsWith('http')) {
        knownPages.add(`https://${lower}`);
        knownPages.add(`https://www.${lower}`);
      }
    }
  };
  try {
    if (fs.existsSync('public/data/dedup-index.json')) {
      ingest(JSON.parse(fs.readFileSync('public/data/dedup-index.json', 'utf8')));
      return { knownIds, knownPages };
    }
  } catch {
    // Fallback to remote dedup index
  }
  try {
    const remote = await fetchJson(remoteUrl, { headers: { 'User-Agent': 'CyberMuseumIngest/1.0' } }, 0);
    ingest(remote);
  } catch {
    // Offline or first run: proceed without pre-filter
  }
  return { knownIds, knownPages };
}
