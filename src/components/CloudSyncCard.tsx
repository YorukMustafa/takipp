import { Cloud, CloudOff, LogIn, LogOut, RefreshCw } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';

function formatSyncTime(iso: string | null): string {
  if (!iso) return 'Henüz eşitlenmedi';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function CloudSyncCard() {
  const {
    syncConfigured,
    syncUserEmail,
    syncUserName,
    syncStatus,
    lastSyncedAt,
    syncError,
    exitGuestMode,
    signOut,
    syncNow,
  } = useTracker();

  const statusBadge = (() => {
    switch (syncStatus) {
      case 'syncing':
        return {
          label: 'Kaydediliyor...',
          className: 'bg-emerald-500/12 text-emerald-400 ring-emerald-500/25',
        };
      case 'synced':
        return {
          label: 'Eşitlendi',
          className: 'bg-emerald-500/12 text-emerald-400 ring-emerald-500/25',
        };
      case 'offline':
        return {
          label: 'Çevrimdışı',
          className: 'bg-amber-500/12 text-amber-400 ring-amber-500/25',
        };
      case 'error':
        return {
          label: 'Hata',
          className: 'bg-rose-500/12 text-rose-400 ring-rose-500/25',
        };
      default:
        return {
          label: syncUserEmail ? 'Hazır' : 'Yerel',
          className: 'bg-zinc-900 text-zinc-400 ring-white/[0.06]',
        };
    }
  })();

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {syncStatus === 'offline' ? (
            <CloudOff className="h-4 w-4 text-zinc-400" />
          ) : (
            <Cloud className="h-4 w-4 text-emerald-500" />
          )}
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
            Hesap & Eşitleme
          </h3>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${statusBadge.className}`}
        >
          {statusBadge.label}
        </span>
      </div>

      {!syncConfigured ? (
        <p className="text-xs leading-relaxed text-zinc-500">
          Bulut eşitleme aktif değil.
        </p>
      ) : syncUserEmail ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-100">
                {syncUserName || syncUserEmail}
              </p>
              <p className="truncate text-[11px] text-zinc-500">
                {syncUserEmail} · Son: {formatSyncTime(lastSyncedAt)}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => syncNow()}
                disabled={syncStatus === 'syncing'}
                title="Şimdi Eşitle"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-zinc-900 text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-400 active:scale-95 disabled:opacity-40"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                />
              </button>
              <button
                type="button"
                onClick={() => signOut()}
                title="Çıkış Yap / Hesap Değiştir"
                className="flex h-8 items-center gap-1 rounded-lg border border-white/[0.08] bg-zinc-900 px-2.5 text-xs font-medium text-zinc-300 transition hover:border-rose-500/30 hover:text-rose-400 active:scale-95"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Çıkış</span>
              </button>
            </div>
          </div>
          {syncError && <p className="text-xs text-rose-400">{syncError}</p>}
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-zinc-950/60 px-3 py-2.5">
          <p className="text-xs text-zinc-400">
            Şu an sadece bu cihazda kullanıyorsun.
          </p>
          <button
            type="button"
            onClick={exitGuestMode}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Giriş Yap</span>
          </button>
        </div>
      )}
    </section>
  );
}
