'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { ArrowRight, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GOALS, trackGoal } from '@/src/analytics';
import { CaseMedia, caseCover } from './CaseGridCard';
import type { Case } from '@/src/data/content';

// Платформы — те же строки, что в cases.platforms в базе.
const ICONS: Record<string, string> = { iOS: 'apple', macOS: 'apple', Android: 'android', Windows: 'windows', Web: 'web' };

export function PlatformIcon({ name, size = 24 }: { name: string; size?: number }) {
  if (!ICONS[name]) return <Send size={size} aria-hidden className="shrink-0" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/assets/hero/${ICONS[name]}.svg`} alt="" width={size} height={size} className="invert-light shrink-0" />;
}

/** Сначала кейсы с видео, порядок внутри — как в таблице cases (sort). */
export const byVideo = (cases: Case[]) => [...cases.filter((c) => c.video), ...cases.filter((c) => !c.video)];
export const casesOn = (cases: Case[], platform: string) => byVideo(cases.filter((c) => c.platforms.includes(platform)));

// Делится на 2, 3 и 4 колонки: последний ряд сетки всегда полный.
const LIMIT = 12;
const H2 = 'text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] lg:text-[48px]';

/** Карточки платформ услуги и кейсы с вкладками по платформам. Без платформ (UX/UI, аудит) — все кейсы без вкладок. */
export function ServiceCases({ serviceKey, platforms, cases }: { serviceKey: string; platforms: readonly string[]; cases: Case[] }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState('all');
  const [all, setAll] = useState(false);
  const inService = byVideo(platforms.length ? cases.filter((c) => c.platforms.some((p) => platforms.includes(p))) : cases);
  const list = tab === 'all' ? inService : casesOn(cases, tab);
  const shown = all ? list : list.slice(0, LIMIT);
  const few = list.length <= 2;
  const pick = (p: string) => {
    setTab(p);
    setAll(false);
  };

  return (
    <>
      {platforms.length > 0 && (
        <section className="bg-ink font-montserrat text-white">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 pt-20 lg:gap-10 lg:px-20 lg:pt-28">
            <h2 className={H2}>{t(`services.page.${serviceKey}.platformsTitle`)}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
              {platforms.map((p) => {
                const cs = casesOn(cases, p);
                return (
                  <article key={p} className="flex flex-col gap-5 rounded-[24px] border border-white/8 bg-white/[0.04] p-6 lg:p-8">
                    <div className="flex items-center gap-3.5">
                      <span className="flex rounded-[16px] bg-white/8 p-3">
                        <PlatformIcon name={p} size={28} />
                      </span>
                      <h3 className="text-[24px] font-semibold tracking-[-0.03em] lg:text-[28px]">{p}</h3>
                    </div>
                    <p className="text-[15px] leading-relaxed text-white/70 lg:text-[16px]">{t(`services.platforms.${p}.text`)}</p>
                    <ul className="flex flex-wrap gap-2">
                      {(t(`services.platforms.${p}.features`, { returnObjects: true }) as string[]).map((f) => (
                        <li key={f} className="rounded-[40px] border border-white/15 px-3.5 py-1.5 text-[13px] font-medium">
                          {f}
                        </li>
                      ))}
                    </ul>
                    {cs.length > 0 && (
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                        <span className="flex items-center gap-2.5 text-[14px] text-white/60">
                          <span className="flex">
                            {cs.slice(0, 4).map((c) => (
                              <span key={c.id} className="relative -mr-2 size-8 overflow-hidden rounded-[10px] border-2 border-surface">
                                <Image src={caseCover(c)} alt="" fill sizes="32px" className="object-cover" />
                              </span>
                            ))}
                          </span>
                          <span className="ml-2">
                            {cs.slice(0, 2).map((c) => c.name).join(', ')}
                            {cs.length > 2 && ` ${t('services.page.andOthers')}`}
                          </span>
                        </span>
                        <a
                          href="#service-cases"
                          onClick={() => pick(p)}
                          className="group flex shrink-0 items-center gap-2 text-[15px] font-semibold text-lime-fg"
                        >
                          {t('services.page.casesCount', { count: cs.length })}
                          <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                        </a>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section id="service-cases" className="scroll-mt-32 bg-ink font-montserrat text-white">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 pt-20 lg:px-20 lg:pt-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className={H2}>{t(`services.page.${serviceKey}.casesTitle`)}</h2>
            {platforms.length > 0 && (
              <div role="tablist" aria-label={t('services.page.platformTabs')} className="flex flex-wrap gap-1 rounded-[40px] border border-white/20 p-1">
                {[['all', t('services.page.allTab'), inService.length] as const, ...platforms.map((p) => [p, p, casesOn(cases, p).length] as const)].map(
                  ([key, label, count]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={tab === key}
                      onClick={() => pick(key)}
                      className={`h-10 cursor-pointer rounded-[40px] px-4 text-[14px] font-semibold transition-colors ${
                        tab === key ? 'bg-white text-ink' : 'hover:text-lime-fg'
                      }`}
                    >
                      {label} <span className="opacity-65">{count}</span>
                    </button>
                  ),
                )}
              </div>
            )}
          </div>

          {/* На телефоне — лента со свайпом, с md — сетка; два кейса и меньше — крупно в две колонки. */}
          <ul
            className={`-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-x-5 md:gap-y-9 md:overflow-visible md:px-0 ${
              few ? '' : 'lg:grid-cols-3 xl:grid-cols-4'
            }`}
          >
            {shown.map((project) => (
              <li key={project.id} className="w-[280px] shrink-0 snap-start md:w-auto">
                <Link
                  href={`/cases/${project.id}`}
                  onClick={() => trackGoal(GOALS.caseOpen, { name: project.name, platform: project.platforms.join(' / '), place: `service_${serviceKey}` })}
                  className="group flex flex-col gap-3.5"
                >
                  <span className="relative block aspect-video overflow-hidden rounded-[16px] bg-white/5">
                    <CaseMedia project={project} sizes={few ? '(min-width: 768px) 50vw, 280px' : '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 280px'} />
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <span className={`font-semibold tracking-[-0.02em] transition-colors group-hover:text-lime-fg ${few ? 'text-[20px] lg:text-[26px]' : 'text-[16px] lg:text-[18px]'}`}>
                      {project.name}
                    </span>
                    <span className="line-clamp-2 text-[13px] leading-[1.5] text-white/65 lg:text-[14px]">{project.description.split(/\n\s*\n/)[0]}</span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {project.platforms.map((p) => (
                      <span
                        key={p}
                        className={`rounded-[40px] px-2.5 py-1 text-[12px] font-semibold ${
                          platforms.includes(p) ? 'bg-lime text-onlime' : 'border border-white/20 text-white/75'
                        }`}
                      >
                        {p}
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {!all && list.length > LIMIT && (
            <button
              type="button"
              onClick={() => setAll(true)}
              className="h-[52px] cursor-pointer self-center rounded-[40px] border border-white/30 px-7 text-[15px] font-semibold transition-colors hover:border-lime-fg hover:text-lime-fg"
            >
              {t('services.page.showMore', { count: list.length - LIMIT })}
            </button>
          )}
        </div>
      </section>
    </>
  );
}

type Step = { title: string; text: string };

/** «Что входит в работу»: общие шаги, последний (релиз) свой у каждой услуги; у аудита все четыре свои. */
export function ServiceScope({ serviceKey }: { serviceKey: string }) {
  const { t } = useTranslation();
  const own = t(`services.scope.${serviceKey}`, { returnObjects: true, defaultValue: null }) as Step[] | Step | null;
  const steps = Array.isArray(own) ? own : [...(t('services.scope.steps', { returnObjects: true }) as Step[]), own as Step];

  return (
    <section className="bg-ink font-montserrat text-white">
      <div className="mx-auto grid w-full max-w-[1440px] gap-6 px-6 pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:px-20 lg:pt-28">
        <div className="flex flex-col gap-4">
          <h2 className={H2}>{t('services.scope.title')}</h2>
          <p className="text-[16px] leading-relaxed text-white/70 lg:text-[17px]">{t(`services.scope.lead_${serviceKey}`, { defaultValue: t('services.scope.lead') })}</p>
        </div>
        <ol className="border-t border-white/12">
          {steps.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[48px_minmax(0,1fr)] gap-4 border-b border-white/12 py-5 lg:grid-cols-[56px_minmax(0,1fr)] lg:py-6">
              <span className="text-[14px] font-semibold text-lime-fg">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex flex-col gap-1.5">
                <span className="text-[18px] font-semibold tracking-[-0.02em] lg:text-[20px]">{step.title}</span>
                <span className="text-[14px] leading-relaxed text-white/65 lg:text-[15px]">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
