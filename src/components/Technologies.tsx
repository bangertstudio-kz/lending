'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GOALS, trackGoal } from '@/src/analytics';
import { TECH_GROUPS, TECHNOLOGIES, type TechGroup, type Technology } from '@/src/data/technologies';

// Плитка с двумя буквами вместо логотипа: чужие логотипы на сайт не тащим. Цвет — по группе, классы темы.
const TILE: Record<TechGroup, string> = {
  mobile: 'bg-lime text-onlime',
  web: 'bg-lime/15 text-lime-fg',
  desktop: 'bg-white/10 text-white',
  backend: 'border border-white/20 text-white',
  infra: 'border border-lime-fg/50 text-lime-fg',
};

export function TechTile({ tech, size = 'sm' }: { tech: Technology; size?: 'sm' | 'lg' }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center font-bold ${TILE[tech.group]} ${
        size === 'lg' ? 'size-12 rounded-[14px] text-[16px]' : 'size-9 rounded-[10px] text-[13px]'
      }`}
    >
      {tech.mono}
    </span>
  );
}

/** Выпадающая панель «Технологии» в шапке (xl+): пять колонок по группам. children — пункт шапки. */
export function TechMenu({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const track = (item: string) => {
    trackGoal(GOALS.navClick, { item, place: 'dropdown', external: false });
    (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <div className="group">
      {children}
      {/* Как у меню услуг: панель на всю ширину шапки, -mt-5 pt-5 — мостик от пункта к панели. */}
      <div className="invisible absolute inset-x-0 top-full -mt-5 pt-5 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
        <div className="mx-auto max-w-[1920px] px-10 2xl:px-20">
          <div className="mt-3 flex max-h-[calc(100dvh-120px)] flex-col gap-5 overflow-y-auto rounded-[24px] border border-white/12 bg-ink p-7 shadow-[0_20px_60px_var(--shadow-pop)]">
            <div className="grid grid-cols-5 gap-4">
              {TECH_GROUPS.map((group) => (
                <div key={group} className="flex flex-col gap-0.5">
                  <div className="flex items-baseline justify-between px-2.5 pb-2.5">
                    <span className="text-[12px] font-semibold tracking-[0.06em] text-white/55 uppercase">{t(`technologies.groups.${group}.short`)}</span>
                    <span className="text-[12px] text-white/45">{t(`technologies.groups.${group}.platforms`)}</span>
                  </div>
                  {TECHNOLOGIES.filter((tech) => tech.group === group).map((tech) => (
                    <Link
                      key={tech.slug}
                      href={`/technologies/${tech.slug}`}
                      onClick={() => track(`/technologies/${tech.slug}`)}
                      className="group/item flex items-center gap-3 rounded-[12px] px-2.5 py-2 transition-colors hover:bg-white/6 focus-visible:bg-white/6"
                    >
                      <TechTile tech={tech} />
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[15px] leading-5 font-semibold transition-colors group-hover/item:text-lime-fg">{tech.name}</span>
                        <span className="text-[12px] leading-[17px] text-white/60">{t(`technologies.items.${tech.slug}.short`)}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 border-t border-white/10 pt-5">
              <span className="text-[14px] text-white/75">{t('technologies.menu.pick')}</span>
              <Link
                href="/#contact"
                onClick={() => track('/#contact')}
                className="flex h-10 items-center rounded-[40px] bg-lime px-5 text-[14px] font-semibold text-onlime transition-opacity hover:opacity-85"
              >
                {t('technologies.menu.pickButton')}
              </Link>
              <Link
                href="/technologies"
                onClick={() => track('/technologies')}
                className="ml-auto flex items-center gap-1.5 text-[14px] font-semibold text-white/80 transition-colors hover:text-lime-fg"
              >
                {t('technologies.menu.all')}
                <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
