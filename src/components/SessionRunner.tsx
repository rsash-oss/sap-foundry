import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, CheckCircle2, Flame, RotateCw, X } from 'lucide-react';
import type { BuiltSession } from '../engine/sessionBuilder';
import type { RecallRating } from '../engine/sm2';
import type { LearningCard, UserProgress } from '../types/curriculum';
import { BriefCard } from './cards/BriefCard';
import { SwipeCard } from './cards/SwipeCard';
import { MatcherCard } from './cards/MatcherCard';
import { DilemmaCard } from './cards/DilemmaCard';
import { FlashcardCard } from './cards/FlashcardCard';
import { triggerHaptic } from '../engine/haptics';

interface SessionRunnerProps {
  session: BuiltSession;
  progress: UserProgress;
  onToggleBookmark: (cardId: string) => void;
  onCardCompleted: (card: LearningCard, isCorrect: boolean, recallRating?: RecallRating) => void;
  onFinishSession: (xpEarned: number) => void;
  onClose: () => void;
}

function getPhaseLabel(card: LearningCard): { step: string; color: string; bg: string } {
  if (card.type === 'brief') {
    return { step: '1 · LEARN', color: 'var(--accent-royal)', bg: 'var(--accent-royal-soft)' };
  }
  if (card.type === 'flashcard') {
    return { step: '3 · RETAIN', color: 'var(--accent-lime)', bg: 'var(--accent-lime-soft)' };
  }
  return { step: '2 · PLAY', color: 'var(--warning)', bg: 'var(--warning-soft)' };
}

export function SessionRunner({
  session,
  progress,
  onToggleBookmark,
  onCardCompleted,
  onFinishSession,
  onClose,
}: SessionRunnerProps) {
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [drillCount, setDrillCount] = useState(0);
  const [queuedCount, setQueuedCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const [earnedXp, setEarnedXp] = useState(0);

  const total = session.cards.length;
  const current = session.cards[index];
  const pct = finished ? 100 : Math.round(((index + 1) / Math.max(1, total)) * 100);

  const advance = (overrideCorrect?: number) => {
    const finalCorrect = overrideCorrect ?? correctCount;
    if (index + 1 >= total) {
      const xpEarned = 35 + finalCorrect * 15 + total * 5;
      setEarnedXp(xpEarned);
      triggerHaptic(progress.hapticsEnabled, [18, 40, 28]);
      onFinishSession(xpEarned);
      setFinished(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      setIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleDrillAnswer = (card: LearningCard, isCorrect: boolean) => {
    setDrillCount((n) => n + 1);
    if (isCorrect) {
      setCorrectCount((n) => n + 1);
      triggerHaptic(progress.hapticsEnabled, 14);
    } else {
      setQueuedCount((n) => n + 1);
      triggerHaptic(progress.hapticsEnabled, [25, 30, 25]);
    }
    onCardCompleted(card, isCorrect);
  };

  const handleBriefComplete = (card: LearningCard) => {
    triggerHaptic(progress.hapticsEnabled, 10);
    onCardCompleted(card, true);
    advance();
  };

  const handleFlashcardRate = (card: LearningCard, rating: RecallRating) => {
    const ok = rating !== 'again';
    const nextCorrect = ok ? correctCount + 1 : correctCount;
    setDrillCount((n) => n + 1);
    if (ok) {
      setCorrectCount(nextCorrect);
      triggerHaptic(progress.hapticsEnabled, 14);
    } else {
      setQueuedCount((n) => n + 1);
      triggerHaptic(progress.hapticsEnabled, [20, 30, 20]);
    }
    onCardCompleted(card, ok, rating);
    advance(nextCorrect);
  };

  const xpTotal = earnedXp || 35 + correctCount * 15 + total * 5;
  const accuracy = drillCount > 0 ? Math.round((correctCount / drillCount) * 100) : 100;

  return (
    <div className="min-h-[100dvh] flex flex-col max-w-lg mx-auto px-4 safe-top safe-bottom">
      {/* Top Session Bar */}
      <header className="flex items-center gap-3 pb-4">
        <button
          type="button"
          id="session-close"
          onClick={onClose}
          aria-label="Exit session"
          className="w-10 h-10 rounded-xl foundry-card flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="truncate text-[var(--text-secondary)]">{session.label}</span>
            <span className="font-mono-sap text-[var(--text-muted)]">
              {finished ? `${total}/${total}` : `${index + 1}/${total}`}
            </span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden bg-[var(--surface-muted)]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, var(--accent-royal), var(--accent-lime))' }}
              animate={{ width: `${pct}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            />
          </div>
        </div>
      </header>

      {/* Main Card Canvas */}
      <main className="flex-1 pb-8">
        {finished ? (
          <motion.section
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="foundry-card rounded-3xl p-6 text-center space-y-5 mt-4"
          >
            <div
              className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
              style={{ background: 'var(--accent-lime-soft)', color: 'var(--accent-lime)' }}
            >
              <Award className="w-9 h-9" />
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Quest Forged!
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Daily SAP mastery locked in — zero server load, 100% offline.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl p-3 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                <div className="text-lg font-extrabold" style={{ color: 'var(--accent-lime)' }}>
                  +{xpTotal}
                </div>
                <div className="text-xs text-[var(--text-muted)]">XP Earned</div>
              </div>
              <div className="rounded-2xl p-3 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                <div className="text-lg font-extrabold text-[var(--text-primary)] inline-flex items-center gap-1">
                  <Flame className="w-4 h-4" style={{ color: 'var(--warning)' }} />
                  {progress.streakDays}d
                </div>
                <div className="text-xs text-[var(--text-muted)]">Streak</div>
              </div>
              <div className="rounded-2xl p-3 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                <div className="text-lg font-extrabold" style={{ color: 'var(--accent-royal)' }}>
                  {accuracy}%
                </div>
                <div className="text-xs text-[var(--text-muted)]">Accuracy</div>
              </div>
            </div>

            {queuedCount > 0 && (
              <div
                className="rounded-2xl p-3 text-xs flex items-center justify-center gap-2"
                style={{ background: 'var(--accent-royal-soft)', color: 'var(--accent-royal)' }}
              >
                <RotateCw className="w-4 h-4 shrink-0" />
                <span>
                  {queuedCount} tricky concept{queuedCount > 1 ? 's' : ''} queued into your SM-2
                  Recall Deck for tomorrow.
                </span>
              </div>
            )}

            <button
              type="button"
              id="session-done-btn"
              onClick={onClose}
              className="foundry-cta w-full py-4 px-5 rounded-2xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Back to Today</span>
            </button>
          </motion.section>
        ) : (
          current && (
            <div className="space-y-3">
              {session.mode === 'quest' && (
                <div className="flex items-center justify-between px-1">
                  {(() => {
                    const ph = getPhaseLabel(current);
                    return (
                      <span
                        className="text-xs font-extrabold tracking-wider px-2.5 py-1 rounded-lg"
                        style={{ background: ph.bg, color: ph.color }}
                      >
                        {ph.step}
                      </span>
                    );
                  })()}
                  <span className="text-xs font-medium text-[var(--text-muted)]">{current.topic}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                >
                  {current.type === 'brief' && (
                    <BriefCard
                      card={current}
                      isBookmarked={progress.bookmarkedCardIds.includes(current.id)}
                      onToggleBookmark={onToggleBookmark}
                      onComplete={() => handleBriefComplete(current)}
                    />
                  )}
                  {current.type === 'swipe' && (
                    <SwipeCard
                      card={current}
                      isBookmarked={progress.bookmarkedCardIds.includes(current.id)}
                      onToggleBookmark={onToggleBookmark}
                      onAnswer={(ok) => handleDrillAnswer(current, ok)}
                      onNext={advance}
                    />
                  )}
                  {current.type === 'matcher' && (
                    <MatcherCard
                      card={current}
                      isBookmarked={progress.bookmarkedCardIds.includes(current.id)}
                      onToggleBookmark={onToggleBookmark}
                      onAnswer={(ok) => handleDrillAnswer(current, ok)}
                      onNext={advance}
                    />
                  )}
                  {current.type === 'dilemma' && (
                    <DilemmaCard
                      card={current}
                      isBookmarked={progress.bookmarkedCardIds.includes(current.id)}
                      onToggleBookmark={onToggleBookmark}
                      onAnswer={(ok) => handleDrillAnswer(current, ok)}
                      onNext={advance}
                    />
                  )}
                  {current.type === 'flashcard' && (
                    <FlashcardCard
                      card={current}
                      isBookmarked={progress.bookmarkedCardIds.includes(current.id)}
                      onToggleBookmark={onToggleBookmark}
                      onRate={(rating) => handleFlashcardRate(current, rating)}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )
        )}
      </main>
    </div>
  );
}
