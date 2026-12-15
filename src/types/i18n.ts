export type LanguageCode = 'uz' | 'en';

export interface LocalizedText {
  uz: string;
  en: string;
}

export interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  toggleLanguage: () => void;
}