import type { SessionMinutes, UserProgress } from '../types/curriculum';
import { addDaysISO, todayISO } from './sm2';

const STORAGE_KEY = 'sap_foundry_progress_v1';

export interface ArchitectRank {
  title: string;
  level: number;
  minXp: number;
  nextXp: number;
}

export const ARCHITECT_RANKS: ArchitectRank[] = [
  { title: 'Cloud Explorer', level: 1, minXp: 0, nextXp: 250 },
  { title: 'Clean Core Builder', level: 2, minXp: 250, nextXp: 700 },
  { title: 'Integration Strategist', level: 3, minXp: 700, nextXp: 1400 },
  { title: 'BTP Solutions Architect', level: 4, minXp: 1400, nextXp: 2400 },
  { title: 'Principal S/4 Architect', level: 5, minXp: 2400, nextXp: 3800 },
  { title: 'SAP Enterprise Master', level: 6, minXp: 3800, nextXp: 6000 },
];

export function getRankForXp(xp: number): ArchitectRank {
  for (let i = ARCHITECT_RANKS.length - 1; i >= 0; i--) {
    if (xp >= ARCHITECT_RANKS[i].minXp) return ARCHITECT_RANKS[i];
  }
  return ARCHITECT_RANKS[0];
}

export function createDefaultProgress(): UserProgress {
  return {
    version: 1,
    theme: 'dark',
    hapticsEnabled: true,
    preferredMinutes: 5,
    xp: 0,
    streakDays: 0,
    longestStreak: 0,
    lastActiveDate: null,
    sessionsCompleted: 0,
    completedCardIds: [],
    bookmarkedCardIds: [],
    sm2: {},
    queuedReviewIds: [],
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      version: 1,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      preferredMinutes: ([3, 5, 10].includes(Number(parsed.preferredMinutes))
        ? Number(parsed.preferredMinutes)
        : 5) as SessionMinutes,
      completedCardIds: Array.isArray(parsed.completedCardIds) ? parsed.completedCardIds : [],
      bookmarkedCardIds: Array.isArray(parsed.bookmarkedCardIds) ? parsed.bookmarkedCardIds : [],
      queuedReviewIds: Array.isArray(parsed.queuedReviewIds) ? parsed.queuedReviewIds : [],
      sm2: parsed.sm2 && typeof parsed.sm2 === 'object' ? parsed.sm2 : {},
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota exceptions cleanly
  }
}

export function recordSessionCompletion(progress: UserProgress, xpEarned: number): UserProgress {
  const today = todayISO();
  const yesterday = addDaysISO(today, -1);

  let streakDays = progress.streakDays;
  if (progress.lastActiveDate === today) {
    streakDays = Math.max(1, streakDays);
  } else if (progress.lastActiveDate === yesterday) {
    streakDays = streakDays + 1;
  } else {
    streakDays = 1;
  }

  return {
    ...progress,
    xp: progress.xp + xpEarned,
    streakDays,
    longestStreak: Math.max(progress.longestStreak, streakDays),
    lastActiveDate: today,
    sessionsCompleted: progress.sessionsCompleted + 1,
  };
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(
    {
      app: 'SAP Foundry',
      exportedAt: new Date().toISOString(),
      data: progress,
    },
    null,
    2
  );
}

export function parseImportedProgress(raw: string): UserProgress {
  const obj = JSON.parse(raw);
  const candidate = obj?.data && typeof obj.data === 'object' ? obj.data : obj;
  if (!candidate || typeof candidate !== 'object' || typeof candidate.xp !== 'number') {
    throw new Error('Invalid SAP Foundry backup file.');
  }
  const defaults = createDefaultProgress();
  return {
    ...defaults,
    ...candidate,
    version: 1,
  };
}
