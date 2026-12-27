import { ALL_CARDS, CARDS_BY_ID, WORLDS, getWorldCards } from '../data/worlds';
import type {
  FlashcardData,
  LearningCard,
  SessionMinutes,
  UserProgress,
  WorldId,
} from '../types/curriculum';
import { isDue, todayISO } from './sm2';

export interface BuiltSession {
  id: string;
  label: string;
  worldId: WorldId | 'mixed';
  minutes: SessionMinutes;
  cards: LearningCard[];
  mode: 'quest' | 'review';
}

export function getWorldStats(worldId: WorldId, progress: UserProgress) {
  const cards = getWorldCards(worldId);
  const doneSet = new Set(progress.completedCardIds);
  const completed = cards.filter((c) => doneSet.has(c.id)).length;
  const foundations = cards.filter((c) => c.tier === 'foundations');
  const foundationsDone = foundations.filter((c) => doneSet.has(c.id)).length;
  const architectUnlocked =
    foundations.length === 0 || foundationsDone / foundations.length >= 0.5;
  const pct = cards.length ? Math.round((completed / cards.length) * 100) : 0;
  return {
    total: cards.length,
    completed,
    pct,
    foundationsTotal: foundations.length,
    foundationsDone,
    architectUnlocked,
  };
}

export function getDueFlashcards(progress: UserProgress, nowISO: string = todayISO()): FlashcardData[] {
  const allFlashcards = ALL_CARDS.filter((c): c is FlashcardData => c.type === 'flashcard');
  const queuedSet = new Set(progress.queuedReviewIds);

  const due = allFlashcards.filter((fc) => queuedSet.has(fc.id) || isDue(progress.sm2[fc.id], nowISO));
  return due;
}

export function recommendNextWorld(progress: UserProgress): WorldId {
  for (const w of WORLDS) {
    const st = getWorldStats(w.id, progress);
    if (st.pct < 100) return w.id;
  }
  return 'w1';
}

function prioritizeTier(cards: LearningCard[], architectUnlocked: boolean, doneSet: Set<string>): LearningCard[] {
  const uncompleted = cards.filter((c) => !doneSet.has(c.id));
  const pool = uncompleted.length > 0 ? uncompleted : cards;

  if (!architectUnlocked) {
    const fnd = pool.filter((c) => c.tier === 'foundations');
    const arc = pool.filter((c) => c.tier === 'architect');
    return [...fnd, ...arc];
  }
  return pool;
}

/**
 * Builds the Unified Learn -> Play -> Retain session:
 * - 3m: 1 Brief -> 2 Interactive Drills -> 1 Recall Flashcard (4 cards)
 * - 5m: 1 Brief -> 4 Interactive Drills -> 2 Recall Flashcards (7 cards)
 * - 10m: 2 Briefs -> 6 Interactive Drills -> 3 Recall Flashcards (11 cards)
 */
export function buildDailyQuest(
  progress: UserProgress,
  minutes: SessionMinutes,
  targetWorldId?: WorldId
): BuiltSession {
  const worldId = targetWorldId ?? recommendNextWorld(progress);
  const worldMeta = WORLDS.find((w) => w.id === worldId) ?? WORLDS[0];
  const worldStats = getWorldStats(worldId, progress);
  const doneSet = new Set(progress.completedCardIds);

  const worldCards = getWorldCards(worldId);
  const briefs = prioritizeTier(
    worldCards.filter((c) => c.type === 'brief'),
    worldStats.architectUnlocked,
    doneSet
  );
  const swipes = prioritizeTier(
    worldCards.filter((c) => c.type === 'swipe'),
    worldStats.architectUnlocked,
    doneSet
  );
  const matchers = prioritizeTier(
    worldCards.filter((c) => c.type === 'matcher'),
    worldStats.architectUnlocked,
    doneSet
  );
  const dilemmas = prioritizeTier(
    worldCards.filter((c) => c.type === 'dilemma'),
    worldStats.architectUnlocked,
    doneSet
  );
  const worldFlashcards = prioritizeTier(
    worldCards.filter((c) => c.type === 'flashcard'),
    worldStats.architectUnlocked,
    doneSet
  );

  const cfg =
    minutes === 3
      ? { briefs: 1, drills: 2, recalls: 1 }
      : minutes === 10
        ? { briefs: 2, drills: 6, recalls: 3 }
        : { briefs: 1, drills: 4, recalls: 2 };

  const selected: LearningCard[] = [];
  const usedIds = new Set<string>();
  const pushUnique = (c: LearningCard | undefined) => {
    if (c && !usedIds.has(c.id)) {
      usedIds.add(c.id);
      selected.push(c);
    }
  };

  // Step 1: Calm Micro-Brief(s)
  for (let i = 0; i < cfg.briefs; i++) {
    pushUnique(briefs[i]);
  }

  // Step 2: Mixed Interactive Mini-Drills (Swipe, Matcher, Dilemma rotation)
  const drillMix: LearningCard[] = [];
  const maxLen = Math.max(swipes.length, matchers.length, dilemmas.length);
  for (let i = 0; i < maxLen; i++) {
    if (swipes[i]) drillMix.push(swipes[i]);
    if (i === 0 && matchers[0]) drillMix.push(matchers[0]);
    if (dilemmas[i]) drillMix.push(dilemmas[i]);
    if (i > 0 && matchers[i]) drillMix.push(matchers[i]);
  }
  let drillsAdded = 0;
  for (const d of drillMix) {
    if (drillsAdded >= cfg.drills) break;
    if (!usedIds.has(d.id)) {
      pushUnique(d);
      drillsAdded++;
    }
  }

  // Step 3: SM-2 Smart Flashcard Recall (prioritize globally due flashcards + world flashcards)
  const dueGlobal = getDueFlashcards(progress);
  const recallPool = [...dueGlobal, ...worldFlashcards];
  let recallsAdded = 0;
  for (const fc of recallPool) {
    if (recallsAdded >= cfg.recalls) break;
    if (!usedIds.has(fc.id)) {
      pushUnique(fc);
      recallsAdded++;
    }
  }

  // Backfill if a tiny edge case left fewer than 4 cards
  for (const c of worldCards) {
    if (selected.length >= cfg.briefs + cfg.drills + cfg.recalls) break;
    pushUnique(c);
  }

  return {
    id: `quest-${worldId}-${Date.now()}`,
    label: `${worldMeta.shortTitle} · ${minutes}m Quest`,
    worldId,
    minutes,
    cards: selected,
    mode: 'quest',
  };
}

export function buildFlashcardReviewSession(progress: UserProgress, limit = 8): BuiltSession {
  const due = getDueFlashcards(progress);
  const allFlashcards = ALL_CARDS.filter((c): c is FlashcardData => c.type === 'flashcard');
  const seen = new Set(due.map((d) => d.id));
  const extra = allFlashcards.filter((c) => !seen.has(c.id));
  const cards = [...due, ...extra].slice(0, limit);

  return {
    id: `review-${Date.now()}`,
    label: due.length > 0 ? `Smart Recall (${due.length} Due)` : 'Flashcard Recall Sprint',
    worldId: 'mixed',
    minutes: 5,
    cards,
    mode: 'review',
  };
}

export function findRelatedFlashcard(card: LearningCard): string | null {
  if (card.type === 'flashcard') return card.id;
  if (card.type === 'swipe' && card.linkedFlashcardId && CARDS_BY_ID[card.linkedFlashcardId]) {
    return card.linkedFlashcardId;
  }
  const sameWorldFlash = ALL_CARDS.find(
    (c) =>
      c.type === 'flashcard' &&
      c.worldId === card.worldId &&
      c.tags.some((t) => card.tags.includes(t))
  );
  if (sameWorldFlash) return sameWorldFlash.id;
  const fallback = ALL_CARDS.find((c) => c.type === 'flashcard' && c.worldId === card.worldId);
  return fallback?.id ?? null;
}
