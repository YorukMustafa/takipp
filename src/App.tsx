import { useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { BottomNav, type TabId } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { DateHeader } from './components/DateHeader';
import { NutritionView } from './components/NutritionView';
import { OnboardingWizard } from './components/OnboardingWizard';
import { ReadingView } from './components/ReadingView';
import { WorkoutView } from './components/WorkoutView';
import { TrackerProvider, useTracker } from './context/TrackerContext';

function AppShell() {
  const {
    authReady,
    loading,
    passwordRecoveryMode,
    needsOnboarding,
    syncConfigured,
    syncUserEmail,
    guestMode,
  } = useTracker();
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');

  if (!authReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#09090b] text-sm text-zinc-500">
        Yükleniyor...
      </div>
    );
  }

  if (passwordRecoveryMode) {
    return <AuthScreen />;
  }

  if (syncConfigured && !syncUserEmail && !guestMode) {
    return <AuthScreen />;
  }

  if (needsOnboarding) {
    return <OnboardingWizard />;
  }

  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-100">
      <DateHeader />
      <main className="mx-auto max-w-lg px-4 pt-4 pb-28">
        {loading ? (
          <div className="flex h-60 items-center justify-center text-sm text-zinc-500">
            Yükleniyor...
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && <DashboardView onNavigate={setActiveTab} />}
            {activeTab === 'workout' && <WorkoutView />}
            {activeTab === 'nutrition' && <NutritionView />}
            {activeTab === 'reading' && <ReadingView />}
          </>
        )}
      </main>
      <BottomNav activeTab={activeTab} onSelect={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <TrackerProvider>
      <AppShell />
    </TrackerProvider>
  );
}
