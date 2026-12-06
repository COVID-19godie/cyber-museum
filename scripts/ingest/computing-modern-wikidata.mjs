import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TARGET_QIDS = [
  { qid: 'Q8036', year: 1990, titleZh: 'WorldWideWeb 首个浏览器与编辑器', zone: 'internet-protocols-ai' },
  { qid: 'Q8777', year: 1991, titleZh: 'HTTP 超文本传输协议', zone: 'internet-protocols-ai' },
  { qid: 'Q8811', year: 1993, titleZh: 'HTML 超文本标记语言', zone: 'internet-protocols-ai' },
  { qid: 'Q388', year: 1991, titleZh: 'Linux 操作系统内核', zone: 'internet-protocols-ai' },
  { qid: 'Q11354', year: 1995, titleZh: 'Apache HTTP Server 开源服务器', zone: 'internet-protocols-ai' },
  { qid: 'Q698', year: 2002, titleZh: 'Mozilla Firefox 开源浏览器', zone: 'internet-protocols-ai' },
  { qid: 'Q52', year: 2001, titleZh: 'Wikipedia 维基百科协作知识库', zone: 'internet-protocols-ai' },
  { qid: 'Q186055', year: 2005, titleZh: 'Git 分布式版本控制系统', zone: 'internet-protocols-ai' },
  { qid: 'Q477690', year: 2006, titleZh: 'NVIDIA CUDA 通用并行计算平台', zone: 'silicon-supercomputing' },
  { qid: 'Q15206305', year: 2013, titleZh: 'Docker 容器化虚拟引擎', zone: 'internet-protocols-ai' },
  { qid: 'Q22661306', year: 2014, titleZh: 'Kubernetes 容器编排系统', zone: 'internet-protocols-ai' },
  { qid: 'Q21447895', year: 2015, titleZh: 'TensorFlow 开源机器学习框架', zone: 'internet-protocols-ai' },
  { qid: 'Q47509047', year: 2016, titleZh: 'PyTorch 动态图深度学习框架', zone: 'internet-protocols-ai' },
  { qid: 'Q59867016', year: 2018, titleZh: 'BERT 双向 Transformer 预训练模型', zone: 'internet-protocols-ai' },
  { qid: 'Q113577667', year: 2022, titleZh: 'Stable Diffusion 开源潜在扩散模型', zone: 'internet-protocols-ai' },
  { qid: 'Q117075878', year: 2023, titleZh: 'GPT-4 多模态大语言模型', zone: 'internet-protocols-ai' },
  { qid: 'Q116957135', year: 2023, titleZh: 'LLaMA 开源大语言模型家族', zone: 'internet-protocols-ai' },
  { qid: 'Q131917226', year: 2023, titleZh: 'DeepSeek 深度求索开源大模型体系', zone: 'internet-protocols-ai' },
  { qid: 'Q119109352', year: 2024, titleZh: 'Apple Vision Pro 空间计算头显', zone: 'personal-computing-retro' },
];

function commonsThumbUrl(filename, width = 800) {
  const clean = filename.replace(/ /g, '_');
  const md5 = crypto.createHash('md5').update(clean).digest('hex');
  const encoded = encodeURIComponent(clean);
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${md5[0]}/${md5.slice(0, 2)}/${encoded}/${width}px-${encoded}`;
}

async function main() {
  const ids = TARGET_QIDS.map((x) => x.qid).join('|');
  const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids}&props=labels|descriptions|claims&languages=zh|en&format=json`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'CyberMuseumBot/1.0 (https://github.com/COVID-19godie/cyber-museum)' },
  });
  const data = await res.json();
  const entities = data.entities || {};

  const out = [];
  for (const spec of TARGET_QIDS) {
    const ent = entities[spec.qid];
    if (!ent) continue;
    const labelEn = ent.labels?.en?.value || spec.qid;
    const descZh = ent.descriptions?.zh?.value || '';
    const descEn = ent.descriptions?.en?.value || '';
    const p18 = ent.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    const image = typeof p18 === 'string' ? commonsThumbUrl(p18) : null;

    out.push({
      id: `wd-${spec.qid.toLowerCase()}`,
      branch: 'computing',
      zone: spec.zone,
      provenanceType: 'authoritative',
      year: spec.year,
      yearLabel: String(spec.year),
      title: {
        zh: spec.titleZh,
        en: labelEn,
      },
      subtitle: {
        zh: descZh || `${labelEn}（Wikidata ${spec.qid}）`,
        en: descEn || labelEn,
      },
      institutionName: 'Wikidata / Wikimedia Commons',
      accessionNumber: spec.qid,
      wikidataQid: spec.qid,
      mediaLayer: image ? 'native-image' : 'external-dossier',
      image,
      officialPage: `https://www.wikidata.org/wiki/${spec.qid}`,
      license: 'CC0 (Wikidata) / CC BY-SA (Wikimedia Commons)',
      summaryZh: descZh || descEn || spec.titleZh,
      tags: ['Wikidata', 'Computing', 'Open Source', spec.zone],
    });
  }

  const outPath = path.resolve('ingest/internet-protocols-ai-wave8.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n', 'utf-8');
  console.log(`Wrote ${out.length} authoritative Wikidata items to ingest/internet-protocols-ai-wave8.json`);
}

main();
