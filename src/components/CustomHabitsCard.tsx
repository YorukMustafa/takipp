import { useState } from 'react';
import { Check, Flame, ListChecks, Plus, Trash2 } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { calculateHabitStreak } from '../utils/date';

export function CustomHabitsCard() {
  const {
    selectedDate,
    customHabits,
    habitLogs,
    addCustomHabit,
    deleteCustomHabit,
    toggleCustomHabit,
  } = useTracker();

  const [showAdd, setShowAdd] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const completedToday = habitLogs[selectedDate] ?? [];

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!nameInput.trim()) return;
    await addCustomHabit(nameInput);
    setNameInput('');
    setShowAdd(false);
  }

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-emerald-500" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
            Kişisel Alışkanlıklar
          </h3>
          {customHabits.length > 0 && (
            <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 tabular-nums ring-1 ring-white/[0.06]">
              {customHabits.filter((h) => completedToday.includes(h.id)).length}/{customHabits.length}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-400 active:scale-95"
        >
          <Plus className="h-3 w-3" />
          <span>{showAdd ? 'Kapat' : 'Yeni Ekle'}</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Örn: Kreatin (5g), 8 Saat Uyku, Esneme..."
            autoFocus
            className="h-10 flex-1 rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!nameInput.trim()}
            className="h-10 rounded-xl bg-emerald-500 px-3.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-40"
          >
            Ekle
          </button>
        </form>
      )}

      {customHabits.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/[0.07] bg-zinc-950/40 px-3 py-3 text-center text-xs text-zinc-500">
          Kendi günlük alışkanlıklarını ekle (örn. Kreatin, Vitamin, 8 Saat Uyku) ve serini takip et.
        </p>
      ) : (
        <div className="space-y-1.5">
          {customHabits.map((habit) => {
            const done = completedToday.includes(habit.id);
            const streak = calculateHabitStreak(habitLogs, habit.id, selectedDate);
            return (
              <div
                key={habit.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition ${
                  done
                    ? 'border-emerald-500/35 bg-emerald-500/10'
                    : 'border-white/[0.06] bg-zinc-950/60 hover:border-white/[0.12]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleCustomHabit(selectedDate, habit.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left active:scale-[0.99]"
                >
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                      done
                        ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                        : 'border-zinc-700 bg-zinc-900 text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </div>
                  <span
                    className={`truncate text-sm font-medium ${
                      done ? 'text-emerald-300' : 'text-zinc-100'
                    }`}
                  >
                    {habit.name}
                  </span>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                      streak > 0
                        ? 'bg-emerald-500/12 text-emerald-400'
                        : 'bg-zinc-900 text-zinc-500'
                    }`}
                  >
                    <Flame className="h-3 w-3" />
                    {streak}g
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteCustomHabit(habit.id)}
                    aria-label="Alışkanlığı sil"
                    className="rounded-lg p-1 text-zinc-600 transition hover:bg-rose-500/15 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
