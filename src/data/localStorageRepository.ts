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

const BASE_PREFIX = 'takipp:v1:';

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
  private scopeId: string | null = null;

  setScope(scopeId: string | null): void {
    this.scopeId = scopeId;
  }

  private key(name: string): string {
    return this.scopeId ? `${BASE_PREFIX}u:${this.scopeId}:${name}` : `${BASE_PREFIX}${name}`;
  }

  async loadSnapshot(): Promise<TrackerSnapshot> {
    let workoutDays = readJson<WorkoutDay[]>(this.key('workoutDays'), []);
    const workoutSessions = readJson<WorkoutSession[]>(this.key('workoutSessions'), []);
    const nutritionDays = readJson<Record<DateKey, NutritionDayLog>>(this.key('nutritionDays'), {});
    let foodPresets = readJson<SavedFoodPreset[]>(this.key('foodPresets'), []);
    const weightEntries = readJson<WeightEntry[]>(this.key('weightEntries'), []);
    const readingDays = readJson<Record<DateKey, ReadingDayLog>>(this.key('readingDays'), {});
    const books = readJson<Book[]>(this.key('books'), []);
    const savedSettings = readJson<Partial<UserSettings>>(this.key('settings'), {});

    if (!Array.isArray(workoutDays) || workoutDays.length === 0) {
      workoutDays = DEFAULT_WORKOUT_DAYS.map((d) => ({
        ...d,
        exercises: d.exercises.map((e) => ({ ...e })),
      }));
      writeJson(this.key('workoutDays'), workoutDays);
    }

    if (!Array.isArray(foodPresets) || foodPresets.length === 0) {
      foodPresets = DEFAULT_FOOD_PRESETS.map((p) => ({ ...p }));
      writeJson(this.key('foodPresets'), foodPresets);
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
    writeJson(this.key('workoutDays'), days);
  }

  async saveWorkoutSession(session: WorkoutSession): Promise<void> {
    const sessions = readJson<WorkoutSession[]>(this.key('workoutSessions'), []);
    const idx = sessions.findIndex((s) => s.id === session.id);
    if (idx >= 0) {
      sessions[idx] = session;
    } else {
      sessions.push(session);
    }
    writeJson(this.key('workoutSessions'), sessions);
  }

  async deleteWorkoutSession(sessionId: string): Promise<void> {
    const sessions = readJson<WorkoutSession[]>(this.key('workoutSessions'), []);
    writeJson(
      this.key('workoutSessions'),
      sessions.filter((s) => s.id !== sessionId),
    );
  }

  async saveNutritionDay(log: NutritionDayLog): Promise<void> {
    const days = readJson<Record<DateKey, NutritionDayLog>>(this.key('nutritionDays'), {});
    days[log.date] = log;
    writeJson(this.key('nutritionDays'), days);
  }

  async saveFoodPresets(presets: SavedFoodPreset[]): Promise<void> {
    writeJson(this.key('foodPresets'), presets);
  }

  async saveWeightEntry(entry: WeightEntry): Promise<void> {
    const entries = readJson<WeightEntry[]>(this.key('weightEntries'), []);
    const idx = entries.findIndex((e) => e.id === entry.id);
    if (idx >= 0) {
      entries[idx] = entry;
    } else {
      entries.push(entry);
    }
    entries.sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)));
    writeJson(this.key('weightEntries'), entries);
  }

  async deleteWeightEntry(entryId: string): Promise<void> {
    const entries = readJson<WeightEntry[]>(this.key('weightEntries'), []);
    writeJson(
      this.key('weightEntries'),
      entries.filter((e) => e.id !== entryId),
    );
  }

  async saveReadingDay(log: ReadingDayLog): Promise<void> {
    const days = readJson<Record<DateKey, ReadingDayLog>>(this.key('readingDays'), {});
    days[log.date] = log;
    writeJson(this.key('readingDays'), days);
  }

  async saveBooks(books: Book[]): Promise<void> {
    writeJson(this.key('books'), books);
  }

  async saveSettings(settings: UserSettings): Promise<void> {
    writeJson(this.key('settings'), settings);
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

    writeJson(this.key('workoutDays'), next.workoutDays);
    writeJson(this.key('workoutSessions'), next.workoutSessions);
    writeJson(this.key('nutritionDays'), next.nutritionDays);
    writeJson(this.key('foodPresets'), next.foodPresets);
    writeJson(this.key('weightEntries'), next.weightEntries);
    writeJson(this.key('readingDays'), next.readingDays);
    writeJson(this.key('books'), next.books);
    writeJson(this.key('settings'), next.settings);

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
    return this.replaceSnapshot(incoming);
  }
}
