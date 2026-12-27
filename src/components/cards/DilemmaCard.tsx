import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Compass, XCircle } from 'lucide-react';
import type { DilemmaCardData } from '../../types/curriculum';
import { CardFooter } from './CardFooter';

interface DilemmaCardProps {
  card: DilemmaCardData;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onAnswer: (isCorrect: boolean) => void;
  onNext: () => void;
}

export function DilemmaCard({
  card,
  isBookmarked,
  onToggleBookmark,
  onAnswer,
  onNext,
}: DilemmaCardProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const isCorrect = selected === card.correctIndex;

  const pick = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    onAnswer(idx === card.correctIndex);
  };

  return (
    <article className="foundry-card rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}
        >
          <Compass className="w-3.5 h-3.5" />
          Architect&apos;s Dilemma
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          {card.tier}
        </span>
      </div>

      <div className="space-y-1.5">
        <h2 className="text-base font-extrabold text-[var(--text-primary)]">{card.title}</h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{card.scenario}</p>
      </div>

      <div className="space-y-2.5">
        {card.options.map((opt, idx) => {
          let bg = 'var(--surface-elevated)';
          let border = 'var(--border-subtle)';
          if (answered) {
            if (idx === card.correctIndex) {
              bg = 'var(--success-soft)';
              border = 'var(--success)';
            } else if (idx === selected) {
              bg = 'var(--danger-soft)';
              border = 'var(--danger)';
            }
          }
          return (
            <button
              key={idx}
              type="button"
              id={`dilemma-opt-${card.id}-${idx}`}
              disabled={answered}
              onClick={() => pick(idx)}
              className="w-full p-3.5 rounded-2xl text-left border transition cursor-pointer disabled:cursor-default space-y-1"
              style={{ background: bg, borderColor: border }}
            >
              <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                {opt.label}
              </div>
              <div className="text-xs text-[var(--text-muted)] leading-snug">{opt.detail}</div>
            </button>
          );
        })}
      </div>

      {answered && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div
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
              <span>{isCorrect ? 'Strong Architectural Call!' : 'Better Architectural Pattern:'}</span>
            </div>
            <p>{card.rationale}</p>
            <p className="text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)]">
              <strong className="text-[var(--text-primary)]">Why other options fall short: </strong>
              {card.whyOthersFail}
            </p>
          </div>

          <button
            type="button"
            id={`dilemma-next-${card.id}`}
            onClick={onNext}
            className="foundry-cta w-full py-3.5 px-5 rounded-2xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Next Card</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      <CardFooter card={card} isBookmarked={isBookmarked} onToggleBookmark={onToggleBookmark} />
    </article>
  );
}
