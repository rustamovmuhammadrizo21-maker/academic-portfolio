// Supabase Edge Function: O'zbekcha → inglizcha tarjima (Google Gemini orqali).
// Faqat admin (public.admins jadvalidagi foydalanuvchi) chaqira oladi.
// Kalit: Supabase → Edge Functions → Secrets → GEMINI_API_KEY (kodda saqlanmaydi).

import { createClient } from 'jsr:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const MAX_ITEMS = 40;
const MAX_TOTAL_CHARS = 24000;

// Birinchisi ishlamasa (yo'q bo'lsa yoki limit tugasa) keyingisi sinab ko'riladi.
const DEFAULT_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
  'gemini-3.5-flash',
];

const SYSTEM_PROMPT = `You are a professional Uzbek-to-English translator for a student's academic portfolio website
(biography, education, olympiad achievements, certificates, projects, skills, interests).

Rules:
- Translate each input string from Uzbek (Latin script) into natural, polished, concise English suitable for university admissions.
- Silently fix obvious Uzbek typos before translating.
- Keep personal names, organisation acronyms, numbers, scores (e.g. IELTS 7.5), dates, URLs and @handles unchanged.
- Preserve paragraph breaks ("\\n\\n") and line breaks exactly.
- Short labels stay short (Title Case for headings and names). Skill levels: "Boshlang'ich"→"Beginner", "O'rta"→"Intermediate",
  "Yaxshi"→"Upper-Intermediate", "Yuqori"→"Advanced", "Ona tili"→"Native". Places: "Birinchi o'rin"→"First Place".
- Do not add explanations, quotes or notes.
Return ONLY a JSON array of strings, the same length and order as the input array.`;

async function callGemini(apiKey: string, model: string, texts: string[]): Promise<string[]> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(texts) }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    }
  );
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw Object.assign(new Error(`Gemini ${model}: HTTP ${res.status}`), { status: res.status, detail });
  }
  const data = await res.json();
  const raw: string =
    data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed) || parsed.length !== texts.length || parsed.some((x) => typeof x !== 'string')) {
    throw new Error(`Gemini ${model}: kutilmagan javob formati`);
  }
  return parsed as string[];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  // 1) Kim chaqiryapti? Faqat tizimga kirgan admin.
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'unauthorized' }, 401);

  const url = Deno.env.get('SUPABASE_URL')!;
  let publishable = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '{}');
    if (keys?.default) publishable = keys.default;
  } catch {
    // eski kalit ishlatiladi
  }
  const supabase = createClient(url, publishable, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });

  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData?.user) return json({ error: 'unauthorized' }, 401);

  const { data: adminRow } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', userData.user.id)
    .maybeSingle();
  if (!adminRow) return json({ error: 'forbidden' }, 403);

  // 2) So'rovni tekshirish
  let texts: string[];
  try {
    const body = await req.json();
    texts = body?.texts;
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  if (!Array.isArray(texts) || texts.length === 0 || texts.some((t) => typeof t !== 'string')) {
    return json({ error: 'bad_request' }, 400);
  }
  if (texts.length > MAX_ITEMS || texts.join('').length > MAX_TOTAL_CHARS) {
    return json({ error: 'too_large' }, 413);
  }

  // 3) Tarjima
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) return json({ error: 'no_key' }, 503);

  const configured = Deno.env.get('GEMINI_MODEL');
  const models = configured ? [configured, ...DEFAULT_MODELS.filter((m) => m !== configured)] : DEFAULT_MODELS;

  const errors: string[] = [];
  for (const model of models) {
    try {
      const translations = await callGemini(apiKey, model, texts);
      return json({ translations, provider: 'gemini', model });
    } catch (err) {
      const e = err as Error & { status?: number; detail?: string };
      errors.push(`${e.message}${e.detail ? ` — ${e.detail}` : ''}`);
      // Kalit noto'g'ri bo'lsa, boshqa modelni sinash foydasiz
      if (e.status === 400 && /API_KEY_INVALID|API key not valid/i.test(e.detail ?? '')) {
        return json({ error: 'invalid_key' }, 502);
      }
      if (e.status === 401 || e.status === 403) return json({ error: 'key_rejected', details: errors }, 502);
    }
  }
  console.error('translate failed', errors);
  return json({ error: 'all_models_failed', details: errors }, 502);
});
