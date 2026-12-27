import { useTracker } from '../context/TrackerContext';
import {
  TURKISH_WEEKDAYS_SHORT,
  getWeekDateKeys,
  parseDateKey,
  toDateKey,
} from '../utils/date';

export function WeeklyActivityStrip() {
  const { selectedDate, setSelectedDate, workoutSessions, nutritionDays } = useTracker();
  const weekKeys = getWeekDateKeys(selectedDate);
  const today = toDateKey();

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#121215] px-3.5 py-3">
      <div className="mb-2.5 flex items-center justify-between px-0.5">
        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Haftalık Aktivite
        </span>
        <div className="flex items-center gap-3 text-[10px] text-zinc-500">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Antrenman
          </span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
            Şekersiz
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekKeys.map((dateKey, idx) => {
          const isSelected = dateKey === selectedDate;
          const isToday = dateKey === today;
          const dayNum = parseDateKey(dateKey).getDate();

          const sessionsForDay = workoutSessions.filter((s) => s.date === dateKey);
          const workoutDone = sessionsForDay.some(
            (s) =>
              s.completed || s.exercises.some((ex) => ex.sets.some((st) => st.completed)),
          );
          const sugarFree = Boolean(nutritionDays[dateKey]?.noSugarJunk);

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => setSelectedDate(dateKey)}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 transition active:scale-95 ${
                isSelected
                  ? 'bg-zinc-800/90 ring-1 ring-emerald-500/40'
                  : 'hover:bg-white/[0.03]'
              }`}
            >
              <span
                className={`text-[10px] font-medium ${
                  isSelected ? 'text-emerald-400' : 'text-zinc-500'
                }`}
              >
                {TURKISH_WEEKDAYS_SHORT[idx]}
              </span>
              <span
                className={`text-xs font-semibold tabular-nums ${
                  isSelected
                    ? 'text-zinc-100'
                    : isToday
                      ? 'text-emerald-400'
                      : 'text-zinc-300'
                }`}
              >
                {dayNum}
              </span>
              <div className="mt-0.5 flex items-center gap-1">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition ${
                    workoutDone ? 'bg-emerald-500' : 'bg-zinc-800'
                  }`}
                  title={workoutDone ? 'Antrenman yapıldı' : 'Antrenman yok'}
                />
                <span
                  className={`h-1.5 w-1.5 rounded-full transition ${
                    sugarFree ? 'bg-zinc-300' : 'bg-zinc-800'
                  }`}
                  title={sugarFree ? 'Şeker / abur cubur yok' : 'İşaretlenmedi'}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
