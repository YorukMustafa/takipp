import type { DataRepository } from './repository';
import {
  DEFAULT_FOOD_PRESETS,
  DEFAULT_SETTINGS,
  DEFAULT_WORKOUT_DAYS,
  type Book,
  type DateKey,
  type NutritionDayLog,
  type ReadingDayLog,
  type SavedFoodPreset,
  type TrackerSnapshot,
  type UserSettings,
  type WeightEntry,
  type WorkoutDay,
  type WorkoutSession,
} from './types';

const STORAGE_PREFIX = 'takipp:v1:';

const KEYS = {
  workoutDays: `${STORAGE_PREFIX}workoutDays`,
  workoutSessions: `${STORAGE_PREFIX}workoutSessions`,
  nutritionDays: `${STORAGE_PREFIX}nutritionDays`,
  foodPresets: `${STORAGE_PREFIX}foodPresets`,
  weightEntries: `${STORAGE_PREFIX}weightEntries`,
  readingDays: `${STORAGE_PREFIX}readingDays`,
  books: `${STORAGE_PREFIX}books`,
  settings: `${STORAGE_PREFIX}settings`,
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export class LocalStorageRepository implements DataRepository {
  async loadSnapshot(): Promise<TrackerSnapshot> {
    let workoutDays = readJson<WorkoutDay[]>(KEYS.workoutDays, []);
    const workoutSessions = readJson<WorkoutSession[]>(KEYS.workoutSessions, []);
    const nutritionDays = readJson<Record<DateKey, NutritionDayLog>>(KEYS.nutritionDays, {});
    let foodPresets = readJson<SavedFoodPreset[]>(KEYS.foodPresets, []);
    const weightEntries = readJson<WeightEntry[]>(KEYS.weightEntries, []);
    const readingDays = readJson<Record<DateKey, ReadingDayLog>>(KEYS.readingDays, {});
    const books = readJson<Book[]>(KEYS.books, []);
    const savedSettings = readJson<Partial<UserSettings>>(KEYS.settings, {});

    if (!Array.isArray(workoutDays) || workoutDays.length === 0) {
      workoutDays = DEFAULT_WORKOUT_DAYS.map((d) => ({
        ...d,
        exercises: d.exercises.map((e) => ({ ...e })),
      }));
      writeJson(KEYS.workoutDays, workoutDays);
    }

    if (!Array.isArray(foodPresets) || foodPresets.length === 0) {
      foodPresets = DEFAULT_FOOD_PRESETS.map((p) => ({ ...p }));
      writeJson(KEYS.foodPresets, foodPresets);
    }

    return {
      workoutDays,
      workoutSessions,
      nutritionDays,
      foodPresets,
      weightEntries,
      readingDays,
      books,
      settings: { ...DEFAULT_SETTINGS, ...savedSettings },
    };
  }

  async saveWorkoutDays(days: WorkoutDay[]): Promise<void> {
    writeJson(KEYS.workoutDays, days);
  }

  async saveWorkoutSession(session: WorkoutSession): Promise<void> {
    const sessions = readJson<WorkoutSession[]>(KEYS.workoutSessions, []);
    const idx = sessions.findIndex((s) => s.id === session.id);
    if (idx >= 0) {
      sessions[idx] = session;
    } else {
      sessions.push(session);
    }
    writeJson(KEYS.workoutSessions, sessions);
  }

  async deleteWorkoutSession(sessionId: string): Promise<void> {
    const sessions = readJson<WorkoutSession[]>(KEYS.workoutSessions, []);
    writeJson(
      KEYS.workoutSessions,
      sessions.filter((s) => s.id !== sessionId),
    );
  }

  async saveNutritionDay(log: NutritionDayLog): Promise<void> {
    const days = readJson<Record<DateKey, NutritionDayLog>>(KEYS.nutritionDays, {});
    days[log.date] = log;
    writeJson(KEYS.nutritionDays, days);
  }

  async saveFoodPresets(presets: SavedFoodPreset[]): Promise<void> {
    writeJson(KEYS.foodPresets, presets);
  }

  async saveWeightEntry(entry: WeightEntry): Promise<void> {
    const entries = readJson<WeightEntry[]>(KEYS.weightEntries, []);
    const idx = entries.findIndex((e) => e.id === entry.id);
    if (idx >= 0) {
      entries[idx] = entry;
    } else {
      entries.push(entry);
    }
    entries.sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)));
    writeJson(KEYS.weightEntries, entries);
  }

  async deleteWeightEntry(entryId: string): Promise<void> {
    const entries = readJson<WeightEntry[]>(KEYS.weightEntries, []);
    writeJson(
      KEYS.weightEntries,
      entries.filter((e) => e.id !== entryId),
    );
  }

  async saveReadingDay(log: ReadingDayLog): Promise<void> {
    const days = readJson<Record<DateKey, ReadingDayLog>>(KEYS.readingDays, {});
    days[log.date] = log;
    writeJson(KEYS.readingDays, days);
  }

  async saveBooks(books: Book[]): Promise<void> {
    writeJson(KEYS.books, books);
  }

  async saveSettings(settings: UserSettings): Promise<void> {
    writeJson(KEYS.settings, settings);
  }

  async replaceSnapshot(incoming: Partial<TrackerSnapshot>): Promise<TrackerSnapshot> {
    const next: TrackerSnapshot = {
      workoutDays:
        Array.isArray(incoming.workoutDays) && incoming.workoutDays.length > 0
          ? incoming.workoutDays
          : DEFAULT_WORKOUT_DAYS.map((d) => ({
              ...d,
              exercises: d.exercises.map((e) => ({ ...e })),
            })),
      workoutSessions: Array.isArray(incoming.workoutSessions) ? incoming.workoutSessions : [],
      nutritionDays:
        incoming.nutritionDays && typeof incoming.nutritionDays === 'object'
          ? incoming.nutritionDays
          : {},
      foodPresets:
        Array.isArray(incoming.foodPresets) && incoming.foodPresets.length > 0
          ? incoming.foodPresets
          : DEFAULT_FOOD_PRESETS.map((p) => ({ ...p })),
      weightEntries: Array.isArray(incoming.weightEntries) ? incoming.weightEntries : [],
      readingDays:
        incoming.readingDays && typeof incoming.readingDays === 'object'
          ? incoming.readingDays
          : {},
      books: Array.isArray(incoming.books) ? incoming.books : [],
      settings: { ...DEFAULT_SETTINGS, ...(incoming.settings ?? {}) },
    };

    writeJson(KEYS.workoutDays, next.workoutDays);
    writeJson(KEYS.workoutSessions, next.workoutSessions);
    writeJson(KEYS.nutritionDays, next.nutritionDays);
    writeJson(KEYS.foodPresets, next.foodPresets);
    writeJson(KEYS.weightEntries, next.weightEntries);
    writeJson(KEYS.readingDays, next.readingDays);
    writeJson(KEYS.books, next.books);
    writeJson(KEYS.settings, next.settings);

    return next;
  }

  async exportAll(): Promise<string> {
    const snapshot = await this.loadSnapshot();
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        data: snapshot,
      },
      null,
      2,
    );
  }

  async importAll(rawJson: string): Promise<TrackerSnapshot> {
    const parsed = JSON.parse(rawJson) as { data?: Partial<TrackerSnapshot> };
    const incoming = parsed.data ?? (parsed as Partial<TrackerSnapshot>);

    const next: TrackerSnapshot = {
      workoutDays: Array.isArray(incoming.workoutDays) ? incoming.workoutDays : [],
      workoutSessions: Array.isArray(incoming.workoutSessions) ? incoming.workoutSessions : [],
      nutritionDays: incoming.nutritionDays && typeof incoming.nutritionDays === 'object' ? incoming.nutritionDays : {},
      foodPresets: Array.isArray(incoming.foodPresets) ? incoming.foodPresets : [],
      weightEntries: Array.isArray(incoming.weightEntries) ? incoming.weightEntries : [],
      readingDays: incoming.readingDays && typeof incoming.readingDays === 'object' ? incoming.readingDays : {},
      books: Array.isArray(incoming.books) ? incoming.books : [],
      settings: { ...DEFAULT_SETTINGS, ...(incoming.settings ?? {}) },
    };

    writeJson(KEYS.workoutDays, next.workoutDays);
    writeJson(KEYS.workoutSessions, next.workoutSessions);
    writeJson(KEYS.nutritionDays, next.nutritionDays);
    writeJson(KEYS.foodPresets, next.foodPresets);
    writeJson(KEYS.weightEntries, next.weightEntries);
    writeJson(KEYS.readingDays, next.readingDays);
    writeJson(KEYS.books, next.books);
    writeJson(KEYS.settings, next.settings);

    return next;
  }
}
