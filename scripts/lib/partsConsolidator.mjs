import fs from 'node:fs';
import path from 'node:path';

/**
 * Matches titles that represent trivial standalone parts, accessories,
 * packaging, or fragments rather than primary museum exhibits.
 */
export const PART_TITLE_RE = new RegExp(
  [
    '(?:^|\\b)(?:lid for|cover for|power supply for|cable for|cord for|',
    'spare\\s+(?:part|wheel|tyre|tire|bulb|lamp|fuse|valve|tube|blade|coil|battery|ribbon|spool|reel|kit|set|component|unit)|',
    'fragment of|manual for|instruction booklet|instruction manual|',
    'empty box|packing case|cardboard box|carrying case for|',
    'plug for|bracket for|component part of|',
    '^(?:part|component|detail|section|piece)\\s+of\\b)',
    '|^(?:screw|washer|nut|bolt|gasket|fuse|knob|handle|pedal|strap|tray|lid|cover|plug|cable|cord|adapter|charger|bracket|spacer|bushing|spring|rivet|pin)s?(?:\\s+(?:for|of|to|from)\\b|,|$)',
  ].join(''),
  'i'
);

const RULE_B_FOR_RE =
  /\b(power supply|lid|cover|case|keyboard|cable|cord|manual|instruction|spare|attachment|accessory|fragment|handle|stand|lens|chassis|circuit board|motherboard|pcb|plug|valve|tube|box|tray|reel|spool|pedal|strap|battery|charger|adapter)\s+(for|of|to)\s+(.+)/i;
const RULE_B_PREFIX_RE = /^(part|component|detail|section|piece)\s+of\s+(.+)/i;

const MAX_PARTS_PER_PARENT = 50;

function getTitleText(item) {
  return (item.title?.en || item.title?.zh || '').trim();
}

function normalizeInstitution(name) {
  return (name || 'unknown')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Extract base accession number by stripping part suffixes such as
 * `/1`, `pt.2`, `(part 1)`, `(1)`, or trailing `-1` on multi-segment IDs.
 */
export function extractBaseAccession(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let s = raw.trim();
  s = s.replace(/\s*\(\s*(?:(?:part|pt\.?)\s*)?[0-9]+[a-z]?(?:\s*[-–,]\s*[a-z0-9]+)*\s*\)$/i, '');
  s = s.replace(/(?:\s+|-)(?:pt\.?|part)\s*[0-9]+[a-z]?$/i, '');
  s = s.replace(/\/[0-9]+[a-z0-9-]*$/i, '');
  s = s.replace(/^([A-Z]*[0-9]+[-.][0-9]+)-[0-9]+[a-z]?$/i, '$1');
  return s.trim().toUpperCase().replace(/\s+/g, '');
}

function hasPartSuffix(raw) {
  if (!raw || typeof raw !== 'string') return false;
  const base = extractBaseAccession(raw);
  const norm = raw.trim().toUpperCase().replace(/\s+/g, '');
  return Boolean(base && norm && base !== norm);
}

function normalizeTitleForMatch(raw) {
  return (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ' ')
    .trim();
}

function cleanTargetPhrase(raw) {
  let s = (raw || '').trim();
  // Drop trailing maker/date clauses
  s = s.replace(/\.\s+(made|manufactured|built|used|by)\b.*$/i, '');
  s = s.replace(/,\s*(?:c\.?\s*)?\d{4}(?:[-–]\d{2,4})?\.?$/i, '');
  s = s.replace(/\s*\([^)]*\)\s*$/g, '');
  s = s.replace(/^(?:a|an|the)\s+/i, '');
  s = s.replace(/[.,;:!?]+$/, '').trim();
  return s;
}

function extractRuleBTarget(item) {
  if (item.branch === 'algorithms') return '';
  const title = getTitleText(item);
  if (!title) return '';

  const prefixMatch = title.match(RULE_B_PREFIX_RE);
  if (prefixMatch) {
    return cleanTargetPhrase(prefixMatch[2]);
  }

  const m = title.match(RULE_B_FOR_RE);
  if (!m) return '';

  const noun = m[1].toLowerCase();
  const prep = m[2].toLowerCase();
  const before = title.slice(0, m.index);

  // Skip whole-object descriptions like "adding machine with keyboard for ..."
  if (/\bwith\s+(?:(?:a|an|the)\s+)?$/i.test(before)) return '';
  // Skip prose/paper/artwork phrases like "A Case for ..." or "discussing the case of ..." or "box of pills"
  if (noun === 'case' && (prep === 'of' || /\b(?:a|the)\s*$/i.test(before) || before.trim() === '')) {
    return '';
  }
  if (noun === 'box' && prep === 'of') return '';

  return cleanTargetPhrase(m[3]);
}

function toPartSummary(item) {
  return {
    id: item.id,
    title: item.title,
    yearLabel: item.yearLabel ?? null,
    accessionNumber: item.accessionNumber ?? null,
    image: item.image ?? null,
    officialPage: item.officialPage ?? null,
  };
}

function attachPart(parent, child) {
  if (!parent.parts) parent.parts = [];
  if (parent.parts.length >= MAX_PARTS_PER_PARENT) return;
  if (parent.parts.some((p) => p.id === child.id)) return;
  parent.parts.push(toPartSummary(child));
}

function pickBestParent(items, flagshipIds) {
  const scored = items.map((item) => {
    const isFlagship = item.isFlagship === true || flagshipIds.has(item.id);
    const title = getTitleText(item);
    const noSuffix = !hasPartSuffix(item.accessionNumber);
    const notPartTitle = !PART_TITLE_RE.test(title);
    const hasImage = Boolean(item.image);
    const titleLen = title.length || 9999;

    return {
      item,
      isFlagship: isFlagship ? 1 : 0,
      cleanBoth: noSuffix && notPartTitle ? 1 : 0,
      notPartTitle: notPartTitle ? 1 : 0,
      hasImage: hasImage ? 1 : 0,
      titleLen,
    };
  });

  scored.sort((a, b) => {
    if (b.isFlagship !== a.isFlagship) return b.isFlagship - a.isFlagship;
    if (b.cleanBoth !== a.cleanBoth) return b.cleanBoth - a.cleanBoth;
    if (b.notPartTitle !== a.notPartTitle) return b.notPartTitle - a.notPartTitle;
    if (b.hasImage !== a.hasImage) return b.hasImage - a.hasImage;
    return a.titleLen - b.titleLen;
  });

  return scored[0].item;
}

/**
 * Consolidate parts/components into parent exhibits and quarantine orphan spare parts.
 * Mutates `byId` in place and writes `quarantinePath` if provided.
 */
export function consolidateParts(byId, options = {}) {
  const {
    flagshipIds = new Set(),
    quarantinePath = path.join('public', 'data', 'orphan-parts-quarantine.json'),
  } = options;

  const beforeCount = byId.size;
  let mergedByAccession = 0;
  let mergedByTitle = 0;

  // --- Rule A: Accession Number Grouping ---
  const accGroups = new Map();
  for (const item of byId.values()) {
    const base = extractBaseAccession(item.accessionNumber);
    if (!base || base.length < 4 || !/\d/.test(base)) continue;
    const inst = normalizeInstitution(item.institutionName);
    const key = `${inst}::${base}`;
    if (!accGroups.has(key)) accGroups.set(key, []);
    accGroups.get(key).push(item);
  }

  for (const group of accGroups.values()) {
    if (group.length < 2) continue;
    const parent = pickBestParent(group, flagshipIds);
    for (const member of group) {
      if (member.id === parent.id) continue;
      attachPart(parent, member);
      byId.delete(member.id);
      mergedByAccession++;
    }
  }

  // --- Rule B: Title-Based Parent Matching ---
  // Index non-part candidate parents by branch
  const candidatesByBranch = new Map();
  for (const item of byId.values()) {
    const title = getTitleText(item);
    if (!title || PART_TITLE_RE.test(title)) continue;
    const norm = normalizeTitleForMatch(title);
    if (!norm) continue;
    if (!candidatesByBranch.has(item.branch)) candidatesByBranch.set(item.branch, []);
    candidatesByBranch.get(item.branch).push({
      item,
      norm,
      isFlagship: item.isFlagship === true || flagshipIds.has(item.id),
    });
  }

  const ruleBToRemove = [];
  for (const item of byId.values()) {
    if (item.isFlagship === true || flagshipIds.has(item.id)) continue;
    if (item.parts && item.parts.length > 0) continue;

    const rawTarget = extractRuleBTarget(item);
    const targetNorm = normalizeTitleForMatch(rawTarget);
    if (!targetNorm || targetNorm.length < 4) continue;

    const candidates = candidatesByBranch.get(item.branch) || [];
    let bestMatch = null;
    let bestTier = 99;

    for (const cand of candidates) {
      if (cand.item.id === item.id) continue;
      if (!byId.has(cand.item.id)) continue;

      let tier = 99;
      if (cand.norm === targetNorm) {
        tier = 1;
      } else if (targetNorm.length >= 8 && cand.norm.length >= 8) {
        if (cand.norm.startsWith(targetNorm) || targetNorm.startsWith(cand.norm)) {
          tier = 2;
        } else if (cand.norm.includes(targetNorm)) {
          tier = 3;
        }
      }

      if (tier < bestTier) {
        bestTier = tier;
        bestMatch = cand;
      } else if (tier === bestTier && bestMatch) {
        if (cand.isFlagship && !bestMatch.isFlagship) {
          bestMatch = cand;
        } else if (cand.isFlagship === bestMatch.isFlagship && cand.norm.length < bestMatch.norm.length) {
          bestMatch = cand;
        }
      }
    }

    if (bestMatch) {
      attachPart(bestMatch.item, item);
      ruleBToRemove.push(item.id);
      mergedByTitle++;
    }
  }

  for (const id of ruleBToRemove) {
    byId.delete(id);
  }

  // --- Rule C: Orphan Spare Part Quarantine ---
  const quarantined = [];
  for (const item of Array.from(byId.values())) {
    if (item.isFlagship === true || flagshipIds.has(item.id)) continue;
    if (item.parts && item.parts.length > 0) continue;
    const title = getTitleText(item);
    if (!title || !PART_TITLE_RE.test(title)) continue;

    quarantined.push({
      id: item.id,
      branch: item.branch,
      zone: item.zone,
      title: item.title,
      institutionName: item.institutionName,
      accessionNumber: item.accessionNumber ?? null,
      officialPage: item.officialPage ?? null,
    });
    byId.delete(item.id);
  }

  if (quarantinePath) {
    fs.mkdirSync(path.dirname(quarantinePath), { recursive: true });
    fs.writeFileSync(
      quarantinePath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          totalQuarantined: quarantined.length,
          items: quarantined,
        },
        null,
        2
      )
    );
  }

  let parentsWithParts = 0;
  for (const item of byId.values()) {
    if (item.parts && item.parts.length > 0) parentsWithParts++;
  }

  return {
    beforeCount,
    afterCount: byId.size,
    mergedByAccession,
    mergedByTitle,
    totalMerged: mergedByAccession + mergedByTitle,
    parentsWithParts,
    quarantinedCount: quarantined.length,
  };
}
