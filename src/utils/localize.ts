import type { LanguageCode, LocalizedText } from '../types/i18n';

export function getLocalizedText(
  text: LocalizedText | undefined | null,
  language: LanguageCode
): string {
  if (!text) return '';

  const primary = text[language]?.trim();
  if (primary) return primary;

  const fallbackLang: LanguageCode = language === 'uz' ? 'en' : 'uz';
  const fallback = text[fallbackLang]?.trim();
  return fallback || '';
}