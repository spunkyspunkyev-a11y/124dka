import { getLocales } from 'expo-localization';
import { translations, Locale } from './translations';

let currentLocale: Locale = 'en';

export function initI18n() {
  const deviceLocale = getLocales()[0]?.languageCode?.toLowerCase() as Locale;
  const supported: Locale[] = ['en', 'de', 'fr', 'es', 'ar', 'sr', 'pl', 'pt'];
  if (supported.includes(deviceLocale)) {
    currentLocale = deviceLocale;
  }
}

export function setLocale(locale: Locale) {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const lang = translations[currentLocale] || translations.en;
  let str = lang[key] || translations.en[key] || key;
  if (vars) {
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(`{{${k}}}`, String(v));
    });
  }
  return str;
}

export const SUPPORTED_LOCALES: { code: Locale; name: string; flag: string }[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'sr', name: 'Srpski', flag: '🇷🇸' },
  { code: 'pl', name: 'Polski', flag: '🇵🇱' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
];
