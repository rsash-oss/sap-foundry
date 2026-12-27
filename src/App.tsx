import { useEffect, useState } from 'react';
import { BottomNav, type MainTab } from './components/BottomNav';
import { HowToUseModal } from './components/HowToUseModal';
import { SessionRunner } from './components/SessionRunner';
import { TodayView } from './components/TodayView';
import { VaultView } from './components/VaultView';
import { WorldsView } from './components/WorldsView';
import {
  buildDailyQuest,
  buildFlashcardReviewSession,
  findRelatedFlashcard,
  getDueFlashcards,
  type BuiltSession,
} from './engine/sessionBuilder';
import { scheduleSm2, type RecallRating } from './engine/sm2';
import {
  createDefaultProgress,
  loadProgress,
  recordSessionCompletion,
  saveProgress,
} from './engine/storage';
import type { LearningCard, SessionMinutes, UserProgress, WorldId } from './types/curriculum';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [tab, setTab] = useState<MainTab>('today');
  const [activeSession, setActiveSession] = useState<BuiltSession | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  // Sync Dark/Light theme class & PWA theme-color meta tag
  useEffect(() => {
    const html = document.documentElement;
    if (progress.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', progress.theme === 'dark' ? '#0A0918' : '#EEF2FF');
    }
  }, [progress.theme]);

  // Persist progress locally
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleToggleTheme = () => {
    setProgress((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }));
  };

  const handleToggleHaptics = () => {
    setProgress((p) => ({ ...p, hapticsEnabled: !p.hapticsEnabled }));
  };

  const handleSelectMinutes = (preferredMinutes: SessionMinutes) => {
    setProgress((p) => ({ ...p, preferredMinutes }));
  };

  const handleToggleBookmark = (cardId: string) => {
    setProgress((p) => {
      const exists = p.bookmarkedCardIds.includes(cardId);
      return {
        ...p,
        bookmarkedCardIds: exists
          ? p.bookmarkedCardIds.filter((id) => id !== cardId)
          : [cardId, ...p.bookmarkedCardIds],
      };
    });
  };

  const handleCardCompleted = (
    card: LearningCard,
    isCorrect: boolean,
    recallRating?: RecallRating
  ) => {
    setProgress((p) => {
      const completedSet = new Set(p.completedCardIds);
      completedSet.add(card.id);

      const nextSm2 = { ...p.sm2 };
      const nextQueued = new Set(p.queuedReviewIds);

      if (card.type === 'flashcard') {
        const rating: RecallRating = recallRating ?? (isCorrect ? 'good' : 'again');
        nextSm2[card.id] = scheduleSm2(p.sm2[card.id], rating);
        if (rating === 'again') {
          nextQueued.add(card.id);
        } else {
          nextQueued.delete(card.id);
        }
      } else if (!isCorrect) {
        const relatedId = findRelatedFlashcard(card);
        if (relatedId) {
          nextQueued.add(relatedId);
          nextSm2[relatedId] = scheduleSm2(p.sm2[relatedId], 'again');
        }
      }

      return {
        ...p,
        completedCardIds: Array.from(completedSet),
        sm2: nextSm2,
        queuedReviewIds: Array.from(nextQueued),
      };
    });
  };

  const handleFinishSession = (xpEarned: number) => {
    setProgress((p) => recordSessionCompletion(p, xpEarned));
  };

  const handleStartQuest = (minutes: SessionMinutes, worldId?: WorldId) => {
    setActiveSession(buildDailyQuest(progress, minutes, worldId));
  };

  const handleStartReview = () => {
    setActiveSession(buildFlashcardReviewSession(progress, 8));
  };

  if (activeSession) {
    return (
      <SessionRunner
        session={activeSession}
        progress={progress}
        onToggleBookmark={handleToggleBookmark}
        onCardCompleted={handleCardCompleted}
        onFinishSession={handleFinishSession}
        onClose={() => setActiveSession(null)}
      />
    );
  }

  const dueCount = getDueFlashcards(progress).length;

  return (
    <div className="min-h-[100dvh] max-w-lg mx-auto px-4 safe-top pb-28">
      <main>
        {tab === 'today' && (
          <TodayView
            progress={progress}
            onToggleTheme={handleToggleTheme}
            onSelectMinutes={handleSelectMinutes}
            onStartQuest={handleStartQuest}
            onStartReview={handleStartReview}
            onOpenGuide={() => setShowGuide(true)}
          />
        )}
        {tab === 'worlds' && (
          <WorldsView progress={progress} onStartWorld={handleStartQuest} />
        )}
        {tab === 'vault' && (
          <VaultView
            progress={progress}
            onToggleBookmark={handleToggleBookmark}
            onStartReview={handleStartReview}
            onToggleTheme={handleToggleTheme}
            onToggleHaptics={handleToggleHaptics}
            onImportProgress={(imported) => setProgress(imported)}
            onResetProgress={() => setProgress(createDefaultProgress())}
            onOpenGuide={() => setShowGuide(true)}
          />
        )}
      </main>

      <BottomNav active={tab} onSelect={setTab} dueCount={dueCount} />
      <HowToUseModal open={showGuide} onClose={() => setShowGuide(false)} />
    </div>
  );
}
