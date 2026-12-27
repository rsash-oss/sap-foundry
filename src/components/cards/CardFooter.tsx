import { useState } from 'react';
import { Bookmark, BookOpen, Check, Copy, ExternalLink, FileCode2, Globe } from 'lucide-react';
import type { LearningCard } from '../../types/curriculum';
import { copyToClipboard } from '../../engine/haptics';
import { parseSourceMeta } from '../../engine/sourceMeta';

interface CardFooterProps {
  card: LearningCard;
  isBookmarked: boolean;
  onToggleBookmark: (cardId: string) => void;
}

export function CardFooter({ card, isBookmarked, onToggleBookmark }: CardFooterProps) {
  const [copied, setCopied] = useState(false);
  const meta = parseSourceMeta(card.source.label, card.source.url);

  const handleCopyMitr = async () => {
    const ok = await copyToClipboard(card.mitrPrompt);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const badgeStyle =
    meta.kind === 'github'
      ? { background: 'var(--accent-royal-soft)', color: 'var(--accent-royal)' }
      : meta.kind === 'sap-blog'
        ? { background: 'var(--accent-lime-soft)', color: 'var(--accent-lime)' }
        : { background: 'var(--surface-muted)', color: 'var(--text-primary)' };

  const SourceIcon =
    meta.kind === 'github' ? FileCode2 : meta.kind === 'sap-help' ? BookOpen : Globe;

  return (
    <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-2.5 text-xs">
      {/* Authentic Clickable Source Link Block */}
      {meta.url ? (
        <a
          href={meta.url}
          target="_blank"
          rel="noopener noreferrer"
          id={`source-link-${card.id}`}
          title={meta.url}
          className="group flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] transition"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0"
              style={badgeStyle}
            >
              <SourceIcon className="w-3 h-3" />
              <span>{meta.badge}</span>
            </span>
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-semibold text-[var(--text-primary)] truncate group-hover:underline">
                {meta.primaryText}
              </div>
              {meta.secondaryText && (
                <div className="text-[11px] font-mono-sap text-[var(--text-muted)] truncate">
                  {meta.secondaryText}
                </div>
              )}
            </div>
          </div>
          <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-lime)] transition" />
        </a>
      ) : (
        <div className="text-[var(--text-muted)] truncate">{card.source.label}</div>
      )}

      {/* Action Buttons Row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-[var(--text-muted)] truncate">
          Verified official source
        </span>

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
    </div>
  );
}
