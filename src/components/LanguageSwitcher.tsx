'use client';

import { useRouter } from 'next/router';
import { DEFAULT_LOCALE, LOCALES, LOCALE_LABELS, isLocale, type Locale } from '@/src/seo';
import { GOALS, trackGoal } from '@/src/analytics';

interface LanguageSwitcherProps {
  onLanguageChange?: () => void;
}

/**
 * Языки — строкой во всю ширину прямо в меню. Выпадающий список внизу меню
 * обрезался его overflow-y-auto: панель начинала скроллиться вместо показа списка.
 */
export function LanguageSwitcher({ onLanguageChange }: LanguageSwitcherProps) {
  const router = useRouter();
  const current = isLocale(router.locale) ? router.locale : DEFAULT_LOCALE;

  const select = (locale: Locale) => {
    if (locale === current) return;
    trackGoal(GOALS.langChange, { from: current, to: locale });
    // Язык — часть адреса, а не состояние в браузере: так каждая версия
    // существует по своему URL и попадает в индекс.
    const { pathname, asPath, query } = router;
    router.push({ pathname, query }, asPath, { locale, scroll: false });
    onLanguageChange?.();
  };

  return (
    <div role="group" className="grid grid-cols-3 gap-1 rounded-[40px] border border-white/20 p-1">
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-pressed={locale === current}
          onClick={() => select(locale)}
          className={`rounded-[40px] py-2.5 text-[14px] font-semibold transition-colors ${
            locale === current ? 'bg-white text-ink' : 'opacity-75 hover:opacity-100'
          }`}
        >
          {LOCALE_LABELS[locale]}
        </button>
      ))}
    </div>
  );
}
