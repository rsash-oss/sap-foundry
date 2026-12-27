import { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Download,
  ExternalLink,
  FileCode2,
  HelpCircle,
  Moon,
  RotateCw,
  Search,
  Settings,
  Sun,
  Trash2,
  Upload,
  Vibrate,
  X,
} from 'lucide-react';
import { ALL_CARDS, CARDS_BY_ID, WORLDS, getWorldMeta } from '../data/worlds';
import { getDueFlashcards } from '../engine/sessionBuilder';
import { parseSourceMeta } from '../engine/sourceMeta';
import { exportProgressJson, parseImportedProgress } from '../engine/storage';
import type { BriefCardData, LearningCard, UserProgress, WorldId } from '../types/curriculum';
import { BriefCard } from './cards/BriefCard';

interface VaultViewProps {
  progress: UserProgress;
  onToggleBookmark: (id: string) => void;
  onStartReview: () => void;
  onToggleTheme: () => void;
  onToggleHaptics: () => void;
  onImportProgress: (p: UserProgress) => void;
  onResetProgress: () => void;
  onOpenGuide: () => void;
}

type SubTab = 'briefs' | 'saved' | 'settings';

export function VaultView({
  progress,
  onToggleBookmark,
  onStartReview,
  onToggleTheme,
  onToggleHaptics,
  onImportProgress,
  onResetProgress,
  onOpenGuide,
}: VaultViewProps) {
  const [subTab, setSubTab] = useState<SubTab>('briefs');
  const [query, setQuery] = useState('');
  const [worldFilter, setWorldFilter] = useState<WorldId | 'all'>('all');
  const [openBrief, setOpenBrief] = useState<BriefCardData | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dueCount = getDueFlashcards(progress).length;

  const filteredBriefs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_CARDS.filter((c): c is BriefCardData => c.type === 'brief').filter((b) => {
      if (worldFilter !== 'all' && b.worldId !== worldFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, worldFilter]);

  const savedCards: LearningCard[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    return progress.bookmarkedCardIds
      .map((id) => CARDS_BY_ID[id])
      .filter((c): c is LearningCard => Boolean(c))
      .filter((c) => {
        if (!q) return true;
        return (
          c.topic.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q)) ||
          ('title' in c && c.title.toLowerCase().includes(q)) ||
          ('front' in c && c.front.toLowerCase().includes(q))
        );
      });
  }, [progress.bookmarkedCardIds, query]);

  const handleExport = () => {
    const blob = new Blob([exportProgressJson(progress)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sap-foundry-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup JSON downloaded.');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseImportedProgress(String(reader.result || ''));
        onImportProgress(parsed);
        setStatusMsg('Progress restored cleanly!');
      } catch {
        setStatusMsg('Could not read backup file — please select a valid SAP Foundry JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Vault &amp; Review
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Calm Briefs · Pocket Cheat Sheets · SM-2 Recall
          </p>
        </div>
        <button
          type="button"
          id="vault-review-btn"
          onClick={onStartReview}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
          style={{ background: 'var(--accent-lime-soft)', color: 'var(--accent-lime)' }}
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Recall ({dueCount})</span>
        </button>
      </header>

      {/* Sub-navigation Pills */}
      <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl foundry-card">
        {(
          [
            { id: 'briefs', label: 'Briefs', icon: BookOpen },
            { id: 'saved', label: `Saved (${progress.bookmarkedCardIds.length})`, icon: Bookmark },
            { id: 'settings', label: 'Settings', icon: Settings },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              id={`vault-subtab-${tab.id}`}
              onClick={() => setSubTab(tab.id)}
              className="py-2 px-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              style={{
                background: active ? 'var(--accent-royal-soft)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Briefs Reader Library */}
      {subTab === 'briefs' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 foundry-card rounded-2xl px-3.5 py-2.5">
            <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <input
              type="search"
              id="brief-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search RAP, Build, CPI, Joule..."
              className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setWorldFilter('all')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer border"
              style={{
                background: worldFilter === 'all' ? 'var(--accent-royal-soft)' : 'var(--surface)',
                borderColor: worldFilter === 'all' ? 'var(--accent-royal)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              All ({ALL_CARDS.filter((c) => c.type === 'brief').length})
            </button>
            {WORLDS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWorldFilter(w.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer border"
                style={{
                  background: worldFilter === w.id ? 'var(--accent-royal-soft)' : 'var(--surface)',
                  borderColor: worldFilter === w.id ? 'var(--accent-royal)' : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                W{w.order} · {w.shortTitle}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredBriefs.map((b) => {
              const wm = getWorldMeta(b.worldId);
              const src = parseSourceMeta(b.source.label, b.source.url);
              return (
                <button
                  key={b.id}
                  type="button"
                  id={`open-brief-${b.id}`}
                  onClick={() => setOpenBrief(b)}
                  className="w-full foundry-card rounded-2xl p-4 text-left space-y-2 hover:border-[var(--border-strong)] transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold" style={{ color: 'var(--accent-royal)' }}>
                      W{wm.order} · {b.topic}
                    </span>
                    <span className="text-[var(--text-muted)] uppercase">{b.tier}</span>
                  </div>
                  <div className="text-sm font-extrabold text-[var(--text-primary)]">{b.title}</div>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2">{b.summary}</p>
                  <div className="flex flex-wrap gap-1">
                    {b.tags.slice(0, 4).map((t) => (
                      <span key={t} className="sap-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="pt-1.5 border-t border-[var(--border-subtle)] flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] min-w-0">
                    <FileCode2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-lime)' }} />
                    <span className="font-semibold text-[var(--text-secondary)] shrink-0">{src.badge}:</span>
                    <span className="truncate font-mono-sap">
                      {src.secondaryText ? `${src.primaryText} · ${src.secondaryText}` : src.primaryText}
                    </span>
                  </div>
                </button>
              );
            })}
            {filteredBriefs.length === 0 && (
              <div className="foundry-card rounded-2xl p-6 text-center text-xs text-[var(--text-muted)]">
                No briefs match “{query}”. Try another SAP term or clear your filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Saved Pocket Vault */}
      {subTab === 'saved' && (
        <div className="space-y-3">
          {savedCards.length === 0 ? (
            <div className="foundry-card rounded-3xl p-6 text-center space-y-2">
              <Bookmark className="w-8 h-8 mx-auto text-[var(--text-muted)]" />
              <div className="text-sm font-bold text-[var(--text-primary)]">
                Your Pocket Vault is empty
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Tap <strong>Save</strong> on any Brief, Clean Core rule, or Dilemma to keep it handy
                offline for architecture reviews.
              </p>
            </div>
          ) : (
            savedCards.map((c) => {
              const src = parseSourceMeta(c.source.label, c.source.url);
              return (
                <div key={c.id} className="foundry-card rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase" style={{ color: 'var(--accent-lime)' }}>
                      {c.type} · {c.topic}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(c.id)}
                      className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {'title' in c ? c.title : 'front' in c ? c.front : c.prompt}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {'summary' in c
                      ? c.summary
                      : 'back' in c
                        ? c.back
                        : 'rationale' in c
                          ? c.rationale
                          : c.explanation}
                  </p>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-[11px] hover:border-[var(--border-strong)] transition"
                    >
                      <span className="truncate font-mono-sap text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">{src.badge}:</strong>{' '}
                        {src.secondaryText ? `${src.primaryText} · ${src.secondaryText}` : src.primaryText}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--accent-lime)]" />
                    </a>
                  )}
                  {c.type === 'brief' && (
                    <button
                      type="button"
                      onClick={() => setOpenBrief(c)}
                      className="text-xs font-bold cursor-pointer"
                      style={{ color: 'var(--accent-royal)' }}
                    >
                      Read Full Brief →
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Settings & Backup */}
      {subTab === 'settings' && (
        <div className="space-y-3">
          <div className="foundry-card rounded-2xl divide-y divide-[var(--border-subtle)]">
            <button
              type="button"
              id="settings-howto-btn"
              onClick={onOpenGuide}
              className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <HelpCircle className="w-5 h-5" style={{ color: 'var(--accent-lime)' }} />
                <div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    How to Use SAP Foundry
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Daily loop, Foundations → Architect unlock &amp; SM-2 guide
                  </div>
                </div>
              </div>
              <span className="sap-chip">Guide</span>
            </button>

            <button
              type="button"
              id="settings-theme-btn"
              onClick={onToggleTheme}
              className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                {progress.theme === 'dark' ? (
                  <Moon className="w-5 h-5" style={{ color: 'var(--accent-royal)' }} />
                ) : (
                  <Sun className="w-5 h-5" style={{ color: 'var(--warning)' }} />
                )}
                <div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">Appearance</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Currently {progress.theme === 'dark' ? 'Dark Mode' : 'Light Mode'} (Royal &amp; Lime)
                  </div>
                </div>
              </div>
              <span className="sap-chip">Switch</span>
            </button>

            <button
              type="button"
              id="settings-haptics-btn"
              onClick={onToggleHaptics}
              className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Vibrate className="w-5 h-5" style={{ color: 'var(--accent-lime)' }} />
                <div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    Silent Tactile Haptics
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Subtle vibration on mobile devices that support it
                  </div>
                </div>
              </div>
              <span className="sap-chip">{progress.hapticsEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="foundry-card rounded-2xl p-4 space-y-3">
            <div>
              <div className="text-sm font-bold text-[var(--text-primary)]">
                Progress Backup &amp; Portability
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                All progress is saved 100% locally on your device. Export a tiny JSON snapshot anytime
                before switching phones or clearing browser cache.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                id="export-backup-btn"
                onClick={handleExport}
                className="py-3 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-primary)] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                id="import-backup-btn"
                onClick={() => fileRef.current?.click()}
                className="py-3 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-primary)] cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Restore JSON</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleFileImport}
                className="hidden"
              />
            </div>

            {statusMsg && (
              <div
                className="text-xs font-semibold px-3 py-2 rounded-xl"
                style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
              >
                {statusMsg}
              </div>
            )}
          </div>

          <div className="foundry-card rounded-2xl p-4 space-y-2.5">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ color: 'var(--danger)' }}
              >
                <Trash2 className="w-4 h-4" />
                <span>Reset Local Progress</span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Clear all XP, streaks &amp; bookmarks?
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--surface-elevated)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                      setStatusMsg('Progress reset.');
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                    style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Calm Full Brief Modal */}
      {openBrief && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setOpenBrief(null)}
        >
          <div
            className="w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setOpenBrief(null)}
                aria-label="Close brief"
                className="w-9 h-9 rounded-full foundry-card flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <BriefCard
              card={openBrief}
              isBookmarked={progress.bookmarkedCardIds.includes(openBrief.id)}
              onToggleBookmark={onToggleBookmark}
              onComplete={() => setOpenBrief(null)}
              showContinue={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
