import { BookOpen, Dumbbell, LayoutDashboard, Utensils } from 'lucide-react';

export type TabId = 'dashboard' | 'workout' | 'nutrition' | 'reading';

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Özet', icon: LayoutDashboard },
  { id: 'workout', label: 'Antrenman', icon: Dumbbell },
  { id: 'nutrition', label: 'Beslenme', icon: Utensils },
  { id: 'reading', label: 'Okuma', icon: BookOpen },
];

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-zinc-950/95 backdrop-blur-lg safe-bottom">
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pt-2">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition active:scale-95 ${
                active ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <div
                className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                  active ? 'bg-emerald-500/15' : 'bg-transparent'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
