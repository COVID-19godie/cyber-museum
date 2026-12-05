import fs from 'node:fs';
import path from 'node:path';

/**
 * Deterministic keyword + era + source classifier for all pluggable zones.
 * Runs at 0 LLM tokens; only items with score < 2 need LLM fallback.
 */
const ZONE_RULES = [
  // Aerospace
  { branch: 'aerospace', zone: 'early-aviation', keywords: ['wright', 'biplane', 'glider', 'propeller', 'airship', 'zeppelin', 'monoplane', 'spirit of st. louis', '航空', '飞机', '滑翔机', '螺旋桨'], yearMax: 1956 },
  { branch: 'aerospace', zone: 'rocketry-apollo', keywords: ['apollo', 'saturn v', 'sputnik', 'gemini', 'mercury', 'lunar module', 'vostok', 'soyuz', 'rocket', '火箭', '阿波罗', '登月', '土星五号'], yearMin: 1940, yearMax: 1980 },
  { branch: 'aerospace', zone: 'deep-space-probes', keywords: ['voyager', 'pioneer', 'cassini', 'juno', 'rover', 'perseverance', 'curiosity', 'viking', 'mariner', 'galileo', 'new horizons', 'probe', 'lander', '探测器', '火星车', '旅行者'] },
  { branch: 'aerospace', zone: 'orbital-observatories', keywords: ['hubble', 'jwst', 'james webb', 'space station', 'iss', 'skylab', 'space shuttle', 'columbia', 'discovery', 'telescope', '望远镜', '空间站', '航天飞机'] },
  { branch: 'aerospace', zone: 'avionics-flight-systems', keywords: ['gyroscope', 'autopilot', 'black box', 'flight recorder', 'altimeter', 'avionics', 'inertial', '航电', '陀螺仪', '黑匣子'] },
  { branch: 'aerospace', zone: 'supersonic-reusable', keywords: ['concorde', 'supersonic', 'sr-71', 'x-1', 'x-15', 'falcon', 'reusable', '超音速', '可回收'] },

  // Computing
  { branch: 'computing', zone: 'ancient-mechanical-calc', keywords: ['abacus', 'antikythera', 'pascaline', 'difference engine', 'analytical engine', 'napier', 'arithmometer', 'curta', '算盘', '算筹', '差分机', '安提凯希拉'] },
  { branch: 'computing', zone: 'ciphers-turing', keywords: ['enigma', 'bombe', 'colossus', 'eniac', 'turing', 'cipher', 'lorenz', '密码机', '图灵'] },
  { branch: 'computing', zone: 'silicon-supercomputing', keywords: ['transistor', 'cray', 'agc', 'apollo guidance', 'mainframe', 'ibm 360', 'vax', 'pdp', 'microprocessor', 'intel 4004', '晶体管', '超算'] },
  { branch: 'computing', zone: 'personal-computing-retro', keywords: ['altair', 'apple ii', 'macintosh', 'xerox alto', 'commodore', 'amiga', 'ibm pc', 'zx spectrum', 'game boy', 'tamagotchi', '个人电脑', '微机'] },
  { branch: 'computing', zone: 'internet-protocols-ai', keywords: ['arpanet', 'imp', 'nextcube', 'tcp/ip', 'ethernet', 'neural', 'perceptron', 'llm', 'ai', '互联网', '万维网'] },
  { branch: 'computing', zone: 'synthesizers-digital-media', keywords: ['moog', 'synthesizer', 'tr-808', 'tr-303', 'theremin', 'midi', 'drum machine', '合成器', '鼓机'] },

  // Instruments
  { branch: 'instruments', zone: 'optics-astronomy', keywords: ['astrolabe', 'armillary', 'microscope', 'refractor', 'orrery', 'prism', 'spectroscope', '星盘', '显微镜', '浑仪'] },
  { branch: 'instruments', zone: 'electromagnetism-nuclear', keywords: ['voltaic', 'faraday', 'leyden', 'geiger', 'cyclotron', 'lhc', 'cern', 'particle', 'accelerator', 'magnet', '法拉第', '对撞机', '盖革'] },
  { branch: 'instruments', zone: 'horology-navigation', keywords: ['chronometer', 'sextant', 'sundial', 'theodolite', 'compass', 'escapement', 'su song', '时计', '六分仪', '日晷', '经纬仪', '罗盘'] },
  { branch: 'instruments', zone: 'chemistry-spectroscopy', keywords: ['alembic', 'retort', 'air pump', 'boyle', 'lavoisier', 'bunsen', 'balance', 'spectrometer', '烧瓶', '天平', '光谱'] },
  { branch: 'instruments', zone: 'quantum-metrology', keywords: ['atomic clock', 'cesium', 'interferometer', 'ligo', 'quantum', '原子钟', '量子'] },

  // Industrial
  { branch: 'industrial', zone: 'print-mechanics-power', keywords: ['gutenberg', 'printing press', 'steam engine', 'watt', 'waterwheel', 'windmill', 'gear', 'loom', '印刷', '蒸汽机', '织机', '指南车', '记里鼓车'] },
  { branch: 'industrial', zone: 'telegraph-wireless', keywords: ['telegraph', 'morse', 'telephone', 'bell', 'marconi', 'radio', 'spark gap', '电报', '电话', '无线电'] },
  { branch: 'industrial', zone: 'rail-maritime-transport', keywords: ['locomotive', 'railway', 'steamship', 'paddle', 'bridge', 'tunnel', '机车', '火车', '轮船'] },
  { branch: 'industrial', zone: 'materials-metallurgy', keywords: ['bronze', 'porcelain', 'ceramic', 'kiln', 'bessemer', 'crucible', 'alloy', '青铜', '瓷器', '冶金'] },
  { branch: 'industrial', zone: 'photography-cinema', keywords: ['daguerreotype', 'camera', 'leica', 'kodak', 'lumiere', 'projector', 'zoetrope', '相机', '摄影', '放映机'] },
  { branch: 'industrial', zone: 'robotics-automation', keywords: ['automaton', 'jacquard', 'cnc', 'robot', 'manipulator', 'puma', '自动人偶', '提花机', '机器人'] },

  // Bioscience
  { branch: 'bioscience', zone: 'earth-paleontology', keywords: ['fossil', 'trilobite', 'archaeopteryx', 'seismoscope', 'alvin', 'submersible', 'meteorite', '化石', '地动仪', '潜器'] },
  { branch: 'bioscience', zone: 'medical-genetics', keywords: ['pasteur', 'x-ray', 'roentgen', 'dna', 'photo 51', 'mri', 'vaccine', 'stethoscope', 'x射线', '基因', '听诊器'] },
  { branch: 'bioscience', zone: 'botany-natural-history', keywords: ['herbarium', 'botanical', 'darwin', 'specimen', 'flora', 'seed', '植物标本', '本草'] },
  { branch: 'bioscience', zone: 'surgical-pharmacology', keywords: ['surgical', 'scalpel', 'forceps', 'penicillin', 'apothecary', '外科', '青霉素', '药房'] },
  { branch: 'bioscience', zone: 'neuroscience-imaging', keywords: ['cajal', 'golgi', 'eeg', 'electroencephalograph', 'patch clamp', 'fmri', 'neuron', '脑电', '神经'] },
];

export function loadValidZoneSet(zonesDir = 'zones') {
  const valid = new Set();
  if (!fs.existsSync(zonesDir)) return valid;
  for (const branch of fs.readdirSync(zonesDir)) {
    const bDir = path.join(zonesDir, branch);
    if (!fs.statSync(bDir).isDirectory()) continue;
    for (const zone of fs.readdirSync(bDir)) {
      if (fs.existsSync(path.join(bDir, zone, 'zone.json'))) {
        valid.add(`${branch}/${zone}`);
      }
    }
  }
  return valid;
}

export function classifyExhibit(item) {
  const haystack = [
    item.title?.en,
    item.title?.zh,
    item.subtitle?.en,
    item.subtitle?.zh,
    item.summaryZh,
    item.summary?.zh,
    item.summary?.en,
    ...(item.tags || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  let best = null;
  for (const rule of ZONE_RULES) {
    let score = 0;
    const matched = [];
    for (const kw of rule.keywords) {
      if (haystack.includes(kw)) {
        score += kw.includes(' ') ? 2 : 1;
        matched.push(kw);
      }
    }
    if (score > 0 && typeof item.year === 'number') {
      if (rule.yearMin && item.year < rule.yearMin) score -= 1;
      if (rule.yearMax && item.year > rule.yearMax) score -= 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = {
        branch: rule.branch,
        zone: rule.zone,
        score,
        matched,
      };
    }
  }

  if (!best) {
    return {
      branch: item.branch || 'instruments',
      zone: item.zone || 'optics-astronomy',
      confidence: 'low',
      score: 0,
      matched: [],
    };
  }

  return {
    branch: best.branch,
    zone: best.zone,
    confidence: best.score >= 3 ? 'high' : best.score >= 2 ? 'medium' : 'low',
    score: best.score,
    matched: best.matched,
  };
}
