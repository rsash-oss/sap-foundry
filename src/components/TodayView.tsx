import { Flame, HelpCircle, Moon, Play, RotateCw, Sun, Trophy, Zap } from 'lucide-react';
import { ALL_CARDS, getWorldMeta } from '../data/worlds';
import { getDueFlashcards, getWorldStats, recommendNextWorld } from '../engine/sessionBuilder';
import { getRankForXp } from '../engine/storage';
import type { SessionMinutes, UserProgress, WorldId } from '../types/curriculum';

interface TodayViewProps {
  progress: UserProgress;
  onToggleTheme: () => void;
  onSelectMinutes: (m: SessionMinutes) => void;
  onStartQuest: (minutes: SessionMinutes, worldId?: WorldId) => void;
  onStartReview: () => void;
  onOpenGuide: () => void;
}

const TIME_OPTIONS: { min: SessionMinutes; label: string; desc: string }[] = [
  { min: 3, label: '3 min', desc: 'Quick Spark' },
  { min: 5, label: '5 min', desc: 'Daily Quest' },
  { min: 10, label: '10 min', desc: 'Deep Sprint' },
];

export function TodayView({
  progress,
  onToggleTheme,
  onSelectMinutes,
  onStartQuest,
  onStartReview,
  onOpenGuide,
}: TodayViewProps) {
  const rank = getRankForXp(progress.xp);
  const rankSpan = Math.max(1, rank.nextXp - rank.minXp);
  const rankPct = Math.min(100, Math.round(((progress.xp - rank.minXp) / rankSpan) * 100));

  const nextWorldId = recommendNextWorld(progress);
  const nextWorld = getWorldMeta(nextWorldId);
  const nextWorldStats = getWorldStats(nextWorldId, progress);
  const dueCards = getDueFlashcards(progress);
  const overallPct = Math.round((progress.completedCardIds.length / Math.max(1, ALL_CARDS.length)) * 100);

  return (
    <div className="space-y-4">
      {/* Compact Brand Header */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center border border-[var(--border-strong)] shrink-0"
            style={{ background: 'var(--surface-elevated)' }}
          >
            <Zap className="w-5 h-5" style={{ color: 'var(--accent-lime)' }} fill="currentColor" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold tracking-tight leading-none text-[var(--text-primary)] truncate">
              SAP Foundry
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1 truncate">
              {rank.title} · Lv.{rank.level}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border border-[var(--border-subtle)]"
            style={{ background: 'var(--accent-lime-soft)', color: 'var(--accent-lime)' }}
            title="Daily Learning Streak"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{progress.streakDays}d</span>
          </div>

          <button
            type="button"
            id="open-howto-btn"
            onClick={onOpenGuide}
            aria-label="How to Use SAP Foundry"
            title="How to Use SAP Foundry"
            className="w-10 h-10 rounded-xl foundry-card flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            id="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label="Toggle Light and Dark Mode"
            className="w-10 h-10 rounded-xl foundry-card flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {progress.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Primary Hero: ONE Focused Daily Quest Card */}
      <section className="foundry-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg"
            style={{ background: 'var(--accent-royal-soft)', color: 'var(--accent-royal)' }}
          >
            World {nextWorld.order} · {nextWorldStats.architectUnlocked ? 'Architect' : 'Foundations'}
          </span>
          <span className="text-xs font-mono-sap text-[var(--text-muted)]">
            {nextWorldStats.completed}/{nextWorldStats.total} done
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {nextWorld.title}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {nextWorld.subtitle}
          </p>
        </div>

        {/* Unified Loop Flow Indicator */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-xl py-2 px-1 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)]">1. Learn</div>
            <div className="text-[var(--text-muted)]">Calm Brief</div>
          </div>
          <div className="rounded-xl py-2 px-1 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)]">2. Play</div>
            <div className="text-[var(--text-muted)]">Drills &amp; A–D</div>
          </div>
          <div className="rounded-xl py-2 px-1 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--text-primary)]">3. Retain</div>
            <div className="text-[var(--text-muted)]">SM-2 Recall</div>
          </div>
        </div>

        {/* Time Budget Selector */}
        <div className="grid grid-cols-3 gap-2">
          {TIME_OPTIONS.map((t) => {
            const active = progress.preferredMinutes === t.min;
            return (
              <button
                key={t.min}
                type="button"
                id={`time-opt-${t.min}`}
                onClick={() => onSelectMinutes(t.min)}
                className="py-2.5 px-2 rounded-2xl border text-center transition cursor-pointer"
                style={{
                  background: active ? 'var(--accent-royal-soft)' : 'var(--surface-elevated)',
                  borderColor: active ? 'var(--accent-royal)' : 'var(--border-subtle)',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                <div className="text-xs font-extrabold">{t.label}</div>
                <div className="text-xs opacity-75">{t.desc}</div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          id="start-daily-quest-btn"
          onClick={() => onStartQuest(progress.preferredMinutes, nextWorldId)}
          className="foundry-cta w-full py-4 px-5 rounded-2xl text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-5 h-5" fill="currentColor" />
          <span>Start {progress.preferredMinutes}-Min Quest</span>
        </button>
      </section>

      {/* Compact Smart Recall Strip */}
      <button
        type="button"
        id="today-review-btn"
        onClick={onStartReview}
        className="w-full foundry-card rounded-2xl p-4 flex items-center justify-between gap-3 text-left hover:border-[var(--border-strong)] transition cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'var(--accent-lime-soft)', color: 'var(--accent-lime)' }}
          >
            <RotateCw className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[var(--text-primary)]">
              {dueCards.length > 0
                ? `${dueCards.length} Recall Card${dueCards.length > 1 ? 's' : ''} Due Today`
                : 'Flashcard Recall Sprint'}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              3D active recall · SM-2 spaced repetition
            </div>
          </div>
        </div>
        <span
          className="text-xs font-bold px-3 py-1.5 rounded-xl shrink-0"
          style={{ background: 'var(--accent-royal-soft)', color: 'var(--accent-royal)' }}
        >
          Review
        </span>
      </button>

      {/* Migration Readiness Snapshot */}
      <section className="foundry-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5">
            <Trophy className="w-4 h-4" style={{ color: 'var(--accent-lime)' }} />
            Cloud Migration Readiness
          </span>
          <span className="font-mono-sap font-bold" style={{ color: 'var(--accent-lime)' }}>
            {overallPct}% · {progress.xp} XP
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full overflow-hidden bg-[var(--surface-muted)]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.max(4, rankPct)}%`,
              background: 'linear-gradient(90deg, var(--accent-royal), var(--accent-lime))',
            }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>
            {progress.completedCardIds.length} / {ALL_CARDS.length} concepts forged
          </span>
          <button
            type="button"
            id="readiness-howto-link"
            onClick={onOpenGuide}
            className="font-bold underline decoration-dotted underline-offset-2 cursor-pointer"
            style={{ color: 'var(--accent-royal)' }}
          >
            How it works →
          </button>
        </div>
      </section>
    </div>
  );
}
