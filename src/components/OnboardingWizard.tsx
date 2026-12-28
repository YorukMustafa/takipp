import { useMemo, useState } from 'react';
import { Check, Dumbbell, Flame, Sparkles, Utensils } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';

type Gender = 'male' | 'female';
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
type GoalType = 'lose' | 'maintain' | 'gain';

const ACTIVITY_OPTIONS: { id: ActivityLevel; label: string; desc: string; factor: number }[] = [
  { id: 'sedentary', label: 'Hareketsiz', desc: 'Masa başı, az egzersiz', factor: 1.2 },
  { id: 'light', label: 'Hafif Aktif', desc: 'Haftada 1-3 gün spor', factor: 1.375 },
  { id: 'moderate', label: 'Orta Aktif', desc: 'Haftada 3-5 gün spor', factor: 1.55 },
  { id: 'active', label: 'Çok Aktif', desc: 'Haftada 6-7 gün spor', factor: 1.725 },
  { id: 'very_active', label: 'Ekstra Aktif', desc: 'Ağır antrenman / fiziksel iş', factor: 1.9 },
];

const GOAL_OPTIONS: { id: GoalType; label: string; kcalDelta: number; proteinPerKg: number }[] = [
  { id: 'lose', label: 'Kilo Ver', kcalDelta: -450, proteinPerKg: 2.0 },
  { id: 'maintain', label: 'Koru', kcalDelta: 0, proteinPerKg: 1.6 },
  { id: 'gain', label: 'Kilo Al', kcalDelta: 350, proteinPerKg: 1.8 },
];

export function OnboardingWizard() {
  const { syncUserName, completeOnboarding } = useTracker();

  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState('22');
  const [heightCm, setHeightCm] = useState('178');
  const [weightKg, setWeightKg] = useState('75');
  const [targetWeightKg, setTargetWeightKg] = useState('80');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [goal, setGoal] = useState<GoalType>('gain');
  const [templateChoice, setTemplateChoice] = useState<'empty' | 'pplpp'>('empty');
  const [saving, setSaving] = useState(false);

  const calculated = useMemo(() => {
    const a = Math.max(12, Math.min(95, Number(age) || 22));
    const h = Math.max(120, Math.min(230, Number(heightCm) || 175));
    const w = Math.max(35, Math.min(220, Number(weightKg.replace(',', '.')) || 70));
    const act = ACTIVITY_OPTIONS.find((o) => o.id === activity) ?? ACTIVITY_OPTIONS[2];
    const g = GOAL_OPTIONS.find((o) => o.id === goal) ?? GOAL_OPTIONS[1];

    // Mifflin-St Jeor formula
    const bmr = gender === 'male' ? 10 * w + 6.25 * h - 5 * a + 5 : 10 * w + 6.25 * h - 5 * a - 161;
    const tdee = bmr * act.factor;
    const calorieTarget = Math.max(1200, Math.round((tdee + g.kcalDelta) / 50) * 50);
    const proteinTarget = Math.max(50, Math.round(w * g.proteinPerKg));

    return { calorieTarget, proteinTarget, currentWeight: w };
  }, [gender, age, heightCm, weightKg, activity, goal]);

  async function handleFinish(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const targetW = Number(targetWeightKg.replace(',', '.')) || calculated.currentWeight;
      await completeOnboarding({
        calorieTarget: calculated.calorieTarget,
        proteinTarget: calculated.proteinTarget,
        currentWeightKg: calculated.currentWeight,
        targetWeightKg: targetW,
        usePplppTemplate: templateChoice === 'pplpp',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[#09090b] px-4 py-8 text-zinc-100">
      <form onSubmit={handleFinish} className="mx-auto max-w-md space-y-5">
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/35">
            <Sparkles className="h-5 w-5 text-emerald-400" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100">
            Hoş geldin{syncUserName ? `, ${syncUserName}` : ''}!
          </h1>
          <p className="text-xs text-zinc-400">
            Hedeflerini otomatik hesaplayalım; dilediğin zaman sonradan değiştirebilirsin.
          </p>
        </div>

        {/* Body Metrics Card */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Kişisel Bilgiler
          </p>

          {/* Gender */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'male', label: 'Erkek' },
                { id: 'female', label: 'Kadın' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGender(opt.id)}
                className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                  gender === opt.id
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400'
                    : 'border-white/[0.07] bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-[11px] text-zinc-400">Yaş</label>
              <input
                type="number"
                inputMode="numeric"
                min="12"
                max="95"
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm font-semibold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-zinc-400">Boy (cm)</label>
              <input
                type="number"
                inputMode="numeric"
                min="120"
                max="230"
                required
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm font-semibold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-zinc-400">Güncel Kilo (kg)</label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="35"
                max="220"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm font-semibold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-zinc-400">Hedef Kilo (kg)</label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="35"
                max="220"
                required
                value={targetWeightKg}
                onChange={(e) => setTargetWeightKg(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm font-semibold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
          </div>

          {/* Goal */}
          <div className="space-y-1.5">
            <label className="text-[11px] text-zinc-400">Hedefin</label>
            <div className="grid grid-cols-3 gap-2">
              {GOAL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGoal(opt.id)}
                  className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                    goal === opt.id
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400'
                      : 'border-white/[0.07] bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Activity Level */}
          <div className="space-y-1.5">
            <label className="text-[11px] text-zinc-400">Aktivite Düzeyi</label>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityLevel)}
              className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm text-zinc-100 focus:border-emerald-500/60 focus:outline-none"
            >
              {ACTIVITY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} — {opt.desc}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Live Mifflin-St Jeor Preview */}
        <section className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
            Hesaplanan Günlük Hedeflerin (Mifflin-St Jeor)
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-zinc-950/70 p-3">
              <Flame className="h-4 w-4 text-emerald-400 shrink-0" />
              <div>
                <p className="text-lg font-bold text-zinc-100 tabular-nums">
                  {calculated.calorieTarget}
                </p>
                <p className="text-[11px] text-zinc-400">kcal / gün</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-zinc-950/70 p-3">
              <Utensils className="h-4 w-4 text-emerald-400 shrink-0" />
              <div>
                <p className="text-lg font-bold text-zinc-100 tabular-nums">
                  {calculated.proteinTarget}g
                </p>
                <p className="text-[11px] text-zinc-400">protein / gün</p>
              </div>
            </div>
          </div>
        </section>

        {/* Starting Template Choice */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Başlangıç Şablonu
          </p>

          <button
            type="button"
            onClick={() => setTemplateChoice('empty')}
            className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
              templateChoice === 'empty'
                ? 'border-emerald-500/50 bg-emerald-500/10'
                : 'border-white/[0.07] bg-zinc-950/60 hover:border-white/[0.14]'
            }`}
          >
            <div
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                templateChoice === 'empty'
                  ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                  : 'border-zinc-700 text-transparent'
              }`}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-100">Boş başla</p>
              <p className="text-xs text-zinc-400">
                Kendi antrenman programımı ve sık yediğim öğünlerimi kendim oluşturacağım.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTemplateChoice('pplpp')}
            className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
              templateChoice === 'pplpp'
                ? 'border-emerald-500/50 bg-emerald-500/10'
                : 'border-white/[0.07] bg-zinc-950/60 hover:border-white/[0.14]'
            }`}
          >
            <div
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                templateChoice === 'pplpp'
                  ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                  : 'border-zinc-700 text-transparent'
              }`}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-zinc-100">
                <Dumbbell className="h-3.5 w-3.5 text-emerald-400" />
                <span>Hazır 5 günlük PPLPP şablonuyla başla</span>
              </p>
              <p className="text-xs text-zinc-400">
                Push / Pull / Bacak / Push / Pull programı hazır gelsin (istediğin gibi düzenleyebilirsin).
              </p>
            </div>
          </button>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="h-12 w-full rounded-xl bg-emerald-500 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? 'Hazırlanıyor...' : 'Kurulumu Tamamla ve Başla'}
        </button>
      </form>
    </div>
  );
}
