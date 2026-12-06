import fs from 'node:fs';
import path from 'node:path';

/**
 * Deterministic keyword + era + word-boundary classifier for all pluggable zones.
 * Runs at 0 LLM tokens; only items with score < 2 need LLM fallback.
 */

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isAscii(str) {
  return /^[\x00-\x7F]+$/.test(str);
}

function compileKeywordMatcher(kw) {
  const lower = kw.toLowerCase();
  if (isAscii(lower)) {
    const re = new RegExp(`(?<![a-z0-9])${escapeRegExp(lower)}(?![a-z0-9])`, 'i');
    return (text) => re.test(text);
  }
  return (text) => text.includes(lower);
}

const RAW_ZONE_RULES = [
  // Aerospace
  {
    branch: 'aerospace',
    zone: 'early-aviation',
    keywords: [
      'wright brothers', 'wright flyer', 'biplane', 'glider', 'propeller',
      'airship', 'zeppelin', 'monoplane', 'spirit of st. louis', 'aerodrome',
      'aviation', 'aircraft', 'aeroplane', 'airplane', 'hot air balloon',
      '航空', '飞机', '滑翔机', '螺旋桨', '飞艇',
    ],
    yearMax: 1956,
  },
  {
    branch: 'aerospace',
    zone: 'rocketry-apollo',
    keywords: [
      'apollo', 'saturn v', 'sputnik', 'gemini', 'project mercury', 'mercury capsule',
      'lunar module', 'command module', 'vostok', 'soyuz', 'rocket', 'spacecraft',
      'launch vehicle', '火箭', '阿波罗', '登月', '土星五号',
    ],
    yearMin: 1940,
    yearMax: 1985,
  },
  {
    branch: 'aerospace',
    zone: 'deep-space-probes',
    keywords: [
      'voyager', 'pioneer', 'cassini', 'juno', 'mars rover', 'rover',
      'perseverance', 'curiosity', 'viking', 'mariner', 'galileo',
      'new horizons', 'space probe', 'lander', '探测器', '火星车', '旅行者',
    ],
  },
  {
    branch: 'aerospace',
    zone: 'orbital-observatories',
    keywords: [
      'hubble', 'jwst', 'james webb', 'space station', 'skylab',
      'space shuttle', 'columbia', 'discovery', 'space telescope',
      'satellite dish', 'radio telescope', '望远镜', '空间站', '航天飞机',
    ],
  },
  {
    branch: 'aerospace',
    zone: 'avionics-flight-systems',
    keywords: [
      'gyroscope', 'autopilot', 'black box', 'flight recorder', 'altimeter',
      'avionics', 'inertial navigation', 'artificial horizon', '航电', '陀螺仪', '黑匣子',
    ],
  },
  {
    branch: 'aerospace',
    zone: 'supersonic-reusable',
    keywords: [
      'concorde', 'supersonic', 'sr-71', 'x-1', 'x-15', 'falcon 9',
      'reusable rocket', '超音速', '可回收',
    ],
  },

  // Computing
  {
    branch: 'computing',
    zone: 'ancient-mechanical-calc',
    keywords: [
      'abacus', 'antikythera', 'pascaline', 'difference engine',
      'analytical engine', 'napier', 'arithmometer', 'curta', 'slide rule',
      'calculating machine', 'mechanical calculator',
      '算盘', '算筹', '差分机', '安提凯希拉', '计算尺',
    ],
  },
  {
    branch: 'computing',
    zone: 'ciphers-turing',
    keywords: [
      'enigma', 'bombe', 'colossus', 'eniac', 'turing', 'cipher',
      'lorenz', 'cryptograph', '密码机', '图灵',
    ],
  },
  {
    branch: 'computing',
    zone: 'silicon-supercomputing',
    keywords: [
      'transistor', 'cray', 'apollo guidance', 'mainframe', 'ibm 360',
      'vax', 'pdp-8', 'pdp-11', 'microprocessor', 'intel 4004',
      'integrated circuit', 'supercomputer', '晶体管', '超算', '集成电路',
    ],
  },
  {
    branch: 'computing',
    zone: 'personal-computing-retro',
    keywords: [
      'altair', 'apple ii', 'macintosh', 'xerox alto', 'commodore', 'amiga',
      'ibm pc', 'zx spectrum', 'game boy', 'tamagotchi', 'microcomputer',
      'personal computer', 'home computer', 'portable computer', 'video game',
      'bbc micro', 'sinclair', 'amstrad', 'atari', '个人电脑', '微机',
    ],
  },
  {
    branch: 'computing',
    zone: 'internet-protocols-ai',
    keywords: [
      'arpanet', 'nextcube', 'next computer', 'tcp/ip', 'ethernet',
      'neural network', 'artificial intelligence', 'machine learning',
      'deep learning', 'perceptron', 'large language model', 'chatgpt',
      'world wide web', 'world-wide web', 'http', 'http/3', 'packet switching',
      'quic protocol', 'ietf quic',
      'prolog language', 'prolog programming', 'logic programming', 'alain colmerauer',
      'bluetooth', 'bluetooth sig', 'bluetooth low energy',
      'open source', 'linux', 'gnu/linux', 'gnu project', 'compiler', 'internet', 'router',
      'modem', 'usenet', 'ip address', 'ipv4', 'ipv6', 'minitel',
      'network address translation', 'mac filtering', 'internet protocol',
      '互联网', '万维网', '人工智能', '机器学习', '神经网络',
    ],
  },
  {
    branch: 'computing',
    zone: 'synthesizers-digital-media',
    keywords: [
      'moog', 'synthesizer', 'tr-808', 'tr-303', 'theremin', 'midi',
      'drum machine', 'compact disc', 'mp3', '合成器', '鼓机',
    ],
  },

  // Instruments
  {
    branch: 'instruments',
    zone: 'optics-astronomy',
    keywords: [
      'astrolabe', 'armillary', 'microscope', 'refractor', 'orrery',
      'prism', 'spectroscope', 'telescope', 'planetarium', 'celestial globe',
      '星盘', '显微镜', '浑仪', '天球仪',
    ],
  },
  {
    branch: 'instruments',
    zone: 'electromagnetism-nuclear',
    keywords: [
      'voltaic', 'faraday', 'leyden', 'geiger', 'cyclotron', 'lhc', 'cern',
      'particle accelerator', 'electromagnet', 'oscillator', 'galvanometer',
      'cathode ray', 'transformer', 'fuel cell', '法拉第', '对撞机', '盖革',
    ],
  },
  {
    branch: 'instruments',
    zone: 'horology-navigation',
    keywords: [
      'chronometer', 'sextant', 'sundial', 'theodolite', 'compass',
      'escapement', 'su song', 'world clock', 'water clock', 'pocket watch',
      'wristwatch', 'pendulum clock', '时计', '六分仪', '日晷', '经纬仪', '罗盘',
    ],
  },
  {
    branch: 'instruments',
    zone: 'chemistry-spectroscopy',
    keywords: [
      'alembic', 'retort', 'air pump', 'boyle', 'lavoisier', 'bunsen',
      'analytical balance', 'spectrometer', 'flask', 'three-necked flask',
      'round bottomed flask', 'tube adaptor', 'distillation', 'crucible',
      '烧瓶', '天平', '光谱', '蒸馏',
    ],
  },
  {
    branch: 'instruments',
    zone: 'quantum-metrology',
    keywords: [
      'atomic clock', 'cesium', 'interferometer', 'ligo', 'quantum',
      'laser', '原子钟', '量子', '干涉仪',
    ],
  },

  // Industrial
  {
    branch: 'industrial',
    zone: 'print-mechanics-power',
    keywords: [
      'gutenberg', 'printing press', 'offset press', 'steam engine',
      'watt', 'waterwheel', 'windmill', 'gear', 'jacquard loom', 'power loom',
      'typewriter', 'linotype', '印刷', '蒸汽机', '织机', '指南车', '记里鼓车',
    ],
  },
  {
    branch: 'industrial',
    zone: 'telegraph-wireless',
    keywords: [
      'telegraph', 'morse', 'telephone', 'desk telephone', 'corded telephone',
      'mobile phone', 'cell phone', 'smartphone', 'phone', 'pager', 'marconi',
      'radio receiver', 'radio transmitter', 'spark gap', 'teleprinter',
      'teletype', 'wap', 'gprs', 'etacs', 'telephone exchange',
      '电报', '电话', '无线电', '电传',
    ],
  },
  {
    branch: 'industrial',
    zone: 'rail-maritime-transport',
    keywords: [
      'locomotive', 'railway', 'railways', 'british railways', 'railway network', 'rail network',
      'tube network', 'london underground', 'metro network', 'subway',
      'steamship', 'paddle steamer', 'ship construction',
      'anchor', 'propeller shaft', 'railway bridge', 'tunnel',
      '机车', '火车', '轮船', '铁路',
    ],
  },
  {
    branch: 'industrial',
    zone: 'materials-metallurgy',
    keywords: [
      'bronze', 'porcelain', 'ceramic', 'kiln', 'bessemer', 'alloy',
      'smelting', 'bronze mortar', 'stoneware', 'celadon', 'enamelware',
      '青铜', '瓷器', '冶金', '陶瓷',
    ],
  },
  {
    branch: 'industrial',
    zone: 'photography-cinema',
    keywords: [
      'daguerreotype', 'camera', 'digital camera', 'leica', 'kodak',
      'lumiere', 'projector', 'zoetrope', 'wide-angle lens', 'wide angle lens',
      'rectilinear lens', 'magic lantern', 'stereoscope', 'calotype',
      '相机', '摄影', '放映机', '达盖尔',
    ],
  },
  {
    branch: 'industrial',
    zone: 'robotics-automation',
    keywords: [
      'automaton', 'jacquard', 'cnc', 'cnc router', 'cnc machine', 'milling machine',
      'robot', 'manipulator', 'puma',
      '自动人偶', '提花机', '机器人',
    ],
  },

  // Bioscience
  {
    branch: 'bioscience',
    zone: 'earth-paleontology',
    keywords: [
      'fossil', 'trilobite', 'archaeopteryx', 'seismoscope', 'alvin',
      'submersible', 'meteorite', 'ammonite', 'dinosaur',
      '化石', '地动仪', '潜器', '陨石',
    ],
  },
  {
    branch: 'bioscience',
    zone: 'medical-genetics',
    keywords: [
      'pasteur', 'x-ray', 'roentgen', 'dna', 'photo 51', 'mri',
      'vaccine', 'stethoscope', 'petri dish', 'x射线', '基因', '听诊器', '疫苗',
    ],
  },
  {
    branch: 'bioscience',
    zone: 'botany-natural-history',
    keywords: [
      'herbarium', 'botanical', 'darwin', 'specimen jar', 'flora',
      'acorn', 'acorns', 'seed', 'seeds', '植物标本', '本草',
    ],
  },
  {
    branch: 'bioscience',
    zone: 'surgical-pharmacology',
    keywords: [
      'surgical', 'scalpel', 'forceps', 'penicillin', 'apothecary',
      'pelvimeter', 'lancet', 'syringe', 'amputation', '外科', '青霉素', '药房',
    ],
  },
  {
    branch: 'bioscience',
    zone: 'neuroscience-imaging',
    keywords: [
      'cajal', 'golgi', 'eeg', 'electroencephalograph', 'patch clamp',
      'fmri', 'neuron', 'brain', '脑电', '神经',
    ],
  },

  // Algorithms
  {
    branch: 'algorithms',
    zone: 'math-foundations-coordinates',
    keywords: [
      'euclid', 'euclidean geometry', 'elements', 'cartesian coordinate', 'polar coordinate',
      'number theory', 'analytic geometry', 'coordinate system', 'pythagorean theorem',
      'prime number', 'sieve of eratosthenes', 'fermat', 'descartes',
      '欧几里得', '几何原本', '笛卡尔坐标系', '极坐标系', '数论', '解析几何',
    ],
  },
  {
    branch: 'algorithms',
    zone: 'vectors-linear-algebra',
    keywords: [
      'linear algebra', 'vector space', 'matrix multiplication', 'eigenvalue', 'eigenvector',
      'singular value decomposition', 'svd', 'quaternion', 'gaussian elimination',
      'hilbert space', 'inner product', 'strassen', 'determinant', 'tensor',
      '线性代数', '向量空间', '矩阵乘法', '特征值', '奇异值分解', '四元数',
    ],
  },
  {
    branch: 'algorithms',
    zone: 'calculus-optimization',
    keywords: [
      'calculus', 'differential equation', 'bayes theorem', "bayes' theorem",
      'gradient descent', 'stochastic gradient descent', 'backpropagation',
      'convex optimization', 'lagrange multiplier', 'newton method', "newton's method",
      'variational inference', 'adam optimizer', 'partial differential equation',
      '微积分', '微分方程', '贝叶斯定理', '梯度下降', '反向传播', '凸优化',
    ],
  },
  {
    branch: 'algorithms',
    zone: 'classic-cs-algorithms',
    keywords: [
      'dijkstra', 'quicksort', 'dynamic programming', 'fast fourier transform', 'fft',
      'statistical machine translation', 'machine translation', 'seq2seq', 'sequence to sequence',
      'encoder-decoder', '序列到序列模型',
      'information theory', 'shannon', 'huffman coding', 'binary search', 'merge sort',
      'viterbi', 'pagerank', 'bellman-ford', 'a* search', 'phrase-based',
      '迪杰斯特拉', '快速排序', '动态规划', '快速傅里叶变换', '统计机器翻译', '信息论',
    ],
  },
  {
    branch: 'algorithms',
    zone: 'cryptography-security',
    keywords: [
      'rsa', 'rsa cryptosystem', 'diffie-hellman', 'elliptic-curve cryptography',
      'elliptic curve cryptography', 'sha-256', 'zero-knowledge proof', 'zero-knowledge',
      'public-key cryptography', 'advanced encryption standard', 'homomorphic encryption',
      'post-quantum cryptography', 'lattice-based cryptography', 'zk-snark', 'merkle tree',
      '公钥密码', '椭圆曲线密码', '零知识证明', '同态加密', '抗量子密码',
    ],
  },
  {
    branch: 'algorithms',
    zone: 'computer-graphics-rendering',
    keywords: [
      'ray tracing', 'path tracing', 'rendering equation', 'kajiya', 'bezier curve', 'bézier curve',
      'phong shading', 'nerf', 'neural radiance field', 'neural radiance fields',
      'gaussian splatting', '3d gaussian splatting', 'marching cubes', 'radiosity',
      'physically based rendering', 'signed distance function', 'denoising diffusion', 'diffusion model',
      '光线追踪', '渲染方程', '贝塞尔曲线', '高斯泼溅', '神经辐射场', '扩散模型',
    ],
  },
  {
    branch: 'algorithms',
    zone: 'algorithmic-music-audio',
    keywords: [
      'fm synthesis', 'frequency modulation synthesis', 'karplus-strong', 'wavetable synthesis',
      'vocoder', 'audio dsp', 'digital signal processing', 'fourier transform',
      'short-time fourier', 'spectrogram', 'wavenet', 'raw audio', 'audio waveform',
      'midi', 'musical instrument digital interface', '乐器数字接口', '音频合成',
      'sound synthesis', 'granular synthesis', 'additive synthesis', 'phase vocoder',
      'speech synthesis', 'music generation', 'audio synthesis',
      'fm合成', '频率调制合成', '波表合成', '声码器', '音频信号处理', '语音合成',
    ],
  },
  {
    branch: 'algorithms',
    zone: 'games-physics-simulation',
    keywords: [
      'monte carlo tree search', 'alphago', 'ke jie', 'minimax', 'alpha-beta pruning',
      'board game go', 'deepmind', 'go-playing', '围棋人工智能', '人机大战',
      'reinforcement learning', 'verlet integration', 'fluid simulation', 'navier-stokes',
      'smoothed-particle hydrodynamics', 'rigid body dynamics', 'position based dynamics',
      'muzero', 'alphazero', 'q-learning', 'proximal policy optimization',
      '蒙特卡洛树搜索', '强化学习', '流体模拟', '物理仿真', '阿尔法围棋',
    ],
  },
  {
    branch: 'algorithms',
    zone: 'transformer-reasoning-llms',
    keywords: [
      'attention is all you need', 'transformer', 'self-attention', 'attention mechanism',
      'bert', 'gpt-3', 'deep learning architecture', '深度学习架构',
      'chain-of-thought', 'chain of thought', 'lora', 'low-rank adaptation',
      'mixture of experts', 'deepseek-v3', 'deepseek-r1', 'deepseek',
      'reasoning model', 'group relative policy optimization', 'grpo', 'flashattention',
      'rotary position embedding', 'scaling laws', 'rlhf',
      '注意力机制', '思维链', '混合专家', '推理模型',
    ],
  },
];

const ZONE_RULES = RAW_ZONE_RULES.map((rule) => ({
  ...rule,
  matchers: rule.keywords.map((kw) => ({
    kw,
    weight: kw.includes(' ') ? 2 : 1,
    test: compileKeywordMatcher(kw),
  })),
}));

// Tags that are noisy metadata or zone-self-referential and should NOT drive classification.
export const NOISY_TAGS = new Set([
  '博物馆藏品',
  '科技历史',
  'CC0',
  'CC-BY',
  'PDM',
  'Batch-Ingest',
  'Wave2-Ingest',
  '互联网与人工智能',
  '网络与AI',
  'SMG-UK',
  'Wellcome',
  'Smithsonian',
  'NASM',
  'Wikidata',
  'Cleveland',
  'The-Met',
  'GBIF',
]);

// Everyday household clutter / pop-culture / non-museum-tech patterns
const OFF_TOPIC_PATTERNS = [
  /\b(wide-toothed comb|hair comb|comb)\b/i,
  /\b(miser purse|purse|purses)\b/i,
  /\b(wide shallow dish|shallow dish|footed dish|dish with flowers)\b/i,
  /\b(cotton comber web)\b/i,
  /\b(keyring)\b/i,
  /\b(twitter meme|internet meme)\b/i,
  /\b(polo game|turf club|tennis match|variety theatre|hall of mirrors)\b/i,
  /\b(clark gable|carole lombard)\b/i,
  /\b(smart toy bear|celebrate the century|telling lives)\b/i,
  /\b(edging iron|needle, wide at eye)\b/i,
  /\b(powerpoint presentation|tshirt|t-shirt|lapel badge)\b/i,
  /\b(handkerchief|tablecloth|napkin|curtain|carpet|pillow|quilt)\b/i,
  /\b(enamel advertising sign|spider-web forks)\b/i,
  /\b(runic stone|runestone|harald bluetooth)\b/i,
];

// Domain heritage exceptions: if an item clearly belongs to science/tech/metallurgy/ceramic-kiln heritage,
// do not mark it off-topic even if a household noun appears.
const HERITAGE_OVERRIDE_RE =
  /\b(porcelain|ceramic|kiln|celadon|stoneware|bronze|alloy|smelting|bessemer|petri dish|satellite dish|radio dish|daguerreotype|telescope|microscope|apothecary|surgical|pelvimeter|laboratory|flask|retort|alembic|apollo|nasa|spacecraft|locomotive|railway|telegraph|telephone|computer|microprocessor|transistor|synthesizer)\b/i;

const QUIC_CONTEXT_RE = /\b(quic protocol|http\/3|ietf quic|transport protocol|google quic|udp)\b/i;
const PROLOG_CONTEXT_RE =
  /\b(prolog language|prolog programming|logic programming|programming language|alain colmerauer|robert kowalski|swi-prolog|turbo prolog)\b/i;
const BLUETOOTH_SPEC_RE = /\b(wireless|bluetooth sig|bluetooth low energy|bluetooth standard|bluetooth spec)\b/i;
const MCCARTHY_AI_RE = /\b(john mccarthy|artificial intelligence|lisp|turing award)\b/i;

export function isOffTopic(item) {
  const titleText = [item.title?.en, item.title?.zh, item.subtitle?.en, item.subtitle?.zh]
    .filter(Boolean)
    .join(' ');
  const fullText = [titleText, item.summary?.en, item.summary?.zh, item.summaryZh]
    .filter(Boolean)
    .join(' ');

  // Context-dependent false-positive guards (must run before generic heritage override)
  if (/\bquic\b/i.test(fullText) && !QUIC_CONTEXT_RE.test(fullText)) {
    return { offTopic: true, reason: 'off-topic match: quic without network/protocol context' };
  }
  if (/\bprolog\b/i.test(fullText) && !PROLOG_CONTEXT_RE.test(fullText)) {
    return { offTopic: true, reason: 'off-topic match: prolog without programming/logic context' };
  }
  if (/\b(runic stone|runestone|harald bluetooth)\b/i.test(fullText) && !BLUETOOTH_SPEC_RE.test(fullText)) {
    return { offTopic: true, reason: 'off-topic match: runestone / Harald Bluetooth' };
  }
  if (/\bportrait of\b/i.test(titleText) && /\bmccarthy\b/i.test(titleText) && !MCCARTHY_AI_RE.test(fullText)) {
    return { offTopic: true, reason: 'off-topic match: portrait of non-AI McCarthy' };
  }

  if (HERITAGE_OVERRIDE_RE.test(fullText)) {
    return { offTopic: false, reason: null };
  }

  for (const re of OFF_TOPIC_PATTERNS) {
    const m = titleText.match(re) || fullText.match(re);
    if (m) {
      return { offTopic: true, reason: `off-topic match: ${m[0]}` };
    }
  }

  return { offTopic: false, reason: null };
}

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

const BOILERPLATE_RE =
  /史密森尼航天档案：|史密森尼国家航空航天博物馆（NASM）|史密森尼国家航空航天博物馆|英国科学博物馆[^：:]*[：:]|是[^，。]+领域的代表性实物藏品/g;

function stripBoilerplate(text) {
  return text.replace(BOILERPLATE_RE, ' ');
}

export function classifyExhibit(item) {
  const offTopicCheck = isOffTopic(item);

  const titleText = stripBoilerplate(
    [item.title?.en, item.title?.zh, item.subtitle?.en, item.subtitle?.zh]
      .filter(Boolean)
      .join(' ')
  ).toLowerCase();

  const bodyText = stripBoilerplate(
    [item.summaryZh, item.summary?.zh, item.summary?.en]
      .filter(Boolean)
      .join(' ')
  ).toLowerCase();

  const cleanTags = (item.tags || []).filter((t) => !NOISY_TAGS.has(t));
  const tagText = cleanTags.join(' ').toLowerCase();

  let best = null;
  for (const rule of ZONE_RULES) {
    let score = 0;
    const matched = [];
    for (const m of rule.matchers) {
      if (m.test(titleText)) {
        score += m.weight * 2;
        matched.push(m.kw);
      } else if (m.test(bodyText)) {
        score += m.weight;
        matched.push(m.kw);
      } else if (m.test(tagText)) {
        score += 1;
        matched.push(m.kw);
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
      offTopic: offTopicCheck.offTopic,
      offTopicReason: offTopicCheck.reason,
    };
  }

  return {
    branch: best.branch,
    zone: best.zone,
    confidence: best.score >= 3 ? 'high' : best.score >= 2 ? 'medium' : 'low',
    score: best.score,
    matched: best.matched,
    offTopic: offTopicCheck.offTopic,
    offTopicReason: offTopicCheck.reason,
  };
}

let cachedValidZones = null;
function getDefaultValidZones() {
  if (!cachedValidZones) {
    cachedValidZones = loadValidZoneSet('zones');
  }
  return cachedValidZones;
}

export function stripNoisyTags(tags, validZones = null) {
  if (!Array.isArray(tags)) return [];
  const zones = validZones || getDefaultValidZones();
  const zoneSlugs = new Set([...zones].map((k) => k.split('/')[1]));
  const seen = new Set();
  const out = [];
  for (const raw of tags) {
    if (typeof raw !== 'string') continue;
    const t = raw.trim();
    if (!t) continue;
    if (NOISY_TAGS.has(t)) continue;
    if (zones.has(t) || zoneSlugs.has(t)) continue;
    if (!seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  }
  return out;
}

export function sanitizeArchiveItem(item, validZones = null) {
  if (!item || typeof item !== 'object') {
    return { keep: false, reason: 'invalid item', item: null };
  }
  const offTopicCheck = isOffTopic(item);
  if (offTopicCheck.offTopic) {
    return { keep: false, reason: offTopicCheck.reason, item: null };
  }

  const zones = validZones || getDefaultValidZones();
  const res = classifyExhibit(item);
  const targetKey = `${res.branch}/${res.zone}`;
  const out = { ...item };

  if (
    res.score >= 2 &&
    zones.has(targetKey) &&
    (res.branch !== out.branch || res.zone !== out.zone) &&
    !(out.branch === 'algorithms' && zones.has(`${out.branch}/${out.zone}`) && res.branch !== 'algorithms')
  ) {
    out.branch = res.branch;
    out.zone = res.zone;
    out._routing = {
      confidence: res.confidence,
      score: res.score,
      matched: res.matched,
    };
    if (typeof out.summaryZh === 'string') {
      out.summaryZh = out.summaryZh.replace(
        /是互联网与人工智能领域的代表性实物藏品/g,
        '是科技与工业史领域的代表性实物藏品'
      );
    }
  }

  out.tags = stripNoisyTags(out.tags, zones);

  return {
    keep: true,
    reason: null,
    item: out,
    classification: res,
  };
}
