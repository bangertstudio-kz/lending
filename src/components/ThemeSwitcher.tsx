import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { Monitor, Moon, Sun } from 'lucide-react';

type Theme = 'system' | 'light' | 'dark';
const THEMES = [
  { key: 'system', Icon: Monitor },
  { key: 'light', Icon: Sun },
  { key: 'dark', Icon: Moon },
] as const;

declare global {
  interface Window {
    __applyTheme?: () => void;
  }
}

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const read = (): Theme => {
  const t = localStorage.getItem('theme');
  return t === 'light' || t === 'dark' ? t : 'system';
};

/** Тема в меню: как в системе, светлая или тёмная. Сам data-theme ставит скрипт из _document. */
export function ThemeSwitcher() {
  const { t } = useTranslation();
  const current = useSyncExternalStore(subscribe, read, () => 'system' as Theme);

  const select = (theme: Theme) => {
    if (theme === 'system') localStorage.removeItem('theme');
    else localStorage.setItem('theme', theme);
    window.__applyTheme?.();
    listeners.forEach((cb) => cb());
  };

  return (
    <div role="group" aria-label={t('header.theme')} className="grid grid-cols-3 gap-1 rounded-[40px] border border-white/20 p-1">
      {THEMES.map(({ key, Icon }) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === current}
          onClick={() => select(key)}
          className={`flex items-center justify-center gap-2 rounded-[40px] py-2.5 text-[14px] font-semibold transition-colors ${
            key === current ? 'bg-white text-ink' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <Icon size={16} aria-hidden />
          {t(`header.theme_${key}`)}
        </button>
      ))}
    </div>
  );
}
