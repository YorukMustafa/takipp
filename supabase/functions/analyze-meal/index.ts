import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface AnalyzeRequest {
  imageBase64?: string;
  mimeType?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error:
            'Sunucuda GEMINI_API_KEY tanımlı değil. Supabase → Edge Functions → Secrets kısmına ücretsiz Gemini API anahtarını ekle.',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const body = (await req.json()) as AnalyzeRequest;
    if (!body.imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Görsel verisi (imageBase64) eksik.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const mimeType = body.mimeType || 'image/jpeg';
    const prompt = `Bu yemek fotoğrafını incele ve tahmini besin değerlerini Türkçe olarak SADECE geçerli JSON formatında döndür.
JSON şeması:
{
  "name": "Kısa Türkçe yemek adı (örn: Izgara Tavuk ve Pilav)",
  "calories": 550,
  "protein": 42,
  "confidence": "yüksek | orta | düşük",
  "note": "Porsiyon tahmini hakkında tek cümlelik kısa Türkçe not"
}`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    let geminiRes: Response;
    try {
      geminiRes = await fetch(geminiUrl, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType,
                    data: body.imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return new Response(
        JSON.stringify({ error: `Gemini API hatası (${geminiRes.status})`, details: errText }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const geminiJson = await geminiRes.json();
    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const parsed = JSON.parse(rawText);

    const result = {
      name: String(parsed.name || 'Öğün'),
      calories: Math.max(0, Math.round(Number(parsed.calories) || 0)),
      protein: Math.max(0, Math.round(Number(parsed.protein) || 0)),
      confidence: String(parsed.confidence || 'orta'),
      note: String(parsed.note || ''),
    };

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return new Response(
      JSON.stringify({
        error: isAbort
          ? 'Analiz zaman aşımına uğradı. Tekrar dene veya değerleri elle gir.'
          : err instanceof Error
            ? err.message
            : 'Beklenmeyen bir hata oluştu.',
      }),
      { status: isAbort ? 504 : 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
