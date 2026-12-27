export type WorldId = 'w1' | 'w2' | 'w3' | 'w4' | 'w5' | 'w6';
export type DifficultyTier = 'foundations' | 'architect';
export type CardType = 'brief' | 'swipe' | 'matcher' | 'dilemma' | 'flashcard';
export type SessionMinutes = 3 | 5 | 10;

export interface SourceRef {
  label: string;
  url?: string;
}

export interface BaseCard {
  id: string;
  worldId: WorldId;
  tier: DifficultyTier;
  type: CardType;
  topic: string;
  tags: string[];
  source: SourceRef;
  mitrPrompt: string;
}

export interface BriefCardData extends BaseCard {
  type: 'brief';
  title: string;
  summary: string;
  bullets: string[];
  comparison?: {
    leftHeader: string;
    rightHeader: string;
    rows: [string, string][];
  };
  pitfall: string;
}

export interface SwipeCardData extends BaseCard {
  type: 'swipe';
  mode: 'clean-core-abcd' | 'cloud-vs-legacy';
  prompt: string;
  context: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  linkedFlashcardId?: string;
}

export interface MatcherCardData extends BaseCard {
  type: 'matcher';
  title: string;
  instruction: string;
  leftLabel: string;
  rightLabel: string;
  pairs: { left: string; right: string }[];
  explanation: string;
}

export interface DilemmaCardData extends BaseCard {
  type: 'dilemma';
  title: string;
  scenario: string;
  options: { label: string; detail: string }[];
  correctIndex: number;
  rationale: string;
  whyOthersFail: string;
}

export interface FlashcardData extends BaseCard {
  type: 'flashcard';
  front: string;
  hint?: string;
  back: string;
  codeBadge?: string;
}

export type LearningCard =
  | BriefCardData
  | SwipeCardData
  | MatcherCardData
  | DilemmaCardData
  | FlashcardData;

export interface WorldMeta {
  id: WorldId;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  icon: string;
  accent: string;
  focusAreas: string[];
}

export interface Sm2State {
  interval: number; // days
  ease: number;
  reps: number;
  dueDate: string; // YYYY-MM-DD
  lastReviewed?: string;
}

export interface UserProgress {
  version: 1;
  theme: 'dark' | 'light';
  hapticsEnabled: boolean;
  preferredMinutes: SessionMinutes;
  xp: number;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string | null;
  sessionsCompleted: number;
  completedCardIds: string[];
  bookmarkedCardIds: string[];
  sm2: Record<string, Sm2State>;
  queuedReviewIds: string[];
}
