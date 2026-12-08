export const SITE_URL = 'https://bangertstudio.kz';

export const LOCALES = ['ru', 'en', 'kk'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ru';

/** Подписи в переключателе — на самом языке, а не в переводе на текущий. */
export const LOCALE_LABELS: Record<Locale, string> = {
  ru: 'Русский',
  en: 'English',
  kk: 'Қазақша',
};

/** Значение og:locale для каждого языка. */
export const OG_LOCALES: Record<Locale, string> = {
  ru: 'ru_RU',
  en: 'en_US',
  kk: 'kk_KZ',
};

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.includes(value as Locale);
}

/**
 * Единственное место, где собирается адрес страницы.
 *
 * Форма адреса должна совпадать в canonical, hreflang и sitemap: `/en` и
 * `/en/` для поисковика — разные URL, и рассинхрон дробит сигнал между ними.
 * Договорённость: `/` со слешем, всё остальное без — включая `/en`,
 * иначе Next отвечает 308 с `/en/` на `/en`, и canonical ведёт на редирект.
 */
export function urlFor(locale: string, path: string): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
  if (path === '/') return prefix ? `${SITE_URL}${prefix}` : `${SITE_URL}/`;
  return `${SITE_URL}${prefix}${path}`;
}
