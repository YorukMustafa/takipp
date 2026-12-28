import type {
  Book,
  DateKey,
  NutritionDayLog,
  UserSettings,
  WeightEntry,
  WorkoutSession,
} from '../data/types';
import { calculateStepBurnedKcal } from './calories';
import { formatTurkishDate } from './date';

export interface DailyReportInput {
  date: DateKey;
  workoutSessions: WorkoutSession[];
  nutritionLog: NutritionDayLog | undefined;
  noSugarStreak: number;
  latestWeight: WeightEntry | undefined;
  pagesReadToday: number;
  monthlyPagesTotal: number;
  stepsToday: number;
  waterMlToday: number;
  completedHabitNames: string[];
  activeBook: Book | undefined;
  settings: UserSettings;
}

export function buildDailyMarkdownReport(input: DailyReportInput): string {
  const {
    date,
    workoutSessions,
    nutritionLog,
    noSugarStreak,
    latestWeight,
    pagesReadToday,
    monthlyPagesTotal,
    stepsToday,
    waterMlToday,
    completedHabitNames,
    activeBook,
    settings,
  } = input;

  const entries = nutritionLog?.entries ?? [];
  const foodKcal = entries.reduce((sum, e) => sum + e.kcal, 0);
  const burnedStepKcal = calculateStepBurnedKcal(
    stepsToday,
    latestWeight?.weightKg ?? settings.weightStartKg,
  );
  const netKcal = Math.max(0, foodKcal - burnedStepKcal);
  const totalProtein = entries.reduce((sum, e) => sum + e.proteinGrams, 0);
  const remainingKcal = settings.calorieTarget - netKcal;
  const noSugar = nutritionLog?.noSugarJunk ?? false;

  const checkedMeals = entries.filter((e) => Boolean(e.presetId));

  const completedSets = workoutSessions.reduce(
    (sum, s) =>
      sum + s.exercises.reduce((eSum, ex) => eSum + ex.sets.filter((st) => st.completed).length, 0),
    0,
  );
  const totalSets = workoutSessions.reduce(
    (sum, s) => sum + s.exercises.reduce((eSum, ex) => eSum + ex.sets.length, 0),
    0,
  );
  const workoutDone = workoutSessions.some((s) => s.completed) || completedSets > 0;

  const activeBookPct = activeBook
    ? Math.min(100, Math.round((activeBook.currentPage / Math.max(1, activeBook.totalPages)) * 100))
    : 0;

  const lines: string[] = [
    `# Günlük Takip Raporu — ${formatTurkishDate(date)} (${date})`,
    '',
    '## Özet',
    `- **Antrenman:** ${
      workoutDone
        ? `Tamamlandı (${workoutSessions.map((s) => s.workoutDayName).join(', ')} — ${completedSets}/${totalSets} set)`
        : 'Yapılmadı'
    }`,
    `- **Kalori (Net):** ${netKcal} / ${settings.calorieTarget} kcal (${
      remainingKcal >= 0 ? `Kalan: ${remainingKcal} kcal` : `Fazla: ${Math.abs(remainingKcal)} kcal`
    })${burnedStepKcal > 0 ? ` [Yemek: ${foodKcal} · Yürüyüş: -${burnedStepKcal} kcal]` : ''}`,
    `- **Protein:** ${totalProtein} / ${settings.proteinTarget} g`,
    `- **Kilo:** ${
      latestWeight
        ? `${latestWeight.weightKg.toFixed(1)} kg (Hedef: ${settings.weightStartKg} → ${settings.weightGoalKg} kg)`
        : 'Kayıt yok'
    }`,
    `- **Şeker / Abur Cubur Yok:** ${noSugar ? 'Evet' : 'Hayır'} (Seri: ${noSugarStreak} gün)`,
    `- **Yürüyüş / Adım:** ${stepsToday.toLocaleString('tr-TR')} / ${(settings.stepDailyGoal || 10000).toLocaleString('tr-TR')} adım (-${burnedStepKcal} kcal)`,
    `- **Su:** ${(waterMlToday / 1000).toFixed(2)} / ${((settings.waterDailyGoalMl || 3000) / 1000).toFixed(1)} L (${waterMlToday} ml)`,
    `- **Okuma:** ${pagesReadToday} / ${settings.readingDailyGoal} sayfa (Aylık toplam: ${monthlyPagesTotal} sayfa)`,
  ];

  if (completedHabitNames.length > 0) {
    lines.push(`- **Kişisel Alışkanlıklar:** ${completedHabitNames.join(', ')}`);
  }

  if (activeBook) {
    lines.push(
      `- **Aktif Kitap:** ${activeBook.title} (${activeBook.currentPage} / ${activeBook.totalPages} syf · %${activeBookPct})`,
    );
  }

  if (checkedMeals.length > 0) {
    lines.push('', '## İşaretlenen Öğünler');
    for (const meal of checkedMeals) {
      lines.push(`- [x] **${meal.name}** (${meal.kcal} kcal · ${meal.proteinGrams}g protein)`);
    }
  }

  if (workoutSessions.length > 0) {
    lines.push('', '## Antrenman Detayı');
    for (const session of workoutSessions) {
      const sessionCompleted = session.exercises.reduce(
        (sum, ex) => sum + ex.sets.filter((st) => st.completed).length,
        0,
      );
      const sessionTotal = session.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
      lines.push(`### ${session.workoutDayName} (${sessionCompleted}/${sessionTotal} set tamamlandı)`);
      for (const ex of session.exercises) {
        const completedOnly = ex.sets.filter((s) => s.completed);
        const loggedSets =
          completedOnly.length > 0
            ? completedOnly
            : ex.sets.filter((s) => s.weightKg !== null || s.reps !== null);

        if (loggedSets.length === 0) {
          lines.push(`- ${ex.exerciseName}: Tamamlanan set yok`);
          continue;
        }
        const summary = loggedSets
          .map((s) => `${s.weightKg ?? 0}kg×${s.reps ?? 0}${s.completed ? '✓' : ''}`)
          .join(', ');
        lines.push(
          `- **${ex.exerciseName}** (${completedOnly.length}/${ex.sets.length} set): ${summary}`,
        );
      }
    }
  }

  return lines.join('\n');
}
