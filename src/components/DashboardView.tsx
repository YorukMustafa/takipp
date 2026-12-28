import { useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  Droplets,
  Dumbbell,
  Eye,
  EyeOff,
  Flame,
  Scale,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { calculateStepBurnedKcal } from '../utils/calories';
import {
  calculateNoSugarStreak,
  formatTurkishDate,
  getMonthPrefix,
} from '../utils/date';
import { buildDailyMarkdownReport } from '../utils/markdown';
import { AnalyticsCard } from './AnalyticsCard';
import type { TabId } from './BottomNav';
import { CloudSyncCard } from './CloudSyncCard';
import { CustomHabitsCard } from './CustomHabitsCard';
import { ProgressRing } from './ProgressRing';
import { StepCounterModal } from './StepCounterModal';
import { WeeklyActivityStrip } from './WeeklyActivityStrip';

interface DashboardViewProps {
  onNavigate: (tab: TabId) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const {
    selectedDate,
    workoutSessions,
    nutritionDays,
    weightEntries,
    readingDays,
    stepDays,
    waterDays,
    customHabits,
    habitLogs,
    books,
    settings,
    toggleNoSugarJunk,
    addWater,
    exportBackup,
    importBackup,
  } = useTracker();

  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [stepModalOpen, setStepModalOpen] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todaysSessions = workoutSessions.filter((s) => s.date === selectedDate);
  const completedSets = todaysSessions.reduce(
    (sum, s) =>
      sum + s.exercises.reduce((eSum, ex) => eSum + ex.sets.filter((st) => st.completed).length, 0),
    0,
  );
  const totalSets = todaysSessions.reduce(
    (sum, s) => sum + s.exercises.reduce((eSum, ex) => eSum + ex.sets.length, 0),
    0,
  );
  const workoutDone = todaysSessions.some((s) => s.completed) || completedSets > 0;
  const workoutPct = totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : workoutDone ? 100 : 0;

  const nutritionLog = nutritionDays[selectedDate];
  const foodKcal = (nutritionLog?.entries ?? []).reduce((sum, e) => sum + e.kcal, 0);
  const totalProtein = (nutritionLog?.entries ?? []).reduce((sum, e) => sum + e.proteinGrams, 0);

  const noSugar = nutritionLog?.noSugarJunk ?? false;
  const noSugarStreak = calculateNoSugarStreak(nutritionDays, selectedDate);

  const latestWeight = weightEntries[0];
  const stepsToday = stepDays[selectedDate]?.steps ?? 0;
  const stepGoal = Math.max(500, settings.stepDailyGoal || 10000);
  const stepPct = Math.min(100, Math.round((stepsToday / stepGoal) * 100));
  const burnedStepKcal = calculateStepBurnedKcal(
    stepsToday,
    latestWeight?.weightKg ?? settings.weightStartKg,
  );
  const netKcal = Math.max(0, foodKcal - burnedStepKcal);
  const remainingKcal = settings.calorieTarget - netKcal;
  const remainingProtein = Math.max(0, settings.proteinTarget - totalProtein);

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

  const pagesReadToday = readingDays[selectedDate]?.pages ?? 0;
  const readingPct = Math.min(
    100,
    Math.round((pagesReadToday / Math.max(1, settings.readingDailyGoal)) * 100),
  );
  const monthPrefix = getMonthPrefix(selectedDate);
  const monthlyPagesTotal = Object.values(readingDays)
    .filter((r) => r.date.startsWith(monthPrefix))
    .reduce((sum, r) => sum + r.pages, 0);

  const activeBook = books.find((b) => b.isActive && b.status === 'reading');
  const waterMlToday = waterDays[selectedDate]?.ml ?? 0;
  const waterGoalMl = Math.max(500, settings.waterDailyGoalMl || 3000);
  const waterPct = Math.min(100, Math.round((waterMlToday / waterGoalMl) * 100));
  const completedHabitNames = customHabits
    .filter((h) => (habitLogs[selectedDate] ?? []).includes(h.id))
    .map((h) => h.name);

  const markdownReport = buildDailyMarkdownReport({
    date: selectedDate,
    workoutSessions: todaysSessions,
    nutritionLog,
    noSugarStreak,
    latestWeight,
    pagesReadToday,
    monthlyPagesTotal,
    stepsToday,
    waterMlToday,
    completedHabitNames,
    activeBook,
    settings,
  });

  async function handleCopyReport() {
    try {
      await navigator.clipboard.writeText(markdownReport);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = markdownReport;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function handleExport() {
    const json = await exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `takip-yedek-${selectedDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Yedek indirildi.');
    window.setTimeout(() => setBackupMessage(null), 2500);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importBackup(text);
      setBackupMessage('Yedek yüklendi.');
    } catch {
      setBackupMessage('Geçersiz yedek dosyası.');
    } finally {
      e.target.value = '';
      window.setTimeout(() => setBackupMessage(null), 3000);
    }
  }

  return (
    <div className="space-y-3.5">
      {/* Compact Header Row with Secondary Report Actions */}
      <div className="flex items-center justify-between gap-2 px-0.5 pt-0.5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Günlük Özet
          </p>
          <h2 className="text-base font-semibold tracking-tight text-zinc-100">
            {formatTurkishDate(selectedDate)}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            aria-label="Raporu önizle"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#121215] text-zinc-400 transition hover:border-white/[0.14] hover:text-zinc-200 active:scale-95"
          >
            {showPreview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleCopyReport}
            className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition active:scale-95 ${
              copied
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                : 'border-white/[0.08] bg-[#121215] text-zinc-300 hover:border-white/[0.14] hover:text-zinc-100'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Kopyalandı' : 'Rapor'}</span>
          </button>
        </div>
      </div>

      {showPreview && (
        <pre className="max-h-56 overflow-auto rounded-2xl border border-white/[0.07] bg-[#121215] p-3.5 text-xs leading-relaxed text-zinc-300 whitespace-pre-wrap">
          {markdownReport}
        </pre>
      )}

      {/* Compact Step Counter Pill Strip */}
      <button
        type="button"
        onClick={() => setStepModalOpen(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121215] px-4 py-3 text-left transition hover:border-emerald-500/35 active:scale-[0.99]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-base leading-none" aria-hidden="true">
            👟
          </span>
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-sm font-bold text-zinc-100">
                {stepsToday.toLocaleString('tr-TR')}
              </span>
              <span className="text-xs text-zinc-500">
                / {stepGoal.toLocaleString('tr-TR')} adım
              </span>
            </div>
            {burnedStepKcal > 0 && (
              <p className="text-[11px] font-medium text-emerald-400 tabular-nums">
                -{burnedStepKcal} kcal yakıldı (kaloriden düşüldü)
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="h-2 w-16 overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${stepPct}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-emerald-400 tabular-nums">%{stepPct}</span>
        </div>
      </button>

      {/* Weekly Activity Strip (Mon-Sun) */}
      <WeeklyActivityStrip />

      {/* Top Hero: Calorie & Protein Progress Rings */}
      <button
        type="button"
        onClick={() => onNavigate('nutrition')}
        className="w-full rounded-2xl border border-white/[0.07] bg-[#121215] p-4 text-left transition hover:border-white/[0.12] active:scale-[0.99]"
      >
        <div className="mb-3.5 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Beslenme Hedefleri
          </span>
          <span className="flex items-center gap-0.5 text-xs font-medium text-zinc-400">
            Detay <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Calorie Ring */}
          <div className="flex flex-col items-center">
            <ProgressRing
              value={netKcal}
              max={settings.calorieTarget}
              isWarning={remainingKcal < 0}
              centerLabel={String(netKcal)}
              centerSublabel={burnedStepKcal > 0 ? 'net kcal' : 'kcal'}
            />
            <div className="mt-2.5 text-center">
              <p className="text-xs font-semibold text-zinc-200">Kalori</p>
              <p
                className={`mt-0.5 text-[11px] font-medium tabular-nums ${
                  remainingKcal < 0 ? 'text-amber-400' : 'text-zinc-400'
                }`}
              >
                {remainingKcal >= 0
                  ? `${remainingKcal} kcal kaldı`
                  : `${Math.abs(remainingKcal)} kcal fazla`}
              </p>
              {burnedStepKcal > 0 && (
                <p className="mt-0.5 text-[10px] text-emerald-400/90 tabular-nums">
                  Yürüyüş: -{burnedStepKcal} kcal
                </p>
              )}
            </div>
          </div>

          {/* Protein Ring */}
          <div className="flex flex-col items-center">
            <ProgressRing
              value={totalProtein}
              max={settings.proteinTarget}
              centerLabel={`${totalProtein}g`}
              centerSublabel={`/ ${settings.proteinTarget}g`}
            />
            <div className="mt-2.5 text-center">
              <p className="text-xs font-semibold text-zinc-200">Protein</p>
              <p className="mt-0.5 text-[11px] font-medium text-zinc-400 tabular-nums">
                {remainingProtein === 0 ? 'Hedef tamamlandı' : `${remainingProtein}g kaldı`}
              </p>
            </div>
          </div>
        </div>
      </button>

      {/* Top Hero: Workout Status */}
      <button
        type="button"
        onClick={() => onNavigate('workout')}
        className="w-full rounded-2xl border border-white/[0.07] bg-[#121215] p-4 text-left transition hover:border-white/[0.12] active:scale-[0.99]"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                workoutDone
                  ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                  : 'border-white/[0.07] bg-zinc-900 text-zinc-400'
              }`}
            >
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Antrenman
              </p>
              <p
                className={`text-sm font-semibold ${
                  workoutDone ? 'text-emerald-400' : 'text-zinc-100'
                }`}
              >
                {workoutDone ? 'Tamamlandı' : 'Henüz yapılmadı'}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">
                {todaysSessions.length > 0
                  ? `${todaysSessions.map((s) => s.workoutDayName).join(', ')} · ${completedSets}/${totalSets} set`
                  : 'Seans başlatmak için dokun'}
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-600" />
        </div>

        {totalSets > 0 && (
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${workoutPct}%` }}
            />
          </div>
        )}
      </button>

      {/* No Sugar / Junk Food Habit Row */}
      <div className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#121215] p-4">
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
            <p className="text-sm font-semibold text-zinc-100">Şeker / Abur Cubur Yok</p>
            <p className="text-xs text-zinc-500">
              {noSugar ? 'Bugün temiz beslenildi' : 'Tamamlamak için işaretle'}
            </p>
          </div>
        </button>

        <div
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
            noSugarStreak > 0
              ? 'bg-emerald-500/12 text-emerald-400 ring-1 ring-emerald-500/25'
              : 'bg-zinc-900 text-zinc-500 ring-1 ring-white/[0.06]'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>{noSugarStreak} gün</span>
        </div>
      </div>

      {/* Water Quick Card */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 text-emerald-500" />
            <span className="text-xs font-medium text-zinc-400">Su Takibi</span>
            <span className="text-xs font-bold text-zinc-100 tabular-nums">
              {(waterMlToday / 1000).toFixed(2)} / {(waterGoalMl / 1000).toFixed(1)} L
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => addWater(selectedDate, 250)}
              className="rounded-lg border border-white/[0.08] bg-zinc-900 px-2 py-1 text-[11px] font-semibold text-emerald-400 tabular-nums transition hover:border-emerald-500/40 active:scale-95"
            >
              +250ml
            </button>
            <button
              type="button"
              onClick={() => addWater(selectedDate, 500)}
              className="rounded-lg border border-white/[0.08] bg-zinc-900 px-2 py-1 text-[11px] font-semibold text-emerald-400 tabular-nums transition hover:border-emerald-500/40 active:scale-95"
            >
              +500ml
            </button>
          </div>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800/90">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${waterPct}%` }}
          />
        </div>
      </section>

      {/* Custom Habits Card */}
      <CustomHabitsCard />

      {/* Weight & Reading Compact Cards */}
      <div className="grid grid-cols-1 gap-3.5">
        {/* Weight Card */}
        <button
          type="button"
          onClick={() => onNavigate('nutrition')}
          className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 text-left transition hover:border-white/[0.12] active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-zinc-400" />
              <span className="text-xs font-medium text-zinc-400">
                Kilo ({settings.weightStartKg} → {settings.weightGoalKg} kg)
              </span>
            </div>
            <span className="text-xs font-semibold text-emerald-400 tabular-nums">
              %{weightProgressPct}
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="text-2xl font-bold tracking-tight text-zinc-100 tabular-nums">
              {latestWeight ? `${latestWeight.weightKg.toFixed(1)} kg` : '—'}
            </p>
            <span className="text-xs text-zinc-500 tabular-nums">
              {latestWeight
                ? latestWeight.weightKg >= settings.weightGoalKg
                  ? 'Hedefe ulaşıldı'
                  : `Hedefe ${(settings.weightGoalKg - latestWeight.weightKg).toFixed(1)} kg`
                : 'Henüz kayıt yok'}
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${weightProgressPct}%` }}
            />
          </div>
        </button>

        {/* Reading Card */}
        <button
          type="button"
          onClick={() => onNavigate('reading')}
          className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 text-left transition hover:border-white/[0.12] active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-zinc-400" />
              <span className="text-xs font-medium text-zinc-400">Günlük Okuma</span>
            </div>
            <span className="text-xs text-zinc-500 tabular-nums">Aylık: {monthlyPagesTotal} syf</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-bold tracking-tight text-zinc-100">
                {pagesReadToday}
              </span>
              <span className="text-xs text-zinc-500">/ {settings.readingDailyGoal} sayfa</span>
            </div>
            {pagesReadToday >= settings.readingDailyGoal && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Hedef Tamam
              </span>
            )}
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${readingPct}%` }}
            />
          </div>
          {activeBook && (
            <p className="mt-2.5 truncate text-xs text-zinc-400 tabular-nums">
              Aktif kitap: <span className="font-medium text-zinc-200">{activeBook.title}</span> ·{' '}
              {activeBook.currentPage}/{activeBook.totalPages} syf (%
              {Math.min(
                100,
                Math.round((activeBook.currentPage / Math.max(1, activeBook.totalPages)) * 100),
              )}
              )
            </p>
          )}
        </button>
      </div>

      {/* Weekly Analysis & Monthly Heatmap */}
      <AnalyticsCard />

      {/* Cloud Sync / Account Card */}
      <CloudSyncCard />

      {/* Subtle Local Backup Footer */}
      <section className="rounded-2xl border border-white/[0.05] bg-[#121215]/70 px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <ShieldCheck className="h-4 w-4 text-zinc-600" />
            <span>Yerel depolama</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 active:scale-95"
            >
              <Download className="h-3 w-3" />
              <span>Yedek Al</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 active:scale-95"
            >
              <Upload className="h-3 w-3" />
              <span>Yükle</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>
        {backupMessage && (
          <p className="mt-2 text-xs font-medium text-emerald-400">{backupMessage}</p>
        )}
      </section>
      {/* Step Counter Modal */}
      <StepCounterModal open={stepModalOpen} onClose={() => setStepModalOpen(false)} />
    </div>
  );
}
