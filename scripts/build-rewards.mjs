import fs from 'node:fs';
import path from 'node:path';

function walk(dir, filename) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, filename));
    else if (!filename || entry.name === filename) results.push(full);
  }
  return results;
}

const LEVELS = [
  { level: 1, title: '见习馆员', minXp: 0 },
  { level: 2, title: '档案修复师', minXp: 120 },
  { level: 3, title: '展区策展人', minXp: 350 },
  { level: 4, title: '首席研究员', minXp: 800 },
  { level: 5, title: '副馆长', minXp: 1600 },
  { level: 6, title: '荣誉馆长', minXp: 3000 },
];

function computeLevel(xp) {
  let current = LEVELS[0];
  let next = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }
  return {
    level: current.level,
    rankTitle: current.title,
    nextLevelXp: next ? next.minXp : null,
  };
}

const ledger = new Map();

function ensureCurator(id, kind = 'human') {
  const key = (id || 'museum-core').trim();
  if (!ledger.has(key)) {
    ledger.set(key, {
      id: key,
      kind,
      curationXp: 0,
      ingestXp: 0,
      totalXp: 0,
      archivesCount: 0,
      essaysCount: 0,
      widgetsCount: 0,
      curationsCount: 0,
      ingestedItemsCount: 0,
      claimsCompleted: 0,
      badges: [],
    });
  }
  const entry = ledger.get(key);
  if (kind === 'agent' && entry.kind === 'human') {
    entry.kind = 'agent';
  }
  return entry;
}

// 1. Flagship Archives (+50 archive, +20 essay.md, +40 widget.tsx)
for (const file of walk('archives', 'archive.json')) {
  const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const dir = path.dirname(file);
  const hasEssay = fs.existsSync(path.join(dir, 'essay.md'));
  const hasWidget = fs.existsSync(path.join(dir, 'widget.tsx'));
  const contributors =
    Array.isArray(data.contributors) && data.contributors.length > 0
      ? data.contributors
      : ['museum-core'];

  const shareCount = contributors.length;
  for (const c of contributors) {
    const rec = ensureCurator(c, c.includes('agent') || c.includes('bot') ? 'agent' : 'human');
    rec.archivesCount += 1;
    if (hasEssay) rec.essaysCount += 1;
    if (hasWidget) rec.widgetsCount += 1;
    const pts = Math.round((50 + (hasEssay ? 20 : 0) + (hasWidget ? 40 : 0)) / shareCount);
    rec.curationXp += pts;
  }
}

// 2. Scrollytelling Curations (+100 each)
for (const file of walk('curations', 'curation.json')) {
  const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const curator = data.curator || 'museum-core';
  const rec = ensureCurator(curator, 'human');
  rec.curationsCount += 1;
  rec.curationXp += 100;
}

// 3. Batch Ingest Claims (capped + logarithmic anti-farming XP)
for (const file of walk('claims', null).filter((f) => f.endsWith('.json'))) {
  const c = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const ingested = Number(c.ingestedItems || 0);
  if (ingested <= 0 || c.assignee === 'unassigned') continue;
  const rec = ensureCurator(c.assignee, c.assigneeType === 'agent' ? 'agent' : 'human');
  rec.ingestedItemsCount += ingested;
  if (c.status === 'completed') rec.claimsCompleted += 1;
  // Cap linear part at 400 XP per claim + log10 bonus so bulk crawlers don't infinitely dwarf essays
  const claimXp = Math.min(ingested * 2, 400) + Math.round(Math.log10(Math.max(1, ingested)) * 60);
  rec.ingestXp += claimXp;
}

// Finalize totals, levels, and achievement badges
const curators = [];
for (const rec of ledger.values()) {
  rec.totalXp = rec.curationXp + rec.ingestXp;
  const lvl = computeLevel(rec.totalXp);
  rec.level = lvl.level;
  rec.rankTitle = lvl.rankTitle;
  rec.nextLevelXp = lvl.nextLevelXp;

  if (rec.archivesCount >= 10) rec.badges.push('旗舰策展人');
  if (rec.essaysCount >= 3) rec.badges.push('深度导览者');
  if (rec.widgetsCount >= 1) rec.badges.push('交互工匠');
  if (rec.curationsCount >= 2) rec.badges.push('专题策展大师');
  if (rec.ingestedItemsCount >= 100) rec.badges.push('万件开拓者');
  if (rec.badges.length === 0) rec.badges.push('馆藏建设者');

  curators.push(rec);
}

curators.sort((a, b) => b.totalXp - a.totalXp || a.id.localeCompare(b.id));

const out = {
  generatedAt: new Date().toISOString(),
  levels: LEVELS,
  totalCurators: curators.length,
  curators,
};

fs.mkdirSync(path.join('public', 'data'), { recursive: true });
fs.writeFileSync(path.join('public', 'data', 'rewards-ledger.json'), JSON.stringify(out, null, 2));
console.log(`✓ Built rewards ledger for ${curators.length} curators -> public/data/rewards-ledger.json`);
