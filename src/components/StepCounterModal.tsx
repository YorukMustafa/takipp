import { useEffect, useRef, useState } from 'react';
import { Activity, Flame, Footprints, Minus, Pencil, Plus, X } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { calculateStepBurnedKcal, estimateWalkingKm } from '../utils/calories';

interface StepCounterModalProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_INCREMENTS = [500, 1000, 2500] as const;

export function StepCounterModal({ open, onClose }: StepCounterModalProps) {
  const { selectedDate, stepDays, weightEntries, settings, setSteps, addSteps, updateSettings } =
    useTracker();

  const currentSteps = stepDays[selectedDate]?.steps ?? 0;
  const goal = Math.max(500, settings.stepDailyGoal || 10000);
  const pct = Math.min(100, Math.round((currentSteps / goal) * 100));
  const burnedKcal = calculateStepBurnedKcal(
    currentSteps,
    weightEntries[0]?.weightKg ?? settings.weightStartKg,
  );
  const km = estimateWalkingKm(currentSteps, settings.heightCm ?? 175);

  const [manualInput, setManualInput] = useState(String(currentSteps));
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(goal));

  // Optional DeviceMotionEvent walking sensor mode
  const [sensorActive, setSensorActive] = useState(false);
  const [sensorMessage, setSensorMessage] = useState<string | null>(null);
  const lastStepTimestampRef = useRef(0);
  const lastMagnitudeRef = useRef<number | null>(null);

  useEffect(() => {
    setManualInput(String(stepDays[selectedDate]?.steps ?? 0));
  }, [selectedDate, stepDays]);

  useEffect(() => {
    if (!open && sensorActive) {
      setSensorActive(false);
    }
  }, [open, sensorActive]);

  useEffect(() => {
    if (!sensorActive) return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity ?? event.acceleration;
      if (!acc) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      if (lastMagnitudeRef.current !== null) {
        const delta = Math.abs(magnitude - lastMagnitudeRef.current);
        const now = Date.now();
        // Simple peak detection with 360ms cooldown
        if (delta > 2.2 && now - lastStepTimestampRef.current > 360) {
          lastStepTimestampRef.current = now;
          void addSteps(selectedDate, 1);
        }
      }
      lastMagnitudeRef.current = magnitude;
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      lastMagnitudeRef.current = null;
    };
  }, [sensorActive, selectedDate, addSteps]);

  if (!open) return null;

  async function toggleSensorMode() {
    setSensorMessage(null);
    if (sensorActive) {
      setSensorActive(false);
      return;
    }

    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setSensorMessage('Bu cihaz hareket sensörünü desteklemiyor.');
      return;
    }

    const dm = DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof dm.requestPermission === 'function') {
      try {
        const permission = await dm.requestPermission();
        if (permission !== 'granted') {
          setSensorMessage('Hareket sensörü izni verilmedi.');
          return;
        }
      } catch {
        setSensorMessage('Sensör izni alınamadı. Safari ayarlarını kontrol et.');
        return;
      }
    }

    setSensorActive(true);
  }

  async function handleSaveGoal(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Math.max(500, Math.min(100000, Math.round(Number(goalDraft) || 10000)));
    await updateSettings({ stepDailyGoal: parsed });
    setEditingGoal(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-white/[0.08] bg-[#121215] p-5 pb-7 shadow-2xl sm:rounded-3xl sm:pb-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Footprints className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-100">Adım Sayar</h3>
              <p className="text-[11px] text-zinc-500">Günlük adım takibi</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-zinc-400 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress Box */}
        <div className="rounded-2xl border border-white/[0.06] bg-zinc-950/70 p-4 space-y-2.5">
          <div className="flex items-baseline justify-between tabular-nums">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight text-zinc-100">
                {currentSteps.toLocaleString('tr-TR')}
              </span>
              <span className="text-xs text-zinc-500">/ {goal.toLocaleString('tr-TR')}</span>
            </div>
            {!editingGoal && (
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(goal));
                  setEditingGoal(true);
                }}
                className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              >
                <Pencil className="h-3 w-3" />
                <span>Hedef</span>
              </button>
            )}
          </div>

          {editingGoal && (
            <form onSubmit={handleSaveGoal} className="flex items-center gap-2 pt-1">
              <input
                type="number"
                inputMode="numeric"
                min="500"
                step="500"
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                autoFocus
                className="h-9 flex-1 rounded-lg border border-emerald-500/50 bg-zinc-900 px-3 text-sm text-zinc-100 focus:outline-none"
              />
              <button
                type="submit"
                className="h-9 rounded-lg bg-emerald-500 px-3 text-xs font-semibold text-zinc-950"
              >
                Kaydet
              </button>
              <button
                type="button"
                onClick={() => setEditingGoal(false)}
                className="h-9 rounded-lg bg-zinc-800 px-2.5 text-xs font-medium text-zinc-300"
              >
                İptal
              </button>
            </form>
          )}

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-0.5 text-xs tabular-nums">
            <span className="flex items-center gap-1 font-semibold text-emerald-400">
              <Flame className="h-3.5 w-3.5" />-{burnedKcal} kcal (kaloriden düşülür)
            </span>
            <span className="text-zinc-500">~{km} km</span>
          </div>
        </div>

        {/* Quick Increment Buttons */}
        <div className="grid grid-cols-3 gap-2">
          {QUICK_INCREMENTS.map((inc) => (
            <button
              key={inc}
              type="button"
              onClick={() => addSteps(selectedDate, inc)}
              className="rounded-xl border border-white/[0.08] bg-zinc-900 py-2.5 text-sm font-semibold text-emerald-400 tabular-nums transition hover:border-emerald-500/40 hover:bg-emerald-500/10 active:scale-95"
            >
              +{inc.toLocaleString('tr-TR')}
            </button>
          ))}
        </div>

        {/* Manual Input */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => addSteps(selectedDate, -500)}
            disabled={currentSteps === 0}
            aria-label="500 adım azalt"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-zinc-950 text-zinc-300 hover:bg-zinc-900 active:scale-95 disabled:opacity-30"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            value={manualInput}
            onChange={(e) => {
              const raw = e.target.value;
              setManualInput(raw);
              if (raw === '') {
                void setSteps(selectedDate, 0);
              } else {
                const parsed = Number(raw);
                if (Number.isFinite(parsed) && parsed >= 0) {
                  void setSteps(selectedDate, parsed);
                }
              }
            }}
            aria-label="Manuel adım sayısı"
            className="h-11 flex-1 rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-center text-base font-bold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => addSteps(selectedDate, 500)}
            aria-label="500 adım ekle"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-zinc-950 text-zinc-300 hover:bg-zinc-900 active:scale-95"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Optional Walking Sensor Mode */}
        <div className="rounded-xl border border-white/[0.07] bg-zinc-950/60 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity
                className={`h-4 w-4 ${sensorActive ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'}`}
              />
              <div>
                <p className="text-xs font-semibold text-zinc-200">Yürüyüş Modu (Sensör)</p>
                <p className="text-[11px] text-zinc-500">Ekran açıkken çalışır</p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleSensorMode}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                sensorActive
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'border border-white/[0.08] bg-zinc-900 text-zinc-300 hover:border-emerald-500/40'
              }`}
            >
              {sensorActive ? 'Durdur' : 'Başlat'}
            </button>
          </div>
          {sensorMessage && <p className="text-xs text-amber-400">{sensorMessage}</p>}
        </div>
      </div>
    </div>
  );
}
