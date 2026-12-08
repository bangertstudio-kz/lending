'use client';

import { useRouter } from 'next/router';
import { DEFAULT_LOCALE, LOCALES, LOCALE_LABELS, isLocale, type Locale } from '@/src/seo';
import { GOALS, trackGoal } from '@/src/analytics';

interface LanguageSwitcherProps {
  onLanguageChange?: () => void;
}

/**
 * Языки — строкой прямо в меню, как география. Выпадающий список внизу меню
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
    <div role="group" className="flex rounded-[40px] border border-white/12 p-1">
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-label={LOCALE_LABELS[locale]}
          aria-pressed={locale === current}
          onClick={() => select(locale)}
          className={`rounded-[40px] px-3 py-1.5 text-[14px] leading-5 font-medium tracking-[-0.02em] uppercase transition-colors ${
            locale === current ? 'bg-lime text-ink' : 'opacity-60 hover:opacity-100'
          }`}
        >
          {locale}
        </button>
      ))}
    </div>
  );
}
