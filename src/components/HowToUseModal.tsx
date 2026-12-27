import {
  Bookmark,
  BookOpen,
  Calendar,
  Compass,
  Download,
  HelpCircle,
  Layers,
  MessageSquare,
  RotateCw,
  Smartphone,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { ALL_CARDS, WORLDS } from '../data/worlds';

interface HowToUseModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowToUseModal({ open, onClose }: HowToUseModalProps) {
  if (!open) return null;

  const totalUnits = ALL_CARDS.length;
  const foundationsCount = ALL_CARDS.filter((c) => c.tier === 'foundations').length;
  const architectCount = ALL_CARDS.filter((c) => c.tier === 'architect').length;
  const briefCount = ALL_CARDS.filter((c) => c.type === 'brief').length;
  const flashcardCount = ALL_CARDS.filter((c) => c.type === 'flashcard').length;
  const drillCount = totalUnits - briefCount - flashcardCount;

  // Exact daily quest budgets from sessionBuilder.ts:
  // 3 min = 4 cards, 5 min = 7 cards, 10 min = 11 cards
  const daysAt3Min = Math.ceil(totalUnits / 4);
  const daysAt5Min = Math.ceil(totalUnits / 7);
  const daysAt10Min = Math.ceil(totalUnits / 11);

  return (
    <div
      id="howto-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="howto-title"
        className="w-full max-w-lg max-h-[88dvh] overflow-y-auto foundry-card rounded-3xl p-5 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 sticky top-0 -mx-5 -mt-5 px-5 pt-5 pb-3 bg-[var(--surface)]/95 backdrop-blur border-b border-[var(--border-subtle)] z-10">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'var(--accent-royal-soft)', color: 'var(--accent-royal)' }}
            >
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="howto-title"
                className="text-lg font-extrabold tracking-tight text-[var(--text-primary)] leading-tight"
              >
                How to Use SAP Foundry
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Your 5-minute daily SAP Cloud &amp; S/4HANA PCE trainer
              </p>
            </div>
          </div>

          <button
            type="button"
            id="howto-close-btn"
            onClick={onClose}
            aria-label="Close How to Use guide"
            className="w-9 h-9 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Curriculum Snapshot */}
        <section className="rounded-2xl p-4 bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)] inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-lime)' }} />
              Curriculum Depth &amp; Pace
            </span>
            <span
              className="text-xs font-mono-sap font-bold px-2.5 py-0.5 rounded-lg whitespace-nowrap shrink-0"
              style={{ background: 'var(--accent-lime-soft)', color: 'var(--accent-lime)' }}
            >
              {totalUnits} units
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl p-2.5 bg-[var(--surface)] border border-[var(--border-subtle)]">
              <div className="text-sm font-extrabold font-mono-sap text-[var(--text-primary)]">
                ~{daysAt3Min}d
              </div>
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">3 min/day</div>
              <div className="text-[10px] text-[var(--text-muted)]">4 cards</div>
            </div>
            <div className="rounded-xl p-2.5 bg-[var(--surface)] border border-[var(--border-subtle)]">
              <div
                className="text-sm font-extrabold font-mono-sap"
                style={{ color: 'var(--accent-lime)' }}
              >
                ~{daysAt5Min}d
              </div>
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">5 min/day</div>
              <div className="text-[10px] text-[var(--text-muted)]">7 cards</div>
            </div>
            <div className="rounded-xl p-2.5 bg-[var(--surface)] border border-[var(--border-subtle)]">
              <div className="text-sm font-extrabold font-mono-sap text-[var(--text-primary)]">
                ~{daysAt10Min}d
              </div>
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">10 min/day</div>
              <div className="text-[10px] text-[var(--text-muted)]">11 cards</div>
            </div>
          </div>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Covers <strong>{WORLDS.length} SAP Worlds</strong> ({briefCount} Calm Briefs ·{' '}
            {drillCount} Interactive Drills · {flashcardCount} 3D Flashcards; {foundationsCount}{' '}
            Foundations + {architectCount} Architect). Even after finishing all new cards,{' '}
            <strong>SM-2 Spaced Repetition</strong> keeps resurfacing concepts right before you
            forget them.
          </p>
        </section>

        {/* 1. The 3-Step Daily Loop */}
        <section className="space-y-2">
          <h3 className="text-sm font-extrabold text-[var(--text-primary)] inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-royal)' }} />
            1. The 3-Step Daily Quest Loop
          </h3>
          <div className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
            <div className="rounded-xl p-3 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
              <strong className="text-[var(--text-primary)]">Step 1 · Learn (Calm Brief):</strong>{' '}
              Quick, scannable concept summary with real architecture bullets, comparison table, and
              common migration pitfalls.
            </div>
            <div className="rounded-xl p-3 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
              <strong className="text-[var(--text-primary)]">Step 2 · Play (Active Drills):</strong>{' '}
              Mix of <em>Clean Core A–D / Cloud-vs-Legacy</em> swipes, <em>Legacy Detox</em> pair
              matchers, and real-world <em>Architect&apos;s Dilemmas</em>.
            </div>
            <div className="rounded-xl p-3 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
              <strong className="text-[var(--text-primary)]">Step 3 · Retain (3D Recall):</strong>{' '}
              Flip cards and rate yourself (<code>Again</code>, <code>Hard</code>, <code>Good</code>
              , <code>Easy</code>) so SM-2 schedules the next review automatically.
            </div>
          </div>
        </section>

        {/* 2. Foundations -> Architect Progression */}
        <section className="space-y-2">
          <h3 className="text-sm font-extrabold text-[var(--text-primary)] inline-flex items-center gap-2">
            <Unlock className="w-4 h-4" style={{ color: 'var(--accent-lime)' }} />
            2. Foundations → Architect Unlocking
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Every World starts with <strong>Foundations</strong> cards so you build clean mental
            models first. Once you finish <strong>50% of a World&apos;s Foundations</strong>, its{' '}
            <strong>Architect</strong> deep-dive cards automatically unlock into your daily quests
            for that World.
          </p>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed inline-flex items-start gap-1.5">
            <Compass className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--accent-royal)' }} />
            <span>
              <strong>Want to jump around?</strong> Open the <strong>Worlds</strong> tab anytime to
              train directly inside RAP &amp; SAP Build, Integration Suite, BTP Security, or Joule
              &amp; AI — nothing locks you out of picking your own World!
            </span>
          </p>
        </section>

        {/* 3. Smart Recall & Missed Cards */}
        <section className="space-y-2">
          <h3 className="text-sm font-extrabold text-[var(--text-primary)] inline-flex items-center gap-2">
            <RotateCw className="w-4 h-4" style={{ color: 'var(--accent-lime)' }} />
            3. Smart Recall &amp; Missed Drills
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Miss a Swipe, Matcher, or Architect&apos;s Dilemma? SAP Foundry automatically queues a
            matching flashcard into your <strong>Recall Deck</strong> for tomorrow. Tap{' '}
            <strong>Review</strong> on Today (or <strong>Recall</strong> in Vault) whenever cards
            are due.
          </p>
        </section>

        {/* 4. Power Features */}
        <section className="space-y-2">
          <h3 className="text-sm font-extrabold text-[var(--text-primary)] inline-flex items-center gap-2">
            <Layers className="w-4 h-4" style={{ color: 'var(--accent-royal)' }} />
            4. Pocket Vault, Sources &amp; Ask Mitr
          </h3>
          <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
            <li className="flex items-start gap-2">
              <Bookmark className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-lime)' }} />
              <span>
                <strong>Save to Vault:</strong> Tap <em>Save</em> on any card to build your offline
                Pocket Cheat Sheet for architecture reviews.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <BookOpen className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-royal)' }} />
              <span>
                <strong>Verified SAP Sources:</strong> Every card links to official SAP docs,{' '}
                <code>SAP-docs</code> / <code>SAP-samples</code> GitHub repos, or official SAP
                Community blogs authored by SAP.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <MessageSquare className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-lime)' }} />
              <span>
                <strong>Ask Mitr:</strong> Copies a tailored deep-dive prompt straight to your
                clipboard so you can paste it into Discord <code>#sap-expert</code> when you want
                your private bot to go deeper.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Download className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-royal)' }} />
              <span>
                <strong>100% Offline &amp; Private Backup:</strong> Progress lives only on your
                phone (zero login, zero server load). Use <strong>Vault → Settings → Export JSON</strong>{' '}
                before switching phones.
              </span>
            </li>
          </ul>
        </section>

        {/* 5. Install on Mobile */}
        <section className="rounded-2xl p-3.5 bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-1.5">
          <div className="text-xs font-extrabold text-[var(--text-primary)] inline-flex items-center gap-1.5">
            <Smartphone className="w-4 h-4" style={{ color: 'var(--accent-lime)' }} />
            Install as a Mobile App (PWA)
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            <strong>iPhone (Safari):</strong> Tap Share → <em>Add to Home Screen</em>.{' '}
            <strong>Android (Chrome):</strong> Tap menu (⋮) → <em>Install App</em>. Works fully
            offline and auto-updates whenever new SAP cards ship.
          </p>
        </section>

        <button
          type="button"
          id="howto-done-btn"
          onClick={onClose}
          className="foundry-cta w-full py-3.5 px-5 rounded-2xl text-sm font-extrabold cursor-pointer"
        >
          Got It — Back to Training
        </button>
      </div>
    </div>
  );
}
