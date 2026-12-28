import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) return 'E-posta veya şifre hatalı.';
  if (lower.includes('user already registered')) return 'Bu e-posta adresi zaten kayıtlı.';
  if (lower.includes('email not confirmed')) {
    return 'E-posta adresin henüz onaylanmadı. Gelen kutunu kontrol et.';
  }
  if (lower.includes('password should be at least')) return 'Şifre en az 6 karakter olmalı.';
  if (lower.includes('new password should be different')) {
    return 'Yeni şifre eski şifrenden farklı olmalı.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.';
  }
  return message;
}

export function AuthScreen() {
  const {
    passwordRecoveryMode,
    signInWithEmail,
    signUpWithEmail,
    resetPasswordForEmail,
    updatePassword,
    cancelPasswordRecovery,
    enterGuestMode,
  } = useTracker();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handlePasswordRecoverySubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (newPassword.length < 6) {
      setError('Yeni şifre en az 6 karakter olmalı.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Şifreler birbiriyle eşleşmiyor.');
      return;
    }

    setSubmitting(true);
    try {
      const err = await updatePassword(newPassword);
      if (err) {
        setError(translateAuthError(err));
      } else {
        setInfo('Şifren başarıyla güncellendi! Uygulamaya yönlendiriliyorsun...');
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Lütfen kayıtlı e-posta adresini gir.');
        return;
      }
      setSubmitting(true);
      try {
        const err = await resetPasswordForEmail(email.trim());
        if (err) {
          setError(translateAuthError(err));
        } else {
          setInfo(
            'Şifre sıfırlama bağlantısı e-posta adresine gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et.',
          );
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || password.length < 6) {
      setError('Geçerli bir e-posta ve en az 6 karakterli şifre gir.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const err = await signInWithEmail(email.trim(), password);
        if (err) setError(translateAuthError(err));
      } else {
        const res = await signUpWithEmail(email.trim(), password, displayName.trim());
        if (res.error) {
          setError(translateAuthError(res.error));
        } else if (res.needsEmailConfirm) {
          setInfo(
            'Hesabın oluşturuldu! E-posta kutuna gelen onay linkine tıkladıktan sonra giriş yapabilirsin.',
          );
          setMode('login');
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Dedicated PASSWORD_RECOVERY view when returning from reset link
  if (passwordRecoveryMode) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#09090b] px-5 py-10 text-zinc-100">
        <div className="w-full max-w-sm space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/35">
              <KeyRound className="h-6 w-6 text-emerald-400" />
            </div>
            <h1 className="mt-4 text-xl font-bold tracking-tight text-zinc-100">
              Yeni Şifre Belirle
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Hesabın için yeni bir şifre belirleyerek devam edebilirsin.
            </p>
          </div>

          <form
            onSubmit={handlePasswordRecoverySubmit}
            className="rounded-3xl border border-white/[0.08] bg-[#121215] p-5 shadow-2xl shadow-black/40 space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Yeni Şifre
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  autoComplete="new-password"
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-zinc-950 pr-3.5 pl-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Yeni Şifre (Tekrar)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Şifreyi tekrar gir"
                  autoComplete="new-password"
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-zinc-950 pr-3.5 pl-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}
            {info && (
              <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{submitting ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}</span>
            </button>

            <button
              type="button"
              onClick={cancelPasswordRecovery}
              className="w-full text-center text-xs font-medium text-zinc-500 transition hover:text-zinc-300"
            >
              Vazgeç
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#09090b] px-5 py-10 text-zinc-100">
      <div className="w-full max-w-sm space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/35 shadow-lg shadow-emerald-500/10">
            <span className="text-2xl font-black tracking-tight text-emerald-400">T</span>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-100">TAKİP</h1>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            Kişisel antrenman, beslenme, kilo ve okuma takibi. Herkesin kendi özel hesabı.
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#121215] p-5 shadow-2xl shadow-black/40 space-y-5">
          {mode === 'forgot' ? (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setInfo(null);
                }}
                className="flex items-center gap-1 text-xs font-medium text-zinc-400 transition hover:text-zinc-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Giriş ekranına dön</span>
              </button>
              <span className="text-xs font-semibold text-emerald-400">Şifre Sıfırla</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 rounded-xl border border-white/[0.06] bg-zinc-950 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setInfo(null);
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === 'login'
                    ? 'bg-emerald-500 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setInfo(null);
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === 'register'
                    ? 'bg-emerald-500 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Hesap Oluştur
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  Adın
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Örn: Mustafa"
                    autoComplete="name"
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-zinc-950 pr-3.5 pl-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                E-posta
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@mail.com"
                  autoComplete="email"
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-zinc-950 pr-3.5 pl-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    Şifre
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError(null);
                        setInfo(null);
                      }}
                      className="text-[11px] font-medium text-emerald-400 transition hover:text-emerald-300"
                    >
                      Şifremi Unuttum
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="En az 6 karakter"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-zinc-950 pr-3.5 pl-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}
            {info && (
              <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
            >
              {mode === 'forgot' ? (
                <KeyRound className="h-4 w-4" />
              ) : mode === 'login' ? (
                <LogIn className="h-4 w-4" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? 'İşleniyor...'
                  : mode === 'forgot'
                    ? 'Sıfırlama Bağlantısı Gönder'
                    : mode === 'login'
                      ? 'Giriş Yap'
                      : 'Hesap Oluştur'}
              </span>
            </button>
          </form>

          <div className="flex items-center gap-2 border-t border-white/[0.06] pt-3.5 text-[11px] text-zinc-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500/80" />
            <span>
              Her kullanıcının verisi kendi hesabında özel olarak saklanır ve tüm cihazlarında
              otomatik eşitlenir.
            </span>
          </div>
        </div>

        {/* Optional local-only fallback */}
        <div className="text-center">
          <button
            type="button"
            onClick={enterGuestMode}
            className="text-xs font-medium text-zinc-500 transition hover:text-zinc-300"
          >
            Hesapsız devam et (sadece bu cihazda)
          </button>
        </div>
      </div>
    </div>
  );
}
