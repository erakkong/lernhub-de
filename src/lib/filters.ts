import { BADGE_DEFINITIONS } from "@/lib/constants";
import {
  BadgeDefinition,
  MaterialComment,
  MaterialFilters,
  StudyMaterial,
  UserProfile,
} from "@/types";

export function filterAndSortMaterials(
  materials: StudyMaterial[],
  filters: MaterialFilters
): StudyMaterial[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = materials.filter((item) => {
    if (filters.bundesland !== "Alle" && item.bundesland !== filters.bundesland) {
      return false;
    }
    if (filters.schulform !== "Alle" && item.schulform !== filters.schulform) {
      return false;
    }
    if (filters.klassenstufe !== "Alle" && item.klassenstufe !== filters.klassenstufe) {
      return false;
    }
    if (filters.fach !== "Alle" && item.fach !== filters.fach) {
      return false;
    }
    if (filters.niveau !== "Alle" && item.niveau !== filters.niveau) {
      return false;
    }

    if (normalizedQuery) {
      const haystack = [
        item.title,
        item.description,
        item.fach,
        item.bundesland,
        item.schulform,
        item.klassenstufe,
        item.authorName,
        ...item.tags,
      ]
        .join(" ")
        .toLowerCase();

      const terms = normalizedQuery.split(/\s+/).filter(Boolean);
      const matchesAll = terms.every((term) => haystack.includes(term));
      if (!matchesAll) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (filters.sort === "newest") {
    sorted.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } else if (filters.sort === "top_rated") {
    sorted.sort((a, b) => b.upvotes - a.upvotes || b.downloads - a.downloads);
  } else if (filters.sort === "most_downloaded") {
    sorted.sort((a, b) => b.downloads - a.downloads || b.upvotes - a.upvotes);
  }

  return sorted;
}

export function countActiveFilters(filters: MaterialFilters): number {
  let count = 0;
  if (filters.bundesland !== "Alle") count++;
  if (filters.schulform !== "Alle") count++;
  if (filters.klassenstufe !== "Alle") count++;
  if (filters.fach !== "Alle") count++;
  if (filters.niveau !== "Alle") count++;
  return count;
}

export interface ComputedGamification {
  uploadsCount: number;
  totalUpvotesReceived: number;
  totalDownloadsReceived: number;
  commentsCount: number;
  earnedBadges: BadgeDefinition[];
  lockedBadges: BadgeDefinition[];
  xp: number;
  level: number;
  levelTitle: string;
  nextLevelXp: number;
  levelProgressPercent: number;
}

const LEVEL_TITLES = [
  "Lern-Starter",
  "Skript-Sammler",
  "Klausur-Profi",
  "Oberstufen-Guide",
  "Abi-Mentor",
  "Wissens-Champion",
];

export function computeUserGamification(
  user: UserProfile | null,
  materials: StudyMaterial[],
  comments: MaterialComment[],
  bookmarkedIds: string[],
  upvotedIds: string[]
): ComputedGamification {
  if (!user) {
    return {
      uploadsCount: 0,
      totalUpvotesReceived: 0,
      totalDownloadsReceived: 0,
      commentsCount: 0,
      earnedBadges: [],
      lockedBadges: BADGE_DEFINITIONS,
      xp: 0,
      level: 1,
      levelTitle: LEVEL_TITLES[0],
      nextLevelXp: 200,
      levelProgressPercent: 0,
    };
  }

  const userMaterials = materials.filter((m) => m.authorId === user.id);
  const uploadsCount = userMaterials.length;
  const totalUpvotesReceived = userMaterials.reduce((sum, m) => sum + m.upvotes, 0);
  const totalDownloadsReceived = userMaterials.reduce((sum, m) => sum + m.downloads, 0);
  const commentsCount = comments.filter((c) => c.authorId === user.id).length;

  const hasOberstufeUpload = userMaterials.some((m) =>
    ["Abitur", "12. Klasse (J1 / Q1)", "13. Klasse (J2 / Q2)"].includes(m.klassenstufe)
  );

  const earnedMap: Record<string, boolean> = {
    first_upload: uploadsCount >= 1,
    abi_retter: hasOberstufeUpload || totalUpvotesReceived >= 25,
    hundred_downloads: totalDownloadsReceived >= 100,
    wissens_teiler: uploadsCount >= 3,
    community_helfer:
      commentsCount >= 1 || bookmarkedIds.length + upvotedIds.length >= 2,
    qualitaets_siegel: totalUpvotesReceived >= 100,
  };

  const earnedBadges = BADGE_DEFINITIONS.filter((b) => earnedMap[b.id]);
  const lockedBadges = BADGE_DEFINITIONS.filter((b) => !earnedMap[b.id]);

  const badgeXp = earnedBadges.reduce((sum, b) => sum + b.xpBonus, 0);
  const xp =
    uploadsCount * 50 +
    totalUpvotesReceived * 10 +
    totalDownloadsReceived * 2 +
    commentsCount * 10 +
    badgeXp;

  const xpPerLevel = 250;
  const level = Math.max(1, Math.floor(xp / xpPerLevel) + 1);
  const currentFloor = (level - 1) * xpPerLevel;
  const nextLevelXp = level * xpPerLevel;
  const levelProgressPercent = Math.min(
    100,
    Math.round(((xp - currentFloor) / xpPerLevel) * 100)
  );
  const levelTitle = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  return {
    uploadsCount,
    totalUpvotesReceived,
    totalDownloadsReceived,
    commentsCount,
    earnedBadges,
    lockedBadges,
    xp,
    level,
    levelTitle,
    nextLevelXp,
    levelProgressPercent,
  };
}
