import { createInstance, type i18n as I18nInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LOCALE, isLocale, type Locale } from './seo';

export { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from './seo';

type Messages = Record<string, unknown>;

// Каждый язык — отдельный чанк: в браузер едет только язык страницы, а не все три (~75 КБ gzip).
const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  ru: () => import('./locales/ru.json'),
  en: () => import('./locales/en.json'),
  kk: () => import('./locales/kk.json'),
};

// На сервере рендер синхронный, поэтому там сразу лежат все языки. В клиентской сборке typeof window
// подставляется при компиляции, и ветка с require вырезается вместе с файлами.
/* eslint-disable @typescript-eslint/no-require-imports */
const messages: Partial<Record<Locale, Messages>> =
  typeof window === 'undefined'
    ? {
        ru: require('./locales/ru.json'),
        en: require('./locales/en.json'),
        kk: require('./locales/kk.json'),
      }
    : {};
/* eslint-enable @typescript-eslint/no-require-imports */

const pending: Partial<Record<Locale, Promise<void>>> = {};

/** null — тексты уже в памяти; иначе промис для use(): он один на язык, как того требует React. */
export function loadMessages(locale: Locale): Promise<void> | null {
  if (messages[locale]) return null;
  return (pending[locale] ??= loaders[locale]().then(
    (module) => {
      messages[locale] = module.default;
    },
    (error) => {
      // Сеть моргнула: забываем промис, чтобы следующая попытка загрузила язык заново.
      delete pending[locale];
      throw error;
    },
  ));
}

function build(locale: Locale): I18nInstance {
  const instance = createInstance();
  instance.use(initReactI18next).init({
    resources: Object.fromEntries(Object.entries(messages).map(([lng, translation]) => [lng, { translation }])),
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
  return instance;
}

let clientInstance: I18nInstance | null = null;

/**
 * Язык определяется адресом страницы, а не хранилищем браузера.
 *
 * На сервере каждый запрос получает собственный экземпляр: общий синглтон
 * протекал бы между параллельными запросами с разными языками — один
 * запрос переключил бы язык, а соседний отрендерился бы на чужом.
 * В браузере тексты языка должны быть загружены заранее — см. loadMessages.
 */
export function getI18n(locale: Locale): I18nInstance {
  if (typeof window === 'undefined') return build(locale);

  if (!clientInstance) {
    clientInstance = build(locale);
  } else if (clientInstance.language !== locale) {
    clientInstance.addResourceBundle(locale, 'translation', messages[locale]);
    clientInstance.changeLanguage(locale);
  }
  return clientInstance;
}

/**
 * Текущий язык для кода вне React (сторы, обработчики).
 * На сервере экземпляр создаётся под запрос, поэтому там возвращаем язык
 * по умолчанию — вызывающий код работает в браузере.
 */
export function getCurrentLanguage(): Locale {
  if (typeof window === 'undefined' || !clientInstance) return DEFAULT_LOCALE;
  return isLocale(clientInstance.language) ? clientInstance.language : DEFAULT_LOCALE;
}
