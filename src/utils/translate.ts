/**
 * O'zbekcha → inglizcha avtomatik tarjima (admin panel uchun).
 *
 * - Bepul MyMemory API ishlatiladi (kalit shart emas, kuniga taxminan 5000 belgi).
 * - Portfolioda ko'p uchraydigan qisqa atamalar uchun tayyor lug'at bor
 *   (bitta-ikki so'zli matnlarni bepul xizmatlar ko'pincha noto'g'ri tarjima qiladi).
 * - Uzun matn paragraf va gaplarga bo'linib, qismlab tarjima qilinadi.
 */

import type { LocalizedText } from '../types/i18n';
import { supabase } from '../lib/supabase';

/* ------------------------------------------------------------------ */
/*  1-usul: Gemini AI (Supabase Edge Function "translate" orqali)       */
/* ------------------------------------------------------------------ */

export type TranslationProvider = 'gemini' | 'mymemory' | 'glossary';
/** Oxirgi tarjimani qaysi xizmat bajargani (admin panelda ko'rsatish uchun). */
export let lastProvider: TranslationProvider | null = null;

let geminiPausedUntil = 0;
const GEMINI_MAX_ITEMS = 40;
const GEMINI_MAX_CHARS = 20000;

async function translateViaGemini(texts: string[]): Promise<string[] | null> {
  if (!supabase || Date.now() < geminiPausedUntil || texts.length === 0) return null;
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return null;
  try {
    const { data, error } = await supabase.functions.invoke('translate', { body: { texts } });
    if (error) {
      let code = '';
      try {
        const ctx = (error as { context?: Response }).context;
        code = ctx ? ((await ctx.clone().json()) as { error?: string }).error ?? '' : '';
      } catch {
        // javob JSON emas
      }
      // Kalit qo'yilmagan / noto'g'ri bo'lsa — 10 daqiqa bepul xizmatdan foydalanamiz
      geminiPausedUntil = Date.now() + (code === 'no_key' || code === 'invalid_key' ? 10 : 1) * 60_000;
      console.warn('[translate] Gemini ishlamadi, bepul xizmatga o‘tildi:', code || error.message);
      return null;
    }
    const out = (data as { translations?: unknown })?.translations;
    if (!Array.isArray(out) || out.length !== texts.length) return null;
    return out.map((x) => String(x));
  } catch (err) {
    geminiPausedUntil = Date.now() + 60_000;
    console.warn('[translate] Gemini xatosi:', err);
    return null;
  }
}

/** Matnlarni Gemini'ga 40 tadan / 20 000 belgidan oshmaydigan guruhlarda yuboradi. */
async function geminiBatches(texts: string[]): Promise<(string | null)[]> {
  const result: (string | null)[] = new Array(texts.length).fill(null);
  let start = 0;
  while (start < texts.length) {
    let end = start;
    let chars = 0;
    while (end < texts.length && end - start < GEMINI_MAX_ITEMS && chars + texts[end].length <= GEMINI_MAX_CHARS) {
      chars += texts[end].length;
      end++;
    }
    if (end === start) end = start + 1; // juda uzun bitta matn
    const batch = texts.slice(start, end);
    const translated = await translateViaGemini(batch);
    if (!translated) break;
    translated.forEach((t, i) => (result[start + i] = t));
    start = end;
  }
  return result;
}

export class TranslationLimitError extends Error {
  constructor() {
    super(
      "Bugungi bepul tarjima limiti tugadi. Inglizchasini qo'lda yozing yoki ertaga qayta urinib ko'ring."
    );
  }
}

const API = 'https://api.mymemory.translated.net/get';
const MAX_CHUNK_BYTES = 450; // MyMemory bitta so'rovda 500 baytgacha qabul qiladi

/** Apostroflarni (ʻ ’ ` ‘) bir xil ko'rinishga keltiradi. */
function normalizeUz(s: string): string {
  return s
    .replace(/[ʻʼ’‘`´]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Qisqa atamalar lug'ati: kalitlar normalizeUz() ko'rinishida. */
const GLOSSARY: Record<string, string> = {
  // Daraja nomlari
  "boshlang'ich": 'Beginner',
  "boshlang'ich daraja": 'Beginner',
  "o'rta": 'Intermediate',
  "o'rta daraja": 'Intermediate',
  'yaxshi': 'Upper-Intermediate',
  'yuqori': 'Advanced',
  'yuqori daraja': 'Advanced',
  'mukammal': 'Expert',
  'ona tili': 'Native',
  'erkin': 'Fluent',
  // Tillar
  'ingliz tili': 'English',
  "o'zbek tili": 'Uzbek',
  'rus tili': 'Russian',
  'turk tili': 'Turkish',
  'arab tili': 'Arabic',
  'nemis tili': 'German',
  'fransuz tili': 'French',
  'italyan tili': 'Italian',
  'ispan tili': 'Spanish',
  'xitoy tili': 'Chinese',
  'koreys tili': 'Korean',
  'yapon tili': 'Japanese',
  'qozoq tili': 'Kazakh',
  'tojik tili': 'Tajik',
  // O'rinlar va bosqichlar
  "birinchi o'rin": 'First Place',
  "ikkinchi o'rin": 'Second Place',
  "uchinchi o'rin": 'Third Place',
  "1-o'rin": '1st Place',
  "2-o'rin": '2nd Place',
  "3-o'rin": '3rd Place',
  "g'olib": 'Winner',
  'sovrindor': 'Prize Winner',
  'ishtirokchi': 'Participant',
  'faxriy yorliq': 'Certificate of Honor',
  'maktab bosqichi': 'School Stage',
  'tuman bosqichi': 'District Stage',
  'shahar bosqichi': 'City Stage',
  'viloyat bosqichi': 'Regional Stage',
  'respublika bosqichi': 'National Stage',
  'xalqaro bosqich': 'International Stage',
  'birinchi bosqich': 'First Stage',
  'ikkinchi bosqich': 'Second Stage',
  'uchinchi bosqich': 'Third Stage',
  'yakuniy bosqich': 'Final Stage',
  'olimpiada': 'Olympiad',
  'musobaqa': 'Competition',
  // Ta'lim
  'maktab': 'School',
  'litsey': 'Lyceum',
  'kollej': 'College',
  'universitet': 'University',
  'prezident maktabi': 'Presidential School',
  'ixtisoslashtirilgan maktab': 'Specialized School',
  "umumiy o'rta ta'lim": 'General Secondary Education',
  "o'quv markazi": 'Learning Center',
  'hozirgacha': 'Present',
  'hali jarayonda': 'Still in progress',
  // Fanlar va sohalar
  'informatika': 'Computer Science',
  'kompyuter ilmi': 'Computer Science',
  'kompyuter fanlari': 'Computer Science',
  'matematika': 'Mathematics',
  'fizika': 'Physics',
  'kimyo': 'Chemistry',
  'biologiya': 'Biology',
  'tarix': 'History',
  'geografiya': 'Geography',
  'adabiyot': 'Literature',
  'psixologiya': 'Psychology',
  'falsafa': 'Philosophy',
  'astronomiya': 'Astronomy',
  'iqtisodiyot': 'Economics',
  'dasturlash': 'Programming',
  'kiberxavfsizlik': 'Cybersecurity',
  "sun'iy intellekt": 'Artificial Intelligence',
  'algoritmlar': 'Algorithms',
  "ma'lumotlar tuzilmasi": 'Data Structures',
  'tadqiqot': 'Research',
  'robototexnika': 'Robotics',
  // Joylar
  "o'zbekiston": 'Uzbekistan',
  'toshkent': 'Tashkent',
  'andijon': 'Andijan',
  "farg'ona": 'Fergana',
  'namangan': 'Namangan',
  'samarqand': 'Samarkand',
  'buxoro': 'Bukhara',
  'xorazm': 'Khorezm',
  'qashqadaryo': 'Kashkadarya',
  'surxondaryo': 'Surkhandarya',
  'navoiy': 'Navoi',
  'jizzax': 'Jizzakh',
  'sirdaryo': 'Syrdarya',
  "qoraqalpog'iston": 'Karakalpakstan',
  "andijon, o'zbekiston": 'Andijan, Uzbekistan',
  "toshkent, o'zbekiston": 'Tashkent, Uzbekistan',
  // Tashkilotlar
  "xalq ta'limi vazirligi": 'Ministry of Public Education',
  "maktabgacha va maktab ta'limi vazirligi": 'Ministry of Preschool and School Education',
  "oliy ta'lim vazirligi": 'Ministry of Higher Education',
  // Ijtimoiy tarmoqlar yozuvlari
  'elektron pochta': 'Email',
  'telegram profili': 'Telegram Profile',
  'instagram profili': 'Instagram Profile',
  'github profili': 'GitHub Profile',
  'linkedin profili': 'LinkedIn Profile',
};

const cache = new Map<string, string>();

function matchCase(source: string, result: string): string {
  const first = source.trim().charAt(0);
  if (first && first === first.toUpperCase() && first !== first.toLowerCase()) {
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
  return result;
}

/** Turkcha/boshqa tilga oid harflar, shablonlar yoki xizmat ogohlantirishlari bo'lgan variantlarni chiqarib tashlaydi. */
function isBadCandidate(t: string): boolean {
  return (
    !t.trim() ||
    /[İıŞşĞğ]/.test(t) ||
    /%s|%d|\{\d\}/.test(t) ||
    /MYMEMORY|QUERY LENGTH LIMIT|INVALID LANGUAGE/i.test(t)
  );
}

interface MyMemoryMatch {
  translation?: string;
  match?: number | string;
  'created-by'?: string;
}

async function translateChunk(text: string): Promise<string> {
  const key = normalizeUz(text);
  if (GLOSSARY[key]) return matchCase(text, GLOSSARY[key]);
  if (cache.has(key)) return matchCase(text, cache.get(key)!);

  const url = `${API}?q=${encodeURIComponent(text)}&langpair=uz|en&mt=1`;
  const res = await fetch(url);
  if (res.status === 429) throw new TranslationLimitError();
  if (!res.ok) throw new Error(`Tarjima xizmati javob bermadi (${res.status}).`);
  const json = await res.json();

  const mainText: string = json?.responseData?.translatedText ?? '';
  if (/YOU USED ALL AVAILABLE FREE TRANSLATIONS/i.test(mainText) || json?.quotaFinished) {
    throw new TranslationLimitError();
  }

  // Bir nechta variant ichidan eng ko'p uchragan va ishonchlisini tanlaymiz
  const scores = new Map<string, { text: string; score: number }>();
  const add = (t: string | undefined, score: number) => {
    if (!t || isBadCandidate(t)) return;
    const k = t.trim().toLowerCase();
    const prev = scores.get(k);
    scores.set(k, { text: prev?.text ?? t.trim(), score: (prev?.score ?? 0) + score });
  };
  add(mainText, Number(json?.responseData?.match) || 0.5);
  for (const m of (json?.matches as MyMemoryMatch[] | undefined) ?? []) {
    const bonus = m['created-by'] === 'MT!' ? 0.15 : 0;
    add(m.translation, (Number(m.match) || 0) + bonus);
  }

  const best = [...scores.values()].sort((a, b) => b.score - a.score)[0]?.text;
  if (!best) throw new Error('Tarjima topilmadi.');
  cache.set(key, best);
  return matchCase(text, best);
}

const byteLength = (s: string) => new TextEncoder().encode(s).length;

/** Uzun paragrafni 450 baytdan oshmaydigan bo'laklarga ajratadi (gaplar bo'yicha). */
function splitParagraph(p: string): string[] {
  if (byteLength(p) <= MAX_CHUNK_BYTES) return [p];
  const sentences = p.split(/(?<=[.!?…])\s+/);
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    const candidate = current ? `${current} ${s}` : s;
    if (byteLength(candidate) <= MAX_CHUNK_BYTES) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      if (byteLength(s) <= MAX_CHUNK_BYTES) {
        current = s;
      } else {
        // juda uzun gap: vergul/so'z bo'yicha bo'lamiz
        let piece = '';
        for (const w of s.split(/(?<=,)\s+|\s+/)) {
          const c = piece ? `${piece} ${w}` : w;
          if (byteLength(c) <= MAX_CHUNK_BYTES) piece = c;
          else {
            if (piece) chunks.push(piece);
            piece = w;
          }
        }
        current = piece;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/** O'zbekcha matnni inglizchaga tarjima qiladi: lug'at → Gemini AI → bepul MyMemory. */
export async function translateUzToEn(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return '';
  const glossaryHit = GLOSSARY[normalizeUz(trimmed)];
  if (glossaryHit) {
    lastProvider = 'glossary';
    return matchCase(trimmed, glossaryHit);
  }
  const ai = await translateViaGemini([trimmed]);
  if (ai?.[0]?.trim()) {
    lastProvider = 'gemini';
    return ai[0].trim();
  }
  lastProvider = 'mymemory';
  return translateWithMyMemory(trimmed);
}

async function translateWithMyMemory(trimmed: string): Promise<string> {
  const paragraphs = trimmed.split(/\n\s*\n/);
  const out: string[] = [];
  for (const p of paragraphs) {
    const lines = p.split('\n');
    const translatedLines: string[] = [];
    for (const line of lines) {
      if (!line.trim()) {
        translatedLines.push('');
        continue;
      }
      const parts: string[] = [];
      for (const chunk of splitParagraph(line.trim())) {
        parts.push(await translateChunk(chunk));
      }
      translatedLines.push(parts.join(' '));
    }
    out.push(translatedLines.join('\n'));
  }
  return out.join('\n\n');
}

/* ------------------------------------------------------------------ */
/*  Formadagi barcha bo'sh inglizcha maydonlarni to'ldirish             */
/* ------------------------------------------------------------------ */

const isLocalized = (v: unknown): v is LocalizedText =>
  Boolean(v) && typeof v === 'object' && !Array.isArray(v) && 'uz' in (v as object) && 'en' in (v as object);

/**
 * Obyekt ichidagi har bir {uz, en} juftligida: uz to'ldirilgan, en bo'sh bo'lsa — tarjima qiladi.
 * Ichma-ich massiv va obyektlarni ham (masalan, milestones, featuredHighlights) aylanib chiqadi.
 * Qaytaradi: yangilangan nusxa va nechta maydon tarjima qilingani.
 */
export async function fillMissingEnglish<T>(value: T): Promise<{ value: T; count: number }> {
  // 1) Tarjima kerak bo'lgan barcha o'zbekcha matnlarni yig'amiz
  const pending: string[] = [];
  const collect = (v: unknown) => {
    if (isLocalized(v)) {
      if (v.uz?.trim() && !v.en?.trim()) pending.push(v.uz.trim());
      return;
    }
    if (Array.isArray(v)) v.forEach(collect);
    else if (v && typeof v === 'object') Object.values(v as Record<string, unknown>).forEach(collect);
  };
  collect(value);
  if (pending.length === 0) return { value, count: 0 };

  // 2) Lug'at → Gemini (guruh bilan, bitta so'rovda) → qolganlari bepul xizmat orqali
  const unique = [...new Set(pending)];
  const translated = new Map<string, string>();
  const needAi: string[] = [];
  for (const t of unique) {
    const g = GLOSSARY[normalizeUz(t)];
    if (g) translated.set(t, matchCase(t, g));
    else needAi.push(t);
  }
  if (needAi.length) {
    const ai = await geminiBatches(needAi);
    for (let i = 0; i < needAi.length; i++) {
      const src = needAi[i];
      const out = ai[i]?.trim() ? ai[i]!.trim() : await translateWithMyMemory(src);
      translated.set(src, out);
    }
  }

  // 3) Natijalarni joyiga qo'yamiz
  let count = 0;
  const apply = (v: unknown): unknown => {
    if (isLocalized(v)) {
      const key = v.uz?.trim();
      if (key && !v.en?.trim() && translated.has(key)) {
        count++;
        return { ...v, en: translated.get(key) };
      }
      return v;
    }
    if (Array.isArray(v)) return v.map(apply);
    if (v && typeof v === 'object') {
      return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, apply(x)]));
    }
    return v;
  };
  return { value: apply(value) as T, count };
}
