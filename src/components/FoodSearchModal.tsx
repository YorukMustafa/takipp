import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Plus, Scale, Search, Utensils, X } from 'lucide-react';
import {
  FOOD_CATEGORY_LABELS,
  TURKISH_FOOD_DATABASE,
  normalizeTurkish,
  type FoodCategory,
  type FoodDatasetItem,
} from '../data/turkishFoodDatabase';

interface FoodSearchModalProps {
  open: boolean;
  onClose: () => void;
  onAddEntry: (input: {
    name: string;
    kcal: number;
    proteinGrams: number;
    saveAsPreset?: boolean;
  }) => Promise<void>;
}

const PORTION_MULTIPLIERS = [0.5, 0.75, 1, 1.5, 2] as const;
const QUICK_GRAMS = [50, 100, 150, 200, 250] as const;

const CATEGORIES: (FoodCategory | 'all')[] = [
  'all',
  'ana_yemek',
  'pilav_hamur',
  'kahvalti',
  'corba',
  'meyve_kuruyemis',
  'abur_cubur',
  'icecek',
];

export function FoodSearchModal({ open, onClose, onAddEntry }: FoodSearchModalProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'all'>('all');
  const [selected, setSelected] = useState<FoodDatasetItem | null>(null);

  // Portion calculator state
  const [calcMode, setCalcMode] = useState<'portion' | 'gram'>('portion');
  const [multiplier, setMultiplier] = useState<number>(1);
  const [gramsInput, setGramsInput] = useState<string>('100');
  const [saveAsPreset, setSaveAsPreset] = useState(false);
  const [adding, setAdding] = useState(false);

  const filtered = useMemo(() => {
    const q = normalizeTurkish(query);
    return TURKISH_FOOD_DATABASE.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const haystack = normalizeTurkish(`${item.name} ${item.aliases ?? ''} ${item.portionLabel}`);
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [query, category]);

  if (!open) return null;

  function handleSelectFood(item: FoodDatasetItem) {
    setSelected(item);
    setCalcMode('portion');
    setMultiplier(1);
    setGramsInput(String(item.portionGrams));
    setSaveAsPreset(false);
  }

  function handleClose() {
    setSelected(null);
    setQuery('');
    setCategory('all');
    onClose();
  }

  const effectiveGrams = selected
    ? calcMode === 'portion'
      ? Math.max(1, Math.round(selected.portionGrams * multiplier))
      : Math.max(1, Math.round(Number(gramsInput) || 0))
    : 0;

  const calculatedKcal = selected ? Math.round((selected.kcalPer100g * effectiveGrams) / 100) : 0;
  const calculatedProtein = selected
    ? Math.round((selected.proteinPer100g * effectiveGrams) / 100)
    : 0;

  async function handleConfirmAdd() {
    if (!selected || effectiveGrams <= 0) return;
    setAdding(true);
    try {
      const unitDesc =
        calcMode === 'portion'
          ? multiplier === 1
            ? `${selected.portionLabel} · ${effectiveGrams}g`
            : `${multiplier}× ${selected.portionLabel} · ${effectiveGrams}g`
          : `${effectiveGrams}g`;

      await onAddEntry({
        name: `${selected.name} (${unitDesc})`,
        kcal: calculatedKcal,
        proteinGrams: calculatedProtein,
        saveAsPreset,
      });
      setSelected(null);
      setQuery('');
      onClose();
    } finally {
      setAdding(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={handleClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-white/[0.08] bg-[#121215] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div className="flex items-center gap-2">
            {selected ? (
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Geri"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-zinc-300 hover:text-zinc-100"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Search className="h-4 w-4" />
              </div>
            )}
            <div>
              <h3 className="text-sm font-bold text-zinc-100">
                {selected ? 'Porsiyon Hesapla' : 'Yemek & Abur Cubur Ara'}
              </h3>
              <p className="text-[11px] text-zinc-500">
                {selected
                  ? `${selected.kcalPer100g} kcal · ${selected.proteinPer100g}g protein / 100g`
                  : `${TURKISH_FOOD_DATABASE.length} kayıtlı yemek, içecek ve abur cubur`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-zinc-400 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {!selected ? (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Search Input & Category Pills */}
            <div className="space-y-2.5 border-b border-white/[0.06] px-4 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Yemek, çorba, cips, çikolata, içecek ara..."
                  autoFocus
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 pr-9 pl-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Temizle"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-500 hover:text-zinc-300"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      category === cat
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'border border-white/[0.07] bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {FOOD_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            {/* Results List */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-xs text-zinc-500">
                  Aramana uygun yemek bulunamadı. Manuel formdan kendin ekleyebilirsin.
                </p>
              ) : (
                filtered.map((item) => {
                  const portionKcal = Math.round((item.kcalPer100g * item.portionGrams) / 100);
                  const portionProtein = Math.round((item.proteinPer100g * item.portionGrams) / 100);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectFood(item)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-zinc-950/70 px-3.5 py-2.5 text-left transition hover:border-emerald-500/35 hover:bg-zinc-900 active:scale-[0.99]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-medium text-zinc-100">{item.name}</p>
                          {item.isJunk && (
                            <span className="shrink-0 rounded-full bg-amber-500/12 px-1.5 py-0.5 text-[9px] font-semibold text-amber-400">
                              Abur Cubur
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                          {item.portionLabel} ({item.portionGrams}g):{' '}
                          <span className="font-medium text-zinc-300">{portionKcal} kcal</span> ·{' '}
                          <span className="text-emerald-400">{portionProtein}g protein</span>
                        </p>
                      </div>
                      <Plus className="h-4 w-4 shrink-0 text-emerald-500" />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* Smart Portion & Gram Calculator */
          <div className="overflow-y-auto p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-bold text-zinc-100">{selected.name}</h4>
                {selected.isJunk && (
                  <span className="rounded-full bg-amber-500/12 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                    Abur Cubur
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-zinc-500">
                Standart: {selected.portionLabel} ({selected.portionGrams}g)
              </p>
            </div>

            {/* Live Nutrition Preview */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3.5 text-center tabular-nums">
              <div>
                <p className="text-[11px] text-zinc-400">Kalori</p>
                <p className="mt-0.5 text-xl font-bold text-zinc-100">{calculatedKcal}</p>
                <p className="text-[10px] text-zinc-500">kcal</p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-400">Protein</p>
                <p className="mt-0.5 text-xl font-bold text-emerald-400">{calculatedProtein}g</p>
                <p className="text-[10px] text-zinc-500">protein</p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-400">Ağırlık</p>
                <p className="mt-0.5 text-xl font-bold text-zinc-200">{effectiveGrams}</p>
                <p className="text-[10px] text-zinc-500">gram</p>
              </div>
            </div>

            {/* Mode Switcher: Porsiyon vs Gram */}
            <div className="grid grid-cols-2 rounded-xl border border-white/[0.07] bg-zinc-950 p-1">
              <button
                type="button"
                onClick={() => setCalcMode('portion')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  calcMode === 'portion'
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Utensils className="h-3.5 w-3.5" />
                <span>Porsiyon ({selected.portionLabel})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setGramsInput(String(effectiveGrams));
                  setCalcMode('gram');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  calcMode === 'gram'
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
                <span>Gram (g)</span>
              </button>
            </div>

            {calcMode === 'portion' ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-5 gap-1.5">
                  {PORTION_MULTIPLIERS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMultiplier(m)}
                      className={`rounded-xl border py-2.5 text-xs font-bold tabular-nums transition active:scale-95 ${
                        multiplier === m
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                          : 'border-white/[0.07] bg-zinc-950 text-zinc-300 hover:border-white/[0.15]'
                      }`}
                    >
                      {m}×
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-zinc-950 px-3 py-2">
                  <span className="text-xs text-zinc-400">Özel porsiyon çarpanı</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.25"
                    min="0.25"
                    max="10"
                    value={multiplier}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val) && val > 0) setMultiplier(val);
                    }}
                    className="w-20 rounded-lg border border-white/[0.08] bg-zinc-900 px-2 py-1 text-center text-sm font-bold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-5 gap-1.5">
                  {QUICK_GRAMS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGramsInput(String(g))}
                      className={`rounded-xl border py-2.5 text-xs font-bold tabular-nums transition active:scale-95 ${
                        Number(gramsInput) === g
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                          : 'border-white/[0.07] bg-zinc-950 text-zinc-300 hover:border-white/[0.15]'
                      }`}
                    >
                      {g}g
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="3000"
                    value={gramsInput}
                    onChange={(e) => setGramsInput(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-zinc-950 pr-12 pl-4 text-center text-base font-bold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs font-medium text-zinc-500">
                    gram
                  </span>
                </div>
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
              <input
                type="checkbox"
                checked={saveAsPreset}
                onChange={(e) => setSaveAsPreset(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-900 accent-emerald-500"
              />
              <span>Sık yenilenlere de kaydet</span>
            </label>

            <button
              type="button"
              disabled={adding || effectiveGrams <= 0}
              onClick={handleConfirmAdd}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-40"
            >
              <Check className="h-4 w-4" />
              <span>{adding ? 'Ekleniyor...' : 'Bugüne Ekle'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
