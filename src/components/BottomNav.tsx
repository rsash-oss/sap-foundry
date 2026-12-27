import { BookmarkCheck, Compass, Zap } from 'lucide-react';

export type MainTab = 'today' | 'worlds' | 'vault';

interface BottomNavProps {
  active: MainTab;
  onSelect: (tab: MainTab) => void;
  dueCount: number;
}

const ITEMS: { id: MainTab; label: string; icon: typeof Zap }[] = [
  { id: 'today', label: 'Today', icon: Zap },
  { id: 'worlds', label: 'Worlds', icon: Compass },
  { id: 'vault', label: 'Vault', icon: BookmarkCheck },
];

export function BottomNav({ active, onSelect, dueCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] safe-bottom"
      style={{
        background: 'var(--nav-bg)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
      }}
    >
      <div className="max-w-lg mx-auto grid grid-cols-3 px-3 pt-2">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              id={`nav-${item.id}`}
              onClick={() => onSelect(item.id)}
              className="relative flex flex-col items-center justify-center py-1.5 rounded-2xl transition cursor-pointer"
              style={{
                color: isActive ? 'var(--accent-lime)' : 'var(--text-muted)',
                background: isActive ? 'var(--accent-lime-soft)' : 'transparent',
              }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-bold mt-0.5">{item.label}</span>
              {item.id === 'vault' && dueCount > 0 && (
                <span
                  className="absolute top-1 right-6 min-w-4 h-4 px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center"
                  style={{ background: 'var(--accent-lime)', color: '#0A0918' }}
                >
                  {dueCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
