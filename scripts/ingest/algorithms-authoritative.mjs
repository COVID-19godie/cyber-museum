import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fetchJson, parseYear, slugify, writeOutput } from './_helpers.mjs';

const execFileAsync = promisify(execFile);
const UA = 'CyberMuseumIngest/1.0 (https://github.com/COVID-19godie/cyber-museum)';
const PROXY_URL = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || 'http://127.0.0.1:7897';

let preferProxy = false;

async function fetchJsonWithProxyFallback(url) {
  if (!preferProxy) {
    try {
      return await fetchJson(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } }, 0);
    } catch {
      preferProxy = true;
    }
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { stdout } = await execFileAsync(
        'curl',
        ['-sS', '-L', '--max-time', '15', '-x', PROXY_URL, '-A', UA, '-H', 'Accept: application/json', url],
        { maxBuffer: 8 * 1024 * 1024 }
      );
      return JSON.parse(stdout);
    } catch (e) {
      if (attempt === 2) throw e;
      await delay(800 * (attempt + 1));
    }
  }
}

const ZONE_ZH_LABELS = {
  'math-foundations-coordinates': '数学基石与坐标系',
  'vectors-linear-algebra': '向量、矩阵与线性代数',
  'calculus-optimization': '微积分、概率与优化',
  'classic-cs-algorithms': '经典算法与统计机器翻译',
  'cryptography-security': '密码学与信息安全',
  'computer-graphics-rendering': '计算机图形学与渲染',
  'algorithmic-music-audio': '算法音乐与音频合成',
  'games-physics-simulation': '博弈树搜索与物理仿真',
  'transformer-reasoning-llms': 'Transformer 与推理模型',
};

function decodeXml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function formatYearLabel(year) {
  if (year < 0) return `${Math.abs(year)} BCE`;
  return String(year);
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchText(url, retries = 3) {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} for ${url}`);
        err.status = res.status;
        throw err;
      }
      return await res.text();
    } catch (e) {
      if (i === retries || e.status === 404 || e.status === 403) throw e;
      await delay(2500 * (i + 1));
    }
  }
}

function parseArxivAtom(xml) {
  const entries = [];
  const entryBlocks = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  for (const block of entryBlocks) {
    const idRaw = (block.match(/<id>([\s\S]*?)<\/id>/) || [])[1] || '';
    const arxivId = idRaw.replace(/^https?:\/\/arxiv\.org\/abs\//, '').replace(/v\d+$/, '').trim();
    const published = (block.match(/<published>([\s\S]*?)<\/published>/) || [])[1] || '';
    const title = decodeXml((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
    const summary = decodeXml((block.match(/<summary>([\s\S]*?)<\/summary>/) || [])[1] || '');
    const authors = [...block.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g)].map((m) =>
      decodeXml(m[1])
    );
    const categories = [...block.matchAll(/<category[^>]*term="([^"]+)"/g)].map((m) => m[1]);
    if (!arxivId || !title) continue;
    entries.push({
      arxivId,
      published,
      year: parseYear(published, 2020),
      title,
      summary,
      authors,
      categories,
      absUrl: `https://arxiv.org/abs/${arxivId}`,
    });
  }
  return entries;
}

// Landmark arXiv IDs mapped to their canonical zones & Chinese titles
const LANDMARK_ARXIV = [
  {
    id: '1706.03762',
    zone: 'transformer-reasoning-llms',
    zhTitle: 'Attention Is All You Need（Transformer 架构原论文）',
  },
  {
    id: '1810.04805',
    zone: 'transformer-reasoning-llms',
    zhTitle: 'BERT：面向语言理解的双向 Transformer 预训练',
  },
  {
    id: '2005.14165',
    zone: 'transformer-reasoning-llms',
    zhTitle: 'GPT-3：语言模型即少样本学习器',
  },
  {
    id: '2106.09685',
    zone: 'transformer-reasoning-llms',
    zhTitle: 'LoRA：大语言模型的低秩自适应微调',
  },
  {
    id: '2201.11903',
    zone: 'transformer-reasoning-llms',
    zhTitle: '思维链提示（Chain-of-Thought）激发大语言模型推理能力',
  },
  {
    id: '2412.19437',
    zone: 'transformer-reasoning-llms',
    zhTitle: 'DeepSeek-V3 技术报告（大规模 MoE 架构）',
  },
  {
    id: '2501.12948',
    zone: 'transformer-reasoning-llms',
    zhTitle: 'DeepSeek-R1：通过强化学习激发大语言模型推理能力',
  },
  {
    id: '2006.11239',
    zone: 'computer-graphics-rendering',
    zhTitle: '去噪扩散概率模型（DDPM）',
  },
  {
    id: '2003.08934',
    zone: 'computer-graphics-rendering',
    zhTitle: 'NeRF：用于视角合成的神经辐射场表示',
  },
  {
    id: '2308.04079',
    zone: 'computer-graphics-rendering',
    zhTitle: '3D 高斯泼溅（3D Gaussian Splatting）实时辐射场渲染',
  },
  {
    id: '1409.3215',
    zone: 'classic-cs-algorithms',
    zhTitle: 'Seq2Seq：基于神经网络的序列到序列学习',
  },
  {
    id: '1609.03499',
    zone: 'algorithmic-music-audio',
    zhTitle: 'WaveNet：原始音频波形生成模型',
  },
  {
    id: '1707.06347',
    zone: 'games-physics-simulation',
    zhTitle: '近端策略优化算法（PPO）',
  },
  {
    id: '1712.01815',
    zone: 'games-physics-simulation',
    zhTitle: 'AlphaZero：通用强化学习自对弈掌握国际象棋、将棋与围棋',
  },
  {
    id: '1911.08265',
    zone: 'games-physics-simulation',
    zhTitle: 'MuZero：通过学习模型规划掌握 Atari、围棋与棋类游戏',
  },
  {
    id: '1412.6980',
    zone: 'calculus-optimization',
    zhTitle: 'Adam：一种随机优化方法',
  },
  {
    id: '1609.04747',
    zone: 'calculus-optimization',
    zhTitle: '梯度下降优化算法综述',
  },
];

const TOPIC_ARXIV_QUERIES = [
  {
    zone: 'transformer-reasoning-llms',
    query: 'cat:cs.CL AND (ti:"chain-of-thought" OR ti:"mixture of experts" OR ti:"flashattention")',
    max: 6,
  },
  {
    zone: 'computer-graphics-rendering',
    query: 'cat:cs.GR AND (ti:"gaussian splatting" OR ti:"ray tracing" OR ti:"radiance field")',
    max: 6,
  },
  {
    zone: 'algorithmic-music-audio',
    query: '(cat:cs.SD OR cat:eess.AS) AND (ti:"audio synthesis" OR ti:"music generation" OR ti:"vocoder")',
    max: 6,
  },
  {
    zone: 'classic-cs-algorithms',
    query: '(cat:cs.CL OR cat:cs.DS) AND (ti:"statistical machine translation" OR ti:"fast fourier" OR ti:"dijkstra")',
    max: 6,
  },
  {
    zone: 'cryptography-security',
    query: 'cat:cs.CR AND (ti:"zero-knowledge" OR ti:"post-quantum" OR ti:"homomorphic encryption")',
    max: 6,
  },
  {
    zone: 'games-physics-simulation',
    query: '(cat:cs.AI OR cat:cs.GR) AND (ti:"monte carlo tree search" OR ti:"fluid simulation" OR ti:"verlet")',
    max: 6,
  },
  {
    zone: 'calculus-optimization',
    query: '(cat:math.OC OR cat:cs.LG) AND (ti:"convex optimization" OR ti:"stochastic gradient descent" OR ti:"variational inference")',
    max: 6,
  },
  {
    zone: 'vectors-linear-algebra',
    query: '(cat:math.NA OR cat:cs.NA) AND (ti:"matrix multiplication" OR ti:"singular value decomposition" OR ti:"quaternion")',
    max: 6,
  },
  {
    zone: 'math-foundations-coordinates',
    query: '(cat:math.NT OR cat:math.MG) AND (ti:"prime number" OR ti:"euclidean" OR ti:"number theory")',
    max: 6,
  },
];

function buildArxivItem(entry, zone, zhTitleOverride = null) {
  const zoneZh = ZONE_ZH_LABELS[zone] || zone;
  const authorsText =
    entry.authors.length > 3
      ? `${entry.authors.slice(0, 3).join(', ')} et al.`
      : entry.authors.join(', ') || 'arXiv Authors';
  const enTitle = entry.title;
  const zhTitle = zhTitleOverride || `${zoneZh}论文：${enTitle}`;
  const cleanSummary = entry.summary.slice(0, 500) + (entry.summary.length > 500 ? '…' : '');
  return {
    id: `arxiv-${slugify(entry.arxivId)}`,
    branch: 'algorithms',
    zone,
    year: entry.year,
    yearLabel: formatYearLabel(entry.year),
    title: {
      zh: zhTitle,
      en: enTitle,
    },
    subtitle: {
      zh: `arXiv 预印本（${entry.arxivId}）· ${authorsText}`,
      en: `arXiv Preprint (${entry.arxivId}) · ${authorsText}`,
    },
    summary: {
      zh: `收录自 arXiv 开放获取预印本库（${entry.arxivId}，${entry.year} 年），归属「${zoneZh}」展区。作者：${authorsText}。原文摘要：${cleanSummary}`,
      en: cleanSummary || `Open-access arXiv paper (${entry.arxivId}) in ${zone}.`,
    },
    institution: {
      name: 'arXiv (Cornell University)',
      arxivId: entry.arxivId,
    },
    links: {
      officialPage: entry.absUrl,
      image: null,
    },
    tags: ['arXiv', 'Open-Access', zoneZh, ...entry.categories.slice(0, 2)],
    mediaLayer: 'external-dossier',
    provenanceType: 'authoritative',
    license: 'arXiv.org perpetual, non-exclusive license',
  };
}

async function crawlArxiv() {
  const items = [];
  const seen = new Set();

  // 1. Fetch landmark papers via id_list
  const landmarkMap = new Map(LANDMARK_ARXIV.map((x) => [x.id, x]));
  const idList = LANDMARK_ARXIV.map((x) => x.id).join(',');
  console.log(`Fetching ${LANDMARK_ARXIV.length} landmark arXiv papers...`);
  try {
    const xml = await fetchText(
      `https://export.arxiv.org/api/query?id_list=${encodeURIComponent(idList)}&max_results=${LANDMARK_ARXIV.length}`
    );
    const entries = parseArxivAtom(xml);
    for (const entry of entries) {
      const meta = landmarkMap.get(entry.arxivId);
      if (!meta || seen.has(entry.arxivId)) continue;
      seen.add(entry.arxivId);
      items.push(buildArxivItem(entry, meta.zone, meta.zhTitle));
    }
    console.log(`  ✓ Landmark arXiv entries parsed: ${items.length}`);
  } catch (e) {
    console.warn(`  ! Landmark arXiv fetch error: ${e.message}`);
  }

  await delay(1500);

  // 2. Fetch topic queries across zones
  for (const tq of TOPIC_ARXIV_QUERIES) {
    const url = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(
      tq.query
    )}&start=0&max_results=${tq.max}&sortBy=relevance&sortOrder=descending`;
    try {
      const xml = await fetchText(url);
      const entries = parseArxivAtom(xml);
      let added = 0;
      for (const entry of entries) {
        if (seen.has(entry.arxivId)) continue;
        seen.add(entry.arxivId);
        items.push(buildArxivItem(entry, tq.zone));
        added++;
      }
      console.log(`  ✓ arXiv topic [${tq.zone}]: +${added} papers`);
    } catch (e) {
      console.warn(`  ! arXiv topic [${tq.zone}] error: ${e.message}`);
    }
    await delay(1200);
  }

  return items;
}

// Curated authoritative Wikipedia/Wikidata milestones across all 9 zones
const WIKI_MILESTONES = [
  // 1. math-foundations-coordinates
  { slug: "Euclid's_Elements", zone: 'math-foundations-coordinates', year: -300, zh: '《几何原本》（欧几里得）' },
  { slug: 'Cartesian_coordinate_system', zone: 'math-foundations-coordinates', year: 1637, zh: '笛卡尔坐标系' },
  { slug: 'Polar_coordinate_system', zone: 'math-foundations-coordinates', year: 1671, zh: '极坐标系' },
  { slug: 'Number_theory', zone: 'math-foundations-coordinates', year: -300, zh: '数论' },
  { slug: 'Analytic_geometry', zone: 'math-foundations-coordinates', year: 1637, zh: '解析几何' },
  { slug: 'Sieve_of_Eratosthenes', zone: 'math-foundations-coordinates', year: -240, zh: '埃拉托斯特尼筛法' },
  { slug: 'Pythagorean_theorem', zone: 'math-foundations-coordinates', year: -500, zh: '勾股定理（毕达哥拉斯定理）' },

  // 2. vectors-linear-algebra
  { slug: 'Linear_algebra', zone: 'vectors-linear-algebra', year: 1844, zh: '线性代数' },
  { slug: 'Vector_space', zone: 'vectors-linear-algebra', year: 1888, zh: '向量空间' },
  { slug: 'Matrix_multiplication', zone: 'vectors-linear-algebra', year: 1812, zh: '矩阵乘法' },
  { slug: 'Eigenvalues_and_eigenvectors', zone: 'vectors-linear-algebra', year: 1904, zh: '特征值与特征向量' },
  { slug: 'Singular_value_decomposition', zone: 'vectors-linear-algebra', year: 1873, zh: '奇异值分解（SVD）' },
  { slug: 'Quaternion', zone: 'vectors-linear-algebra', year: 1843, zh: '四元数' },
  { slug: 'Gaussian_elimination', zone: 'vectors-linear-algebra', year: 1810, zh: '高斯消元法' },

  // 3. calculus-optimization
  { slug: 'Calculus', zone: 'calculus-optimization', year: 1684, zh: '微积分' },
  { slug: 'Differential_equation', zone: 'calculus-optimization', year: 1675, zh: '微分方程' },
  { slug: "Bayes'_theorem", zone: 'calculus-optimization', year: 1763, zh: '贝叶斯定理' },
  { slug: 'Gradient_descent', zone: 'calculus-optimization', year: 1847, zh: '梯度下降法' },
  { slug: 'Backpropagation', zone: 'calculus-optimization', year: 1986, zh: '反向传播算法' },
  { slug: 'Convex_optimization', zone: 'calculus-optimization', year: 1960, zh: '凸优化' },

  // 4. classic-cs-algorithms
  { slug: "Dijkstra's_algorithm", zone: 'classic-cs-algorithms', year: 1959, zh: '迪杰斯特拉最短路径算法' },
  { slug: 'Quicksort', zone: 'classic-cs-algorithms', year: 1959, zh: '快速排序（Quicksort）' },
  { slug: 'Dynamic_programming', zone: 'classic-cs-algorithms', year: 1953, zh: '动态规划' },
  { slug: 'Fast_Fourier_transform', zone: 'classic-cs-algorithms', year: 1965, zh: '快速傅里叶变换（FFT）' },
  { slug: 'Statistical_machine_translation', zone: 'classic-cs-algorithms', year: 1988, zh: '统计机器翻译（SMT）' },
  { slug: 'Seq2seq', zone: 'classic-cs-algorithms', year: 2014, zh: 'Seq2Seq 序列到序列模型' },
  { slug: 'Information_theory', zone: 'classic-cs-algorithms', year: 1948, zh: '信息论（香农）' },

  // 5. cryptography-security
  { slug: 'RSA_(cryptosystem)', zone: 'cryptography-security', year: 1977, zh: 'RSA 公钥密码体制' },
  { slug: 'Diffie%E2%80%93Hellman_key_exchange', zone: 'cryptography-security', year: 1976, zh: 'Diffie-Hellman 密钥交换' },
  { slug: 'Elliptic-curve_cryptography', zone: 'cryptography-security', year: 1985, zh: '椭圆曲线密码学（ECC）' },
  { slug: 'SHA-2', zone: 'cryptography-security', year: 2001, zh: 'SHA-2 / SHA-256 安全散列算法' },
  { slug: 'Zero-knowledge_proof', zone: 'cryptography-security', year: 1985, zh: '零知识证明' },
  { slug: 'Advanced_Encryption_Standard', zone: 'cryptography-security', year: 2001, zh: '高级加密标准（AES）' },

  // 6. computer-graphics-rendering
  { slug: 'Ray_tracing_(graphics)', zone: 'computer-graphics-rendering', year: 1980, zh: '光线追踪（Ray Tracing）' },
  { slug: 'Rendering_equation', zone: 'computer-graphics-rendering', year: 1986, zh: 'Kajiya 渲染方程' },
  { slug: 'B%C3%A9zier_curve', zone: 'computer-graphics-rendering', year: 1962, zh: '贝塞尔曲线（Bézier Curve）' },
  { slug: 'Phong_shading', zone: 'computer-graphics-rendering', year: 1975, zh: 'Phong 着色模型' },
  { slug: 'Marching_cubes', zone: 'computer-graphics-rendering', year: 1987, zh: '移动立方体算法（Marching Cubes）' },

  // 7. algorithmic-music-audio
  { slug: 'Frequency_modulation_synthesis', zone: 'algorithmic-music-audio', year: 1967, zh: 'FM 频率调制合成' },
  { slug: 'Karplus%E2%80%93Strong_string_synthesis', zone: 'algorithmic-music-audio', year: 1983, zh: 'Karplus-Strong 弦乐物理建模合成' },
  { slug: 'Wavetable_synthesis', zone: 'algorithmic-music-audio', year: 1975, zh: '波表合成（Wavetable Synthesis）' },
  { slug: 'Vocoder', zone: 'algorithmic-music-audio', year: 1938, zh: '声码器（Vocoder）' },
  { slug: 'MIDI', zone: 'algorithmic-music-audio', year: 1983, zh: 'MIDI 乐器数字接口协议' },
  { slug: 'Fourier_transform', zone: 'algorithmic-music-audio', year: 1822, zh: '傅里叶变换（音频频谱分析基石）' },

  // 8. games-physics-simulation
  { slug: 'Monte_Carlo_tree_search', zone: 'games-physics-simulation', year: 2006, zh: '蒙特卡洛树搜索（MCTS）' },
  { slug: 'AlphaGo', zone: 'games-physics-simulation', year: 2015, zh: 'AlphaGo 围棋人工智能' },
  { slug: 'AlphaGo_versus_Ke_Jie', zone: 'games-physics-simulation', year: 2017, zh: 'AlphaGo 对阵柯洁（乌镇人机大战）' },
  { slug: 'Minimax', zone: 'games-physics-simulation', year: 1928, zh: '极小化极大算法（Minimax）' },
  { slug: 'Reinforcement_learning', zone: 'games-physics-simulation', year: 1989, zh: '强化学习' },
  { slug: 'Verlet_integration', zone: 'games-physics-simulation', year: 1967, zh: 'Verlet 积分（物理引擎数值求解）' },
  { slug: 'Fluid_animation', zone: 'games-physics-simulation', year: 1999, zh: '计算机流体模拟与动画' },

  // 9. transformer-reasoning-llms
  { slug: 'Transformer_(deep_learning_architecture)', zone: 'transformer-reasoning-llms', year: 2017, zh: 'Transformer 深度学习架构' },
  { slug: 'BERT_(language_model)', zone: 'transformer-reasoning-llms', year: 2018, zh: 'BERT 语言模型' },
  { slug: 'GPT-3', zone: 'transformer-reasoning-llms', year: 2020, zh: 'GPT-3 大语言模型' },
  { slug: 'Mixture_of_experts', zone: 'transformer-reasoning-llms', year: 1991, zh: '混合专家模型（Mixture of Experts）' },
  { slug: 'DeepSeek', zone: 'transformer-reasoning-llms', year: 2024, zh: 'DeepSeek 开源推理大模型体系' },
];

async function fetchWikidataLabels(qids) {
  const labels = new Map();
  if (!qids.length) return labels;
  // Wikidata API allows up to 50 IDs per request
  for (let i = 0; i < qids.length; i += 45) {
    const chunk = qids.slice(i, i + 45);
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${chunk.join(
      '|'
    )}&props=labels|descriptions&languages=zh|zh-hans|en&format=json`;
    try {
      const data = await fetchJsonWithProxyFallback(url);
      for (const [qid, ent] of Object.entries(data?.entities || {})) {
        const zhLabel = ent.labels?.['zh-hans']?.value || ent.labels?.zh?.value || null;
        const zhDesc = ent.descriptions?.['zh-hans']?.value || ent.descriptions?.zh?.value || null;
        labels.set(qid, { zhLabel, zhDesc });
      }
    } catch (e) {
      console.warn(`  ! Wikidata batch label error: ${e.message}`);
    }
    await delay(300);
  }
  return labels;
}

async function crawlWikipediaWikidata() {
  console.log(`Fetching ${WIKI_MILESTONES.length} Wikipedia/Wikidata algorithm milestones...`);
  const rawRecords = [];

  for (const m of WIKI_MILESTONES) {
    const safeSlug = encodeURIComponent(decodeURIComponent(m.slug));
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${safeSlug}`;
    try {
      const data = await fetchJsonWithProxyFallback(url);
      rawRecords.push({ milestone: m, data });
    } catch (e) {
      console.warn(`  ! Wikipedia summary error for ${m.slug}: ${e.message}`);
    }
    await delay(150);
  }

  const qids = [...new Set(rawRecords.map((r) => r.data.wikibase_item).filter(Boolean))];
  const wdLabels = await fetchWikidataLabels(qids);

  const items = [];
  const seenIds = new Set();

  for (const { milestone, data } of rawRecords) {
    const qid = data.wikibase_item || null;
    const id = qid ? `wd-${qid.toLowerCase()}` : `wiki-${slugify(data.title || milestone.slug)}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const wd = qid ? wdLabels.get(qid) : null;
    const enTitle = data.title || milestone.slug.replace(/_/g, ' ');
    const zhTitle = milestone.zh || wd?.zhLabel || enTitle;
    const image = data.originalimage?.source || data.thumbnail?.source || null;
    const officialPage = qid
      ? `https://www.wikidata.org/wiki/${qid}`
      : data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${milestone.slug}`;
    const zoneZh = ZONE_ZH_LABELS[milestone.zone] || milestone.zone;
    const extract = String(data.extract || '').trim();

    items.push({
      id,
      branch: 'algorithms',
      zone: milestone.zone,
      year: milestone.year,
      yearLabel: formatYearLabel(milestone.year),
      title: {
        zh: zhTitle,
        en: enTitle,
      },
      subtitle: {
        zh: qid
          ? `Wikidata / Wikipedia 权威词条（${qid}）· ${zoneZh}`
          : `Wikipedia 权威词条 · ${zoneZh}`,
        en: qid
          ? `Wikidata & Wikipedia Reference (${qid}) · ${data.description || milestone.zone}`
          : `Wikipedia Reference · ${data.description || milestone.zone}`,
      },
      summary: {
        zh: `收录自 Wikidata（${qid || 'Wikipedia'}）的「${zhTitle}」权威算法史词条，归属「${zoneZh}」展区。${
          wd?.zhDesc ? `核心定义：${wd.zhDesc}。` : ''
        }${extract ? `英文百科摘要：${extract.slice(0, 320)}${extract.length > 320 ? '…' : ''}` : ''}`,
        en: extract || data.description || `${enTitle} in ${milestone.zone}.`,
      },
      institution: {
        name: qid ? 'Wikidata / Wikipedia' : 'Wikipedia',
        ...(qid ? { wikidataQid: qid } : {}),
      },
      wikidataQid: qid,
      links: {
        officialPage,
        image,
      },
      tags: ['Wikidata', 'Wikipedia', 'CC-BY-SA', zoneZh],
      mediaLayer: image ? 'native-image' : 'external-dossier',
      provenanceType: 'authoritative',
      license: 'CC0 (Wikidata) / CC BY-SA 4.0 (Wikipedia)',
    });
  }

  return items;
}

const arxivItems = await crawlArxiv();
writeOutput('ingest/algorithms-arxiv.json', arxivItems);
console.log(`✓ Wrote ${arxivItems.length} items -> ingest/algorithms-arxiv.json`);

const wikiItems = await crawlWikipediaWikidata();
writeOutput('ingest/algorithms-wikidata.json', wikiItems);
console.log(`✓ Wrote ${wikiItems.length} items -> ingest/algorithms-wikidata.json`);
