import React, { useRef, useState } from 'react';
import { FileText, ImagePlus, Languages, Loader2, Plus, Trash2, UploadCloud, X } from 'lucide-react';
import type { LocalizedText } from '../../types/i18n';
import type { KeyFact, ProfileHighlight } from '../../types/portfolio';
import type { Field } from './schemas';
import { uploadFile } from '../../services/portfolioService';
import { INTEREST_ICON_NAMES, getInterestIcon } from '../../components/social/icons';
import { newId } from '../../services/portfolioService';
import { translateUzToEn, lastProvider } from '../../utils/translate';

type Obj = Record<string, unknown>;

const Label: React.FC<{ text: string; hint?: string }> = ({ text, hint }) => (
  <div className="mb-1.5">
    <span className="text-sm font-medium text-text-primary">{text}</span>
    {hint && <p className="text-xs text-text-secondary">{hint}</p>}
  </div>
);

const LocalizedInput: React.FC<{
  value: LocalizedText | undefined;
  onChange: (v: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
}> = ({ value, onChange, multiline, rows = 3 }) => {
  const v = value ?? { uz: '', en: '' };
  const latest = useRef(v);
  latest.current = v;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  /** Oxirgi avtomatik yozilgan inglizcha matn: foydalanuvchi uni o'zgartirmagan bo'lsa, qayta tarjima qilish mumkin */
  const lastAuto = useRef<string | null>(null);
  const lastSource = useRef<string>('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ kind: 'auto' | 'error'; text: string } | null>(null);

  const translate = async (force: boolean) => {
    const uz = latest.current.uz?.trim() ?? '';
    const enNow = latest.current.en ?? '';
    if (!uz) return;
    const enIsAuto = !enNow.trim() || enNow === lastAuto.current;
    if (!force && (!enIsAuto || uz === lastSource.current)) return;
    setBusy(true);
    setStatus(null);
    try {
      const en = await translateUzToEn(uz);
      // Tarjima davomida foydalanuvchi inglizchani o'zi yozgan bo'lsa — tegmaymiz
      const current = latest.current.en ?? '';
      if (!force && current !== enNow) return;
      lastAuto.current = en;
      lastSource.current = uz;
      onChangeRef.current({ ...latest.current, en });
      const via = lastProvider === 'gemini' ? 'Gemini AI' : lastProvider === 'glossary' ? "lug'at" : 'bepul xizmat';
      setStatus({ kind: 'auto', text: `Avtomatik tarjima qilindi (${via}) — tekshirib, kerak bo'lsa tuzating.` });
    } catch (err) {
      setStatus({ kind: 'error', text: err instanceof Error ? err.message : 'Tarjima qilib bo‘lmadi.' });
    } finally {
      setBusy(false);
    }
  };

  const common = (lang: 'uz' | 'en') => ({
    value: v[lang] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange({ ...v, [lang]: e.target.value });
      if (lang === 'en' && status?.kind === 'auto') setStatus(null);
    },
    onBlur: lang === 'uz' ? () => void translate(false) : undefined,
    placeholder: lang === 'uz' ? "O'zbekcha yozing..." : busy ? 'Tarjima qilinmoqda...' : 'Inglizcha (avtomatik)',
  });

  return (
    <div>
      <div className="grid gap-2 md:grid-cols-2">
        {(['uz', 'en'] as const).map((lang) => (
          <label key={lang} className="relative block">
            <span className="pointer-events-none absolute right-2 top-2 z-[1] rounded bg-[var(--accent-soft)] px-1.5 font-mono text-[10px] uppercase text-accent-primary">
              {lang}
            </span>
            {lang === 'en' && (
              <button
                type="button"
                onClick={() => void translate(true)}
                disabled={busy || !v.uz?.trim()}
                title="O'zbekchadan qayta tarjima qilish"
                aria-label="O'zbekchadan qayta tarjima qilish"
                className="absolute right-9 top-1.5 z-[1] flex h-6 w-6 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-[var(--accent-soft)] hover:text-accent-primary disabled:opacity-30"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
              </button>
            )}
            {multiline ? (
              <textarea className={`input-field resize-y ${lang === 'en' ? 'pr-16' : 'pr-10'}`} rows={rows} {...common(lang)} />
            ) : (
              <input className={`input-field ${lang === 'en' ? 'pr-16' : 'pr-10'}`} {...common(lang)} />
            )}
          </label>
        ))}
      </div>
      {status && (
        <p className={`mt-1 text-[11px] ${status.kind === 'error' ? 'text-red-400' : 'text-accent-primary/80'}`}>
          {status.text}
        </p>
      )}
    </div>
  );
};

const UploadField: React.FC<{
  value: string;
  onChange: (url: string) => void;
  folder: string;
  kind: 'image' | 'pdf';
  onError: (msg: string) => void;
}> = ({ value, onChange, folder, kind, onError }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadFile(file, folder, kind);
      onChange(url);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Yuklashda xatolik');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        void handleFile(e.dataTransfer.files?.[0]);
      }}
      className={`rounded-xl border border-dashed p-3 transition-colors ${
        drag ? 'border-accent-primary bg-[var(--accent-soft)]' : 'border-border-subtle'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {value ? (
          kind === 'image' ? (
            <a href={value} target="_blank" rel="noreferrer" title="To'liq hajmda ochish" className="flex shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-[var(--surface-elevated)] p-1">
              {/* Oldindan ko'rish: rasm kesilmasdan, o'z nisbatida */}
              <img src={value} alt="" className="block h-auto max-h-56 w-auto max-w-[11rem] rounded-md object-contain" />
            </a>
          ) : (
            <a href={value} target="_blank" rel="noreferrer" className="flex h-24 w-32 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-border-subtle text-xs text-accent-primary">
              <FileText className="h-6 w-6" /> PDF ochish
            </a>
          )
        ) : (
          <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-elevated)] text-text-secondary">
            {kind === 'image' ? <ImagePlus className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
          </div>
        )}
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent-primary px-3 py-1.5 text-xs font-medium text-[var(--accent-contrast-text)] hover:bg-accent-secondary disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
              {busy ? 'Yuklanmoqda...' : value ? 'Almashtirish' : kind === 'image' ? 'Rasm yuklash' : 'PDF yuklash'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-text-secondary hover:text-red-400"
              >
                <X className="h-3.5 w-3.5" /> Olib tashlash
              </button>
            )}
          </div>
          <input
            className="input-field text-xs"
            placeholder="...yoki tayyor havola (URL) qo'ying"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <p className="text-[11px] text-text-secondary">Faylni shu yerga sudrab tashlashingiz ham mumkin.</p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={kind === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : 'application/pdf'}
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
    </div>
  );
};

const LocalizedListInput: React.FC<{ value: LocalizedText[] | undefined; onChange: (v: LocalizedText[]) => void }> = ({
  value,
  onChange,
}) => {
  const list = value ?? [];
  return (
    <div className="space-y-2">
      {list.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="flex-1">
            <LocalizedInput value={item} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} />
          </div>
          <button
            type="button"
            onClick={() => onChange(list.filter((_, j) => j !== i))}
            className="mt-1 rounded-lg p-2 text-text-secondary hover:text-red-400"
            aria-label="O'chirish"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...list, { uz: '', en: '' }])}
        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-text-secondary hover:border-border-highlight hover:text-accent-primary"
      >
        <Plus className="h-3.5 w-3.5" /> Qo'shish
      </button>
    </div>
  );
};

const HighlightsInput: React.FC<{ value: ProfileHighlight[] | undefined; onChange: (v: ProfileHighlight[]) => void }> = ({
  value,
  onChange,
}) => {
  const list = value ?? [];
  const update = (i: number, patch: Partial<ProfileHighlight>) =>
    onChange(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      {list.map((h, i) => (
        <div key={h.id} className="rounded-xl border border-border-subtle p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[11px] text-text-secondary">#{i + 1}</span>
            <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} className="text-text-secondary hover:text-red-400" aria-label="O'chirish">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-1 text-xs text-text-secondary">Sarlavha</p>
          <LocalizedInput value={h.label} onChange={(label) => update(i, { label })} />
          <p className="mb-1 mt-2 text-xs text-text-secondary">Qiymat</p>
          <LocalizedInput value={h.value} onChange={(v) => update(i, { value: v })} />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...list, { id: newId('hl'), label: { uz: '', en: '' }, value: { uz: '', en: '' } }])}
        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-text-secondary hover:border-border-highlight hover:text-accent-primary"
      >
        <Plus className="h-3.5 w-3.5" /> Qo'shish
      </button>
    </div>
  );
};

const KeyFactsInput: React.FC<{ value: KeyFact[] | undefined; onChange: (v: KeyFact[]) => void }> = ({
  value,
  onChange,
}) => {
  const list = value ?? [];
  const update = (i: number, patch: Partial<KeyFact>) =>
    onChange(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      {list.map((f, i) => (
        <div key={f.id} className="rounded-xl border border-border-subtle p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-text-secondary">#{i + 1}</span>
            <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} className="text-text-secondary hover:text-red-400" aria-label="O'chirish">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-1 text-xs text-text-secondary">Raqam yoki qisqa qiymat (masalan: 7.5, 6×, 4.96)</p>
          <input className="input-field" value={f.value} onChange={(e) => update(i, { value: e.target.value })} />
          <p className="mb-1 mt-2 text-xs text-text-secondary">Izoh</p>
          <LocalizedInput value={f.label} onChange={(label) => update(i, { label })} />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...list, { id: newId('fact'), value: '', label: { uz: '', en: '' } }])}
        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-text-secondary hover:border-border-highlight hover:text-accent-primary"
      >
        <Plus className="h-3.5 w-3.5" /> Qo'shish
      </button>
    </div>
  );
};

export const FieldRenderer: React.FC<{
  field: Field;
  data: Obj;
  onChange: (key: string, value: unknown) => void;
  onError: (msg: string) => void;
}> = ({ field, data, onChange, onError }) => {
  const value = data[field.key];
  const set = (v: unknown) => onChange(field.key, v);

  let control: React.ReactNode;
  switch (field.type) {
    case 'localized':
      control = <LocalizedInput value={value as LocalizedText} onChange={set} multiline={field.multiline} rows={field.rows} />;
      break;
    case 'text':
    case 'url':
      control = (
        <input
          className="input-field"
          type={field.type === 'url' ? 'url' : 'text'}
          placeholder={field.placeholder}
          value={(value as string) ?? ''}
          onChange={(e) => set(e.target.value)}
        />
      );
      break;
    case 'number':
      control = (
        <input
          className="input-field max-w-[10rem]"
          type="number"
          min={0}
          max={100}
          placeholder={field.placeholder}
          value={value === undefined || value === null || value === '' ? '' : String(value)}
          onChange={(e) => set(e.target.value === '' ? undefined : Math.max(0, Math.min(100, Number(e.target.value))))}
        />
      );
      break;
    case 'boolean':
      return (
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border-subtle p-3">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--accent-primary)]"
            checked={Boolean(value)}
            onChange={(e) => set(e.target.checked)}
          />
          <span className="text-sm text-text-primary">{field.label}</span>
        </label>
      );
    case 'select':
      control = (
        <select className="input-field" value={(value as string) ?? ''} onChange={(e) => set(e.target.value)}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case 'tags':
      control = (
        <input
          className="input-field"
          placeholder={field.placeholder}
          defaultValue={((value as string[]) ?? []).join(', ')}
          onBlur={(e) =>
            set(
              e.target.value
                .split(/[,;]/)
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
        />
      );
      break;
    case 'localizedList':
      control = <LocalizedListInput value={value as LocalizedText[]} onChange={set} />;
      break;
    case 'highlights':
      control = <HighlightsInput value={value as ProfileHighlight[]} onChange={set} />;
      break;
    case 'keyFacts':
      control = <KeyFactsInput value={value as KeyFact[]} onChange={set} />;
      break;
    case 'image':
    case 'pdf':
      control = (
        <UploadField
          value={(value as string) ?? ''}
          onChange={set}
          folder={field.folder}
          kind={field.type}
          onError={onError}
        />
      );
      break;
    case 'icon':
      control = (
        <div className="flex flex-wrap gap-2">
          {INTEREST_ICON_NAMES.map((name) => {
            const Icon = getInterestIcon(name);
            const active = value === name;
            return (
              <button
                key={name}
                type="button"
                title={name}
                onClick={() => set(name)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                  active
                    ? 'border-accent-primary bg-[var(--accent-soft)] text-accent-primary'
                    : 'border-border-subtle text-text-secondary hover:text-text-primary'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>
      );
      break;
  }

  return (
    <div>
      <Label text={field.label} hint={field.hint} />
      {control}
    </div>
  );
};
