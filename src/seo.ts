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

const META_MIN = 120;
const META_MAX = 160;

/** meta description на 120–160 символов, как просят Bing и Google.
 *  Части добавляются по очереди, пока текст короче 120; длинный режется по концу
 *  предложения, а если его нет в окне 120–160, то по слову с «…». */
export function metaDescription(...parts: (string | undefined)[]): string {
  let text = '';
  for (const part of parts) {
    const clean = part?.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    text = text ? `${text} ${clean}` : clean;
    if (text.length >= META_MIN) break;
  }
  if (text.length <= META_MAX) return text;
  const window = text.slice(0, META_MAX);
  const sentenceEnd = Math.max(...['. ', '! ', '? '].map((s) => window.lastIndexOf(s)));
  if (sentenceEnd + 1 >= META_MIN) return window.slice(0, sentenceEnd + 1);
  return `${window.slice(0, window.lastIndexOf(' ', META_MAX - 1)).replace(/[\s,;:—–-]+$/, '')}…`;
}
