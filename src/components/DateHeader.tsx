import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { formatTurkishDate, shiftDateKey, toDateKey } from '../utils/date';

export function DateHeader() {
  const { selectedDate, setSelectedDate, syncUserName, syncStatus } = useTracker();
  const today = toDateKey();
  const isToday = selectedDate === today;

  const initial = (syncUserName?.trim()[0] || 'T').toUpperCase();
  const statusDotClass =
    syncStatus === 'syncing'
      ? 'bg-emerald-400 animate-pulse'
      : syncStatus === 'synced'
        ? 'bg-emerald-500'
        : syncStatus === 'offline'
          ? 'bg-amber-400'
          : syncStatus === 'error'
            ? 'bg-rose-400'
            : 'bg-zinc-600';

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-zinc-950/90 backdrop-blur-md safe-top">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 ring-1 ring-emerald-500/30">
            <span className="text-sm font-black tracking-tight text-emerald-400">{initial}</span>
            {syncUserName && (
              <span
                className={`absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-zinc-950 ${statusDotClass}`}
                title={syncStatus}
              />
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-wide text-zinc-100 leading-tight">TAKİP</h1>
            <p className="truncate text-[11px] leading-tight text-zinc-400">
              {syncUserName ? syncUserName : 'Yerel Mod'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {!isToday && (
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="mr-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30 transition active:scale-95"
            >
              Bugün
            </button>
          )}
          <button
            type="button"
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
            aria-label="Önceki gün"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100 active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <label className="relative flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.07] bg-[#121215] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/[0.14]">
            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
            <span>{isToday ? 'Bugün' : formatTurkishDate(selectedDate)}</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Tarih seç"
            />
          </label>

          <button
            type="button"
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
            aria-label="Sonraki gün"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100 active:scale-95"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
