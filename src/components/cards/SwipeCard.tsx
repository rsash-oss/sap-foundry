import { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import type { SwipeCardData } from '../../types/curriculum';
import { CardFooter } from './CardFooter';

interface SwipeCardProps {
  card: SwipeCardData;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onAnswer: (isCorrect: boolean) => void;
  onNext: () => void;
}

export function SwipeCard({
  card,
  isBookmarked,
  onToggleBookmark,
  onAnswer,
  onNext,
}: SwipeCardProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-160, 160], [-8, 8]);
  const isTwoOption = card.options.length === 2;
  const answered = selected !== null;
  const isCorrect = selected === card.correctIndex;

  const choose = (index: number) => {
    if (answered) return;
    setSelected(index);
    onAnswer(index === card.correctIndex);
  };

  return (
    <div className="space-y-3">
      <motion.article
        style={isTwoOption && !answered ? { x, rotate } : undefined}
        drag={isTwoOption && !answered ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.45}
        onDragEnd={(_, info) => {
          if (!isTwoOption || answered) return;
          if (info.offset.x < -75) choose(0);
          else if (info.offset.x > 75) choose(1);
        }}
        className="foundry-card swipe-surface rounded-3xl p-5 space-y-4 select-none"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: 'var(--accent-lime-soft)', color: 'var(--accent-lime)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {card.mode === 'clean-core-abcd' ? 'Clean Core A–D Classifier' : 'Cloud vs. Legacy Swipe'}
          </span>
          <span className="text-xs font-medium text-[var(--text-muted)]">
            {isTwoOption && !answered ? 'Swipe or Tap' : card.tier}
          </span>
        </div>

        <p className="text-xs font-medium text-[var(--text-muted)]">{card.context}</p>

        <h2 className="text-base font-bold leading-snug text-[var(--text-primary)]">
          “{card.prompt}”
        </h2>

        <div className={`grid gap-2.5 ${card.options.length === 4 ? 'grid-cols-2' : 'grid-cols-2'}`}>
          {card.options.map((opt, idx) => {
            let bg = 'var(--surface-elevated)';
            let border = 'var(--border-subtle)';
            let color = 'var(--text-primary)';

            if (answered) {
              if (idx === card.correctIndex) {
                bg = 'var(--success-soft)';
                border = 'var(--success)';
                color = 'var(--success)';
              } else if (idx === selected) {
                bg = 'var(--danger-soft)';
                border = 'var(--danger)';
                color = 'var(--danger)';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                id={`swipe-opt-${card.id}-${idx}`}
                disabled={answered}
                onClick={() => choose(idx)}
                className="min-h-12 px-3 py-3 rounded-2xl text-xs sm:text-sm font-bold border transition active:scale-97 cursor-pointer disabled:cursor-default"
                style={{ background: bg, borderColor: border, color }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {answered && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-3.5 space-y-2 text-xs leading-relaxed"
            style={{
              background: isCorrect ? 'var(--success-soft)' : 'var(--danger-soft)',
              color: 'var(--text-primary)',
            }}
          >
            <div
              className="flex items-center gap-1.5 font-bold"
              style={{ color: isCorrect ? 'var(--success)' : 'var(--danger)' }}
            >
              {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              <span>
                {isCorrect
                  ? 'Spot on!'
                  : `Correct Answer: ${card.options[card.correctIndex]}`}
              </span>
            </div>
            <p>{card.explanation}</p>
          </motion.div>
        )}

        {answered && (
          <button
            type="button"
            id={`swipe-next-${card.id}`}
            onClick={onNext}
            className="foundry-cta w-full py-3.5 px-5 rounded-2xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Next Card</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        <CardFooter card={card} isBookmarked={isBookmarked} onToggleBookmark={onToggleBookmark} />
      </motion.article>
    </div>
  );
}
