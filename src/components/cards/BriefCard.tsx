import { AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';
import type { BriefCardData } from '../../types/curriculum';
import { CardFooter } from './CardFooter';

interface BriefCardProps {
  card: BriefCardData;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onComplete: () => void;
  showContinue?: boolean;
}

export function BriefCard({
  card,
  isBookmarked,
  onToggleBookmark,
  onComplete,
  showContinue = true,
}: BriefCardProps) {
  return (
    <article className="foundry-card rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: 'var(--accent-royal-soft)', color: 'var(--accent-royal)' }}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Calm Micro-Brief
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          {card.tier}
        </span>
      </div>

      <div className="space-y-1.5">
        <h2 className="text-lg font-extrabold tracking-tight leading-snug text-[var(--text-primary)]">
          {card.title}
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{card.summary}</p>
      </div>

      <ul className="space-y-2.5">
        {card.bullets.map((b, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
            <span
              className="mt-1.5 w-2 h-2 rounded-full shrink-0"
              style={{ background: 'var(--accent-lime)' }}
            />
            <span>{b}</span>
          </li>
        ))}
      </ul>

      {card.comparison && (
        <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] text-xs">
          <div
            className="grid grid-cols-2 font-bold px-3 py-2"
            style={{ background: 'var(--surface-muted)', color: 'var(--text-primary)' }}
          >
            <span>{card.comparison.leftHeader}</span>
            <span>{card.comparison.rightHeader}</span>
          </div>
          {card.comparison.rows.map(([l, r], idx) => (
            <div
              key={idx}
              className="grid grid-cols-2 gap-2 px-3 py-2 border-t border-[var(--border-subtle)]"
            >
              <span className="text-[var(--text-muted)]">{l}</span>
              <span className="font-medium text-[var(--text-primary)]">{r}</span>
            </div>
          ))}
        </div>
      )}

      <div
        className="rounded-2xl p-3.5 flex items-start gap-2.5 text-xs leading-relaxed"
        style={{ background: 'var(--warning-soft)', color: 'var(--text-primary)' }}
      >
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--warning)' }} />
        <div>
          <span className="font-bold uppercase tracking-wide mr-1" style={{ color: 'var(--warning)' }}>
            Watch Out:
          </span>
          {card.pitfall}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {card.tags.map((tag) => (
          <span key={tag} className="sap-chip">
            {tag}
          </span>
        ))}
      </div>

      {showContinue && (
        <button
          type="button"
          id={`brief-continue-${card.id}`}
          onClick={onComplete}
          className="foundry-cta w-full py-3.5 px-5 rounded-2xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Got It — Continue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}

      <CardFooter card={card} isBookmarked={isBookmarked} onToggleBookmark={onToggleBookmark} />
    </article>
  );
}
