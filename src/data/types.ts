export type DateKey = string; // YYYY-MM-DD (local timezone)

export interface ExerciseTemplate {
  id: string;
  name: string;
  targetSets: number;
  repRange: string;
  order: number;
}

export interface WorkoutDay {
  id: string;
  name: string;
  exercises: ExerciseTemplate[];
  order: number;
  createdAt: string;
}

export interface LoggedSet {
  id: string;
  setNumber: number;
  weightKg: number | null;
  reps: number | null;
  completed: boolean;
}

export interface LoggedExercise {
  exerciseId: string;
  exerciseName: string;
  targetSets: number;
  repRange: string;
  sets: LoggedSet[];
}

export interface WorkoutSession {
  id: string;
  date: DateKey;
  workoutDayId: string;
  workoutDayName: string;
  exercises: LoggedExercise[];
  completed: boolean;
  updatedAt: string;
}

export interface FoodEntry {
  id: string;
  name: string;
  kcal: number;
  proteinGrams: number;
  isQuickProtein?: boolean;
  presetId?: string;
  createdAt: string;
}

export interface SavedFoodPreset {
  id: string;
  name: string;
  kcal: number;
  proteinGrams: number;
  createdAt: string;
}

export interface NutritionDayLog {
  date: DateKey;
  entries: FoodEntry[];
  noSugarJunk: boolean;
  updatedAt: string;
}

export interface WeightEntry {
  id: string;
  date: DateKey;
  weightKg: number;
  createdAt: string;
}

export interface ReadingDayLog {
  date: DateKey;
  pages: number;
  updatedAt: string;
}

export interface StepDayLog {
  date: DateKey;
  steps: number;
  updatedAt: string;
}

export interface WaterDayLog {
  date: DateKey;
  ml: number;
  updatedAt: string;
}

export interface CustomHabit {
  id: string;
  name: string;
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  totalPages: number;
  currentPage: number;
  status: 'reading' | 'completed';
  isActive: boolean;
  startedAt: string;
  completedAt?: string;
}

export interface UserSettings {
  calorieTarget: number;
  proteinTarget: number;
  weightStartKg: number;
  weightGoalKg: number;
  heightCm?: number;
  readingDailyGoal: number;
  stepDailyGoal: number;
  waterDailyGoalMl: number;
  onboardingCompleted?: boolean;
}

export interface TrackerSnapshot {
  workoutDays: WorkoutDay[];
  workoutSessions: WorkoutSession[];
  nutritionDays: Record<DateKey, NutritionDayLog>;
  foodPresets: SavedFoodPreset[];
  weightEntries: WeightEntry[];
  readingDays: Record<DateKey, ReadingDayLog>;
  stepDays: Record<DateKey, StepDayLog>;
  waterDays: Record<DateKey, WaterDayLog>;
  customHabits: CustomHabit[];
  habitLogs: Record<DateKey, string[]>;
  books: Book[];
  settings: UserSettings;
}

export const DEFAULT_SETTINGS: UserSettings = {
  calorieTarget: 3000,
  proteinTarget: 120,
  weightStartKg: 75,
  weightGoalKg: 80,
  heightCm: 175,
  readingDailyGoal: 20,
  stepDailyGoal: 10000,
  waterDailyGoalMl: 3000,
};

/**
 * Returns true if the snapshot already belongs to an existing user with saved data.
 * Used to guarantee existing accounts never get reset or shown the Onboarding wizard.
 */
export function hasExistingUserData(snapshot: Partial<TrackerSnapshot>): boolean {
  if (snapshot.settings?.onboardingCompleted) return true;
  if (Array.isArray(snapshot.workoutDays) && snapshot.workoutDays.length > 0) return true;
  if (Array.isArray(snapshot.foodPresets) && snapshot.foodPresets.length > 0) return true;
  if (Array.isArray(snapshot.workoutSessions) && snapshot.workoutSessions.length > 0) return true;
  if (Array.isArray(snapshot.weightEntries) && snapshot.weightEntries.length > 0) return true;
  if (Array.isArray(snapshot.books) && snapshot.books.length > 0) return true;
  if (snapshot.nutritionDays && Object.keys(snapshot.nutritionDays).length > 0) return true;
  if (snapshot.readingDays && Object.keys(snapshot.readingDays).length > 0) return true;
  if (snapshot.stepDays && Object.keys(snapshot.stepDays).length > 0) return true;
  if (snapshot.waterDays && Object.keys(snapshot.waterDays).length > 0) return true;
  if (Array.isArray(snapshot.customHabits) && snapshot.customHabits.length > 0) return true;
  return false;
}

export const DEFAULT_FOOD_PRESETS: SavedFoodPreset[] = [
  {
    id: 'preset_kyk_kahvalti',
    name: 'KYK Kahvaltı',
    kcal: 700,
    proteinGrams: 22,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'preset_kyk_aksam_et',
    name: 'KYK Akşam (Et/Tavuk)',
    kcal: 950,
    proteinGrams: 35,
    createdAt: '2026-01-01T00:00:01.000Z',
  },
  {
    id: 'preset_kyk_aksam_sebze',
    name: 'KYK Akşam (Sebze/Bakliyat)',
    kcal: 800,
    proteinGrams: 18,
    createdAt: '2026-01-01T00:00:02.000Z',
  },
  {
    id: 'preset_tavuk_gogsu',
    name: 'Tavuk Göğsü (200g çiğ)',
    kcal: 220,
    proteinGrams: 44,
    createdAt: '2026-01-01T00:00:03.000Z',
  },
  {
    id: 'preset_yumurta',
    name: 'Haşlanmış Yumurta (2 adet)',
    kcal: 140,
    proteinGrams: 12,
    createdAt: '2026-01-01T00:00:04.000Z',
  },
  {
    id: 'preset_yulaf_yogurt',
    name: 'Yulaf (100g) + Yoğurt/Süt (200g)',
    kcal: 485,
    proteinGrams: 20,
    createdAt: '2026-01-01T00:00:05.000Z',
  },
  {
    id: 'preset_yer_fistigi',
    name: 'Yer Fıstığı (25g)',
    kcal: 145,
    proteinGrams: 6,
    createdAt: '2026-01-01T00:00:06.000Z',
  },
];

export const DEFAULT_WORKOUT_DAYS: WorkoutDay[] = [
  {
    id: 'day_pplpp_1',
    name: 'Pazartesi - Push 1',
    order: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    exercises: [
      { id: 'ex_p1_1', name: 'Incline Bench Press', targetSets: 4, repRange: '8-10', order: 0 },
      { id: 'ex_p1_2', name: 'Flat Bench Press / Makine', targetSets: 3, repRange: '8-10', order: 1 },
      { id: 'ex_p1_3', name: 'Omuz Press', targetSets: 3, repRange: '10-12', order: 2 },
      { id: 'ex_p1_4', name: 'Dambıl Lateral Raise', targetSets: 4, repRange: '12-15', order: 3 },
      { id: 'ex_p1_5', name: 'Triceps Pushdown', targetSets: 3, repRange: '10-12', order: 4 },
      { id: 'ex_p1_6', name: 'Baş Üstü Triceps Uzatma', targetSets: 3, repRange: '10-12', order: 5 },
    ],
  },
  {
    id: 'day_pplpp_2',
    name: 'Salı - Pull 1',
    order: 1,
    createdAt: '2026-01-01T00:00:01.000Z',
    exercises: [
      { id: 'ex_pl1_1', name: 'Lat Pulldown Geniş', targetSets: 4, repRange: '8-12', order: 0 },
      { id: 'ex_pl1_2', name: 'Seated Row', targetSets: 4, repRange: '10-12', order: 1 },
      { id: 'ex_pl1_3', name: 'Dambıl Bent-Over Row', targetSets: 3, repRange: '10', order: 2 },
      { id: 'ex_pl1_4', name: 'Dambıl Arka Omuz Açış', targetSets: 3, repRange: '12-15', order: 3 },
      { id: 'ex_pl1_5', name: 'Dambıl Biceps Curl', targetSets: 4, repRange: '10-12', order: 4 },
    ],
  },
  {
    id: 'day_pplpp_3',
    name: 'Çarşamba - Bacak & Karın',
    order: 2,
    createdAt: '2026-01-01T00:00:02.000Z',
    exercises: [
      { id: 'ex_lg_1', name: 'Smith Machine Squat', targetSets: 4, repRange: '8-10', order: 0 },
      { id: 'ex_lg_2', name: 'Dambıl Rumen Deadlift', targetSets: 4, repRange: '10-12', order: 1 },
      { id: 'ex_lg_3', name: 'Dambıl Lunge', targetSets: 3, repRange: '10/bacak', order: 2 },
      { id: 'ex_lg_4', name: 'Mekik / Plank', targetSets: 3, repRange: '3 set', order: 3 },
    ],
  },
  {
    id: 'day_pplpp_4',
    name: 'Perşembe - Push 2',
    order: 3,
    createdAt: '2026-01-01T00:00:03.000Z',
    exercises: [
      { id: 'ex_p2_1', name: 'Dambıl Arnold Press', targetSets: 4, repRange: '10-12', order: 0 },
      { id: 'ex_p2_2', name: 'Smith Dar Tutuş Press', targetSets: 3, repRange: '8-10', order: 1 },
      { id: 'ex_p2_3', name: 'Dambıl Lateral Raise', targetSets: 4, repRange: '12-15', order: 2 },
      { id: 'ex_p2_4', name: 'Üst Göğüs / Omuz Makinesi', targetSets: 3, repRange: '10-12', order: 3 },
      { id: 'ex_p2_5', name: 'Dambıl Kickback / Baş Üstü', targetSets: 3, repRange: '12', order: 4 },
    ],
  },
  {
    id: 'day_pplpp_5',
    name: 'Cuma - Pull 2',
    order: 4,
    createdAt: '2026-01-01T00:00:04.000Z',
    exercises: [
      { id: 'ex_pl2_1', name: 'Lat Pulldown Dar/Ters', targetSets: 4, repRange: '8-12', order: 0 },
      { id: 'ex_pl2_2', name: 'Seated Row', targetSets: 4, repRange: '10-12', order: 1 },
      { id: 'ex_pl2_3', name: 'Hammer Curl', targetSets: 4, repRange: '10-12', order: 2 },
      { id: 'ex_pl2_4', name: 'Konsantrasyon Curl', targetSets: 3, repRange: '10-12', order: 3 },
      { id: 'ex_pl2_5', name: 'Dambıl Arka Omuz Açış', targetSets: 3, repRange: '12-15', order: 4 },
    ],
  },
];
