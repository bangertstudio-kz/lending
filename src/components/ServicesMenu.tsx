'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GOALS, trackGoal } from '@/src/analytics';
import type { SearchCase } from '@/src/data/content';
import { ALL_SERVICES, NICHES, SERVICE_GROUPS } from '@/src/data/services';
import { matches, searchWords } from '@/src/data/search';
import { TECHNOLOGIES } from '@/src/data/technologies';
import { TechTile } from './Technologies';

// Кейсы для поиска грузятся при первом открытии меню (pages/api/search.ts), по одному запросу на язык.
const index: Record<string, Promise<SearchCase[]>> = {};
const loadIndex = (locale: string) =>
  (index[locale] ??= fetch(`/api/search?locale=${locale}`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .catch(() => {
      delete index[locale]; // не запоминаем сбой: следующее открытие меню попробует снова
      return [];
    }));

const GROUP_LABEL = 'px-3 pb-2 text-[12px] font-semibold tracking-[0.06em] uppercase text-white/55';
const ROW = 'rounded-[12px] px-3 transition-colors hover:bg-white/6 focus-visible:bg-white/6';
const CHIP = 'rounded-[40px] border border-white/25 px-3.5 py-1.5 text-[13px] font-medium transition-colors hover:border-lime-fg hover:text-lime-fg';

/**
 * Мега-меню «Услуги» в шапке (xl+): колонки услуг и ниш, а при вводе запроса — результаты поиска
 * по услугам, нишам и кейсам. Открывается на CSS (наведение и фокус), как остальные выпадающие пункты;
 * пока в поле есть фокус, меню не закрывается. children — пункт шапки, который его раскрывает.
 */
export function ServicesMenu({ children }: { children: React.ReactNode }) {
  const { t, i18n } = useTranslation();
  const [cases, setCases] = useState<SearchCase[]>([]);
  const [query, setQuery] = useState('');
  // После клика по ссылке меню прячется, хотя курсор ещё над ним; снова откроется после ухода курсора.
  const [closed, setClosed] = useState(false);

  const words = searchWords(query);
  const searching = words.length > 0;
  const services = ALL_SERVICES.map((s) => ({
    ...s,
    title: t(`services.${s.key}.title`),
    text: t(`services.${s.key}.description`),
  }));
  const niches = NICHES.map((key) => ({ key, title: t(`services.niches.${key}`), count: cases.filter((c) => c.niche === key).length }));
  const nicheTitle = (key: string | null) => (key ? t(`services.niches.${key}`) : '');

  const serviceHits = services.filter((s) => matches(words, `${s.title} ${s.text} ${t(`services.${s.key}.keywords`)}`));
  const nicheHits = niches.filter((n) => matches(words, n.title));
  const caseHits = cases.filter((c) =>
    matches(words, `${c.name} ${c.summary} ${c.platforms.join(' ')} ${nicheTitle(c.niche)} ${c.keywords}`),
  );
  const techHits = TECHNOLOGIES.filter((tech) => matches(words, `${tech.name} ${tech.slug} ${t(`technologies.items.${tech.slug}.short`)}`));
  const found = serviceHits.length + nicheHits.length + caseHits.length + techHits.length;

  // Что ищут — в Метрику, когда человек перестал печатать: по этим запросам решаем, какие услуги добавить.
  useEffect(() => {
    if (!searching) return;
    const id = setTimeout(() => trackGoal(GOALS.servicesSearch, { query: query.trim(), found }), 1500);
    return () => clearTimeout(id);
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps -- found зависит от query

  const close = (item: string) => {
    trackGoal(GOALS.navClick, { item, place: 'dropdown', external: false });
    (document.activeElement as HTMLElement | null)?.blur();
    setClosed(true);
    setQuery('');
  };
  const load = () => loadIndex(i18n.language).then(setCases);

  return (
    <div className="group" onMouseEnter={load} onFocus={load} onMouseLeave={() => setClosed(false)}>
      {children}
      {/* Панель на всю ширину шапки (header — relative). -mt-5 pt-5 — прозрачный мостик от пункта к панели. */}
      <div
        className={`invisible absolute inset-x-0 top-full -mt-5 pt-5 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 ${
          closed ? '!invisible !opacity-0' : ''
        }`}
      >
        <div className="mx-auto max-w-[1920px] px-10 2xl:px-20">
          <div className="mt-3 flex max-h-[calc(100dvh-120px)] flex-col gap-6 overflow-y-auto rounded-[24px] border border-white/12 bg-ink p-7 shadow-[0_20px_60px_var(--shadow-pop)]">
            <div className="flex items-center gap-4">
              <label className="flex h-14 flex-1 items-center gap-3 rounded-[40px] border border-white/20 bg-white/4 px-5 transition-colors focus-within:border-lime-fg">
                <Search size={20} aria-hidden className="shrink-0 opacity-60" />
                <span className="sr-only">{t('services.menu.searchLabel')}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('services.menu.searchPlaceholder')}
                  className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-white/45 [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={t('services.menu.clear')}
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                  >
                    <X size={14} aria-hidden />
                  </button>
                )}
              </label>
              {searching && <span className="text-[13px] whitespace-nowrap text-white/55">{t('services.menu.found', { n: found })}</span>}
            </div>

            {searching ? (
              <div className="grid min-h-[360px] grid-cols-[320px_1fr] gap-8">
                <div className="flex flex-col gap-5">
                  {serviceHits.length > 0 && (
                    <div className="flex flex-col gap-1">
                      <span className={GROUP_LABEL}>{t('services.menu.services')}</span>
                      {serviceHits.map((s) => (
                        <Link key={s.slug} href={`/services/${s.slug}`} onClick={() => close(`/services/${s.slug}`)} className={`${ROW} flex flex-col gap-0.5 py-2.5`}>
                          <span className="text-[16px] leading-6 font-semibold">{s.title}</span>
                          <span className="text-[13px] leading-5 text-white/60">{s.text}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {techHits.length > 0 && (
                    <div className="flex flex-col gap-1">
                      <span className={GROUP_LABEL}>{t('technologies.title')}</span>
                      {techHits.map((tech) => (
                        <Link key={tech.slug} href={`/technologies/${tech.slug}`} onClick={() => close(`/technologies/${tech.slug}`)} className={`${ROW} flex items-center gap-3 py-2`}>
                          <TechTile tech={tech} />
                          <span className="flex flex-col">
                            <span className="text-[15px] leading-5 font-semibold">{tech.name}</span>
                            <span className="text-[12px] leading-[17px] text-white/60">{t(`technologies.items.${tech.slug}.short`)}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {nicheHits.length > 0 && (
                    <div className="flex flex-wrap gap-2 px-3">
                      {nicheHits.map((n) => (
                        <button key={n.key} type="button" onClick={() => setQuery(n.title)} className={`${CHIP} cursor-pointer`}>
                          {n.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <span className={`${GROUP_LABEL} px-0`}>
                    {t('services.menu.cases')} · {caseHits.length}
                  </span>
                  {caseHits.length > 0 ? (
                    <ul className="grid grid-cols-3 gap-3.5">
                      {caseHits.slice(0, 6).map((c) => (
                        <li key={c.id}>
                          <Link
                            href={`/cases/${c.id}`}
                            onClick={() => {
                              trackGoal(GOALS.caseOpen, { name: c.name, platform: c.platforms.join(' / '), place: 'services_search' });
                              close(`/cases/${c.id}`);
                            }}
                            className="flex h-full overflow-hidden rounded-[16px] border border-white/12 transition-colors hover:border-lime-fg"
                          >
                            <span className="relative w-24 shrink-0 bg-white/6">
                              <Image src={c.image} alt="" fill sizes="96px" className="object-cover" />
                            </span>
                            <span className="flex min-w-0 flex-col gap-1 p-3">
                              <span className="text-[15px] leading-5 font-semibold">{c.name}</span>
                              <span className="line-clamp-2 text-[13px] leading-[18px] text-white/65">{c.summary}</span>
                              <span className="text-[12px] text-white/50">{c.platforms.join(' · ')}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex flex-col items-start gap-3 rounded-[16px] border border-dashed border-white/20 p-7">
                      <span className="text-[18px] font-semibold">{t('services.menu.emptyTitle')}</span>
                      <span className="text-[14px] leading-5 text-white/70">{t('services.menu.emptyText')}</span>
                      <Link
                        href="/#contact"
                        onClick={() => close('/#contact')}
                        className="flex h-12 items-center rounded-[40px] bg-lime px-6 text-[15px] font-semibold text-onlime transition-opacity hover:opacity-85"
                      >
                        {t('hero.ctaConsultation')}
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-[1fr_1fr_1fr_260px] gap-7">
                {SERVICE_GROUPS.map((group) => (
                  <div key={group} className="flex flex-col gap-1">
                    <span className={GROUP_LABEL}>{t(`services.menu.${group}`)}</span>
                    {services
                      .filter((s) => s.group === group)
                      .map((s) => (
                        <Link key={s.slug} href={`/services/${s.slug}`} onClick={() => close(`/services/${s.slug}`)} className={`${ROW} group/item flex items-start justify-between gap-3 py-2.5`}>
                          <span className="flex flex-col gap-0.5">
                            <span className="text-[16px] leading-6 font-semibold">{s.title}</span>
                            <span className="text-[13px] leading-5 text-white/60">{s.text}</span>
                          </span>
                          <ArrowRight size={18} aria-hidden className="mt-0.5 shrink-0 text-lime-fg opacity-0 transition-opacity group-hover/item:opacity-100" />
                        </Link>
                      ))}
                  </div>
                ))}
                <div className="flex flex-col gap-0.5">
                  <span className={GROUP_LABEL}>{t('services.menu.niches')}</span>
                  {niches.map((n) => (
                    <button
                      key={n.key}
                      type="button"
                      onClick={() => setQuery(n.title)}
                      className={`${ROW} flex cursor-pointer items-center justify-between gap-3 py-2 text-left text-[15px] leading-5 font-medium`}
                    >
                      {n.title}
                      {n.count > 0 && <span className="text-[12px] text-white/55">{n.count}</span>}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-4 rounded-[18px] bg-white/4 p-5">
                  <p className="text-[14px] leading-5 text-white/75">{t('services.menu.ctaText')}</p>
                  <Link
                    href="/calculator"
                    onClick={() => close('/calculator')}
                    className="flex h-12 items-center justify-center rounded-[40px] bg-lime text-[15px] font-semibold text-onlime transition-opacity hover:opacity-85"
                  >
                    {t('services.menu.calculator')}
                  </Link>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
              <span className="mr-1.5 text-[13px] text-white/55">{t('services.menu.popularLabel')}</span>
              {(t('services.menu.popular', { returnObjects: true }) as string[]).map((tag) => (
                <button key={tag} type="button" onClick={() => setQuery(tag)} className={`${CHIP} cursor-pointer`}>
                  {tag}
                </button>
              ))}
              <Link href="/cases" onClick={() => close('/cases')} className="ml-auto flex items-center gap-1.5 text-[14px] font-semibold text-white/80 transition-colors hover:text-lime-fg">
                {t('services.menu.allCases')}
                <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
