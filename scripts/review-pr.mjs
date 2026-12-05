#!/usr/bin/env node
/**
 * 博物馆 PR 自动把关审阅脚本：
 * - 模式 A（推荐，飞牛 NAS / Docker）：--ollama http://127.0.0.1:11434 --model qwen3:4b
 * - 模式 B（Mac mini MLX）：--host macmini-ts --model mlx-community/Qwen3.5-9B-MLX-4bit
 *
 * 用法：
 *   node scripts/review-pr.mjs <PR编号> [--ollama http://127.0.0.1:11434] [--model qwen3:4b] [--comment] [--auto-merge]
 */
import { execFileSync, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const prNumber = args.find((a) => /^\d+$/.test(a));

if (!prNumber) {
  console.error(
    '用法: node scripts/review-pr.mjs <PR编号> [--ollama http://127.0.0.1:11434] [--model qwen3:4b] [--comment] [--auto-merge]'
  );
  process.exit(1);
}

function getFlag(name, fallback) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const shouldComment = args.includes('--comment');
const shouldAutoMerge = args.includes('--auto-merge');
const sampleLimit = Number(getFlag('--sample', '12')) || 12;
const ollamaUrl = getFlag('--ollama', process.env.OLLAMA_URL || '');
const explicitHost = getFlag('--host', process.env.MACMINI_HOST || '');
const defaultModel = ollamaUrl ? 'qwen3:4b' : 'mlx-community/Qwen3.5-9B-MLX-4bit';
const modelId = getFlag('--model', process.env.QWEN_MODEL || defaultModel);

const ghBin = process.env.GH_BIN || path.join(os.homedir(), '.local/bin/gh');

function runGh(ghArgs) {
  try {
    return execFileSync(ghBin, ghArgs, { encoding: 'utf-8', maxBuffer: 20 * 1024 * 1024 });
  } catch {
    return execFileSync('gh', ghArgs, { encoding: 'utf-8', maxBuffer: 20 * 1024 * 1024 });
  }
}

function resolveSshHost() {
  if (explicitHost) return explicitHost;
  for (const candidate of ['macmini', 'macmini-ts']) {
    const probe = spawnSync('ssh', ['-o', 'ConnectTimeout=3', '-o', 'BatchMode=yes', candidate, 'echo ok'], {
      encoding: 'utf-8',
    });
    if (probe.status === 0) return candidate;
  }
  return 'macmini-ts';
}

console.log(`🔍 正在拉取 PR #${prNumber} 信息...`);
const prMeta = JSON.parse(
  runGh(['pr', 'view', prNumber, '--json', 'number,title,author,url,additions,deletions,files'])
);
const prDiff = runGh(['pr', 'diff', prNumber]);

const files = prMeta.files ?? [];
const byArea = { ingest: 0, archives: 0, curations: 0, claims: 0, code: 0, other: 0 };
const widgetFiles = [];
for (const f of files) {
  const p = f.path || '';
  if (p.endsWith('/widget.tsx') || p.endsWith('widget.tsx')) widgetFiles.push(p);
  if (p.startsWith('ingest/')) byArea.ingest++;
  else if (p.startsWith('archives/')) byArea.archives++;
  else if (p.startsWith('curations/')) byArea.curations++;
  else if (p.startsWith('claims/')) byArea.claims++;
  else if (p.startsWith('src/') || p.startsWith('scripts/')) byArea.code++;
  else byArea.other++;
}

const isCrawlOnlyPr =
  files.length > 0 &&
  byArea.archives === 0 &&
  byArea.curations === 0 &&
  byArea.code === 0 &&
  byArea.other === 0 &&
  (byArea.ingest > 0 || byArea.claims > 0);

if (isCrawlOnlyPr) {
  console.log(`🕷️ 检测到纯爬虫采集 PR（ingest: ${byArea.ingest}, claims: ${byArea.claims}），已通过 CI 硬门禁校验，免人工审核。`);
  if (shouldComment) {
    runGh([
      'pr',
      'comment',
      prNumber,
      '--body',
      `### 🕷️ 爬虫采集资源自动放行\n- 变更范围：\`ingest/\` (${byArea.ingest} 个文件)、\`claims/\` (${byArea.claims} 个文件)\n- 规则：现有权威 API 抓取资源通过 \`validate:archives && build\` 后免人工审核，直接合入。`,
    ]);
  }
  if (shouldAutoMerge) {
    runGh(['pr', 'merge', prNumber, '--merge', '--delete-branch']);
    console.log(`🎉 纯爬虫 PR #${prNumber} 已免审自动合并到 main！`);
  }
  process.exit(0);
}

// 从 diff 中抽取新增的展品 JSON 样本（最多 sampleLimit 条），避免把几千条全塞给小模型
const addedLines = prDiff
  .split('\n')
  .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
  .map((line) => line.slice(1));

const sampledExhibits = [];
const ruleWarnings = [];

for (const line of addedLines) {
  if (sampledExhibits.length >= sampleLimit) break;
  const trimmed = line.trim().replace(/,$/, '');
  if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) continue;
  try {
    const obj = JSON.parse(trimmed);
    if (obj.id && obj.title) {
      sampledExhibits.push({
        id: obj.id,
        branch: obj.branch,
        zone: obj.zone,
        title: obj.title,
        year: obj.yearLabel || obj.year,
        license: obj.license,
        officialPage: obj.officialPage,
        summaryZh: typeof obj.summaryZh === 'string' ? obj.summaryZh.slice(0, 140) : undefined,
      });
      if (!obj.officialPage) ruleWarnings.push(`${obj.id}: 缺少 officialPage`);
      if (!obj.license) ruleWarnings.push(`${obj.id}: 缺少 license`);
      if (obj.title?.zh && obj.title.zh === obj.title.en) {
        ruleWarnings.push(`${obj.id}: title.zh 与英文完全相同，疑似未翻译`);
      }
    }
  } catch {
    // 忽略非单行 JSON
  }
}

const diffSnippet =
  sampledExhibits.length > 0
    ? JSON.stringify(sampledExhibits.slice(0, 4), null, 2).slice(0, 850)
    : [
        `改动文件列表: ${files.map((f) => f.path).slice(0, 12).join(', ')}`,
        '',
        addedLines.slice(0, 20).join('\n').slice(0, 800),
      ].join('\n');

const systemPrompt = '你是「人类科技与算法文化遗产博物馆」的 PR 审阅助手。直接输出简洁中文审阅结论，不要输出思考过程。';
const prompt = [
  `请根据下面 PR 摘要与抽样数据，用简洁大白话给出把关意见。`,
  ``,
  `PR #${prMeta.number}: ${prMeta.title}`,
  `作者: ${prMeta.author?.login || 'unknown'} | +${prMeta.additions} / -${prMeta.deletions}`,
  `改动分布: ingest=${byArea.ingest}, archives=${byArea.archives}, curations=${byArea.curations}, claims=${byArea.claims}, code=${byArea.code}`,
  `硬规则预检告警: ${ruleWarnings.length > 0 ? ruleWarnings.join('; ') : '无明显字段缺失'}`,
  ``,
  `抽样变更内容:`,
  diffSnippet,
  ``,
  `请严格按以下 4 点直接输出最终中文审阅报告（总字数 250 字以内）：`,
  `1. 结论：【建议合并】或【建议先修改】`,
  `2. 版权与来源：是否来自官方博物馆/Wikidata/开源协议，有无可疑商业图库`,
  `3. 中文展签与分类质量：中文标题/简介是否通顺自然、展区归类是否合理（如果是代码PR则简述代码改动目的）`,
  `4. 需要人工留意的问题（若无则写“无”）`,
].join('\n');

async function callOllama(baseUrl) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const ollamaEndpoint = `${cleanBase}/api/chat`;
  console.log(`🤖 正在调用本地推理服务 (${cleanBase}) 模型 ${modelId} 进行审阅（抽样 ${sampledExhibits.length} 条）...`);
  const res = await fetch(ollamaEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelId,
      stream: false,
      think: false,
      options: { temperature: 0.2, num_predict: 450 },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (res.status === 404) {
    // 自动兼容 llama-server OpenAI /v1/chat/completions 流式接口，避免 CPU 推理等待首字节超时
    const oaiEndpoint = `${cleanBase}/v1/chat/completions`;
    const oaiRes = await fetch(oaiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelId,
        stream: true,
        temperature: 0.2,
        max_tokens: 180,
        chat_template_kwargs: { enable_thinking: false },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!oaiRes.ok) {
      throw new Error(`OpenAI/llama-server API ${oaiRes.status}: ${await oaiRes.text()}`);
    }
    const reader = oaiRes.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    let content = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:') || trimmed === 'data: [DONE]') continue;
        try {
          const chunk = JSON.parse(trimmed.slice(5).trim());
          const delta = chunk.choices?.[0]?.delta?.content;
          if (delta) content += delta;
        } catch {
          // ignore partial SSE line
        }
      }
    }
    return content.trim();
  }
  if (!res.ok) {
    throw new Error(`Ollama API ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return String(data.message?.content || '').trim();
}

function callMacMiniMlx() {
  const sshHost = resolveSshHost();
  console.log(`🤖 正在调用 ${sshHost} 上的 ${modelId} 进行审阅（抽样 ${sampledExhibits.length} 条）...`);

  const remotePy = `
import os, sys
prompt = sys.stdin.read()
model_id = ${JSON.stringify(modelId)}
os.environ["HF_HUB_OFFLINE"] = "1"
venv_site = "/Users/zmg/Projects/moku_layer/.venv_mlx/lib/python3.13/site-packages"
if os.path.isdir(venv_site) and venv_site not in sys.path:
    sys.path.insert(0, venv_site)

from mlx_lm import load, generate
from mlx_lm.sample_utils import make_sampler

model, tokenizer = load(model_id)
messages = [
    {"role": "system", "content": ${JSON.stringify(systemPrompt)}},
    {"role": "user", "content": prompt},
]
try:
    text = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True, enable_thinking=False)
except TypeError:
    text = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)

out = generate(model, tokenizer, prompt=text, max_tokens=450, sampler=make_sampler(temp=0.2), verbose=False)
print(out.strip())
`;

  const remotePyB64 = Buffer.from(remotePy, 'utf-8').toString('base64');
  const venvPy = '/Users/zmg/Projects/moku_layer/.venv_mlx/bin/python3';
  const remoteShellCmd = `export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"; PY=$( [ -x "${venvPy}" ] && echo "${venvPy}" || echo "python3" ); $PY -c "exec(__import__('base64').b64decode('${remotePyB64}').decode())"`;

  const runner =
    sshHost === 'local'
      ? spawnSync('python3', ['-c', remotePy], { input: prompt, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 })
      : spawnSync('ssh', ['-o', 'ConnectTimeout=8', sshHost, remoteShellCmd], {
          input: prompt,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });

  if (runner.status !== 0) {
    console.error(`❌ 调用 ${sshHost} 失败（exit ${runner.status}）：`);
    if (runner.stderr) console.error(runner.stderr);
    if (runner.stdout) console.error(runner.stdout);
    process.exit(runner.status || 1);
  }
  return (runner.stdout || '').trim();
}

const rawOut = ollamaUrl ? await callOllama(ollamaUrl) : callMacMiniMlx();
const report = rawOut
  .replace(/^==========\s*/gm, '')
  .replace(/^(Prompt|Generation|Peak memory):.*$/gm, '')
  .replace(/<think>[\s\S]*?<\/think>/g, '')
  .trim();

console.log(`\n================ ${path.basename(modelId)} PR 审阅报告 ================\n`);
console.log(report);
console.log('\n======================================================\n');

const requiresHumanReview = byArea.archives > 0 || byArea.curations > 0 || byArea.code > 0 || byArea.other > 0;
const isApprovedByQwen =
  !requiresHumanReview &&
  report.includes('建议合并') &&
  !report.includes('建议先修改') &&
  ruleWarnings.length === 0;

if (shouldComment && (report || requiresHumanReview)) {
  const widgetNotice =
    widgetFiles.length > 0
      ? `\n- ⚠️ **含自研互动仿真 \`widget.tsx\`（${widgetFiles.length} 个）**：请人工核验是否由 **Google / OpenAI / Anthropic 旗舰模型** 构建，并完成本地预览验收。`
      : '';
  const reviewNotice = requiresHumanReview
    ? `\n- 🛑 **需人工审核**：本 PR 包含主动提交内容（\`archives/\` ${byArea.archives}、\`curations/\` ${byArea.curations}、\`src/scripts\` ${byArea.code}），已按规则拦截自动合并。${widgetNotice}`
    : '';
  const body = [
    `### 🤖 PR 把关与分流报告 (${path.basename(modelId)})`,
    `- 抽样条目：${sampledExhibits.length} 条 | 预检告警：${ruleWarnings.length} 条${reviewNotice}`,
    ``,
    report,
  ].join('\n');
  runGh(['pr', 'comment', prNumber, '--body', body]);
  console.log(`✓ 已将审阅报告评论到 PR #${prNumber}`);
}

if (shouldAutoMerge) {
  if (requiresHumanReview) {
    console.log(`🛡️ 该 PR 包含主动提交内容或代码改动，已跳过自动合并，请人工审核后 Merge。`);
  } else if (isApprovedByQwen) {
    console.log(`✅ 纯数据/策展 PR 校验无告警且 Qwen 判定【建议合并】，正在自动合并 PR #${prNumber}...`);
    runGh(['pr', 'merge', prNumber, '--merge', '--delete-branch']);
    console.log(`🎉 PR #${prNumber} 已自动合并到 main！`);
  } else {
    console.log(
      `⏸️ 保留人工审核（requiresHumanReview=${requiresHumanReview}, 预检告警=${ruleWarnings.length}）。`
    );
  }
}
