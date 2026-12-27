import { useState } from 'react';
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
    syncStatus,
    lastSyncedAt,
    syncError,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    syncNow,
  } = useTracker();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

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

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || password.length < 6) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      if (mode === 'login') {
        const err = await signInWithEmail(email.trim(), password);
        if (err) setFeedback(err);
        else {
          setEmail('');
          setPassword('');
        }
      } else {
        const res = await signUpWithEmail(email.trim(), password);
        if (res.error) setFeedback(res.error);
        else if (res.needsEmailConfirm) {
          setFeedback('Kayıt başarılı! E-posta onay linkine tıklayıp giriş yapabilirsin.');
        } else {
          setEmail('');
          setPassword('');
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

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
            Eşitleme / Hesap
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
          Bulut eşitleme aktif değil. Supabase bağlantısı için <code className="text-zinc-300">.env</code> veya GitHub Secrets üzerinden <code className="text-zinc-300">VITE_SUPABASE_URL</code> ve <code className="text-zinc-300">VITE_SUPABASE_ANON_KEY</code> ekle.
        </p>
      ) : syncUserEmail ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-200">{syncUserEmail}</p>
              <p className="text-[11px] text-zinc-500 tabular-nums">
                Son eşitleme: {formatSyncTime(lastSyncedAt)}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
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
                title="Çıkış Yap"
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
        <form onSubmit={handleAuthSubmit} className="space-y-2.5">
          <p className="text-xs text-zinc-400">
            Telefon ve bilgisayar arasında otomatik eşitleme için giriş yap.
          </p>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-posta adresin"
            className="w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifre (en az 6 karakter)"
            className="w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setMode((m) => (m === 'login' ? 'register' : 'login'));
                setFeedback(null);
              }}
              className="text-xs font-medium text-zinc-400 underline-offset-2 hover:text-zinc-200 hover:underline"
            >
              {mode === 'login' ? 'Hesabın yok mu? Kayıt ol' : 'Hesabın var mı? Giriş yap'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95 disabled:opacity-50"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>
                {submitting
                  ? 'Bekleniyor...'
                  : mode === 'login'
                    ? 'Giriş Yap'
                    : 'Kayıt Ol'}
              </span>
            </button>
          </div>
          {feedback && <p className="text-xs text-emerald-400">{feedback}</p>}
        </form>
      )}
    </section>
  );
}
