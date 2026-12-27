import { useState } from 'react';
import { motion } from 'motion/react';
import { HelpCircle, RotateCw } from 'lucide-react';
import type { FlashcardData } from '../../types/curriculum';
import type { RecallRating } from '../../engine/sm2';
import { CardFooter } from './CardFooter';

interface FlashcardCardProps {
  card: FlashcardData;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onRate: (rating: RecallRating) => void;
}

const RATINGS: { key: RecallRating; label: string; sub: string; bg: string; color: string }[] = [
  { key: 'again', label: 'Again', sub: '1d', bg: 'var(--danger-soft)', color: 'var(--danger)' },
  { key: 'hard', label: 'Hard', sub: '1–3d', bg: 'var(--warning-soft)', color: 'var(--warning)' },
  { key: 'good', label: 'Good', sub: '2–5d', bg: 'var(--accent-royal-soft)', color: 'var(--accent-royal)' },
  { key: 'easy', label: 'Easy', sub: '4–7d', bg: 'var(--success-soft)', color: 'var(--success)' },
];

export function FlashcardCard({
  card,
  isBookmarked,
  onToggleBookmark,
  onRate,
}: FlashcardCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);

  return (
    <article className="foundry-card rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 min-w-0">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap shrink-0"
          style={{ background: 'var(--accent-lime-soft)', color: 'var(--accent-lime)' }}
        >
          <RotateCw className="w-3.5 h-3.5" />
          SM-2 Recall
        </span>
        {card.codeBadge && <span className="sap-chip truncate max-w-[175px]">{card.codeBadge}</span>}
      </div>

      <div className="perspective-1000">
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          onClick={() => setFlipped((f) => !f)}
          role="button"
          tabIndex={0}
          id={`flashcard-flip-${card.id}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          className="relative min-h-48 preserve-3d cursor-pointer"
        >
          {/* Front */}
          <div
            className="backface-hidden rounded-2xl p-5 min-h-48 flex flex-col justify-between border border-[var(--border-strong)]"
            style={{ background: 'var(--surface-elevated)' }}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Question
            </div>
            <p className="text-base font-bold leading-snug text-[var(--text-primary)] my-3">
              {card.front}
            </p>
            <div className="text-xs text-[var(--text-muted)] flex items-center justify-between">
              <span>Tap card to reveal answer</span>
              <RotateCw className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Back */}
          <div
            className="backface-hidden rotate-y-180 absolute inset-0 rounded-2xl p-5 min-h-48 flex flex-col justify-between border"
            style={{
              background: 'var(--surface-elevated)',
              borderColor: 'var(--accent-lime)',
            }}
          >
            <div
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--accent-lime)' }}
            >
              Verified Answer
            </div>
            <p className="text-sm font-medium leading-relaxed text-[var(--text-primary)] my-2">
              {card.back}
            </p>
            <div className="text-xs text-[var(--text-muted)]">Rate how well you recalled it below</div>
          </div>
        </motion.div>
      </div>

      {!flipped && card.hint && (
        <div>
          {showHint ? (
            <div className="text-xs rounded-xl px-3 py-2 text-[var(--text-secondary)] bg-[var(--surface-muted)]">
              <strong>Hint:</strong> {card.hint}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Need a hint?</span>
            </button>
          )}
        </div>
      )}

      {!flipped ? (
        <button
          type="button"
          id={`flashcard-reveal-${card.id}`}
          onClick={() => setFlipped(true)}
          className="foundry-cta w-full py-3.5 px-5 rounded-2xl text-sm cursor-pointer"
        >
          Reveal Answer
        </button>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map((r) => (
            <button
              key={r.key}
              type="button"
              id={`rate-${card.id}-${r.key}`}
              onClick={() => onRate(r.key)}
              className="min-h-12 py-2 px-1 rounded-2xl border border-[var(--border-subtle)] flex flex-col items-center justify-center transition active:scale-95 cursor-pointer"
              style={{ background: r.bg, color: r.color }}
            >
              <span className="text-xs font-extrabold">{r.label}</span>
              <span className="text-xs opacity-80">{r.sub}</span>
            </button>
          ))}
        </div>
      )}

      <CardFooter card={card} isBookmarked={isBookmarked} onToggleBookmark={onToggleBookmark} />
    </article>
  );
}
