import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  History,
  Pencil,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import type { ExerciseTemplate, WorkoutDay, WorkoutSession } from '../data';
import { createId, formatShortTurkishDate } from '../utils/date';

type WorkoutSubTab = 'log' | 'program';

export function WorkoutView() {
  const {
    selectedDate,
    workoutDays,
    workoutSessions,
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
  } = useTracker();

  const [subTab, setSubTab] = useState<WorkoutSubTab>(workoutDays.length === 0 ? 'program' : 'log');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // Program Builder states
  const [newDayName, setNewDayName] = useState('');
  const [expandedDayId, setExpandedDayId] = useState<string | null>(null);
  const [editingDayId, setEditingDayId] = useState<string | null>(null);
  const [editingDayName, setEditingDayName] = useState('');

  // Add / Edit exercise states
  const [addingExForDayId, setAddingExForDayId] = useState<string | null>(null);
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('3');
  const [exReps, setExReps] = useState('8-12');

  const [editingEx, setEditingEx] = useState<{ dayId: string; exercise: ExerciseTemplate } | null>(null);
  const [editExName, setEditExName] = useState('');
  const [editExSets, setEditExSets] = useState('3');
  const [editExReps, setEditExReps] = useState('8-12');

  const todaysSessions = workoutSessions.filter((s) => s.date === selectedDate);

  // Keep activeSessionId synced when selectedDate changes
  useEffect(() => {
    const firstToday = workoutSessions.find((s) => s.date === selectedDate);
    setActiveSessionId(firstToday ? firstToday.id : null);
  }, [selectedDate, workoutSessions.length]);

  const activeSession =
    workoutSessions.find((s) => s.id === activeSessionId && s.date === selectedDate) ??
    todaysSessions[0] ??
    null;

  async function handleCreateDay(e: React.FormEvent) {
    e.preventDefault();
    if (!newDayName.trim()) return;
    const created = await addWorkoutDay(newDayName);
    setNewDayName('');
    setExpandedDayId(created.id);
    setAddingExForDayId(created.id);
  }

  async function handleAddExercise(e: React.FormEvent, dayId: string) {
    e.preventDefault();
    if (!exName.trim()) return;
    await addExercise(dayId, {
      name: exName,
      targetSets: Number(exSets) || 3,
      repRange: exReps || '8-12',
    });
    setExName('');
    setExSets('3');
    setExReps('8-12');
  }

  function startEditExercise(dayId: string, exercise: ExerciseTemplate) {
    setEditingEx({ dayId, exercise });
    setEditExName(exercise.name);
    setEditExSets(String(exercise.targetSets));
    setEditExReps(exercise.repRange);
  }

  async function handleSaveEditExercise(e: React.FormEvent) {
    e.preventDefault();
    if (!editingEx || !editExName.trim()) return;
    await updateExercise(editingEx.dayId, editingEx.exercise.id, {
      name: editExName,
      targetSets: Number(editExSets) || 3,
      repRange: editExReps || '8-12',
    });
    setEditingEx(null);
  }

  async function handleStartDaySession(day: WorkoutDay) {
    const session = await startOrGetSession(day, selectedDate);
    setActiveSessionId(session.id);
    setSubTab('log');
  }

  async function handleSetChange(
    session: WorkoutSession,
    exerciseIdx: number,
    setIdx: number,
    patch: { weightKg?: number | null; reps?: number | null; completed?: boolean },
  ) {
    const nextExercises = session.exercises.map((ex, eIdx) => {
      if (eIdx !== exerciseIdx) return ex;
      return {
        ...ex,
        sets: ex.sets.map((st, sIdx) => (sIdx === setIdx ? { ...st, ...patch } : st)),
      };
    });
    await updateSession({ ...session, exercises: nextExercises });
  }

  async function handleAddSet(session: WorkoutSession, exerciseIdx: number) {
    const nextExercises = session.exercises.map((ex, eIdx) => {
      if (eIdx !== exerciseIdx) return ex;
      const lastSet = ex.sets[ex.sets.length - 1];
      return {
        ...ex,
        sets: [
          ...ex.sets,
          {
            id: createId('set'),
            setNumber: ex.sets.length + 1,
            weightKg: lastSet?.weightKg ?? null,
            reps: lastSet?.reps ?? null,
            completed: false,
          },
        ],
      };
    });
    await updateSession({ ...session, exercises: nextExercises });
  }

  async function handleRemoveSet(session: WorkoutSession, exerciseIdx: number, setIdx: number) {
    const nextExercises = session.exercises.map((ex, eIdx) => {
      if (eIdx !== exerciseIdx) return ex;
      const filtered = ex.sets
        .filter((_, sIdx) => sIdx !== setIdx)
        .map((st, idx) => ({ ...st, setNumber: idx + 1 }));
      return { ...ex, sets: filtered };
    });
    await updateSession({ ...session, exercises: nextExercises });
  }

  async function handleToggleCompleteSession(session: WorkoutSession) {
    await updateSession({ ...session, completed: !session.completed });
  }

  return (
    <div className="space-y-4">
      {/* Sub-tab Switcher */}
      <div className="grid grid-cols-2 rounded-xl border border-white/[0.07] bg-[#121215] p-1">
        <button
          type="button"
          onClick={() => setSubTab('log')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            subTab === 'log'
              ? 'bg-emerald-500 text-zinc-950 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Antrenman Kaydet
        </button>
        <button
          type="button"
          onClick={() => setSubTab('program')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            subTab === 'program'
              ? 'bg-emerald-500 text-zinc-950 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Programım ({workoutDays.length})
        </button>
      </div>

      {/* PROGRAM BUILDER TAB */}
      {subTab === 'program' && (
        <div className="space-y-4">
          {/* Create New Workout Day */}
          <form
            onSubmit={handleCreateDay}
            className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4"
          >
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Yeni Antrenman Günü Ekle
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newDayName}
                onChange={(e) => setNewDayName(e.target.value)}
                placeholder="Örn: Gün 1, Push, Pull, Bacak..."
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newDayName.trim()}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
                <span>Ekle</span>
              </button>
            </div>
          </form>

          {/* Empty State */}
          {workoutDays.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-10 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-500 ring-1 ring-zinc-800">
                <Dumbbell className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-200">Henüz antrenman programı yok</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Yukarıdan kendi antrenman günlerini oluştur (örn. Push, Pull, Gün 1) ve içine özel
                egzersizlerini ekle.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {workoutDays.map((day) => {
                const isExpanded = expandedDayId === day.id;
                const isEditingDay = editingDayId === day.id;

                return (
                  <div
                    key={day.id}
                    className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121215]"
                  >
                    {/* Day Header */}
                    <div className="flex items-center justify-between gap-2 p-4">
                      {isEditingDay ? (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            await updateWorkoutDay(day.id, editingDayName);
                            setEditingDayId(null);
                          }}
                          className="flex flex-1 items-center gap-2"
                        >
                          <input
                            type="text"
                            value={editingDayName}
                            onChange={(e) => setEditingDayName(e.target.value)}
                            autoFocus
                            className="flex-1 rounded-lg border border-emerald-500/50 bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-100 focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="rounded-lg bg-emerald-500 p-1.5 text-zinc-950"
                            aria-label="Kaydet"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDayId(null)}
                            className="rounded-lg bg-zinc-800 p-1.5 text-zinc-400"
                            aria-label="İptal"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setExpandedDayId(isExpanded ? null : day.id)}
                            className="flex flex-1 items-center gap-2.5 text-left"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-emerald-400">
                              <Dumbbell className="h-4 w-4" />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-zinc-100">{day.name}</h3>
                              <p className="text-xs text-zinc-400">
                                {day.exercises.length} egzersiz
                              </p>
                            </div>
                          </button>

                          <div className="flex items-center gap-1">
                            {day.exercises.length > 0 && (
                              <button
                                type="button"
                                onClick={() => handleStartDaySession(day)}
                                className="mr-1 flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25 active:scale-95"
                              >
                                <Play className="h-3 w-3 fill-current" />
                                <span>Başlat</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDayId(day.id);
                                setEditingDayName(day.name);
                              }}
                              aria-label="Günü düzenle"
                              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteWorkoutDay(day.id)}
                              aria-label="Günü sil"
                              className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedDayId(isExpanded ? null : day.id)}
                              aria-label="Aç/Kapat"
                              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800"
                            >
                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Expanded Exercise List */}
                    {isExpanded && (
                      <div className="border-t border-zinc-800/80 bg-zinc-950/40 p-4 space-y-3">
                        {day.exercises.length === 0 ? (
                          <p className="text-center text-xs text-zinc-500 py-2">
                            Bu günde henüz egzersiz yok. Aşağıdan egzersiz ekle.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {day.exercises.map((ex, idx) => {
                              const isEditingThis =
                                editingEx?.dayId === day.id && editingEx.exercise.id === ex.id;

                              if (isEditingThis) {
                                return (
                                  <form
                                    key={ex.id}
                                    onSubmit={handleSaveEditExercise}
                                    className="space-y-2 rounded-xl border border-emerald-500/40 bg-zinc-900 p-3"
                                  >
                                    <input
                                      type="text"
                                      value={editExName}
                                      onChange={(e) => setEditExName(e.target.value)}
                                      placeholder="Egzersiz adı"
                                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                      <div>
                                        <label className="mb-1 block text-[11px] text-zinc-400">
                                          Hedef Set
                                        </label>
                                        <input
                                          type="number"
                                          min={1}
                                          max={20}
                                          value={editExSets}
                                          onChange={(e) => setEditExSets(e.target.value)}
                                          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 focus:outline-none"
                                        />
                                      </div>
                                      <div>
                                        <label className="mb-1 block text-[11px] text-zinc-400">
                                          Tekrar Aralığı
                                        </label>
                                        <input
                                          type="text"
                                          value={editExReps}
                                          onChange={(e) => setEditExReps(e.target.value)}
                                          placeholder="8-12"
                                          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 focus:outline-none"
                                        />
                                      </div>
                                    </div>
                                    <div className="flex justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() => setEditingEx(null)}
                                        className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300"
                                      >
                                        İptal
                                      </button>
                                      <button
                                        type="submit"
                                        className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950"
                                      >
                                        Kaydet
                                      </button>
                                    </div>
                                  </form>
                                );
                              }

                              return (
                                <div
                                  key={ex.id}
                                  className="flex items-center justify-between rounded-xl border border-zinc-800/70 bg-zinc-900/70 px-3 py-2.5"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-zinc-100">
                                      <span className="mr-1.5 text-xs text-zinc-500">
                                        {idx + 1}.
                                      </span>
                                      {ex.name}
                                    </p>
                                    <p className="text-xs text-zinc-400">
                                      {ex.targetSets} set · {ex.repRange} tekrar
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => startEditExercise(day.id, ex)}
                                      aria-label="Egzersizi düzenle"
                                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteExercise(day.id, ex.id)}
                                      aria-label="Egzersizi sil"
                                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Add Exercise Form */}
                        {addingExForDayId === day.id ? (
                          <form
                            onSubmit={(e) => handleAddExercise(e, day.id)}
                            className="space-y-2.5 rounded-xl border border-zinc-800 bg-zinc-900 p-3"
                          >
                            <input
                              type="text"
                              value={exName}
                              onChange={(e) => setExName(e.target.value)}
                              placeholder="Egzersiz adı (örn: Bench Press)"
                              autoFocus
                              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/50 focus:outline-none"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="mb-1 block text-[11px] text-zinc-400">
                                  Hedef Set
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={20}
                                  value={exSets}
                                  onChange={(e) => setExSets(e.target.value)}
                                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500/50 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] text-zinc-400">
                                  Tekrar Aralığı
                                </label>
                                <input
                                  type="text"
                                  value={exReps}
                                  onChange={(e) => setExReps(e.target.value)}
                                  placeholder="8-12"
                                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/50 focus:outline-none"
                                />
                              </div>
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setAddingExForDayId(null)}
                                className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300"
                              >
                                Kapat
                              </button>
                              <button
                                type="submit"
                                disabled={!exName.trim()}
                                className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 disabled:opacity-40"
                              >
                                Egzersiz Ekle
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAddingExForDayId(day.id)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-zinc-700 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Egzersiz Ekle</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SESSION LOGGER TAB */}
      {subTab === 'log' && (
        <div className="space-y-4">
          {workoutDays.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-10 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-500 ring-1 ring-zinc-800">
                <Dumbbell className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-200">Önce programını oluştur</h3>
              <p className="mt-1 text-xs text-zinc-400">
                Antrenman kaydı tutabilmek için en az bir antrenman günü ve egzersiz eklemelisin.
              </p>
              <button
                type="button"
                onClick={() => setSubTab('program')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-zinc-950"
              >
                <Plus className="h-4 w-4" />
                <span>Program Oluştur</span>
              </button>
            </div>
          ) : (
            <>
              {/* Workout Day Selector Pills */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-3.5">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Antrenman Günü Seç
                </p>
                <div className="flex flex-wrap gap-2">
                  {workoutDays.map((day) => {
                    const existingForDay = todaysSessions.find((s) => s.workoutDayId === day.id);
                    const isSelected = activeSession?.workoutDayId === day.id;
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => handleStartDaySession(day)}
                        className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                          isSelected
                            ? 'bg-emerald-500 text-zinc-950'
                            : existingForDay
                              ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                              : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        {existingForDay?.completed && <CheckCircle2 className="h-3.5 w-3.5" />}
                        <span>{day.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Session Logging Area */}
              {!activeSession ? (
                <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6 text-center text-xs text-zinc-400">
                  Kayıt başlatmak için yukarıdan bir antrenman günü seç.
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Session Header + Progress Bar */}
                  {(() => {
                    const doneSets = activeSession.exercises.reduce(
                      (s, ex) => s + ex.sets.filter((st) => st.completed).length,
                      0,
                    );
                    const totalSets = activeSession.exercises.reduce(
                      (s, ex) => s + ex.sets.length,
                      0,
                    );
                    const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;

                    return (
                      <div className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-zinc-100">
                              {activeSession.workoutDayName}
                            </h3>
                            <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                              <span className="font-semibold text-emerald-400">
                                {doneSets}/{totalSets}
                              </span>{' '}
                              set tamamlandı · %{pct}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleCompleteSession(activeSession)}
                            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                              activeSession.completed
                                ? 'bg-emerald-500 text-zinc-950'
                                : 'border border-white/[0.08] bg-zinc-900 text-zinc-200 hover:border-emerald-500/40'
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>{activeSession.completed ? 'Tamamlandı' : 'Tamamla'}</span>
                          </button>
                        </div>

                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {activeSession.exercises.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-6 text-center text-xs text-zinc-400">
                      Bu güne henüz egzersiz eklenmemiş.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedDayId(activeSession.workoutDayId);
                          setSubTab('program');
                        }}
                        className="font-semibold text-emerald-400 underline"
                      >
                        Programım sekmesinden ekle
                      </button>
                      .
                    </div>
                  ) : (
                    activeSession.exercises.map((exercise, exIdx) => {
                      const prevRef = getPreviousExerciseRef(
                        activeSession.workoutDayId,
                        exercise.exerciseId,
                        exercise.exerciseName,
                        activeSession.date,
                      );

                      const exDoneCount = exercise.sets.filter((s) => s.completed).length;

                      return (
                        <div
                          key={exercise.exerciseId}
                          className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4"
                        >
                          <div className="mb-3 flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-bold text-zinc-100">
                                {exercise.exerciseName}
                              </h4>
                              <p className="text-xs text-zinc-500">
                                Hedef: {exercise.targetSets} set · {exercise.repRange} tekrar
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                                exDoneCount === exercise.sets.length && exercise.sets.length > 0
                                  ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                                  : 'bg-zinc-900 text-zinc-400 ring-1 ring-white/[0.06]'
                              }`}
                            >
                              {exDoneCount}/{exercise.sets.length} set
                            </span>
                          </div>

                          {/* Previous Session Reference Banner */}
                          {prevRef && (
                            <div className="mb-3 flex items-start gap-2 rounded-xl border border-white/[0.06] bg-zinc-950/80 px-3 py-2 text-[11px] text-zinc-400">
                              <History className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                              <div>
                                <span className="font-semibold text-zinc-200">
                                  Önceki ({formatShortTurkishDate(prevRef.sessionDate)}):
                                </span>{' '}
                                <span className="tabular-nums">
                                  {prevRef.sets
                                    .filter((s) => s.weightKg !== null || s.reps !== null)
                                    .map((s) => `${s.weightKg ?? 0}kg×${s.reps ?? 0}`)
                                    .join(' · ') || 'Veri yok'}
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Set Table Header */}
                          <div className="mb-1.5 grid grid-cols-[28px_72px_1fr_1fr_42px_22px] items-center gap-1.5 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                            <span className="text-center">Set</span>
                            <span className="text-center">Önceki</span>
                            <span className="text-center">Kg</span>
                            <span className="text-center">Tekrar</span>
                            <span className="text-center">Tik</span>
                            <span />
                          </div>

                          {/* Set Rows */}
                          <div className="space-y-2">
                            {exercise.sets.map((st, sIdx) => {
                              const prevSet = prevRef?.sets[sIdx];
                              const prevText =
                                prevSet && (prevSet.weightKg !== null || prevSet.reps !== null)
                                  ? `${prevSet.weightKg ?? 0} × ${prevSet.reps ?? 0}`
                                  : '—';

                              return (
                                <div
                                  key={st.id}
                                  className={`grid grid-cols-[28px_72px_1fr_1fr_42px_22px] items-center gap-1.5 rounded-xl border p-1.5 transition ${
                                    st.completed
                                      ? 'border-emerald-500/35 bg-emerald-500/12'
                                      : 'border-white/[0.05] bg-zinc-950/60'
                                  }`}
                                >
                                  <span
                                    className={`text-center text-xs font-bold tabular-nums ${
                                      st.completed ? 'text-emerald-400' : 'text-zinc-400'
                                    }`}
                                  >
                                    {st.setNumber}
                                  </span>

                                  <span className="truncate text-center text-[11px] font-medium text-zinc-500 tabular-nums">
                                    {prevText}
                                  </span>

                                  <input
                                    type="number"
                                    inputMode="decimal"
                                    step="0.5"
                                    min="0"
                                    placeholder={
                                      prevSet?.weightKg != null ? String(prevSet.weightKg) : '0'
                                    }
                                    value={st.weightKg ?? ''}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      handleSetChange(activeSession, exIdx, sIdx, {
                                        weightKg: val === '' ? null : Number(val),
                                      });
                                    }}
                                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-zinc-900 px-2 text-center text-sm font-semibold text-zinc-100 tabular-nums placeholder-zinc-600 focus:border-emerald-500/60 focus:outline-none"
                                  />

                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    min="0"
                                    placeholder={
                                      prevSet?.reps != null ? String(prevSet.reps) : '0'
                                    }
                                    value={st.reps ?? ''}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      handleSetChange(activeSession, exIdx, sIdx, {
                                        reps: val === '' ? null : Number(val),
                                      });
                                    }}
                                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-zinc-900 px-2 text-center text-sm font-semibold text-zinc-100 tabular-nums placeholder-zinc-600 focus:border-emerald-500/60 focus:outline-none"
                                  />

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSetChange(activeSession, exIdx, sIdx, {
                                        completed: !st.completed,
                                      })
                                    }
                                    aria-label="Seti tamamla"
                                    className={`mx-auto flex h-10 w-10 items-center justify-center rounded-lg border transition active:scale-90 ${
                                      st.completed
                                        ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                                        : 'border-zinc-700 bg-zinc-900 text-zinc-500 hover:border-zinc-500'
                                    }`}
                                  >
                                    <Check className="h-4 w-4" strokeWidth={3} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSet(activeSession, exIdx, sIdx)}
                                    disabled={exercise.sets.length <= 1}
                                    aria-label="Seti sil"
                                    className="flex h-6 w-6 items-center justify-center rounded text-zinc-600 hover:text-rose-400 disabled:opacity-20"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddSet(activeSession, exIdx)}
                            className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-lg bg-zinc-800/70 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 active:scale-[0.99]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Set Ekle</span>
                          </button>
                        </div>
                      );
                    })
                  )}

                  {/* Delete Session */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        deleteSession(activeSession.id);
                        setActiveSessionId(null);
                      }}
                      className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Bu Seansı Sil</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
