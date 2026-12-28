import { useState } from 'react';
import {
  Bookmark,
  Check,
  ClipboardList,
  Droplets,
  Flame,
  Minus,
  Pencil,
  Plus,
  Scale,
  Search,
  Trash2,
  Undo2,
  Utensils,
  Zap,
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import type { SavedFoodPreset } from '../data';
import { TURKISH_FOOD_DATABASE } from '../data/turkishFoodDatabase';
import { calculateStepBurnedKcal } from '../utils/calories';
import { calculateNoSugarStreak, formatShortTurkishDate } from '../utils/date';
import { FoodSearchModal } from './FoodSearchModal';
import { WeightChart } from './WeightChart';

const QUICK_PROTEIN_AMOUNTS = [10, 25, 30] as const;

export function NutritionView() {
  const {
    selectedDate,
    nutritionDays,
    foodPresets,
    weightEntries,
    stepDays,
    waterDays,
    settings,
    addFoodEntry,
    deleteFoodEntry,
    addFoodPreset,
    deleteFoodPreset,
    toggleFoodPresetForDate,
    toggleNoSugarJunk,
    addWeightEntry,
    deleteWeightEntry,
    addWater,
    updateSettings,
  } = useTracker();

  // Meal form state
  const [foodName, setFoodName] = useState('');
  const [kcalInput, setKcalInput] = useState('');
  const [proteinInput, setProteinInput] = useState('');
  const [alsoSavePreset, setAlsoSavePreset] = useState(false);

  // Preset creator state
  const [showNewPresetForm, setShowNewPresetForm] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetKcal, setPresetKcal] = useState('');
  const [presetProtein, setPresetProtein] = useState('');

  // Target edits
  const [editingCalTarget, setEditingCalTarget] = useState(false);
  const [calTargetDraft, setCalTargetDraft] = useState(String(settings.calorieTarget));
  const [editingProteinTarget, setEditingProteinTarget] = useState(false);
  const [proteinTargetDraft, setProteinTargetDraft] = useState(String(settings.proteinTarget));
  const [editingWaterGoal, setEditingWaterGoal] = useState(false);
  const [waterGoalDraft, setWaterGoalDraft] = useState(String(settings.waterDailyGoalMl || 3000));

  const waterMlToday = waterDays[selectedDate]?.ml ?? 0;
  const waterGoalMl = Math.max(500, settings.waterDailyGoalMl || 3000);
  const waterPct = Math.min(100, Math.round((waterMlToday / waterGoalMl) * 100));

  // Weight input & goal edit
  const [weightInput, setWeightInput] = useState('');
  const [editingWeightGoal, setEditingWeightGoal] = useState(false);
  const [weightStartDraft, setWeightStartDraft] = useState(String(settings.weightStartKg));
  const [weightGoalDraft, setWeightGoalDraft] = useState(String(settings.weightGoalKg));

  // Food Search state
  const [foodSearchOpen, setFoodSearchOpen] = useState(false);

  const dayLog = nutritionDays[selectedDate];
  const entries = dayLog?.entries ?? [];
  const checkedPresetIds = new Set(entries.filter((e) => e.presetId).map((e) => e.presetId!));
  const checkedPresetsCount = foodPresets.filter((p) => checkedPresetIds.has(p.id)).length;
  const foodKcal = entries.reduce((sum, e) => sum + e.kcal, 0);
  const totalProtein = entries.reduce((sum, e) => sum + e.proteinGrams, 0);

  const latestWeight = weightEntries[0];
  const stepsToday = stepDays[selectedDate]?.steps ?? 0;
  const burnedStepKcal = calculateStepBurnedKcal(
    stepsToday,
    latestWeight?.weightKg ?? settings.weightStartKg,
  );
  const netKcal = Math.max(0, foodKcal - burnedStepKcal);
  const remainingKcal = settings.calorieTarget - netKcal;
  const kcalPct = Math.min(100, Math.round((netKcal / Math.max(1, settings.calorieTarget)) * 100));

  const remainingProtein = Math.max(0, settings.proteinTarget - totalProtein);
  const proteinPct = Math.min(
    100,
    Math.round((totalProtein / Math.max(1, settings.proteinTarget)) * 100),
  );

  const noSugar = dayLog?.noSugarJunk ?? false;
  const streak = calculateNoSugarStreak(nutritionDays, selectedDate);

  const weightRange = Math.max(0.1, settings.weightGoalKg - settings.weightStartKg);
  const weightProgressPct = latestWeight
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(((latestWeight.weightKg - settings.weightStartKg) / weightRange) * 100),
        ),
      )
    : 0;

  async function handleAddFood(e: React.FormEvent) {
    e.preventDefault();
    const kcal = Number(kcalInput) || 0;
    const protein = Number(proteinInput) || 0;
    const cleanName = foodName.trim() || 'Öğün';
    if (!foodName.trim() && kcal === 0 && protein === 0) return;

    await addFoodEntry(selectedDate, {
      name: cleanName,
      kcal,
      proteinGrams: protein,
    });

    if (alsoSavePreset && foodName.trim()) {
      await addFoodPreset({ name: cleanName, kcal, proteinGrams: protein });
    }

    setFoodName('');
    setKcalInput('');
    setProteinInput('');
    setAlsoSavePreset(false);
  }

  async function handleCreatePreset(e: React.FormEvent) {
    e.preventDefault();
    if (!presetName.trim()) return;
    await addFoodPreset({
      name: presetName.trim(),
      kcal: Number(presetKcal) || 0,
      proteinGrams: Number(presetProtein) || 0,
    });
    setPresetName('');
    setPresetKcal('');
    setPresetProtein('');
    setShowNewPresetForm(false);
  }

  async function handleTogglePreset(preset: SavedFoodPreset) {
    await toggleFoodPresetForDate(selectedDate, preset);
  }

  async function handleQuickProtein(grams: number) {
    await addFoodEntry(selectedDate, {
      name: `Hızlı Protein (+${grams}g)`,
      kcal: 0,
      proteinGrams: grams,
      isQuickProtein: true,
    });
  }

  async function handleSaveCalTarget(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Math.max(500, Math.min(10000, Math.round(Number(calTargetDraft) || 3000)));
    await updateSettings({ calorieTarget: parsed });
    setEditingCalTarget(false);
  }

  async function handleSaveProteinTarget(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Math.max(20, Math.min(400, Math.round(Number(proteinTargetDraft) || 120)));
    await updateSettings({ proteinTarget: parsed });
    setEditingProteinTarget(false);
  }

  async function handleSaveWaterGoal(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Math.max(500, Math.min(10000, Math.round(Number(waterGoalDraft) || 3000)));
    await updateSettings({ waterDailyGoalMl: parsed });
    setEditingWaterGoal(false);
  }

  async function handleAddWeight(e: React.FormEvent) {
    e.preventDefault();
    const val = Number(weightInput.replace(',', '.'));
    if (!Number.isFinite(val) || val <= 20 || val >= 300) return;
    await addWeightEntry(selectedDate, val);
    setWeightInput('');
  }

  async function handleSaveWeightGoal(e: React.FormEvent) {
    e.preventDefault();
    const start = Number(weightStartDraft.replace(',', '.'));
    const goal = Number(weightGoalDraft.replace(',', '.'));
    if (Number.isFinite(start) && Number.isFinite(goal) && goal > start) {
      await updateSettings({ weightStartKg: start, weightGoalKg: goal });
    }
    setEditingWeightGoal(false);
  }

  return (
    <div className="space-y-4">
      {/* 1. No Sugar / Junk Food + Streak */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => toggleNoSugarJunk(selectedDate)}
            className="flex flex-1 items-center gap-3 text-left"
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition ${
                noSugar
                  ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                  : 'border-zinc-700 bg-zinc-950 text-transparent'
              }`}
            >
              <Check className="h-4 w-4" strokeWidth={3} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Şeker / Abur Cubur Yok</h3>
              <p className="text-xs text-zinc-500">
                {noSugar ? 'Bugün şeker ve abur cubur yok.' : 'Temiz gün için işaretle'}
              </p>
            </div>
          </button>

          <div
            className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
              streak > 0
                ? 'bg-emerald-500/12 text-emerald-400 ring-1 ring-emerald-500/25'
                : 'bg-zinc-900 text-zinc-500 ring-1 ring-white/[0.06]'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Seri: {streak} gün</span>
          </div>
        </div>
      </section>

      {/* 2. Su Takibi (Water Tracker) */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-zinc-100">Su Takibi</h3>
          </div>
          {!editingWaterGoal && (
            <button
              type="button"
              onClick={() => {
                setWaterGoalDraft(String(waterGoalMl));
                setEditingWaterGoal(true);
              }}
              className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-400 hover:text-zinc-200"
            >
              <Pencil className="h-3 w-3" />
              <span>Hedef: {(waterGoalMl / 1000).toFixed(1)} L</span>
            </button>
          )}
        </div>

        {editingWaterGoal && (
          <form onSubmit={handleSaveWaterGoal} className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min="500"
              step="250"
              value={waterGoalDraft}
              onChange={(e) => setWaterGoalDraft(e.target.value)}
              placeholder="Günlük hedef (ml)"
              autoFocus
              className="h-9 flex-1 rounded-xl border border-emerald-500/50 bg-zinc-950 px-3 text-sm text-zinc-100 focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 rounded-xl bg-emerald-500 px-3 text-xs font-semibold text-zinc-950"
            >
              Kaydet
            </button>
            <button
              type="button"
              onClick={() => setEditingWaterGoal(false)}
              className="h-9 rounded-xl bg-zinc-800 px-2.5 text-xs font-medium text-zinc-300"
            >
              İptal
            </button>
          </form>
        )}

        <div className="space-y-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3.5">
          <div className="flex items-baseline justify-between tabular-nums">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-zinc-100">
                {(waterMlToday / 1000).toFixed(2)} L
              </span>
              <span className="text-xs text-zinc-500">
                / {(waterGoalMl / 1000).toFixed(1)} L ({waterMlToday} ml)
              </span>
            </div>
            <span className="text-xs font-semibold text-emerald-400">%{waterPct}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${waterPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-[auto_1fr_1fr] gap-2">
          <button
            type="button"
            onClick={() => addWater(selectedDate, -250)}
            disabled={waterMlToday === 0}
            aria-label="250 ml azalt"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-zinc-950 text-zinc-300 hover:bg-zinc-900 active:scale-95 disabled:opacity-30"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => addWater(selectedDate, 250)}
            className="h-10 rounded-xl border border-white/[0.08] bg-zinc-900 text-xs font-semibold text-emerald-400 tabular-nums transition hover:border-emerald-500/40 hover:bg-emerald-500/10 active:scale-95"
          >
            +250 ml (1 bardak)
          </button>
          <button
            type="button"
            onClick={() => addWater(selectedDate, 500)}
            className="h-10 rounded-xl border border-white/[0.08] bg-zinc-900 text-xs font-semibold text-emerald-400 tabular-nums transition hover:border-emerald-500/40 hover:bg-emerald-500/10 active:scale-95"
          >
            +500 ml (1 şişe)
          </button>
        </div>
      </section>

      {/* 3. Daily Calorie & Protein Tracker */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Utensils className="h-4 w-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-zinc-100">Kalori & Protein</h3>
        </div>

        {/* Calorie Progress Block */}
        <div className="space-y-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Kalori</span>
            {!editingCalTarget && (
              <button
                type="button"
                onClick={() => {
                  setCalTargetDraft(String(settings.calorieTarget));
                  setEditingCalTarget(true);
                }}
                className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
              >
                <Pencil className="h-3 w-3" />
                <span>Hedef: {settings.calorieTarget} kcal</span>
              </button>
            )}
          </div>

          {editingCalTarget && (
            <form onSubmit={handleSaveCalTarget} className="flex items-center gap-2 pt-0.5">
              <input
                type="number"
                inputMode="numeric"
                value={calTargetDraft}
                onChange={(e) => setCalTargetDraft(e.target.value)}
                className="flex-1 rounded-lg border border-emerald-500/50 bg-zinc-900 px-2.5 py-1.5 text-sm text-zinc-100 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950"
              >
                Kaydet
              </button>
              <button
                type="button"
                onClick={() => setEditingCalTarget(false)}
                className="rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-300"
              >
                İptal
              </button>
            </form>
          )}

          <div className="flex items-baseline justify-between tabular-nums">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-zinc-100">{netKcal}</span>
              <span className="text-xs text-zinc-500">/ {settings.calorieTarget} kcal</span>
            </div>
            <span
              className={`text-xs font-semibold ${
                remainingKcal < 0 ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {remainingKcal >= 0
                ? `${remainingKcal} kcal kaldı`
                : `${Math.abs(remainingKcal)} kcal fazla`}
            </span>
          </div>

          {burnedStepKcal > 0 && (
            <p className="text-[11px] text-zinc-500 tabular-nums">
              Yemek: {foodKcal} kcal · Yürüyüş:{' '}
              <span className="font-medium text-emerald-400">-{burnedStepKcal} kcal</span> (Net:{' '}
              {netKcal} kcal)
            </p>
          )}

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remainingKcal < 0 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${kcalPct}%` }}
            />
          </div>
        </div>

        {/* Protein Progress Block with Editable Target */}
        <div className="space-y-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Protein</span>
            {!editingProteinTarget && (
              <button
                type="button"
                onClick={() => {
                  setProteinTargetDraft(String(settings.proteinTarget));
                  setEditingProteinTarget(true);
                }}
                className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
              >
                <Pencil className="h-3 w-3" />
                <span>Hedef: {settings.proteinTarget}g</span>
              </button>
            )}
          </div>

          {editingProteinTarget && (
            <form onSubmit={handleSaveProteinTarget} className="flex items-center gap-2 pt-0.5">
              <input
                type="number"
                inputMode="numeric"
                value={proteinTargetDraft}
                onChange={(e) => setProteinTargetDraft(e.target.value)}
                className="flex-1 rounded-lg border border-emerald-500/50 bg-zinc-900 px-2.5 py-1.5 text-sm text-zinc-100 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950"
              >
                Kaydet
              </button>
              <button
                type="button"
                onClick={() => setEditingProteinTarget(false)}
                className="rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-300"
              >
                İptal
              </button>
            </form>
          )}

          <div className="flex items-baseline justify-between tabular-nums">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-zinc-100">{totalProtein}g</span>
              <span className="text-xs text-zinc-500">/ {settings.proteinTarget}g</span>
            </div>
            <span className="text-xs font-semibold text-emerald-400">
              {remainingProtein === 0 ? 'Hedef tamamlandı' : `${remainingProtein}g kaldı`}
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${proteinPct}%` }}
            />
          </div>
        </div>

        {/* Smart Turkish Food & Junk Food Database Search Trigger */}
        <button
          type="button"
          onClick={() => setFoodSearchOpen(true)}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3.5 py-3 text-left transition hover:bg-emerald-500/15 active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5">
            <Search className="h-4 w-4 text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-zinc-100">
                Yemek & Abur Cubur Ara ({TURKISH_FOOD_DATABASE.length}+)
              </p>
              <p className="text-[11px] text-zinc-400">
                Porsiyon / gram seç, kalori ve proteini anında hesapla
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-zinc-950">
            Ara
          </span>
        </button>

        {/* Quick Protein Buttons */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              <Zap className="h-3.5 w-3.5 text-emerald-500" />
              <span>Hızlı Protein</span>
            </div>
            {(() => {
              const lastQuick = entries.find((e) => e.isQuickProtein);
              if (!lastQuick) return null;
              return (
                <button
                  type="button"
                  onClick={() => deleteFoodEntry(selectedDate, lastQuick.id)}
                  className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200 active:scale-95"
                >
                  <Undo2 className="h-3 w-3" />
                  <span>Geri Al (+{lastQuick.proteinGrams}g)</span>
                </button>
              );
            })()}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_PROTEIN_AMOUNTS.map((grams) => (
              <button
                key={grams}
                type="button"
                onClick={() => handleQuickProtein(grams)}
                className="rounded-xl border border-white/[0.08] bg-zinc-900/90 py-2.5 text-sm font-semibold text-emerald-400 tabular-nums transition hover:border-emerald-500/40 hover:bg-emerald-500/10 active:scale-95"
              >
                +{grams}g
              </button>
            ))}
          </div>
        </div>

        {/* 3. Sık Yenilenler / Hızlı Öğünler (Günlük Tik Atılabilir Liste) */}
        <div className="border-t border-white/[0.06] pt-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-xs font-semibold text-zinc-200">
                Sık Yenilenler / Hızlı Öğünler
              </span>
              {foodPresets.length > 0 && (
                <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 tabular-nums ring-1 ring-white/[0.06]">
                  {checkedPresetsCount}/{foodPresets.length}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowNewPresetForm((v) => !v)}
              className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-400"
            >
              <Plus className="h-3 w-3" />
              <span>{showNewPresetForm ? 'Kapat' : 'Yeni Kaydet'}</span>
            </button>
          </div>

          {showNewPresetForm && (
            <form
              onSubmit={handleCreatePreset}
              className="space-y-2 rounded-xl border border-emerald-500/30 bg-zinc-950/80 p-3"
            >
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Örn: 3 Yumurta + Yulaf, Tavuk Pilav..."
                autoFocus
                className="w-full rounded-lg border border-white/[0.08] bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
              />
              <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={presetKcal}
                  onChange={(e) => setPresetKcal(e.target.value)}
                  placeholder="Kalori"
                  className="w-full rounded-lg border border-white/[0.08] bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                />
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={presetProtein}
                  onChange={(e) => setPresetProtein(e.target.value)}
                  placeholder="Protein (g)"
                  className="w-full rounded-lg border border-white/[0.08] bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!presetName.trim()}
                  className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 disabled:opacity-40"
                >
                  Kaydet
                </button>
              </div>
            </form>
          )}

          {foodPresets.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/[0.07] bg-zinc-950/40 px-3 py-3 text-center text-xs text-zinc-500">
              Sık yediğin öğünleri bir kez kaydet, her gün tik atarak kalori ve proteine ekle.
            </p>
          ) : (
            <div className="space-y-1.5">
              {foodPresets.map((preset) => {
                const isChecked = checkedPresetIds.has(preset.id);
                return (
                  <div
                    key={preset.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition ${
                      isChecked
                        ? 'border-emerald-500/35 bg-emerald-500/10'
                        : 'border-white/[0.07] bg-zinc-950/70 hover:border-white/[0.14]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleTogglePreset(preset)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left active:scale-[0.99]"
                    >
                      <div
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                          isChecked
                            ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                            : 'border-zinc-700 bg-zinc-900 text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-medium ${
                            isChecked ? 'text-emerald-300' : 'text-zinc-100'
                          }`}
                        >
                          {preset.name}
                        </p>
                        <p className="text-xs text-zinc-500 tabular-nums">
                          {preset.kcal} kcal · {preset.proteinGrams}g protein
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFoodPreset(preset.id)}
                      aria-label="Kayıtlı öğünü sil"
                      className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-rose-500/15 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Bugün Eklenenler (Today's Log) */}
        <div className="border-t border-white/[0.06] pt-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-xs font-semibold text-zinc-200">Bugün Eklenenler</span>
              <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-zinc-400 tabular-nums ring-1 ring-white/[0.06]">
                {entries.length}
              </span>
            </div>
            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => deleteFoodEntry(selectedDate, entries[0].id)}
                className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-400 transition hover:border-white/[0.14] hover:text-zinc-200 active:scale-95"
              >
                <Undo2 className="h-3 w-3" />
                <span>Geri Al</span>
              </button>
            )}
          </div>

          {entries.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/[0.07] bg-zinc-950/40 px-3 py-3 text-center text-xs text-zinc-500">
              Bugün henüz öğün veya hızlı protein eklenmedi.
            </p>
          ) : (
            <div className="space-y-1.5">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-zinc-950/70 px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-medium text-zinc-100">{entry.name}</p>
                      {entry.isQuickProtein && (
                        <span className="shrink-0 rounded-full bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                          Hızlı
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 tabular-nums">
                      {entry.kcal > 0 ? `${entry.kcal} kcal` : '0 kcal'}
                      {' · '}
                      <span className="text-zinc-300">{entry.proteinGrams}g protein</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteFoodEntry(selectedDate, entry.id)}
                    aria-label="Kaydı sil"
                    title="Sil"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-zinc-900 text-zinc-400 transition hover:border-rose-500/30 hover:bg-rose-500/15 hover:text-rose-400 active:scale-95"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Meal / Food Entry Form */}
        <form onSubmit={handleAddFood} className="space-y-2.5 border-t border-white/[0.06] pt-3.5">
          <p className="text-xs font-semibold text-zinc-200">Manuel Öğün / Yiyecek Ekle</p>
          <input
            type="text"
            value={foodName}
            onChange={(e) => setFoodName(e.target.value)}
            placeholder="Yiyecek / Öğün (örn: Tavuklu Pilav)"
            className="w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
          />
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={kcalInput}
              onChange={(e) => setKcalInput(e.target.value)}
              placeholder="Kalori (kcal)"
              className="w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
            />
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={proteinInput}
              onChange={(e) => setProteinInput(e.target.value)}
              placeholder="Protein (g)"
              className="w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95"
              aria-label="Öğün ekle"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
            <input
              type="checkbox"
              checked={alsoSavePreset}
              onChange={(e) => setAlsoSavePreset(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-900 accent-emerald-500"
            />
            <span>Sık yenilenlere de kaydet</span>
          </label>
        </form>
      </section>

      {/* 4. Weight Log (75 -> 80 kg Progress Bar + Trend Chart) */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-zinc-100">Kilo Takibi</h3>
          </div>
          {!editingWeightGoal && (
            <button
              type="button"
              onClick={() => {
                setWeightStartDraft(String(settings.weightStartKg));
                setWeightGoalDraft(String(settings.weightGoalKg));
                setEditingWeightGoal(true);
              }}
              className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-400 hover:text-zinc-200"
            >
              <Pencil className="h-3 w-3" />
              <span>
                {settings.weightStartKg} → {settings.weightGoalKg} kg
              </span>
            </button>
          )}
        </div>

        {editingWeightGoal && (
          <form onSubmit={handleSaveWeightGoal} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <input
              type="number"
              step="0.5"
              value={weightStartDraft}
              onChange={(e) => setWeightStartDraft(e.target.value)}
              placeholder="Başlangıç"
              className="rounded-xl border border-emerald-500/50 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none"
            />
            <input
              type="number"
              step="0.5"
              value={weightGoalDraft}
              onChange={(e) => setWeightGoalDraft(e.target.value)}
              placeholder="Hedef"
              className="rounded-xl border border-emerald-500/50 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950"
            >
              Kaydet
            </button>
          </form>
        )}

        {/* Progress Bar */}
        <div className="rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3.5">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Güncel Kilo
              </p>
              <p className="mt-0.5 text-2xl font-bold tracking-tight text-zinc-100 tabular-nums">
                {latestWeight ? `${latestWeight.weightKg.toFixed(1)} kg` : '—'}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-xs font-semibold text-emerald-400">%{weightProgressPct}</p>
              <p className="text-[11px] text-zinc-500">
                {latestWeight
                  ? latestWeight.weightKg >= settings.weightGoalKg
                    ? 'Hedef tamamlandı'
                    : `Hedefe ${(settings.weightGoalKg - latestWeight.weightKg).toFixed(1)} kg`
                  : 'İlk ölçümünü gir'}
              </p>
            </div>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${weightProgressPct}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] font-medium text-zinc-500 tabular-nums">
            <span>{settings.weightStartKg} kg</span>
            <span>{settings.weightGoalKg} kg</span>
          </div>
        </div>

        {/* Weight Trend Line Chart */}
        <WeightChart
          entries={weightEntries}
          startKg={settings.weightStartKg}
          goalKg={settings.weightGoalKg}
        />

        {/* Add Weight Entry */}
        <form onSubmit={handleAddWeight} className="flex gap-2">
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            min="20"
            max="250"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder="Kilo gir (örn: 76.4)"
            className="flex-1 rounded-xl border border-white/[0.08] bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!weightInput.trim()}
            className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95 disabled:opacity-40"
          >
            Kaydet
          </button>
        </form>

        {/* Recent Weight History */}
        {weightEntries.length > 0 && (
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Son Ölçümler
            </p>
            {weightEntries.slice(0, 7).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-zinc-950/60 px-3 py-2"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-semibold text-zinc-100 tabular-nums">
                    {entry.weightKg.toFixed(1)} kg
                  </span>
                  <span className="text-xs text-zinc-500">
                    {formatShortTurkishDate(entry.date)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteWeightEntry(entry.id)}
                  aria-label="Kilo kaydını sil"
                  className="rounded-lg p-1 text-zinc-600 transition hover:bg-rose-500/15 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
      <FoodSearchModal
        open={foodSearchOpen}
        onClose={() => setFoodSearchOpen(false)}
        onAddEntry={async ({ name, kcal, proteinGrams, saveAsPreset }) => {
          await addFoodEntry(selectedDate, { name, kcal, proteinGrams });
          if (saveAsPreset) {
            await addFoodPreset({ name, kcal, proteinGrams });
          }
        }}
      />
    </div>
  );
}
