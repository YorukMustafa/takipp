import type {
  Book,
  NutritionDayLog,
  ReadingDayLog,
  SavedFoodPreset,
  StepDayLog,
  TrackerSnapshot,
  UserSettings,
  WeightEntry,
  WorkoutDay,
  WorkoutSession,
} from './types';

/**
 * Modular persistence contract.
 * All methods are async so LocalStorageRepository can be swapped for
 * Firebase Firestore or Supabase with zero UI changes.
 */
export interface DataRepository {
  setScope(scopeId: string | null): void;
  loadSnapshot(): Promise<TrackerSnapshot>;
  saveWorkoutDays(days: WorkoutDay[]): Promise<void>;
  saveWorkoutSession(session: WorkoutSession): Promise<void>;
  deleteWorkoutSession(sessionId: string): Promise<void>;
  saveNutritionDay(log: NutritionDayLog): Promise<void>;
  saveFoodPresets(presets: SavedFoodPreset[]): Promise<void>;
  saveWeightEntry(entry: WeightEntry): Promise<void>;
  deleteWeightEntry(entryId: string): Promise<void>;
  saveReadingDay(log: ReadingDayLog): Promise<void>;
  saveStepDay(log: StepDayLog): Promise<void>;
  saveBooks(books: Book[]): Promise<void>;
  saveSettings(settings: UserSettings): Promise<void>;
  replaceSnapshot(snapshot: Partial<TrackerSnapshot>): Promise<TrackerSnapshot>;
  exportAll(): Promise<string>;
  importAll(rawJson: string): Promise<TrackerSnapshot>;
}
