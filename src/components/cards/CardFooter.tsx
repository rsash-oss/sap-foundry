import { useState } from 'react';
import { Bookmark, Check, Copy, ExternalLink } from 'lucide-react';
import type { LearningCard } from '../../types/curriculum';
import { copyToClipboard } from '../../engine/haptics';

interface CardFooterProps {
  card: LearningCard;
  isBookmarked: boolean;
  onToggleBookmark: (cardId: string) => void;
}

export function CardFooter({ card, isBookmarked, onToggleBookmark }: CardFooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyMitr = async () => {
    const ok = await copyToClipboard(card.mitrPrompt);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-1.5 min-w-0 max-w-full">
        {card.source.url ? (
          <a
            href={card.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] truncate transition"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{card.source.label}</span>
          </a>
        ) : (
          <span className="text-[var(--text-muted)] truncate">{card.source.label}</span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          id={`bookmark-${card.id}`}
          onClick={() => onToggleBookmark(card.id)}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Save to Pocket Vault'}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition cursor-pointer"
          style={{
            background: isBookmarked ? 'var(--accent-lime-soft)' : 'transparent',
            color: isBookmarked ? 'var(--accent-lime)' : 'var(--text-secondary)',
          }}
        >
          <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
          <span>{isBookmarked ? 'Saved' : 'Save'}</span>
        </button>

        <button
          type="button"
          id={`ask-mitr-${card.id}`}
          onClick={handleCopyMitr}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition cursor-pointer"
          style={{
            background: copied ? 'var(--success-soft)' : 'var(--accent-royal-soft)',
            color: copied ? 'var(--success)' : 'var(--accent-royal)',
          }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied for Mitr!' : 'Ask Mitr'}</span>
        </button>
      </div>
    </div>
  );
}
