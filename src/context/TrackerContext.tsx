import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  DEFAULT_WORKOUT_DAYS,
  dataRepository,
  hasExistingUserData,
  type Book,
  type CustomHabit,
  type DateKey,
  type ExerciseTemplate,
  type FoodEntry,
  type LoggedExercise,
  type LoggedSet,
  type NutritionDayLog,
  type ReadingDayLog,
  type SavedFoodPreset,
  type StepDayLog,
  type TrackerSnapshot,
  type UserSettings,
  type WaterDayLog,
  type WeightEntry,
  type WorkoutDay,
  type WorkoutSession,
} from '../data';
import {
  fetchRemoteSnapshot,
  pushRemoteSnapshot,
  readSyncMeta,
  writeSyncMeta,
  type SyncStatus,
} from '../data/cloudSync';
import { isSupabaseConfigured, supabase } from '../data/supabaseClient';
import { createId, toDateKey } from '../utils/date';

interface PreviousExerciseRef {
  sessionDate: DateKey;
  sets: LoggedSet[];
}

interface TrackerContextValue {
  loading: boolean;
  selectedDate: DateKey;
  setSelectedDate: (date: DateKey) => void;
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

  // Workout program builder
  addWorkoutDay: (name: string) => Promise<WorkoutDay>;
  updateWorkoutDay: (dayId: string, name: string) => Promise<void>;
  deleteWorkoutDay: (dayId: string) => Promise<void>;
  addExercise: (dayId: string, input: { name: string; targetSets: number; repRange: string }) => Promise<void>;
  updateExercise: (
    dayId: string,
    exerciseId: string,
    input: { name: string; targetSets: number; repRange: string },
  ) => Promise<void>;
  deleteExercise: (dayId: string, exerciseId: string) => Promise<void>;

  // Workout session logger
  startOrGetSession: (day: WorkoutDay, date: DateKey) => Promise<WorkoutSession>;
  updateSession: (session: WorkoutSession) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  getPreviousExerciseRef: (
    workoutDayId: string,
    exerciseId: string,
    exerciseName: string,
    beforeDate: DateKey,
  ) => PreviousExerciseRef | null;

  // Nutrition & habits
  addFoodEntry: (
    date: DateKey,
    input: { name: string; kcal: number; proteinGrams: number; isQuickProtein?: boolean },
  ) => Promise<void>;
  deleteFoodEntry: (date: DateKey, entryId: string) => Promise<void>;
  addFoodPreset: (input: { name: string; kcal: number; proteinGrams: number }) => Promise<void>;
  deleteFoodPreset: (presetId: string) => Promise<void>;
  toggleFoodPresetForDate: (date: DateKey, preset: SavedFoodPreset) => Promise<void>;
  toggleNoSugarJunk: (date: DateKey) => Promise<void>;

  // Weight
  addWeightEntry: (date: DateKey, weightKg: number) => Promise<void>;
  deleteWeightEntry: (entryId: string) => Promise<void>;

  // Reading, Steps, Water, Habits & Books
  setReadingPages: (date: DateKey, pages: number, syncActiveBook?: boolean) => Promise<void>;
  setSteps: (date: DateKey, steps: number) => Promise<void>;
  addSteps: (date: DateKey, delta: number) => Promise<void>;
  setWaterMl: (date: DateKey, ml: number) => Promise<void>;
  addWater: (date: DateKey, deltaMl: number) => Promise<void>;
  addCustomHabit: (name: string) => Promise<void>;
  deleteCustomHabit: (habitId: string) => Promise<void>;
  toggleCustomHabit: (date: DateKey, habitId: string) => Promise<void>;
  addBook: (input: { title: string; totalPages: number; currentPage?: number; setAsActive?: boolean }) => Promise<void>;
  setActiveBook: (bookId: string) => Promise<void>;
  updateBookCurrentPage: (bookId: string, newPage: number, syncDate?: DateKey) => Promise<void>;
  markBookCompleted: (bookId: string, syncDate?: DateKey) => Promise<void>;
  reopenBook: (bookId: string) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;

  // Onboarding
  needsOnboarding: boolean;
  completeOnboarding: (input: {
    calorieTarget: number;
    proteinTarget: number;
    currentWeightKg: number;
    targetWeightKg: number;
    heightCm?: number;
    usePplppTemplate: boolean;
  }) => Promise<void>;

  // Settings & backup
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  exportBackup: () => Promise<string>;
  importBackup: (rawJson: string) => Promise<void>;

  // Cloud Sync & Auth (Supabase)
  authReady: boolean;
  passwordRecoveryMode: boolean;
  guestMode: boolean;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
  syncConfigured: boolean;
  syncUserEmail: string | null;
  syncUserName: string | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  syncError: string | null;
  signInWithEmail: (email: string, password: string) => Promise<string | null>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName?: string,
  ) => Promise<{ error: string | null; needsEmailConfirm?: boolean }>;
  resetPasswordForEmail: (email: string) => Promise<string | null>;
  updatePassword: (newPassword: string) => Promise<string | null>;
  cancelPasswordRecovery: () => void;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

const EMPTY_SNAPSHOT: TrackerSnapshot = {
  workoutDays: [],
  workoutSessions: [],
  nutritionDays: {},
  foodPresets: [],
  weightEntries: [],
  readingDays: {},
  stepDays: {},
  waterDays: {},
  customHabits: [],
  habitLogs: {},
  books: [],
  settings: DEFAULT_SETTINGS,
};

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [remoteChecked, setRemoteChecked] = useState(false);
  const [selectedDate, setSelectedDate] = useState<DateKey>(() => toDateKey());
  const [snapshot, setSnapshot] = useState<TrackerSnapshot>(EMPTY_SNAPSHOT);
  const snapshotRef = useRef<TrackerSnapshot>(EMPTY_SNAPSHOT);
  snapshotRef.current = snapshot;

  // Cloud sync & auth state
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [passwordRecoveryMode, setPasswordRecoveryMode] = useState(false);
  const [guestMode, setGuestMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('takipp:v1:guestMode') === '1';
    } catch {
      return false;
    }
  });
  const [syncUser, setSyncUser] = useState<{
    id: string;
    email: string | null;
    name: string | null;
  } | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'idle',
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [localMutationTick, setLocalMutationTick] = useState(0);
  const markLocalDirty = useCallback(() => {
    setLocalMutationTick((t) => t + 1);
  }, []);

  const enterGuestMode = useCallback(() => {
    window.localStorage.setItem('takipp:v1:guestMode', '1');
    setGuestMode(true);
  }, []);

  const exitGuestMode = useCallback(() => {
    window.localStorage.removeItem('takipp:v1:guestMode');
    setGuestMode(false);
  }, []);

  useEffect(() => {
    if (!authReady) return;
    let active = true;
    const scopeId = syncUser?.id ?? null;
    dataRepository.setScope(scopeId);
    setLastSyncedAt(readSyncMeta(scopeId).lastSyncedAt);
    setLoading(true);
    setRemoteChecked(!syncUser);
    dataRepository
      .loadSnapshot()
      .then((data) => {
        if (active) {
          setSnapshot(data);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, syncUser?.id]);

  const addWorkoutDay = useCallback(
    async (name: string): Promise<WorkoutDay> => {
      const trimmed = name.trim();
      const newDay: WorkoutDay = {
        id: createId('day'),
        name: trimmed,
        exercises: [],
        order: snapshot.workoutDays.length,
        createdAt: new Date().toISOString(),
      };
      const nextDays = [...snapshot.workoutDays, newDay];
      setSnapshot((prev) => ({ ...prev, workoutDays: nextDays }));
      await dataRepository.saveWorkoutDays(nextDays);
      markLocalDirty();
      return newDay;
    },
    [snapshot.workoutDays, markLocalDirty],
  );

  const updateWorkoutDay = useCallback(
    async (dayId: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const nextDays = snapshot.workoutDays.map((d) => (d.id === dayId ? { ...d, name: trimmed } : d));
      setSnapshot((prev) => ({ ...prev, workoutDays: nextDays }));
      await dataRepository.saveWorkoutDays(nextDays);
      markLocalDirty();
    },
    [snapshot.workoutDays, markLocalDirty],
  );

  const deleteWorkoutDay = useCallback(
    async (dayId: string) => {
      const nextDays = snapshot.workoutDays
        .filter((d) => d.id !== dayId)
        .map((d, idx) => ({ ...d, order: idx }));
      setSnapshot((prev) => ({ ...prev, workoutDays: nextDays }));
      await dataRepository.saveWorkoutDays(nextDays);
      markLocalDirty();
    },
    [snapshot.workoutDays, markLocalDirty],
  );

  const addExercise = useCallback(
    async (dayId: string, input: { name: string; targetSets: number; repRange: string }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      const nextDays = snapshot.workoutDays.map((d) => {
        if (d.id !== dayId) return d;
        const newEx: ExerciseTemplate = {
          id: createId('ex'),
          name: trimmed,
          targetSets: Math.max(1, Math.min(20, Math.round(input.targetSets || 3))),
          repRange: input.repRange.trim() || '8-12',
          order: d.exercises.length,
        };
        return { ...d, exercises: [...d.exercises, newEx] };
      });
      setSnapshot((prev) => ({ ...prev, workoutDays: nextDays }));
      await dataRepository.saveWorkoutDays(nextDays);
      markLocalDirty();
    },
    [snapshot.workoutDays, markLocalDirty],
  );

  const updateExercise = useCallback(
    async (
      dayId: string,
      exerciseId: string,
      input: { name: string; targetSets: number; repRange: string },
    ) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      const nextDays = snapshot.workoutDays.map((d) => {
        if (d.id !== dayId) return d;
        return {
          ...d,
          exercises: d.exercises.map((ex) =>
            ex.id === exerciseId
              ? {
                  ...ex,
                  name: trimmed,
                  targetSets: Math.max(1, Math.min(20, Math.round(input.targetSets || 3))),
                  repRange: input.repRange.trim() || '8-12',
                }
              : ex,
          ),
        };
      });
      setSnapshot((prev) => ({ ...prev, workoutDays: nextDays }));
      await dataRepository.saveWorkoutDays(nextDays);
      markLocalDirty();
    },
    [snapshot.workoutDays, markLocalDirty],
  );

  const deleteExercise = useCallback(
    async (dayId: string, exerciseId: string) => {
      const nextDays = snapshot.workoutDays.map((d) => {
        if (d.id !== dayId) return d;
        return {
          ...d,
          exercises: d.exercises
            .filter((ex) => ex.id !== exerciseId)
            .map((ex, idx) => ({ ...ex, order: idx })),
        };
      });
      setSnapshot((prev) => ({ ...prev, workoutDays: nextDays }));
      await dataRepository.saveWorkoutDays(nextDays);
      markLocalDirty();
    },
    [snapshot.workoutDays, markLocalDirty],
  );

  const startOrGetSession = useCallback(
    async (day: WorkoutDay, date: DateKey): Promise<WorkoutSession> => {
      const existing = snapshot.workoutSessions.find(
        (s) => s.date === date && s.workoutDayId === day.id,
      );
      if (existing) {
        // Sync any newly added exercises from the template into the active session
        const existingIds = new Set(existing.exercises.map((e) => e.exerciseId));
        const missingExercises: LoggedExercise[] = day.exercises
          .filter((ex) => !existingIds.has(ex.id))
          .map((ex) => ({
            exerciseId: ex.id,
            exerciseName: ex.name,
            targetSets: ex.targetSets,
            repRange: ex.repRange,
            sets: Array.from({ length: ex.targetSets }, (_, i) => ({
              id: createId('set'),
              setNumber: i + 1,
              weightKg: null,
              reps: null,
              completed: false,
            })),
          }));

        if (missingExercises.length === 0) return existing;

        const synced: WorkoutSession = {
          ...existing,
          workoutDayName: day.name,
          exercises: [...existing.exercises, ...missingExercises],
          updatedAt: new Date().toISOString(),
        };
        setSnapshot((prev) => ({
          ...prev,
          workoutSessions: prev.workoutSessions.map((s) => (s.id === synced.id ? synced : s)),
        }));
        await dataRepository.saveWorkoutSession(synced);
        return synced;
      }

      const newSession: WorkoutSession = {
        id: createId('ses'),
        date,
        workoutDayId: day.id,
        workoutDayName: day.name,
        exercises: day.exercises.map((ex) => ({
          exerciseId: ex.id,
          exerciseName: ex.name,
          targetSets: ex.targetSets,
          repRange: ex.repRange,
          sets: Array.from({ length: ex.targetSets }, (_, i) => ({
            id: createId('set'),
            setNumber: i + 1,
            weightKg: null,
            reps: null,
            completed: false,
          })),
        })),
        completed: false,
        updatedAt: new Date().toISOString(),
      };

      setSnapshot((prev) => ({
        ...prev,
        workoutSessions: [...prev.workoutSessions, newSession],
      }));
      await dataRepository.saveWorkoutSession(newSession);
      markLocalDirty();
      return newSession;
    },
    [snapshot.workoutSessions, markLocalDirty],
  );

  const updateSession = useCallback(async (session: WorkoutSession) => {
    const stamped: WorkoutSession = { ...session, updatedAt: new Date().toISOString() };
    setSnapshot((prev) => {
      const exists = prev.workoutSessions.some((s) => s.id === stamped.id);
      return {
        ...prev,
        workoutSessions: exists
          ? prev.workoutSessions.map((s) => (s.id === stamped.id ? stamped : s))
          : [...prev.workoutSessions, stamped],
      };
    });
    await dataRepository.saveWorkoutSession(stamped);
    markLocalDirty();
  }, [markLocalDirty]);

  const deleteSession = useCallback(async (sessionId: string) => {
    setSnapshot((prev) => ({
      ...prev,
      workoutSessions: prev.workoutSessions.filter((s) => s.id !== sessionId),
    }));
    await dataRepository.deleteWorkoutSession(sessionId);
    markLocalDirty();
  }, [markLocalDirty]);

  const getPreviousExerciseRef = useCallback(
    (
      workoutDayId: string,
      exerciseId: string,
      exerciseName: string,
      beforeDate: DateKey,
    ): PreviousExerciseRef | null => {
      const normalizedName = exerciseName.trim().toLowerCase();
      const priorSessions = snapshot.workoutSessions
        .filter((s) => s.date < beforeDate)
        .sort((a, b) => (a.date === b.date ? b.updatedAt.localeCompare(a.updatedAt) : b.date.localeCompare(a.date)));

      // Prefer matching exerciseId in same workout day, fall back to same exerciseName in any prior session
      const findMatch = (sessions: WorkoutSession[], matchById: boolean): PreviousExerciseRef | null => {
        for (const session of sessions) {
          const ex = session.exercises.find((item) =>
            matchById
              ? item.exerciseId === exerciseId
              : item.exerciseName.trim().toLowerCase() === normalizedName,
          );
          if (ex) {
            const hasNumbers = ex.sets.some(
              (st) => st.weightKg !== null || st.reps !== null || st.completed,
            );
            if (hasNumbers) {
              return { sessionDate: session.date, sets: ex.sets };
            }
          }
        }
        return null;
      };

      const sameDaySessions = priorSessions.filter((s) => s.workoutDayId === workoutDayId);
      return (
        findMatch(sameDaySessions, true) ??
        findMatch(priorSessions, true) ??
        findMatch(priorSessions, false)
      );
    },
    [snapshot.workoutSessions],
  );

  const addFoodEntry = useCallback(
    async (
      date: DateKey,
      input: { name: string; kcal: number; proteinGrams: number; isQuickProtein?: boolean },
    ) => {
      const existing = snapshot.nutritionDays[date] ?? {
        date,
        entries: [],
        noSugarJunk: false,
        updatedAt: new Date().toISOString(),
      };
      const entry: FoodEntry = {
        id: createId('food'),
        name: input.name.trim() || 'Öğün',
        kcal: Math.max(0, Math.round(input.kcal || 0)),
        proteinGrams: Math.max(0, Math.round(input.proteinGrams || 0)),
        isQuickProtein: input.isQuickProtein,
        createdAt: new Date().toISOString(),
      };
      const nextLog: NutritionDayLog = {
        ...existing,
        entries: [entry, ...existing.entries],
        updatedAt: new Date().toISOString(),
      };
      setSnapshot((prev) => ({
        ...prev,
        nutritionDays: { ...prev.nutritionDays, [date]: nextLog },
      }));
      await dataRepository.saveNutritionDay(nextLog);
      markLocalDirty();
    },
    [snapshot.nutritionDays, markLocalDirty],
  );

  const deleteFoodEntry = useCallback(
    async (date: DateKey, entryId: string) => {
      const existing = snapshot.nutritionDays[date];
      if (!existing) return;
      const nextLog: NutritionDayLog = {
        ...existing,
        entries: existing.entries.filter((e) => e.id !== entryId),
        updatedAt: new Date().toISOString(),
      };
      setSnapshot((prev) => ({
        ...prev,
        nutritionDays: { ...prev.nutritionDays, [date]: nextLog },
      }));
      await dataRepository.saveNutritionDay(nextLog);
      markLocalDirty();
    },
    [snapshot.nutritionDays, markLocalDirty],
  );

  const addFoodPreset = useCallback(
    async (input: { name: string; kcal: number; proteinGrams: number }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      const preset: SavedFoodPreset = {
        id: createId('preset'),
        name: trimmed,
        kcal: Math.max(0, Math.round(input.kcal || 0)),
        proteinGrams: Math.max(0, Math.round(input.proteinGrams || 0)),
        createdAt: new Date().toISOString(),
      };
      const nextPresets = [preset, ...snapshot.foodPresets];
      setSnapshot((prev) => ({ ...prev, foodPresets: nextPresets }));
      await dataRepository.saveFoodPresets(nextPresets);
      markLocalDirty();
    },
    [snapshot.foodPresets, markLocalDirty],
  );

  const deleteFoodPreset = useCallback(
    async (presetId: string) => {
      const nextPresets = snapshot.foodPresets.filter((p) => p.id !== presetId);
      setSnapshot((prev) => ({ ...prev, foodPresets: nextPresets }));
      await dataRepository.saveFoodPresets(nextPresets);
      markLocalDirty();
    },
    [snapshot.foodPresets, markLocalDirty],
  );

  const toggleFoodPresetForDate = useCallback(
    async (date: DateKey, preset: SavedFoodPreset) => {
      const existing = snapshot.nutritionDays[date] ?? {
        date,
        entries: [],
        noSugarJunk: false,
        updatedAt: new Date().toISOString(),
      };
      const alreadyChecked = existing.entries.some((e) => e.presetId === preset.id);

      const nextEntries: FoodEntry[] = alreadyChecked
        ? existing.entries.filter((e) => e.presetId !== preset.id)
        : [
            {
              id: createId('food'),
              name: preset.name,
              kcal: preset.kcal,
              proteinGrams: preset.proteinGrams,
              presetId: preset.id,
              createdAt: new Date().toISOString(),
            },
            ...existing.entries,
          ];

      const nextLog: NutritionDayLog = {
        ...existing,
        entries: nextEntries,
        updatedAt: new Date().toISOString(),
      };
      setSnapshot((prev) => ({
        ...prev,
        nutritionDays: { ...prev.nutritionDays, [date]: nextLog },
      }));
      await dataRepository.saveNutritionDay(nextLog);
      markLocalDirty();
    },
    [snapshot.nutritionDays, markLocalDirty],
  );

  const toggleNoSugarJunk = useCallback(
    async (date: DateKey) => {
      const existing = snapshot.nutritionDays[date] ?? {
        date,
        entries: [],
        noSugarJunk: false,
        updatedAt: new Date().toISOString(),
      };
      const nextLog: NutritionDayLog = {
        ...existing,
        noSugarJunk: !existing.noSugarJunk,
        updatedAt: new Date().toISOString(),
      };
      setSnapshot((prev) => ({
        ...prev,
        nutritionDays: { ...prev.nutritionDays, [date]: nextLog },
      }));
      await dataRepository.saveNutritionDay(nextLog);
      markLocalDirty();
    },
    [snapshot.nutritionDays, markLocalDirty],
  );

  const addWeightEntry = useCallback(async (date: DateKey, weightKg: number) => {
    const clean = Math.round(weightKg * 10) / 10;
    if (!Number.isFinite(clean) || clean <= 0) return;
    const entry: WeightEntry = {
      id: createId('wt'),
      date,
      weightKg: clean,
      createdAt: new Date().toISOString(),
    };
    setSnapshot((prev) => {
      const next = [entry, ...prev.weightEntries].sort((a, b) =>
        a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date),
      );
      return { ...prev, weightEntries: next };
    });
    await dataRepository.saveWeightEntry(entry);
    markLocalDirty();
  }, [markLocalDirty]);

  const deleteWeightEntry = useCallback(async (entryId: string) => {
    setSnapshot((prev) => ({
      ...prev,
      weightEntries: prev.weightEntries.filter((e) => e.id !== entryId),
    }));
    await dataRepository.deleteWeightEntry(entryId);
    markLocalDirty();
  }, [markLocalDirty]);

  const setReadingPages = useCallback(
    async (date: DateKey, pages: number, syncActiveBook = false) => {
      const clean = Math.max(0, Math.round(pages || 0));
      const prevPages = snapshot.readingDays[date]?.pages ?? 0;
      const delta = clean - prevPages;

      const log: ReadingDayLog = {
        date,
        pages: clean,
        updatedAt: new Date().toISOString(),
      };

      let nextBooks: Book[] | null = null;
      if (syncActiveBook && delta !== 0) {
        const activeBook = snapshot.books.find((b) => b.isActive && b.status === 'reading');
        if (activeBook) {
          const nextPage = Math.max(0, Math.min(activeBook.totalPages, activeBook.currentPage + delta));
          nextBooks = snapshot.books.map((b) =>
            b.id === activeBook.id ? { ...b, currentPage: nextPage } : b,
          );
        }
      }

      setSnapshot((prev) => ({
        ...prev,
        readingDays: { ...prev.readingDays, [date]: log },
        books: nextBooks ?? prev.books,
      }));
      await dataRepository.saveReadingDay(log);
      if (nextBooks) {
        await dataRepository.saveBooks(nextBooks);
      }
      markLocalDirty();
    },
    [snapshot.readingDays, snapshot.books, markLocalDirty],
  );

  const addBook = useCallback(
    async (input: { title: string; totalPages: number; currentPage?: number; setAsActive?: boolean }) => {
      const title = input.title.trim();
      const totalPages = Math.max(1, Math.round(input.totalPages || 0));
      if (!title || totalPages < 1) return;

      const currentPage = Math.max(0, Math.min(totalPages, Math.round(input.currentPage || 0)));
      const hasActive = snapshot.books.some((b) => b.isActive && b.status === 'reading');
      const shouldBeActive = input.setAsActive ?? !hasActive;

      const newBook: Book = {
        id: createId('book'),
        title,
        totalPages,
        currentPage,
        status: currentPage >= totalPages ? 'completed' : 'reading',
        isActive: shouldBeActive && currentPage < totalPages,
        startedAt: new Date().toISOString(),
        completedAt: currentPage >= totalPages ? new Date().toISOString() : undefined,
      };

      const nextBooks = [
        newBook,
        ...snapshot.books.map((b) => (newBook.isActive ? { ...b, isActive: false } : b)),
      ];
      setSnapshot((prev) => ({ ...prev, books: nextBooks }));
      await dataRepository.saveBooks(nextBooks);
      markLocalDirty();
    },
    [snapshot.books, markLocalDirty],
  );

  const setActiveBook = useCallback(
    async (bookId: string) => {
      const nextBooks = snapshot.books.map((b) => ({
        ...b,
        isActive: b.id === bookId && b.status === 'reading',
      }));
      setSnapshot((prev) => ({ ...prev, books: nextBooks }));
      await dataRepository.saveBooks(nextBooks);
      markLocalDirty();
    },
    [snapshot.books, markLocalDirty],
  );

  const updateBookCurrentPage = useCallback(
    async (bookId: string, newPage: number, syncDate?: DateKey) => {
      const target = snapshot.books.find((b) => b.id === bookId);
      if (!target) return;

      const clamped = Math.max(0, Math.min(target.totalPages, Math.round(newPage || 0)));
      const delta = clamped - target.currentPage;

      const nextBooks = snapshot.books.map((b) =>
        b.id === bookId ? { ...b, currentPage: clamped } : b,
      );

      let nextReadingLog: ReadingDayLog | null = null;
      if (syncDate && delta > 0) {
        const prevDaily = snapshot.readingDays[syncDate]?.pages ?? 0;
        nextReadingLog = {
          date: syncDate,
          pages: prevDaily + delta,
          updatedAt: new Date().toISOString(),
        };
      }

      setSnapshot((prev) => ({
        ...prev,
        books: nextBooks,
        readingDays: nextReadingLog
          ? { ...prev.readingDays, [nextReadingLog.date]: nextReadingLog }
          : prev.readingDays,
      }));
      await dataRepository.saveBooks(nextBooks);
      if (nextReadingLog) {
        await dataRepository.saveReadingDay(nextReadingLog);
      }
      markLocalDirty();
    },
    [snapshot.books, snapshot.readingDays, markLocalDirty],
  );

  const markBookCompleted = useCallback(
    async (bookId: string, syncDate?: DateKey) => {
      const target = snapshot.books.find((b) => b.id === bookId);
      if (!target) return;

      const delta = Math.max(0, target.totalPages - target.currentPage);
      const nextBooks = snapshot.books.map((b) =>
        b.id === bookId
          ? {
              ...b,
              currentPage: b.totalPages,
              status: 'completed' as const,
              isActive: false,
              completedAt: new Date().toISOString(),
            }
          : b,
      );

      let nextReadingLog: ReadingDayLog | null = null;
      if (syncDate && delta > 0) {
        const prevDaily = snapshot.readingDays[syncDate]?.pages ?? 0;
        nextReadingLog = {
          date: syncDate,
          pages: prevDaily + delta,
          updatedAt: new Date().toISOString(),
        };
      }

      setSnapshot((prev) => ({
        ...prev,
        books: nextBooks,
        readingDays: nextReadingLog
          ? { ...prev.readingDays, [nextReadingLog.date]: nextReadingLog }
          : prev.readingDays,
      }));
      await dataRepository.saveBooks(nextBooks);
      if (nextReadingLog) {
        await dataRepository.saveReadingDay(nextReadingLog);
      }
      markLocalDirty();
    },
    [snapshot.books, snapshot.readingDays, markLocalDirty],
  );

  const reopenBook = useCallback(
    async (bookId: string) => {
      const nextBooks = snapshot.books.map((b) =>
        b.id === bookId
          ? { ...b, status: 'reading' as const, completedAt: undefined }
          : b,
      );
      setSnapshot((prev) => ({ ...prev, books: nextBooks }));
      await dataRepository.saveBooks(nextBooks);
      markLocalDirty();
    },
    [snapshot.books, markLocalDirty],
  );

  const deleteBook = useCallback(
    async (bookId: string) => {
      const nextBooks = snapshot.books.filter((b) => b.id !== bookId);
      setSnapshot((prev) => ({ ...prev, books: nextBooks }));
      await dataRepository.saveBooks(nextBooks);
      markLocalDirty();
    },
    [snapshot.books, markLocalDirty],
  );

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      const nextSettings: UserSettings = { ...snapshot.settings, ...patch };
      setSnapshot((prev) => ({ ...prev, settings: nextSettings }));
      await dataRepository.saveSettings(nextSettings);
      markLocalDirty();
    },
    [snapshot.settings, markLocalDirty],
  );

  const setSteps = useCallback(
    async (date: DateKey, steps: number) => {
      const clean = Math.max(0, Math.round(steps || 0));
      const log: StepDayLog = {
        date,
        steps: clean,
        updatedAt: new Date().toISOString(),
      };
      setSnapshot((prev) => ({
        ...prev,
        stepDays: { ...prev.stepDays, [date]: log },
      }));
      await dataRepository.saveStepDay(log);
      markLocalDirty();
    },
    [markLocalDirty],
  );

  const addSteps = useCallback(
    async (date: DateKey, delta: number) => {
      const prevSteps = snapshotRef.current.stepDays[date]?.steps ?? 0;
      const next = Math.max(0, Math.round(prevSteps + delta));
      const log: StepDayLog = {
        date,
        steps: next,
        updatedAt: new Date().toISOString(),
      };
      setSnapshot((prev) => ({
        ...prev,
        stepDays: { ...prev.stepDays, [date]: log },
      }));
      await dataRepository.saveStepDay(log);
      markLocalDirty();
    },
    [markLocalDirty],
  );

  const setWaterMl = useCallback(
    async (date: DateKey, ml: number) => {
      const clean = Math.max(0, Math.round(ml || 0));
      const log: WaterDayLog = {
        date,
        ml: clean,
        updatedAt: new Date().toISOString(),
      };
      setSnapshot((prev) => ({
        ...prev,
        waterDays: { ...prev.waterDays, [date]: log },
      }));
      await dataRepository.saveWaterDay(log);
      markLocalDirty();
    },
    [markLocalDirty],
  );

  const addWater = useCallback(
    async (date: DateKey, deltaMl: number) => {
      const prevMl = snapshotRef.current.waterDays[date]?.ml ?? 0;
      const next = Math.max(0, Math.round(prevMl + deltaMl));
      const log: WaterDayLog = {
        date,
        ml: next,
        updatedAt: new Date().toISOString(),
      };
      setSnapshot((prev) => ({
        ...prev,
        waterDays: { ...prev.waterDays, [date]: log },
      }));
      await dataRepository.saveWaterDay(log);
      markLocalDirty();
    },
    [markLocalDirty],
  );

  const addCustomHabit = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const habit: CustomHabit = {
        id: createId('hab'),
        name: trimmed,
        createdAt: new Date().toISOString(),
      };
      const nextHabits = [...snapshotRef.current.customHabits, habit];
      setSnapshot((prev) => ({ ...prev, customHabits: nextHabits }));
      await dataRepository.saveCustomHabits(nextHabits);
      markLocalDirty();
    },
    [markLocalDirty],
  );

  const deleteCustomHabit = useCallback(
    async (habitId: string) => {
      const nextHabits = snapshotRef.current.customHabits.filter((h) => h.id !== habitId);
      setSnapshot((prev) => ({ ...prev, customHabits: nextHabits }));
      await dataRepository.saveCustomHabits(nextHabits);
      markLocalDirty();
    },
    [markLocalDirty],
  );

  const toggleCustomHabit = useCallback(
    async (date: DateKey, habitId: string) => {
      const current = snapshotRef.current.habitLogs[date] ?? [];
      const exists = current.includes(habitId);
      const nextIds = exists ? current.filter((id) => id !== habitId) : [...current, habitId];
      setSnapshot((prev) => ({
        ...prev,
        habitLogs: { ...prev.habitLogs, [date]: nextIds },
      }));
      await dataRepository.saveHabitLog(date, nextIds);
      markLocalDirty();
    },
    [markLocalDirty],
  );

  const completeOnboarding = useCallback(
    async (input: {
      calorieTarget: number;
      proteinTarget: number;
      currentWeightKg: number;
      targetWeightKg: number;
      heightCm?: number;
      usePplppTemplate: boolean;
    }) => {
      const todayKey = toDateKey();
      const startKg = Math.round(input.currentWeightKg * 10) / 10;
      const goalKg = Math.round(input.targetWeightKg * 10) / 10;

      const initialWeight: WeightEntry = {
        id: createId('wt'),
        date: todayKey,
        weightKg: startKg,
        createdAt: new Date().toISOString(),
      };

      const nextWorkoutDays = input.usePplppTemplate
        ? DEFAULT_WORKOUT_DAYS.map((d) => ({
            ...d,
            exercises: d.exercises.map((e) => ({ ...e })),
          }))
        : [];

      const nextSettings: UserSettings = {
        ...DEFAULT_SETTINGS,
        calorieTarget: Math.max(1000, Math.round(input.calorieTarget)),
        proteinTarget: Math.max(40, Math.round(input.proteinTarget)),
        weightStartKg: startKg,
        weightGoalKg: goalKg === startKg ? Math.round((startKg + 5) * 10) / 10 : goalKg,
        heightCm: input.heightCm ? Math.max(120, Math.min(230, Math.round(input.heightCm))) : 175,
        readingDailyGoal: 20,
        stepDailyGoal: 10000,
        onboardingCompleted: true,
      };

      const nextSnapshot = await dataRepository.replaceSnapshot({
        ...snapshotRef.current,
        workoutDays: nextWorkoutDays,
        weightEntries: [initialWeight],
        settings: nextSettings,
      });

      setSnapshot(nextSnapshot);
      markLocalDirty();
    },
    [markLocalDirty],
  );

  const exportBackup = useCallback(async () => dataRepository.exportAll(), []);

  const importBackup = useCallback(async (rawJson: string) => {
    const next = await dataRepository.importAll(rawJson);
    setSnapshot(next);
    markLocalDirty();
  }, [markLocalDirty]);

  // --- Supabase Offline-First Cloud Sync ---
  const pullOrSeedRemote = useCallback(async (userId: string) => {
    if (!supabase) {
      setRemoteChecked(true);
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      setRemoteChecked(true);
      return;
    }

    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const meta = readSyncMeta(userId);
      if (meta.pendingPush) {
        const pushedAt = await pushRemoteSnapshot(userId, snapshotRef.current);
        writeSyncMeta({ lastSyncedAt: pushedAt, pendingPush: false }, userId);
        setLastSyncedAt(pushedAt);
        setSyncStatus('synced');
        return;
      }

      const remote = await fetchRemoteSnapshot(userId);
      if (remote) {
        if (!meta.lastSyncedAt || remote.updated_at > meta.lastSyncedAt) {
          const hydrated = await dataRepository.replaceSnapshot(remote.payload);
          setSnapshot(hydrated);
        }
        writeSyncMeta({ lastSyncedAt: remote.updated_at, pendingPush: false }, userId);
        setLastSyncedAt(remote.updated_at);
        setSyncStatus('synced');
      } else if (hasExistingUserData(snapshotRef.current)) {
        // Existing local data found: push it to cloud without showing onboarding
        const pushedAt = await pushRemoteSnapshot(userId, snapshotRef.current);
        writeSyncMeta({ lastSyncedAt: pushedAt, pendingPush: false }, userId);
        setLastSyncedAt(pushedAt);
        setSyncStatus('synced');
      } else {
        // Brand-new account with zero local & zero remote data -> allow OnboardingWizard
        setSyncStatus('idle');
      }
    } catch (err) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncStatus('offline');
      } else {
        setSyncStatus('error');
        setSyncError(err instanceof Error ? err.message : 'Eşitleme hatası');
      }
    } finally {
      setRemoteChecked(true);
    }
  }, []);

  // Auth session listener
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    let active = true;

    const extractUser = (u: { id: string; email?: string; user_metadata?: Record<string, unknown> }) => {
      const metaName =
        typeof u.user_metadata?.display_name === 'string' && u.user_metadata.display_name.trim()
          ? u.user_metadata.display_name.trim()
          : null;
      const emailPrefix = u.email ? u.email.split('@')[0] : null;
      return {
        id: u.id,
        email: u.email ?? null,
        name: metaName ?? emailPrefix,
      };
    };

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        const user = data.session?.user;
        if (user) {
          setSyncUser(extractUser(user));
        }
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecoveryMode(true);
      }
      const user = session?.user;
      if (user) {
        window.localStorage.removeItem('takipp:v1:guestMode');
        setGuestMode(false);
        setSyncUser(extractUser(user));
      } else {
        setSyncUser(null);
        setSyncStatus('idle');
        setSyncError(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Sync on user login, online restore, or tab focus
  useEffect(() => {
    if (!syncUser || loading) return;
    void pullOrSeedRemote(syncUser.id);

    const handleOnline = () => {
      void pullOrSeedRemote(syncUser.id);
    };
    const handleOffline = () => {
      setSyncStatus('offline');
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void pullOrSeedRemote(syncUser.id);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncUser, loading, pullOrSeedRemote]);

  // Debounced push after any local mutation
  useEffect(() => {
    if (localMutationTick === 0 || !syncUser || !supabase) return;

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      writeSyncMeta({ lastSyncedAt: readSyncMeta(syncUser.id).lastSyncedAt, pendingPush: true }, syncUser.id);
      setSyncStatus('offline');
      return;
    }

    setSyncStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        const pushedAt = await pushRemoteSnapshot(syncUser.id, snapshotRef.current);
        writeSyncMeta({ lastSyncedAt: pushedAt, pendingPush: false }, syncUser.id);
        setLastSyncedAt(pushedAt);
        setSyncError(null);
        setSyncStatus('synced');
      } catch (err) {
        writeSyncMeta({ lastSyncedAt: readSyncMeta(syncUser.id).lastSyncedAt, pendingPush: true }, syncUser.id);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          setSyncStatus('offline');
        } else {
          setSyncStatus('error');
          setSyncError(err instanceof Error ? err.message : 'Kaydetme hatası');
        }
      }
    }, 650);

    return () => window.clearTimeout(timer);
  }, [localMutationTick, syncUser]);

  const signInWithEmail = useCallback(async (email: string, password: string): Promise<string | null> => {
    if (!supabase) return 'Supabase yapılandırılmamış.';
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  }, []);

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      displayName?: string,
    ): Promise<{ error: string | null; needsEmailConfirm?: boolean }> => {
      if (!supabase) return { error: 'Supabase yapılandırılmamış.' };
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: displayName ? { data: { display_name: displayName } } : undefined,
      });
      if (error) return { error: error.message };
      return { error: null, needsEmailConfirm: !data.session };
    },
    [],
  );

  const resetPasswordForEmail = useCallback(async (email: string): Promise<string | null> => {
    if (!supabase) return 'Supabase yapılandırılmamış.';
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/takipp/`,
    });
    return error ? error.message : null;
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<string | null> => {
    if (!supabase) return 'Supabase yapılandırılmamış.';
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return error.message;
    setPasswordRecoveryMode(false);
    return null;
  }, []);

  const cancelPasswordRecovery = useCallback(() => {
    setPasswordRecoveryMode(false);
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.localStorage.removeItem('takipp:v1:guestMode');
    setGuestMode(false);
    setPasswordRecoveryMode(false);
    setSyncUser(null);
    setSyncStatus('idle');
    setSyncError(null);
  }, []);

  const syncNow = useCallback(async () => {
    if (!syncUser) return;
    await pullOrSeedRemote(syncUser.id);
  }, [syncUser, pullOrSeedRemote]);

  const needsOnboarding =
    authReady &&
    !loading &&
    remoteChecked &&
    !snapshot.settings.onboardingCompleted &&
    !hasExistingUserData(snapshot);

  const value = useMemo<TrackerContextValue>(
    () => ({
      loading,
      selectedDate,
      setSelectedDate,
      workoutDays: snapshot.workoutDays,
      workoutSessions: snapshot.workoutSessions,
      nutritionDays: snapshot.nutritionDays,
      foodPresets: snapshot.foodPresets,
      weightEntries: snapshot.weightEntries,
      readingDays: snapshot.readingDays,
      stepDays: snapshot.stepDays,
      waterDays: snapshot.waterDays,
      customHabits: snapshot.customHabits,
      habitLogs: snapshot.habitLogs,
      books: snapshot.books,
      settings: snapshot.settings,
      addWorkoutDay,
      updateWorkoutDay,
      deleteWorkoutDay,
      addExercise,
      updateExercise,
      deleteExercise,
      startOrGetSession,
      updateSession,
      deleteSession,
      getPreviousExerciseRef,
      addFoodEntry,
      deleteFoodEntry,
      addFoodPreset,
      deleteFoodPreset,
      toggleFoodPresetForDate,
      toggleNoSugarJunk,
      addWeightEntry,
      deleteWeightEntry,
      setReadingPages,
      setSteps,
      addSteps,
      setWaterMl,
      addWater,
      addCustomHabit,
      deleteCustomHabit,
      toggleCustomHabit,
      addBook,
      setActiveBook,
      updateBookCurrentPage,
      markBookCompleted,
      reopenBook,
      deleteBook,
      needsOnboarding,
      completeOnboarding,
      updateSettings,
      exportBackup,
      importBackup,
      authReady,
      passwordRecoveryMode,
      guestMode,
      enterGuestMode,
      exitGuestMode,
      syncConfigured: isSupabaseConfigured,
      syncUserEmail: syncUser?.email ?? null,
      syncUserName: syncUser?.name ?? null,
      syncStatus,
      lastSyncedAt,
      syncError,
      signInWithEmail,
      signUpWithEmail,
      resetPasswordForEmail,
      updatePassword,
      cancelPasswordRecovery,
      signOut,
      syncNow,
    }),
    [
      loading,
      selectedDate,
      snapshot,
      addWorkoutDay,
      updateWorkoutDay,
      deleteWorkoutDay,
      addExercise,
      updateExercise,
      deleteExercise,
      startOrGetSession,
      updateSession,
      deleteSession,
      getPreviousExerciseRef,
      addFoodEntry,
      deleteFoodEntry,
      addFoodPreset,
      deleteFoodPreset,
      toggleFoodPresetForDate,
      toggleNoSugarJunk,
      addWeightEntry,
      deleteWeightEntry,
      setReadingPages,
      setSteps,
      addSteps,
      setWaterMl,
      addWater,
      addCustomHabit,
      deleteCustomHabit,
      toggleCustomHabit,
      addBook,
      setActiveBook,
      updateBookCurrentPage,
      markBookCompleted,
      reopenBook,
      deleteBook,
      needsOnboarding,
      completeOnboarding,
      updateSettings,
      exportBackup,
      importBackup,
      authReady,
      passwordRecoveryMode,
      guestMode,
      enterGuestMode,
      exitGuestMode,
      syncUser,
      syncStatus,
      lastSyncedAt,
      syncError,
      signInWithEmail,
      signUpWithEmail,
      resetPasswordForEmail,
      updatePassword,
      cancelPasswordRecovery,
      signOut,
      syncNow,
    ],
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error('useTracker must be used within TrackerProvider');
  return ctx;
}
