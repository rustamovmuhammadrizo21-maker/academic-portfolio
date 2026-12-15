import type { LocalizedText } from '../../types/i18n';
import type { BaseEntity, CollectionKey } from '../../types/portfolio';
import { newId } from '../../services/portfolioService';
import { INTEREST_ICON_NAMES } from '../../components/social/icons';

export type Field =
  | { key: string; label: string; type: 'localized'; multiline?: boolean; rows?: number; hint?: string }
  | { key: string; label: string; type: 'text' | 'url' | 'number'; placeholder?: string; hint?: string }
  | { key: string; label: string; type: 'boolean'; hint?: string }
  | { key: string; label: string; type: 'select'; options: { value: string; label: string }[]; hint?: string }
  | { key: string; label: string; type: 'tags'; placeholder?: string; hint?: string }
  | { key: string; label: string; type: 'localizedList'; hint?: string }
  | { key: string; label: string; type: 'image'; folder: string; hint?: string }
  | { key: string; label: string; type: 'pdf'; folder: string; hint?: string }
  | { key: string; label: string; type: 'icon'; hint?: string }
  | { key: string; label: string; type: 'highlights'; hint?: string }
  | { key: string; label: string; type: 'keyFacts'; hint?: string };

export interface CollectionSchema {
  key: CollectionKey;
  label: string;
  singular: string;
  fields: Field[];
  create: (order: number) => BaseEntity & Record<string, unknown>;
  preview: (item: Record<string, unknown>) => { title: string; subtitle?: string; image?: string };
}

const lt = (uz = '', en = ''): LocalizedText => ({ uz, en });
const uzOf = (v: unknown) => ((v as LocalizedText | undefined)?.uz || (v as LocalizedText | undefined)?.en || '').trim();

export const PROFILE_FIELDS: Field[] = [
  { key: 'avatarUrl', label: 'Profil rasmi', type: 'image', folder: 'avatars', hint: 'Kvadrat rasm eng yaxshi chiqadi. Avtomatik kichraytiriladi.' },
  { key: 'fullName', label: "To'liq ism", type: 'localized' },
  { key: 'headline', label: 'Sarlavha (ism ostidagi yashil yozuv)', type: 'localized' },
  { key: 'location', label: 'Manzil', type: 'localized' },
  { key: 'shortBio', label: 'Qisqa tanishtiruv (bosh sahifa)', type: 'localized', multiline: true, rows: 4 },
  {
    key: 'keyFacts',
    label: 'Asosiy faktlar (ism ostidagi raqamlar)',
    type: 'keyFacts',
    hint: "3 tasi eng chiroyli chiqadi. Masalan: 7.5 — IELTS Academic.",
  },
  { key: 'featuredHighlights', label: 'Asosiy ma’lumotlar (rasm ostidagi karta)', type: 'highlights' },
  { key: 'fullBiography', label: 'Biografiya', type: 'localized', multiline: true, rows: 8, hint: "Paragraflarni bo'sh qator bilan ajrating." },
  { key: 'academicJourney', label: "Akademik yo'l", type: 'localized', multiline: true, rows: 8 },
  { key: 'personalPhilosophy', label: 'Shaxsiy falsafa', type: 'localized', multiline: true, rows: 6 },
  { key: 'futureAmbitions', label: 'Kelajakdagi maqsadlar', type: 'localized', multiline: true, rows: 6 },
];

export const SCHEMAS: CollectionSchema[] = [
  {
    key: 'certificates',
    label: 'Sertifikatlar',
    singular: 'sertifikat',
    fields: [
      { key: 'imageUrl', label: 'Sertifikat rasmi', type: 'image', folder: 'certificates', hint: 'Skaner yoki telefon rasmi. JPG/PNG/WEBP.' },
      { key: 'pdfUrl', label: 'PDF fayl (ixtiyoriy)', type: 'pdf', folder: 'certificates' },
      { key: 'originalTitle', label: 'Sertifikat nomi (asl holida)', type: 'text', placeholder: 'IELTS Academic' },
      { key: 'issuingOrganization', label: 'Bergan tashkilot', type: 'text', placeholder: 'British Council' },
      { key: 'issueDate', label: 'Sana / yil', type: 'text', placeholder: '2025' },
      { key: 'credentialId', label: 'Sertifikat ID (ixtiyoriy)', type: 'text' },
      { key: 'credentialUrl', label: 'Tasdiqlash havolasi (ixtiyoriy)', type: 'url' },
      { key: 'localizedDescription', label: 'Izoh', type: 'localized', multiline: true, rows: 3 },
    ],
    create: (order) => ({
      id: newId('cert'),
      order,
      isPublished: true,
      originalTitle: '',
      issuingOrganization: '',
      issueDate: String(new Date().getFullYear()),
      credentialId: '',
      credentialUrl: '',
      imageUrl: '',
      pdfUrl: '',
      localizedDescription: lt(),
    }),
    preview: (i) => ({
      title: String(i.originalTitle || 'Nomsiz sertifikat'),
      subtitle: [i.issuingOrganization, i.issueDate].filter(Boolean).join(' • '),
      image: i.imageUrl as string,
    }),
  },
  {
    key: 'gallery',
    label: 'Galereya (rasmlarim)',
    singular: 'rasm',
    fields: [
      { key: 'imageUrl', label: 'Rasm', type: 'image', folder: 'gallery' },
      { key: 'caption', label: 'Izoh', type: 'localized' },
      { key: 'date', label: 'Sana (ixtiyoriy)', type: 'text', placeholder: '2025' },
    ],
    create: (order) => ({ id: newId('photo'), order, isPublished: true, imageUrl: '', caption: lt(), date: '' }),
    preview: (i) => ({ title: uzOf(i.caption) || 'Izohsiz rasm', subtitle: i.date as string, image: i.imageUrl as string }),
  },
  {
    key: 'achievements',
    label: 'Yutuqlar',
    singular: 'yutuq',
    fields: [
      { key: 'title', label: 'Nomi', type: 'localized' },
      { key: 'issuerOrEvent', label: 'Tashkilotchi / tadbir', type: 'localized' },
      {
        key: 'category',
        label: 'Turi',
        type: 'select',
        options: [
          { value: 'Olympiad', label: 'Olimpiada' },
          { value: 'Competition', label: 'Musobaqa' },
          { value: 'Academic Award', label: 'Akademik mukofot' },
          { value: 'Honor & Recognition', label: "E'tirof" },
        ],
      },
      { key: 'date', label: 'Yil', type: 'text', placeholder: '2025' },
      { key: 'distinction', label: "O'rin / daraja", type: 'localized' },
      { key: 'description', label: 'Izoh', type: 'localized', multiline: true, rows: 3 },
      { key: 'imageUrl', label: 'Rasm (ixtiyoriy)', type: 'image', folder: 'achievements' },
    ],
    create: (order) => ({
      id: newId('ach'),
      order,
      isPublished: true,
      title: lt(),
      issuerOrEvent: lt(),
      category: 'Olympiad',
      date: String(new Date().getFullYear()),
      distinction: lt(),
      description: lt(),
      imageUrl: '',
    }),
    preview: (i) => ({ title: uzOf(i.title) || 'Nomsiz yutuq', subtitle: [uzOf(i.distinction), i.date].filter(Boolean).join(' • '), image: i.imageUrl as string }),
  },
  {
    key: 'projects',
    label: 'Loyihalar',
    singular: 'loyiha',
    fields: [
      { key: 'title', label: 'Nomi', type: 'localized' },
      { key: 'summary', label: 'Qisqa tavsif (kartada)', type: 'localized', multiline: true, rows: 2 },
      { key: 'description', label: "To'liq tavsif (Batafsil oynasida)", type: 'localized', multiline: true, rows: 5 },
      {
        key: 'category',
        label: 'Turkum',
        type: 'select',
        options: [
          { value: 'Computer Science', label: 'Kompyuter fanlari' },
          { value: 'Machine Learning', label: "Sun'iy intellekt / ML" },
          { value: 'Cybersecurity', label: 'Kiberxavfsizlik' },
          { value: 'Software Engineering', label: 'Dasturiy injiniring' },
          { value: 'Research', label: 'Tadqiqot' },
        ],
      },
      { key: 'technologies', label: 'Texnologiyalar', type: 'tags', placeholder: 'React, Python, Firebase', hint: 'Vergul bilan ajrating.' },
      { key: 'githubUrl', label: 'GitHub havolasi', type: 'url' },
      { key: 'liveDemoUrl', label: 'Jonli demo havolasi', type: 'url' },
      { key: 'thumbnailUrl', label: 'Loyiha rasmi / skrinshot', type: 'image', folder: 'projects' },
      { key: 'featured', label: 'Tanlangan loyiha (birinchi ko‘rsatiladi)', type: 'boolean' },
    ],
    create: (order) => ({
      id: newId('project'),
      order,
      isPublished: true,
      title: lt(),
      summary: lt(),
      description: lt(),
      category: 'Software Engineering',
      technologies: [],
      githubUrl: '',
      liveDemoUrl: '',
      thumbnailUrl: '',
      featured: false,
    }),
    preview: (i) => ({ title: uzOf(i.title) || 'Nomsiz loyiha', subtitle: (i.technologies as string[] | undefined)?.join(', '), image: i.thumbnailUrl as string }),
  },
  {
    key: 'education',
    label: "Ta'lim",
    singular: "ta'lim",
    fields: [
      { key: 'institution', label: "O'quv muassasasi", type: 'localized' },
      { key: 'degreeOrProgram', label: 'Dastur / bosqich', type: 'localized' },
      { key: 'fieldOfStudy', label: "Yo'nalish", type: 'localized' },
      { key: 'location', label: 'Manzil', type: 'localized' },
      { key: 'startDate', label: 'Boshlangan yil', type: 'text', placeholder: '2016' },
      { key: 'endDate', label: 'Tugagan yil', type: 'text', placeholder: '2026' },
      { key: 'isCurrent', label: 'Hozir ham o‘qiyapman', type: 'boolean' },
      { key: 'gradeOrGpa', label: "Baho / GPA (ixtiyoriy)", type: 'text' },
      { key: 'description', label: 'Izoh', type: 'localized', multiline: true, rows: 3 },
      { key: 'milestones', label: 'Asosiy bosqichlar / yutuqlar', type: 'localizedList' },
    ],
    create: (order) => ({
      id: newId('edu'),
      order,
      isPublished: true,
      institution: lt(),
      degreeOrProgram: lt(),
      fieldOfStudy: lt(),
      location: lt(),
      startDate: '',
      endDate: '',
      isCurrent: false,
      gradeOrGpa: '',
      description: lt(),
      milestones: [],
    }),
    preview: (i) => ({ title: uzOf(i.institution) || "Nomsiz ta'lim", subtitle: [i.startDate, i.isCurrent ? 'hozirgacha' : i.endDate].filter(Boolean).join(' — ') }),
  },
  {
    key: 'skills',
    label: "Ko'nikmalar",
    singular: "ko'nikma",
    fields: [
      { key: 'name', label: 'Nomi', type: 'localized' },
      {
        key: 'category',
        label: 'Turkum',
        type: 'select',
        options: [
          { value: 'Programming Languages', label: 'Dasturlash tillari' },
          { value: 'Frameworks & Tools', label: 'Freymvork va vositalar' },
          { value: 'Technical Competencies', label: 'Texnik kompetensiyalar' },
          { value: 'Academic Skills', label: "Akademik ko'nikmalar" },
          { value: 'Language Proficiency', label: 'Tillar' },
        ],
      },
      { key: 'proficiencyLabel', label: 'Daraja nomi', type: 'localized', hint: "Masalan: Boshlang'ich / O'rta / Yaxshi / Yuqori / Ona tili" },
      { key: 'level', label: 'Daraja foizi (0–100, ixtiyoriy)', type: 'number', hint: "Bo'sh qoldirsangiz, daraja nomidan avtomatik hisoblanadi." },
    ],
    create: (order) => ({
      id: newId('skill'),
      order,
      isPublished: true,
      name: lt(),
      category: 'Programming Languages',
      proficiencyLabel: lt(),
    }),
    preview: (i) => ({ title: uzOf(i.name) || "Nomsiz ko'nikma", subtitle: uzOf(i.proficiencyLabel) }),
  },
  {
    key: 'interests',
    label: 'Qiziqishlar',
    singular: 'qiziqish',
    fields: [
      { key: 'title', label: 'Nomi', type: 'localized' },
      { key: 'iconName', label: 'Belgi (ikonka)', type: 'icon' },
      { key: 'summary', label: 'Tavsif', type: 'localized', multiline: true, rows: 3 },
      { key: 'focusTopics', label: 'Mavzular (teglar)', type: 'localizedList' },
    ],
    create: (order) => ({ id: newId('int'), order, isPublished: true, title: lt(), iconName: INTEREST_ICON_NAMES[0], summary: lt(), focusTopics: [] }),
    preview: (i) => ({ title: uzOf(i.title) || 'Nomsiz qiziqish', subtitle: String(i.iconName ?? '') }),
  },
  {
    key: 'socialLinks',
    label: 'Ijtimoiy tarmoqlar',
    singular: 'havola',
    fields: [
      {
        key: 'platform',
        label: 'Platforma',
        type: 'select',
        options: ['GitHub', 'LinkedIn', 'Telegram', 'Email', 'Instagram', 'Other'].map((p) => ({ value: p, label: p })),
      },
      { key: 'label', label: 'Yozuv', type: 'localized' },
      { key: 'displayHandle', label: "Ko'rinadigan nom", type: 'text', placeholder: '@username' },
      { key: 'url', label: 'Havola (Email uchun shunchaki pochta manzili)', type: 'text', placeholder: 'https://t.me/username' },
    ],
    create: (order) => ({ id: newId('soc'), order, isPublished: true, platform: 'Telegram', label: lt(), displayHandle: '', url: '' }),
    preview: (i) => ({ title: String(i.platform), subtitle: String(i.displayHandle ?? '') }),
  },
];
