import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  DownloadCloud,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Trash2,
  UserRound,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { usePortfolio } from '../../hooks/usePortfolio';
import {
  deleteItem,
  importInitialData,
  loadAdminPortfolio,
  removeStoredFile,
  saveItem,
  saveProfile,
  uploadFile,
} from '../../services/portfolioService';
import type { BaseEntity, CollectionKey, PortfolioDataBundle, ProfileData } from '../../types/portfolio';
import { EmeraldButton } from '../../components/ui/EmeraldButton';
import { Modal } from '../../components/ui/Modal';
import { FieldRenderer } from './fields';
import { fillMissingEnglish } from '../../utils/translate';
import { PROFILE_FIELDS, SCHEMAS, type CollectionSchema } from './schemas';

type Tab = 'profile' | CollectionKey;
type Obj = Record<string, unknown>;

interface Toast {
  id: number;
  kind: 'ok' | 'error';
  text: string;
}

export const Dashboard: React.FC = () => {
  const { session, signOut } = useAuth();
  const { refresh: refreshPublic } = usePortfolio();
  const [tab, setTab] = useState<Tab>('profile');
  const [data, setData] = useState<PortfolioDataBundle | null>(null);
  const [isEmpty, setIsEmpty] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [importing, setImporting] = useState(false);

  const notify = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 3200);
  }, []);

  const reload = useCallback(async () => {
    try {
      const res = await loadAdminPortfolio();
      setData(res.data);
      setIsEmpty(res.isEmpty);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const afterChange = useCallback(async () => {
    await reload();
    void refreshPublic();
  }, [reload, refreshPublic]);

  const runImport = async () => {
    setImporting(true);
    try {
      const n = await importInitialData();
      notify('ok', `${n} ta yozuv bazaga ko'chirildi.`);
      await afterChange();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    } finally {
      setImporting(false);
    }
  };

  const schema = SCHEMAS.find((s) => s.key === tab);
  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'profile', label: 'Profil' },
    ...SCHEMAS.map((s) => ({ key: s.key as Tab, label: s.label, count: data?.[s.key].length })),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="glass-card mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-primary">Admin panel</p>
          <p className="text-sm text-text-secondary">{session?.user.email}</p>
        </div>
        <div className="flex gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-medium text-text-primary hover:border-border-highlight hover:text-accent-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Saytni ko'rish
          </a>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-medium text-text-secondary hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" /> Chiqish
          </button>
        </div>
      </header>

      {loadError && (
        <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <p className="font-semibold">Bazadan o'qib bo'lmadi:</p>
          <p className="mt-1 font-mono text-xs">{loadError}</p>
          <p className="mt-2 text-xs">
            Ehtimol <code>supabase/setup.sql</code> hali ishga tushirilmagan yoki Supabase loyihasi "pause" holatida.
          </p>
        </div>
      )}

      {isEmpty && !loadError && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card mb-6 flex flex-col gap-3 rounded-2xl border-[var(--border-highlight)] p-5 sm:flex-row sm:items-center"
        >
          <DownloadCloud className="h-8 w-8 shrink-0 text-accent-primary" />
          <div className="flex-1">
            <p className="font-semibold">Baza hozircha bo'sh</p>
            <p className="text-sm text-text-secondary">
              Eski Firebase saytingizdagi ma'lumotlar (biografiya, ta'lim, loyiha, ko'nikmalar va h.k.) tayyor turibdi.
              Bir bosishda Supabase'ga ko'chiring, keyin tahrirlaysiz.
            </p>
          </div>
          <EmeraldButton onClick={() => void runImport()} isLoading={importing} icon={<DownloadCloud className="h-4 w-4" />}>
            Ma'lumotlarni import qilish
          </EmeraldButton>
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <nav className="glass-card flex gap-1 overflow-x-auto rounded-2xl p-2 lg:flex-col lg:overflow-visible">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`relative flex shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                tab === t.key ? 'text-accent-primary' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab === t.key && (
                <motion.span
                  layoutId="admin-tab"
                  className="absolute inset-0 rounded-xl border border-[var(--border-highlight)] bg-[var(--accent-soft)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{t.label}</span>
              {t.count !== undefined && (
                <span className="relative rounded-md bg-[var(--surface-elevated)] px-1.5 font-mono text-[10px]">{t.count}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {!data ? (
            !loadError && (
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Loader2 className="h-4 w-4 animate-spin" /> Yuklanmoqda...
              </div>
            )
          ) : tab === 'profile' ? (
            <ProfileEditor profile={data.profile} onSaved={afterChange} notify={notify} />
          ) : (
            schema && (
              <CollectionManager
                key={schema.key}
                schema={schema}
                items={data[schema.key] as BaseEntity[]}
                onChanged={afterChange}
                notify={notify}
              />
            )
          )}
        </div>
      </div>

      <div className="fixed bottom-4 right-4 z-[90] flex w-[min(92vw,360px)] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm shadow-glass backdrop-blur-xl ${
                t.kind === 'ok'
                  ? 'border-[var(--border-highlight)] bg-[var(--surface-glass-strong)] text-text-primary'
                  : 'border-red-500/40 bg-red-950/80 text-red-200'
              }`}
            >
              {t.kind === 'ok' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span className="break-words">{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ------------------------------ PROFILE ------------------------------ */

const ProfileEditor: React.FC<{
  profile: ProfileData;
  onSaved: () => Promise<void>;
  notify: (k: Toast['kind'], t: string) => void;
}> = ({ profile, onSaved, notify }) => {
  const [draft, setDraft] = useState<Obj>(profile as unknown as Obj);
  const [saving, setSaving] = useState(false);
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(profile), [draft, profile]);

  useEffect(() => setDraft(profile as unknown as Obj), [profile]);

  const save = async () => {
    setSaving(true);
    try {
      let toSave = draft;
      try {
        const filled = await fillMissingEnglish(draft);
        toSave = filled.value;
        if (filled.count) setDraft(toSave);
      } catch (err) {
        notify('error', err instanceof Error ? err.message : String(err));
      }
      await saveProfile(toSave as unknown as ProfileData);
      notify('ok', 'Profil saqlandi.');
      await onSaved();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <UserRound className="h-5 w-5 text-accent-primary" />
        <h2 className="text-lg font-semibold">Profil</h2>
      </div>
      <div className="space-y-6">
        <p className="flex items-start gap-2 rounded-xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] px-3 py-2 text-xs text-text-primary">
          <span aria-hidden="true">🌐</span>
          <span>
            Faqat <b>o'zbekcha</b> yozing — keyingi maydonga o'tganingizda inglizchasi avtomatik to'ldiriladi.
            Kerak bo'lsa, inglizchani qo'lda tuzatishingiz mumkin.
          </span>
        </p>
        {PROFILE_FIELDS.map((f) => (
          <FieldRenderer
            key={f.key}
            field={f}
            data={draft}
            onChange={(k, v) => setDraft((d) => ({ ...d, [k]: v }))}
            onError={(m) => notify('error', m)}
          />
        ))}
      </div>
      <div className="sticky bottom-4 mt-8 flex justify-end">
        <EmeraldButton onClick={() => void save()} isLoading={saving} disabled={!dirty} icon={<Save className="h-4 w-4" />}>
          {dirty ? 'Saqlash' : 'Saqlangan'}
        </EmeraldButton>
      </div>
    </div>
  );
};

/* ---------------------------- COLLECTIONS ---------------------------- */

const CollectionManager: React.FC<{
  schema: CollectionSchema;
  items: BaseEntity[];
  onChanged: () => Promise<void>;
  notify: (k: Toast['kind'], t: string) => void;
}> = ({ schema, items, onChanged, notify }) => {
  const [editing, setEditing] = useState<Obj | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulk, setBulk] = useState<{ done: number; total: number } | null>(null);
  const bulkRef = useRef<HTMLInputElement>(null);

  const nextOrder = items.reduce((m, i) => Math.max(m, i.order ?? 0), 0) + 1;

  const openNew = () => {
    setEditing(schema.create(nextOrder));
    setIsNew(true);
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      let toSave = editing;
      try {
        const filled = await fillMissingEnglish(editing);
        toSave = filled.value;
      } catch (err) {
        // Tarjima ishlamasa ham saqlaymiz — saytda inglizcha o'rniga o'zbekcha ko'rinadi
        notify('error', err instanceof Error ? err.message : String(err));
      }
      await saveItem(schema.key, toSave as unknown as BaseEntity);
      notify('ok', isNew ? `Yangi ${schema.singular} qo'shildi.` : 'Saqlandi.');
      setEditing(null);
      await onChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: BaseEntity) => {
    setBusyId(item.id);
    try {
      await saveItem(schema.key, { ...item, isPublished: !item.isPublished });
      await onChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const a = items[index];
    const b = items[index + dir];
    if (!a || !b) return;
    setBusyId(a.id);
    try {
      const orderA = a.order === b.order ? b.order + dir : b.order;
      await Promise.all([
        saveItem(schema.key, { ...a, order: orderA }),
        saveItem(schema.key, { ...b, order: a.order }),
      ]);
      await onChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item: BaseEntity) => {
    const title = schema.preview(item as unknown as Obj).title;
    if (!window.confirm(`"${title}" o'chirilsinmi? Bu amalni qaytarib bo'lmaydi.`)) return;
    setBusyId(item.id);
    try {
      await deleteItem(item.id);
      const obj = item as unknown as Obj;
      await Promise.all(
        ['imageUrl', 'pdfUrl', 'thumbnailUrl'].map((k) => removeStoredFile(obj[k] as string | undefined).catch(() => undefined))
      );
      notify('ok', "O'chirildi.");
      await onChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  };

  const bulkUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setBulk({ done: 0, total: list.length });
    let order = nextOrder;
    let ok = 0;
    for (const file of list) {
      try {
        const url = await uploadFile(file, schema.key === 'gallery' ? 'gallery' : 'certificates', 'image');
        const item = schema.create(order++);
        item.imageUrl = url;
        if (schema.key === 'certificates') item.originalTitle = file.name.replace(/\.[^.]+$/, '');
        await saveItem(schema.key, item);
        ok++;
      } catch (err) {
        notify('error', `${file.name}: ${err instanceof Error ? err.message : String(err)}`);
      }
      setBulk((b) => (b ? { ...b, done: b.done + 1 } : b));
    }
    setBulk(null);
    if (bulkRef.current) bulkRef.current.value = '';
    if (ok) notify('ok', `${ok} ta rasm yuklandi.`);
    await onChanged();
  };

  const canBulk = schema.key === 'gallery' || schema.key === 'certificates';

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{schema.label}</h2>
        <div className="flex flex-wrap gap-2">
          {canBulk && (
            <>
              <EmeraldButton
                size="sm"
                variant="secondary"
                icon={<ImagePlus className="h-4 w-4" />}
                onClick={() => bulkRef.current?.click()}
                isLoading={Boolean(bulk)}
              >
                {bulk ? `${bulk.done}/${bulk.total}` : "Bir nechta rasm yuklash"}
              </EmeraldButton>
              <input
                ref={bulkRef}
                type="file"
                multiple
                hidden
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => void bulkUpload(e.target.files)}
              />
            </>
          )}
          <EmeraldButton size="sm" icon={<Plus className="h-4 w-4" />} onClick={openNew}>
            Yangi {schema.singular}
          </EmeraldButton>
        </div>
      </div>

      {canBulk && (
        <p className="mb-4 text-xs text-text-secondary">
          Maslahat: "Bir nechta rasm yuklash" bilan bir yo'la ko'p rasm tanlang, keyin har birini ✏️ orqali to'ldiring.
        </p>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-subtle p-10 text-center text-sm text-text-secondary">
          Hozircha bo'sh. "Yangi {schema.singular}" tugmasini bosing.
        </div>
      ) : (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {items.map((item, i) => {
              const p = schema.preview(item as unknown as Obj);
              const busy = busyId === item.id;
              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={`flex items-center gap-3 rounded-xl border border-border-subtle bg-[var(--surface-elevated)] p-2.5 ${
                    item.isPublished ? '' : 'opacity-55'
                  }`}
                >
                  {p.image !== undefined && (
                    <div className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--bg-secondary)]">
                      {p.image && <img src={p.image} alt="" className="max-h-full max-w-full object-contain" />}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text-primary">{p.title}</p>
                    {p.subtitle && <p className="truncate text-xs text-text-secondary">{p.subtitle}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {busy && <Loader2 className="mr-1 h-4 w-4 animate-spin text-accent-primary" />}
                    <IconBtn label="Yuqoriga" disabled={i === 0 || busy} onClick={() => void move(i, -1)}>
                      <ArrowUp className="h-4 w-4" />
                    </IconBtn>
                    <IconBtn label="Pastga" disabled={i === items.length - 1 || busy} onClick={() => void move(i, 1)}>
                      <ArrowDown className="h-4 w-4" />
                    </IconBtn>
                    <IconBtn
                      label={item.isPublished ? "Yashirish" : "Ko'rsatish"}
                      disabled={busy}
                      onClick={() => void togglePublish(item)}
                    >
                      {item.isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </IconBtn>
                    <IconBtn
                      label="Tahrirlash"
                      disabled={busy}
                      onClick={() => {
                        setEditing({ ...(item as unknown as Obj) });
                        setIsNew(false);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </IconBtn>
                    <IconBtn label="O'chirish" danger disabled={busy} onClick={() => void remove(item)}>
                      <Trash2 className="h-4 w-4" />
                    </IconBtn>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => !saving && setEditing(null)}
        title={isNew ? `Yangi ${schema.singular}` : 'Tahrirlash'}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <div className="space-y-5">
            <p className="flex items-start gap-2 rounded-xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] px-3 py-2 text-xs text-text-primary">
              <span aria-hidden="true">🌐</span>
              <span>
                Faqat <b>o'zbekcha</b> yozing — keyingi maydonga o'tganingizda inglizchasi avtomatik to'ldiriladi.
                Kerak bo'lsa, inglizchani qo'lda tuzatishingiz mumkin.
              </span>
            </p>
            {schema.fields.map((f) => (
              <FieldRenderer
                key={f.key}
                field={f}
                data={editing}
                onChange={(k, v) => setEditing((d) => (d ? { ...d, [k]: v } : d))}
                onError={(m) => notify('error', m)}
              />
            ))}
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border-subtle p-3">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--accent-primary)]"
                checked={Boolean(editing.isPublished)}
                onChange={(e) => setEditing((d) => (d ? { ...d, isPublished: e.target.checked } : d))}
              />
              <span className="text-sm">Saytda ko'rsatilsin</span>
            </label>
            <div className="flex justify-end gap-2 border-t border-border-subtle pt-4">
              <EmeraldButton variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
                Bekor qilish
              </EmeraldButton>
              <EmeraldButton onClick={() => void save()} isLoading={saving} icon={<Save className="h-4 w-4" />}>
                Saqlash
              </EmeraldButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

const IconBtn: React.FC<{
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}> = ({ label, onClick, disabled, danger, children }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    className={`rounded-lg p-1.5 text-text-secondary transition-colors disabled:pointer-events-none disabled:opacity-30 ${
      danger ? 'hover:bg-red-500/10 hover:text-red-400' : 'hover:bg-[var(--accent-soft)] hover:text-accent-primary'
    }`}
  >
    {children}
  </button>
);
