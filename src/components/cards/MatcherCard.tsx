import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Link2 } from 'lucide-react';
import type { MatcherCardData } from '../../types/curriculum';
import { CardFooter } from './CardFooter';

interface MatcherCardProps {
  card: MatcherCardData;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onAnswer: (isCorrect: boolean) => void;
  onNext: () => void;
}

export function MatcherCard({
  card,
  isBookmarked,
  onToggleBookmark,
  onAnswer,
  onNext,
}: MatcherCardProps) {
  // Deterministic shuffle per card id so right column is never aligned 1:1
  const rightOrder = useMemo(() => {
    const idxs = card.pairs.map((_, i) => i);
    const seed = card.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return [...idxs].sort((a, b) => ((a * 7 + seed) % 11) - ((b * 7 + seed) % 11));
  }, [card]);

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  const allDone = matched.length === card.pairs.length;

  const handleRightTap = (origIdx: number) => {
    if (selectedLeft === null || matched.includes(origIdx)) return;
    if (selectedLeft === origIdx) {
      const nextMatched = [...matched, origIdx];
      setMatched(nextMatched);
      setSelectedLeft(null);
      if (nextMatched.length === card.pairs.length) {
        onAnswer(mistakes === 0);
      }
    } else {
      setMistakes((m) => m + 1);
      setWrongFlash(`${selectedLeft}-${origIdx}`);
      window.setTimeout(() => setWrongFlash(null), 500);
    }
  };

  return (
    <article className="foundry-card rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: 'var(--accent-royal-soft)', color: 'var(--accent-royal)' }}
        >
          <Link2 className="w-3.5 h-3.5" />
          Legacy Detox Matcher
        </span>
        <span className="text-xs font-semibold text-[var(--text-muted)]">
          {matched.length}/{card.pairs.length} paired
        </span>
      </div>

      <div>
        <h2 className="text-base font-extrabold text-[var(--text-primary)]">{card.title}</h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">{card.instruction}</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
            {card.leftLabel}
          </div>
          {card.pairs.map((p, idx) => {
            const isMatched = matched.includes(idx);
            const isSelected = selectedLeft === idx;
            const isErr = wrongFlash?.startsWith(`${idx}-`);
            return (
              <button
                key={idx}
                type="button"
                id={`match-l-${card.id}-${idx}`}
                disabled={isMatched}
                onClick={() => setSelectedLeft(idx)}
                className="w-full min-h-14 p-2.5 rounded-2xl text-left text-xs font-semibold border transition cursor-pointer disabled:opacity-55"
                style={{
                  background: isMatched
                    ? 'var(--success-soft)'
                    : isErr
                      ? 'var(--danger-soft)'
                      : isSelected
                        ? 'var(--accent-royal-soft)'
                        : 'var(--surface-elevated)',
                  borderColor: isMatched
                    ? 'var(--success)'
                    : isErr
                      ? 'var(--danger)'
                      : isSelected
                        ? 'var(--accent-royal)'
                        : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {p.left}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
            {card.rightLabel}
          </div>
          {rightOrder.map((origIdx) => {
            const p = card.pairs[origIdx];
            const isMatched = matched.includes(origIdx);
            const isErr = wrongFlash?.endsWith(`-${origIdx}`);
            return (
              <button
                key={origIdx}
                type="button"
                id={`match-r-${card.id}-${origIdx}`}
                disabled={isMatched || selectedLeft === null}
                onClick={() => handleRightTap(origIdx)}
                className="w-full min-h-14 p-2.5 rounded-2xl text-left text-xs font-semibold border transition cursor-pointer disabled:opacity-55"
                style={{
                  background: isMatched
                    ? 'var(--success-soft)'
                    : isErr
                      ? 'var(--danger-soft)'
                      : 'var(--surface-elevated)',
                  borderColor: isMatched
                    ? 'var(--success)'
                    : isErr
                      ? 'var(--danger)'
                      : selectedLeft !== null
                        ? 'var(--border-strong)'
                        : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {p.right}
              </button>
            );
          })}
        </div>
      </div>

      {allDone && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div
            className="rounded-2xl p-3.5 text-xs leading-relaxed space-y-1"
            style={{ background: 'var(--success-soft)', color: 'var(--text-primary)' }}
          >
            <div className="flex items-center gap-1.5 font-bold" style={{ color: 'var(--success)' }}>
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {mistakes === 0 ? 'Flawless match!' : `All paired! (${mistakes} miss${mistakes > 1 ? 'es' : ''})`}
              </span>
            </div>
            <p>{card.explanation}</p>
          </div>

          <button
            type="button"
            id={`matcher-next-${card.id}`}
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
