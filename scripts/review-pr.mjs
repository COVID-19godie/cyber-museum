#!/usr/bin/env node
/**
 * 使用局域网 Mac mini 上的本地 Qwen3-4B 模型对 GitHub PR 进行低成本自动把关审阅。
 *
 * 用法：
 *   node scripts/review-pr.mjs <PR编号> [--comment] [--sample 12] [--host macmini] [--model mlx-community/Qwen3-4B-Instruct-2507-4bit]
 */
import { execFileSync, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const prNumber = args.find((a) => /^\d+$/.test(a));

if (!prNumber) {
  console.error('用法: node scripts/review-pr.mjs <PR编号> [--comment] [--sample 12] [--host macmini]');
  process.exit(1);
}

function getFlag(name, fallback) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const shouldComment = args.includes('--comment');
const sampleLimit = Number(getFlag('--sample', '12')) || 12;
const sshHost = getFlag('--host', process.env.MACMINI_HOST || 'macmini');
const modelId = getFlag('--model', process.env.QWEN_MODEL || 'mlx-community/Qwen3-4B-Instruct-2507-4bit');

const ghBin = process.env.GH_BIN || path.join(os.homedir(), '.local/bin/gh');

function runGh(ghArgs) {
  try {
    return execFileSync(ghBin, ghArgs, { encoding: 'utf-8', maxBuffer: 20 * 1024 * 1024 });
  } catch {
    return execFileSync('gh', ghArgs, { encoding: 'utf-8', maxBuffer: 20 * 1024 * 1024 });
  }
}

console.log(`🔍 正在拉取 PR #${prNumber} 信息...`);
const prMeta = JSON.parse(
  runGh(['pr', 'view', prNumber, '--json', 'number,title,author,url,additions,deletions,files'])
);
const prDiff = runGh(['pr', 'diff', prNumber]);

const files = prMeta.files ?? [];
const byArea = { ingest: 0, archives: 0, curations: 0, claims: 0, code: 0, other: 0 };
for (const f of files) {
  const p = f.path || '';
  if (p.startsWith('ingest/')) byArea.ingest++;
  else if (p.startsWith('archives/')) byArea.archives++;
  else if (p.startsWith('curations/')) byArea.curations++;
  else if (p.startsWith('claims/')) byArea.claims++;
  else if (p.startsWith('src/') || p.startsWith('scripts/')) byArea.code++;
  else byArea.other++;
}

// 从 diff 中抽取新增的展品 JSON 样本（最多 sampleLimit 条），避免把几千条全塞给 4B 模型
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
    ? JSON.stringify(sampledExhibits, null, 2)
    : addedLines.slice(0, 80).join('\n').slice(0, 3500);

const prompt = [
  `你是「人类科技与算法文化遗产博物馆」的 PR 审阅助手。请根据下面 PR 摘要与抽样数据，用简洁大白话给出把关意见。`,
  ``,
  `PR #${prMeta.number}: ${prMeta.title}`,
  `作者: ${prMeta.author?.login || 'unknown'} | +${prMeta.additions} / -${prMeta.deletions}`,
  `改动分布: ingest=${byArea.ingest}, archives=${byArea.archives}, curations=${byArea.curations}, claims=${byArea.claims}, code=${byArea.code}`,
  `硬规则预检告警: ${ruleWarnings.length > 0 ? ruleWarnings.join('; ') : '无明显字段缺失'}`,
  ``,
  `抽样变更内容:`,
  diffSnippet,
  ``,
  `请严格按以下 4 点输出中文审阅报告（总字数 250 字以内）：`,
  `1. 结论：【建议合并】或【建议先修改】`,
  `2. 版权与来源：是否来自官方博物馆/Wikidata/开源协议，有无可疑商业图库`,
  `3. 中文展签与分类质量：中文标题/简介是否通顺自然、展区归类是否合理`,
  `4. 需要人工留意的问题（若无则写“无”）`,
].join('\n');

console.log(`🤖 正在调用 ${sshHost} 上的 ${modelId} 进行审阅（抽样 ${sampledExhibits.length} 条）...`);

const remotePy = `
import subprocess, sys, shutil
prompt = sys.stdin.read()
model = ${JSON.stringify(modelId)}
cmd = None
if shutil.which("mlx_lm.generate"):
    cmd = ["mlx_lm.generate", "--model", model, "--max-tokens", "600", "--temp", "0.2", "--prompt", prompt]
else:
    cmd = [sys.executable, "-m", "mlx_lm.generate", "--model", model, "--max-tokens", "600", "--temp", "0.2", "--prompt", prompt]
res = subprocess.run(cmd, text=True)
sys.exit(res.returncode)
`;

const runner =
  sshHost === 'local'
    ? spawnSync('python3', ['-c', remotePy], { input: prompt, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 })
    : spawnSync(
        'ssh',
        [
          '-o',
          'ConnectTimeout=8',
          sshHost,
          'export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"; python3 -c ' + JSON.stringify(remotePy),
        ],
        { input: prompt, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }
      );

if (runner.status !== 0) {
  console.error(`❌ 调用 ${sshHost} 失败（exit ${runner.status}）：`);
  if (runner.stderr) console.error(runner.stderr);
  if (runner.stdout) console.error(runner.stdout);
  process.exit(runner.status || 1);
}

const report = (runner.stdout || '').trim();
console.log('\n================ Qwen3-4B PR 审阅报告 ================\n');
console.log(report);
console.log('\n======================================================\n');

if (shouldComment && report) {
  const body = [
    `### 🤖 Mac mini 本地 Qwen3-4B 自动把关报告`,
    `- 抽样条目：${sampledExhibits.length} 条 | 预检告警：${ruleWarnings.length} 条`,
    ``,
    report,
  ].join('\n');
  runGh(['pr', 'comment', prNumber, '--body', body]);
  console.log(`✓ 已将审阅报告评论到 PR #${prNumber}`);
}
