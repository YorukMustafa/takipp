import { useState } from 'react';
import { Camera, Check, Loader2, Sparkles, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../data/supabaseClient';

export interface MealEstimateResult {
  name: string;
  calories: number;
  protein: number;
  confidence?: string;
  note?: string;
}

interface MealPhotoModalProps {
  open: boolean;
  previewUrl: string | null;
  analyzing: boolean;
  estimate: MealEstimateResult | null;
  error: string | null;
  onClose: () => void;
  onConfirm: (entry: { name: string; kcal: number; proteinGrams: number }) => Promise<void>;
}

export async function compressImageToBase64(file: File): Promise<{
  base64: string;
  previewUrl: string;
  mimeType: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Fotoğraf okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Geçersiz görsel dosyası.'));
      img.onload = () => {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Görsel işlenemedi.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1] ?? '';
        resolve({ base64, previewUrl: dataUrl, mimeType: 'image/jpeg' });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function analyzeMealImage(
  imageBase64: string,
  mimeType: string,
): Promise<{ data?: MealEstimateResult; error?: string }> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (!isSupabaseConfigured || !supabase || !supabaseUrl || !supabaseAnonKey) {
    return {
      error:
        'Yapay zeka analizi için Supabase bağlantısı gerekli. Değerleri aşağıdan manuel girip ekleyebilirsin.',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 18000);

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      apikey: supabaseAnonKey,
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${supabaseUrl}/functions/v1/analyze-meal`, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({ imageBase64, mimeType }),
    });

    const data = (await res.json().catch(() => null)) as
      | (MealEstimateResult & { error?: string })
      | null;

    if (!res.ok || !data || data.error) {
      return {
        error:
          data?.error ||
          'Fotoğraf analiz edilemedi (GEMINI_API_KEY tanımlı olmayabilir). Değerleri aşağıdan elle girip ekleyebilirsin.',
      };
    }

    return {
      data: {
        name: String(data.name || 'Öğün'),
        calories: Math.max(0, Math.round(Number(data.calories) || 0)),
        protein: Math.max(0, Math.round(Number(data.protein) || 0)),
        confidence: data.confidence,
        note: data.note,
      },
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      error: isAbort
        ? 'İstek zaman aşımına uğradı (18 sn). Tekrar dene veya değerleri aşağıdan elle gir.'
        : 'Analiz servisine ulaşılamadı. Değerleri aşağıdan elle girip ekleyebilirsin.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function MealPhotoModal({
  open,
  previewUrl,
  analyzing,
  estimate,
  error,
  onClose,
  onConfirm,
}: MealPhotoModalProps) {
  const [name, setName] = useState(estimate?.name ?? '');
  const [kcal, setKcal] = useState(estimate ? String(estimate.calories) : '');
  const [protein, setProtein] = useState(estimate ? String(estimate.protein) : '');
  const [saving, setSaving] = useState(false);

  // Sync draft fields when estimate arrives
  const [lastSyncedEstimate, setLastSyncedEstimate] = useState<MealEstimateResult | null>(null);
  if (estimate && estimate !== lastSyncedEstimate) {
    setLastSyncedEstimate(estimate);
    setName(estimate.name);
    setKcal(String(estimate.calories));
    setProtein(String(estimate.protein));
  }

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onConfirm({
        name: name.trim() || 'Öğün',
        kcal: Math.max(0, Math.round(Number(kcal) || 0)),
        proteinGrams: Math.max(0, Math.round(Number(protein) || 0)),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#121215] p-5 pb-7 shadow-2xl sm:rounded-3xl sm:pb-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Camera className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-100">Fotoğraftan Hesapla</h3>
              <p className="text-[11px] text-zinc-500">Kalori ve proteini kontrol edip onayla</p>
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

        {previewUrl && (
          <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-zinc-950">
            <img
              src={previewUrl}
              alt="Öğün önizleme"
              className="max-h-52 w-full object-cover"
            />
          </div>
        )}

        {analyzing ? (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-white/[0.06] bg-zinc-950/70 py-8 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
            <p className="text-xs font-medium text-zinc-300">Öğün analiz ediliyor...</p>
            <p className="text-[11px] text-zinc-500">Kalori ve protein tahmini hesaplanıyor</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
                {error}
              </div>
            )}

            {estimate && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] p-3 text-xs">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-emerald-300">AI Tahmini Hazır</span>
                    {estimate.confidence && (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-400">
                        Güven: {estimate.confidence}
                      </span>
                    )}
                  </div>
                  {estimate.note && <p className="text-zinc-400">{estimate.note}</p>}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[11px] text-zinc-400">Öğün / Yiyecek Adı</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: Izgara Tavuk & Pilav"
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400">Kalori (kcal)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={kcal}
                  onChange={(e) => setKcal(e.target.value)}
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm font-semibold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400">Protein (g)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3 text-sm font-semibold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>{saving ? 'Ekleniyor...' : 'Onayla ve Bugüne Ekle'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
