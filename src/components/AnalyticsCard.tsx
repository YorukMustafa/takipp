import { useMemo } from 'react';
import { BarChart3, CalendarDays } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { calculateStepBurnedKcal } from '../utils/calories';
import {
  TURKISH_WEEKDAYS_SHORT,
  formatTurkishMonth,
  parseDateKey,
  shiftDateKey,
  toDateKey,
} from '../utils/date';

export function AnalyticsCard() {
  const {
    selectedDate,
    setSelectedDate,
    workoutSessions,
    nutritionDays,
    stepDays,
    waterDays,
    readingDays,
    customHabits,
    habitLogs,
    weightEntries,
    settings,
  } = useTracker();

  const currentWeight = weightEntries[0]?.weightKg ?? settings.weightStartKg;

  // 1. Last 7 days analysis (ending at selectedDate)
  const weeklyStats = useMemo(() => {
    const keys = Array.from({ length: 7 }, (_, i) => shiftDateKey(selectedDate, -i));
    let totalNetKcal = 0;
    let kcalLoggedDays = 0;
    let totalProtein = 0;
    let totalSteps = 0;
    let workoutDaysCount = 0;

    for (const key of keys) {
      const nLog = nutritionDays[key];
      const foodKcal = (nLog?.entries ?? []).reduce((s, e) => s + e.kcal, 0);
      const protein = (nLog?.entries ?? []).reduce((s, e) => s + e.proteinGrams, 0);
      const steps = stepDays[key]?.steps ?? 0;
      const burned = calculateStepBurnedKcal(steps, currentWeight);

      if (foodKcal > 0 || protein > 0) {
        kcalLoggedDays += 1;
        totalNetKcal += Math.max(0, foodKcal - burned);
        totalProtein += protein;
      }
      totalSteps += steps;

      const daySessions = workoutSessions.filter((s) => s.date === key);
      const done = daySessions.some(
        (s) => s.completed || s.exercises.some((ex) => ex.sets.some((st) => st.completed)),
      );
      if (done) workoutDaysCount += 1;
    }

    return {
      avgKcal: kcalLoggedDays > 0 ? Math.round(totalNetKcal / kcalLoggedDays) : 0,
      avgProtein: kcalLoggedDays > 0 ? Math.round(totalProtein / kcalLoggedDays) : 0,
      avgSteps: Math.round(totalSteps / 7),
      workoutDaysCount,
    };
  }, [selectedDate, nutritionDays, stepDays, workoutSessions, currentWeight]);

  // 2. Monthly Heatmap (Mon-Sun calendar grid for selectedDate's month)
  const heatmap = useMemo(() => {
    const d = parseDateKey(selectedDate);
    const year = d.getFullYear();
    const month = d.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7; // 0 = Mon .. 6 = Sun

    const cells: ({ dateKey: string; day: number; score: number } | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);

    const waterGoal = Math.max(500, settings.waterDailyGoalMl || 3000);
    const readGoal = Math.max(1, settings.readingDailyGoal || 20);
    const stepGoal = Math.max(500, settings.stepDailyGoal || 10000);

    for (let day = 1; day <= daysInMonth; day++) {
      const key = toDateKey(new Date(year, month, day));
      let score = 0;

      const daySessions = workoutSessions.filter((s) => s.date === key);
      if (
        daySessions.some(
          (s) => s.completed || s.exercises.some((ex) => ex.sets.some((st) => st.completed)),
        )
      ) {
        score += 1;
      }
      if (nutritionDays[key]?.noSugarJunk) score += 1;
      if ((waterDays[key]?.ml ?? 0) >= waterGoal * 0.8) score += 1;
      if ((readingDays[key]?.pages ?? 0) >= readGoal || (stepDays[key]?.steps ?? 0) >= stepGoal) {
        score += 1;
      }
      if (customHabits.length > 0 && (habitLogs[key]?.length ?? 0) > 0) {
        score += 1;
      }

      cells.push({ dateKey: key, day, score: Math.min(4, score) });
    }

    return cells;
  }, [
    selectedDate,
    workoutSessions,
    nutritionDays,
    waterDays,
    readingDays,
    stepDays,
    customHabits,
    habitLogs,
    settings.waterDailyGoalMl,
    settings.readingDailyGoal,
    settings.stepDailyGoal,
  ]);

  const cellColor = (score: number) => {
    if (score >= 4) return 'bg-emerald-500 text-zinc-950 font-bold';
    if (score === 3) return 'bg-emerald-500/70 text-zinc-950 font-semibold';
    if (score === 2) return 'bg-emerald-500/40 text-emerald-100';
    if (score === 1) return 'bg-emerald-500/18 text-emerald-300';
    return 'bg-zinc-900/90 text-zinc-500';
  };

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-4">
      {/* Weekly 7-Day Analysis */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-500" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Son 7 Gün Analizi
            </h3>
          </div>
          <span className="text-[11px] text-zinc-500">Haftalık ortalama</span>
        </div>

        <div className="grid grid-cols-4 gap-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3 text-center tabular-nums">
          <div>
            <p className="text-[10px] text-zinc-500">Ort. Kalori</p>
            <p className="mt-0.5 text-sm font-bold text-zinc-100">{weeklyStats.avgKcal}</p>
            <p className="text-[9px] text-zinc-500">net kcal</p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-500">Ort. Protein</p>
            <p className="mt-0.5 text-sm font-bold text-emerald-400">{weeklyStats.avgProtein}g</p>
            <p className="text-[9px] text-zinc-500">günlük</p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-500">Antrenman</p>
            <p className="mt-0.5 text-sm font-bold text-zinc-100">
              {weeklyStats.workoutDaysCount}/7
            </p>
            <p className="text-[9px] text-zinc-500">gün</p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-500">Ort. Adım</p>
            <p className="mt-0.5 text-sm font-bold text-zinc-100">
              {weeklyStats.avgSteps >= 1000
                ? `${(weeklyStats.avgSteps / 1000).toFixed(1)}b`
                : weeklyStats.avgSteps}
            </p>
            <p className="text-[9px] text-zinc-500">adım/gün</p>
          </div>
        </div>
      </div>

      {/* Monthly Heatmap */}
      <div className="space-y-2.5 border-t border-white/[0.06] pt-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-emerald-500" />
            <h3 className="text-xs font-semibold capitalize text-zinc-200">
              {formatTurkishMonth(selectedDate)} Isı Haritası
            </h3>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-zinc-500">
            <span>Az</span>
            <span className="h-2.5 w-2.5 rounded-sm bg-zinc-900" />
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/25" />
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/60" />
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            <span>Çok</span>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-zinc-500">
          {TURKISH_WEEKDAYS_SHORT.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        {/* Calendar Cells */}
        <div className="grid grid-cols-7 gap-1">
          {heatmap.map((cell, idx) => {
            if (!cell) return <div key={`empty_${idx}`} className="h-8" />;
            const isSelected = cell.dateKey === selectedDate;
            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDate(cell.dateKey)}
                title={`${cell.dateKey} · Skor: ${cell.score}/4`}
                className={`flex h-8 items-center justify-center rounded-lg text-[11px] tabular-nums transition active:scale-90 ${cellColor(
                  cell.score,
                )} ${isSelected ? 'ring-2 ring-zinc-100' : ''}`}
              >
                {cell.day}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
