import { supabase, isSupabaseConfigured, ITEMS_TABLE, STORAGE_BUCKET } from '../lib/supabase';
import { initialData } from '../data/initialData';
import { compressImage } from '../utils/image';
import type {
  AnyCollectionKey,
  BaseEntity,
  CollectionKey,
  PortfolioDataBundle,
  ProfileData,
} from '../types/portfolio';

export const COLLECTION_KEYS: CollectionKey[] = [
  'education',
  'projects',
  'achievements',
  'skills',
  'certificates',
  'interests',
  'socialLinks',
  'gallery',
];

export const PROFILE_ROW_ID = 'profile-main';
const CACHE_KEY = 'mr-portfolio-cache-v2';

interface ItemRow {
  id: string;
  collection: AnyCollectionKey;
  data: Record<string, unknown>;
  sort_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export type DataSource = 'supabase' | 'cache' | 'fallback';

export interface PortfolioLoadResult {
  data: PortfolioDataBundle;
  source: DataSource;
}

function requireClient() {
  if (!supabase) {
    throw new Error(
      "Supabase sozlanmagan. Loyiha papkasida .env faylini yarating va VITE_SUPABASE_URL hamda VITE_SUPABASE_ANON_KEY ni kiriting."
    );
  }
  return supabase;
}

function rowToItem<T extends BaseEntity>(row: ItemRow): T {
  return {
    ...(row.data as object),
    id: row.id,
    order: row.sort_order,
    isPublished: row.is_published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  } as T;
}

function itemToRow(collection: CollectionKey, item: BaseEntity): ItemRow {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, order, isPublished, createdAt, updatedAt, ...rest } = item;
  return {
    id,
    collection,
    data: rest as Record<string, unknown>,
    sort_order: Number.isFinite(order) ? order : 0,
    is_published: isPublished,
  };
}

const byOrder = <T extends BaseEntity>(a: T, b: T) => (a.order ?? 999) - (b.order ?? 999);

function emptyBundle(): PortfolioDataBundle {
  return {
    profile: initialData.profile,
    education: [],
    projects: [],
    achievements: [],
    skills: [],
    certificates: [],
    interests: [],
    socialLinks: [],
    gallery: [],
  };
}

function rowsToBundle(rows: ItemRow[]): PortfolioDataBundle {
  const bundle = emptyBundle();
  for (const row of rows) {
    if (row.collection === 'profile') {
      bundle.profile = { ...initialData.profile, ...(row.data as Partial<ProfileData>) };
    } else if (COLLECTION_KEYS.includes(row.collection as CollectionKey)) {
      (bundle[row.collection as CollectionKey] as BaseEntity[]).push(rowToItem(row));
    }
  }
  for (const key of COLLECTION_KEYS) {
    (bundle[key] as BaseEntity[]).sort(byOrder);
  }
  return bundle;
}

function onlyPublished(bundle: PortfolioDataBundle): PortfolioDataBundle {
  const result = { ...bundle };
  for (const key of COLLECTION_KEYS) {
    (result[key] as BaseEntity[]) = (bundle[key] as BaseEntity[])
      .filter((i) => i.isPublished)
      .sort(byOrder);
  }
  return result;
}

export function readCachedPortfolio(): PortfolioDataBundle | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as PortfolioDataBundle) : null;
  } catch {
    return null;
  }
}

function writeCache(bundle: PortfolioDataBundle) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(bundle));
  } catch {
    // storage unavailable
  }
}

export const fallbackPortfolio = onlyPublished(initialData);

/** Ommaviy sahifa uchun: faqat e'lon qilingan ma'lumotlar. */
export async function loadPublicPortfolio(): Promise<PortfolioLoadResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: fallbackPortfolio, source: 'fallback' };
  }

  try {
    const { data, error } = await supabase
      .from(ITEMS_TABLE)
      .select('id, collection, data, sort_order, is_published')
      .eq('is_published', true)
      .order('sort_order', { ascending: true });

    if (error) throw error;
    const rows = (data ?? []) as ItemRow[];

    // Baza bo'sh bo'lsa (hali import qilinmagan) — ko'chirilgan ma'lumotlarni ko'rsatamiz.
    if (rows.length === 0) return { data: fallbackPortfolio, source: 'fallback' };

    const bundle = rowsToBundle(rows);
    writeCache(bundle);
    return { data: bundle, source: 'supabase' };
  } catch (err) {
    console.warn('[portfolio] Supabase dan o‘qib bo‘lmadi, zaxira ishlatiladi:', err);
    const cached = readCachedPortfolio();
    if (cached) return { data: cached, source: 'cache' };
    return { data: fallbackPortfolio, source: 'fallback' };
  }
}

/* ------------------------------------------------------------------ */
/*                              ADMIN                                  */
/* ------------------------------------------------------------------ */

export async function loadAdminPortfolio(): Promise<{ data: PortfolioDataBundle; isEmpty: boolean }> {
  const client = requireClient();
  const { data, error } = await client
    .from(ITEMS_TABLE)
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  const rows = (data ?? []) as ItemRow[];
  return { data: rowsToBundle(rows), isEmpty: rows.length === 0 };
}

export async function saveProfile(profile: ProfileData): Promise<void> {
  const client = requireClient();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { updatedAt, ...rest } = profile;
  const { error } = await client.from(ITEMS_TABLE).upsert({
    id: PROFILE_ROW_ID,
    collection: 'profile',
    data: rest,
    sort_order: 0,
    is_published: true,
  });
  if (error) throw error;
}

export async function saveItem(collection: CollectionKey, item: BaseEntity): Promise<void> {
  const client = requireClient();
  const { error } = await client.from(ITEMS_TABLE).upsert(itemToRow(collection, item));
  if (error) throw error;
}

export async function deleteItem(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from(ITEMS_TABLE).delete().eq('id', id);
  if (error) throw error;
}

/** Firebase'dan ko'chirilgan boshlang'ich ma'lumotlarni Supabase'ga yozadi. */
export async function importInitialData(): Promise<number> {
  const client = requireClient();
  const rows: ItemRow[] = [
    {
      id: PROFILE_ROW_ID,
      collection: 'profile',
      data: initialData.profile as unknown as Record<string, unknown>,
      sort_order: 0,
      is_published: true,
    },
  ];
  for (const key of COLLECTION_KEYS) {
    for (const item of initialData[key] as BaseEntity[]) {
      rows.push(itemToRow(key, item));
    }
  }
  const { error } = await client.from(ITEMS_TABLE).upsert(rows);
  if (error) throw error;
  return rows.length;
}

export function newId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

/* ------------------------------------------------------------------ */
/*                             STORAGE                                 */
/* ------------------------------------------------------------------ */

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export type UploadKind = 'image' | 'pdf';

export function validateUpload(file: File, kind: UploadKind): string | null {
  if (kind === 'image' && !IMAGE_TYPES.includes(file.type)) {
    return 'Faqat JPG, PNG, WEBP yoki GIF rasm yuklash mumkin.';
  }
  if (kind === 'pdf' && file.type !== 'application/pdf') {
    return 'Faqat PDF fayl yuklash mumkin.';
  }
  if (file.size > MAX_UPLOAD_BYTES * (kind === 'image' ? 3 : 1)) {
    return kind === 'image'
      ? 'Rasm juda katta (30 MB dan oshmasin). U avtomatik kichraytiriladi.'
      : 'PDF hajmi 10 MB dan oshmasligi kerak.';
  }
  return null;
}

function safeFileName(name: string): string {
  const dot = name.lastIndexOf('.');
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : 'bin';
  return `${base || 'file'}-${Date.now().toString(36)}.${ext}`;
}

/** Faylni yuklaydi va ommaviy URL qaytaradi. */
export async function uploadFile(file: File, folder: string, kind: UploadKind): Promise<string> {
  const client = requireClient();
  const problem = validateUpload(file, kind);
  if (problem) throw new Error(problem);

  const prepared = kind === 'image' ? await compressImage(file) : file;
  if (prepared.size > MAX_UPLOAD_BYTES) {
    throw new Error('Fayl kichraytirilgandan keyin ham 10 MB dan katta.');
  }

  const path = `${folder}/${safeFileName(prepared.name)}`;
  const { error } = await client.storage.from(STORAGE_BUCKET).upload(path, prepared, {
    cacheControl: '31536000',
    contentType: prepared.type,
    upsert: false,
  });
  if (error) throw error;

  const { data } = client.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** Agar URL bizning bucketga tegishli bo'lsa, faylni o'chiradi. */
export async function removeStoredFile(publicUrl: string | undefined): Promise<void> {
  if (!publicUrl || !supabase) return;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return;
  const path = decodeURIComponent(publicUrl.slice(idx + marker.length));
  await supabase.storage.from(STORAGE_BUCKET).remove([path]);
}
