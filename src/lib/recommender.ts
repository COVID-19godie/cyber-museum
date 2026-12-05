import type { CurationManifest, ResolvedArchive, ScienceBranchId } from '../types/archive';

const STORAGE_KEY = 'cyber-museum:interest-v1';

export interface InterestProfile {
  branches: Partial<Record<ScienceBranchId, number>>;
  tags: Record<string, number>;
  viewedIds: string[];
  likedIds: string[];
}

export function getInterestProfile(): InterestProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return { branches: {}, tags: {}, viewedIds: [], likedIds: [] };
}

export function recordExhibitView(item: {
  id: string;
  branch: ScienceBranchId;
  tags?: string[];
}): void {
  const prof = getInterestProfile();
  prof.branches[item.branch] = (prof.branches[item.branch] ?? 0) + 1;
  for (const t of item.tags ?? []) {
    prof.tags[t] = (prof.tags[t] ?? 0) + 1;
  }
  prof.viewedIds = [item.id, ...prof.viewedIds.filter((x) => x !== item.id)].slice(0, 40);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prof));
  } catch {
    // ignore
  }
}

export function toggleLikeExhibit(item: {
  id: string;
  branch: ScienceBranchId;
  tags?: string[];
}): boolean {
  const prof = getInterestProfile();
  const liked = prof.likedIds.includes(item.id);
  if (liked) {
    prof.likedIds = prof.likedIds.filter((x) => x !== item.id);
  } else {
    prof.likedIds = [item.id, ...prof.likedIds];
    prof.branches[item.branch] = (prof.branches[item.branch] ?? 0) + 3;
    for (const t of item.tags ?? []) {
      prof.tags[t] = (prof.tags[t] ?? 0) + 2;
    }
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prof));
  } catch {
    // ignore
  }
  return !liked;
}

/** Deterministic daily pick seeded by YYYY-MM-DD */
export function getDailyFeatured(archives: ResolvedArchive[], date = new Date()): ResolvedArchive | undefined {
  if (archives.length === 0) return undefined;
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return archives[hash % archives.length];
}

/** On This Day (exact MM-DD match, or closest milestones in current month) */
export function getOnThisDay(archives: ResolvedArchive[], date = new Date()): {
  exact: ResolvedArchive[];
  thisMonth: ResolvedArchive[];
  monthLabel: string;
} {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const todayKey = `${mm}-${dd}`;

  const exact = archives.filter((a) => a.monthDay === todayKey);
  const thisMonth = archives
    .filter((a) => a.monthDay && a.monthDay.startsWith(`${mm}-`) && a.monthDay !== todayKey)
    .sort((a, b) => (a.monthDay ?? '').localeCompare(b.monthDay ?? ''));

  return {
    exact,
    thisMonth,
    monthLabel: `${date.getMonth() + 1}月${date.getDate()}日`,
  };
}

export interface RecommendedItem {
  archive: ResolvedArchive;
  reason: string;
  score: number;
}

/** Personalized feed combining interest affinity + diversity exploration */
export function getPersonalizedFeed(
  archives: ResolvedArchive[],
  _curations: CurationManifest[],
  limit = 6
): RecommendedItem[] {
  const prof = getInterestProfile();
  const hasHistory = prof.viewedIds.length > 0 || prof.likedIds.length > 0;
  const viewedSet = new Set(prof.viewedIds);

  const scored: RecommendedItem[] = archives.map((a) => {
    let score = 0;
    let reason = '编辑部精选馆藏';

    if (hasHistory) {
      const bScore = (prof.branches[a.branch] ?? 0) * 2.5;
      let tagScore = 0;
      let topTag = '';
      for (const t of a.tags ?? []) {
        const w = prof.tags[t] ?? 0;
        if (w > 0) {
          tagScore += w * 1.8;
          if (!topTag) topTag = t;
        }
      }
      score = bScore + tagScore + (a.mediaLayer === 'native-3d' ? 1.2 : 0.4);
      if (viewedSet.has(a.id)) score -= 4; // downweight already viewed

      if (topTag) {
        reason = `匹配你的兴趣标签 #${topTag}`;
      } else if (bScore > 0) {
        reason = '基于你常逛的科技分馆推荐';
      } else {
        score += 1.5; // exploration bonus for unseen branches
        reason = '跨学科探索推荐';
      }
    } else {
      // Cold start: prioritize 3D, interactive embeds, and diverse branches
      score = (a.mediaLayer === 'native-3d' ? 3 : 1) + (a.resolvedFollows.length + a.resolvedPrecedes.length) * 0.5;
      reason = a.mediaLayer === 'native-3d' ? '3D 交互馆藏精选' : '编辑部推荐入门档案';
    }

    return { archive: a, reason, score };
  });

  scored.sort((x, y) => y.score - x.score);

  // Enforce branch diversity (at most 2 from same branch in top recommendations)
  const picked: RecommendedItem[] = [];
  const branchUsed: Record<string, number> = {};
  for (const cand of scored) {
    const b = cand.archive.branch;
    if ((branchUsed[b] ?? 0) >= 2 && picked.length < archives.length) continue;
    picked.push(cand);
    branchUsed[b] = (branchUsed[b] ?? 0) + 1;
    if (picked.length >= limit) break;
  }

  return picked;
}
