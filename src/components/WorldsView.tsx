import { ChevronRight, Layers, Server, ShieldCheck, Sparkles, Workflow, Zap } from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { getWorldStats } from '../engine/sessionBuilder';
import type { SessionMinutes, UserProgress, WorldId } from '../types/curriculum';

interface WorldsViewProps {
  progress: UserProgress;
  onStartWorld: (minutes: SessionMinutes, worldId: WorldId) => void;
}

function WorldIcon({ name, color }: { name: string; color: string }) {
  const cls = 'w-5 h-5';
  switch (name) {
    case 'Server':
      return <Server className={cls} style={{ color }} />;
    case 'Layers':
      return <Layers className={cls} style={{ color }} />;
    case 'Workflow':
      return <Workflow className={cls} style={{ color }} />;
    case 'ShieldCheck':
      return <ShieldCheck className={cls} style={{ color }} />;
    case 'Zap':
      return <Zap className={cls} style={{ color }} />;
    default:
      return <Sparkles className={cls} style={{ color }} />;
  }
}

export function WorldsView({ progress, onStartWorld }: WorldsViewProps) {
  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
          6 SAP Cloud Worlds
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Progressive Foundations → Architect path. Tap any World to jump straight in anytime.
        </p>
      </header>

      <div className="space-y-3">
        {WORLDS.map((w) => {
          const st = getWorldStats(w.id, progress);
          return (
            <button
              key={w.id}
              type="button"
              id={`world-card-${w.id}`}
              onClick={() => onStartWorld(progress.preferredMinutes, w.id)}
              className="w-full foundry-card rounded-3xl p-4 text-left space-y-3 hover:border-[var(--border-strong)] transition active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border border-[var(--border-subtle)]"
                    style={{ background: 'var(--surface-elevated)' }}
                  >
                    <WorldIcon name={w.icon} color={w.accent} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono-sap font-bold text-[var(--text-muted)]">
                        W{w.order}
                      </span>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-md"
                        style={{
                          background: st.architectUnlocked
                            ? 'var(--accent-lime-soft)'
                            : 'var(--accent-royal-soft)',
                          color: st.architectUnlocked
                            ? 'var(--accent-lime)'
                            : 'var(--accent-royal)',
                        }}
                      >
                        {st.architectUnlocked ? 'Architect Tier' : 'Foundations'}
                      </span>
                    </div>
                    <h2 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] mt-0.5">
                      {w.title}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] leading-snug mt-0.5">
                      {w.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[var(--text-muted)] shrink-0 mt-1" />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {w.focusAreas.map((f) => (
                  <span key={f} className="sap-chip">
                    {f}
                  </span>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">
                    {st.completed} of {st.total} forged
                  </span>
                  <span className="font-mono-sap font-bold text-[var(--text-primary)]">{st.pct}%</span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden bg-[var(--surface-muted)]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${st.pct}%`,
                      background: 'linear-gradient(90deg, var(--accent-royal), var(--accent-lime))',
                    }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
