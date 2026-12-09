'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GOALS, trackGoal } from '@/src/analytics';
import { CaseMedia } from './CaseGridCard';
import type { Case } from '@/src/data/content';

// На главной витрина из четырёх кейсов: сначала с видео, по порядку таблицы cases (sort); остальные на /cases.
const SHOWN = 4;
const showcase = (cases: Case[]) => [...cases.filter((c) => c.video), ...cases.filter((c) => !c.video)].slice(0, SHOWN);

export function CaseStudies({ cases }: { cases: Case[] }) {
  const { t } = useTranslation();

  return (
    <section id="case-studies" className="scroll-mt-32 bg-ink font-montserrat text-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 pt-20 lg:gap-10 lg:px-20 lg:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] lg:text-[48px]">{t('caseStudies.home.heading')}</h2>
          <Link
            href="/cases"
            onClick={() => trackGoal(GOALS.casesViewAll)}
            className="group flex items-center gap-1.5 text-[15px] font-semibold transition-colors hover:text-lime-fg"
          >
            {t('caseStudies.home.all', { count: cases.length })}
            <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* На телефоне — лента со свайпом, с md — сетка. */}
        <ul className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-x-5 md:gap-y-8 md:overflow-visible md:px-0 xl:grid-cols-4">
          {showcase(cases).map((project) => (
            <li key={project.id} className="w-[280px] shrink-0 snap-start md:w-auto">
              <Link
                href={`/cases/${project.id}`}
                onClick={() => trackGoal(GOALS.caseOpen, { name: project.name, platform: project.platforms.join(' / '), place: 'home' })}
                className="group flex flex-col gap-3.5"
              >
                <span className="relative block aspect-video overflow-hidden rounded-[16px] bg-white/5">
                  <CaseMedia project={project} sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 280px" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-[16px] font-semibold tracking-[-0.02em] transition-colors group-hover:text-lime-fg lg:text-[18px]">
                    {project.name}
                  </span>
                  <span className="line-clamp-2 text-[13px] leading-[1.5] text-white/65 lg:text-[14px]">
                    {project.description.split(/\n\s*\n/)[0]}
                  </span>
                  <span className="text-[13px] text-white/60">{project.platforms.join(', ')}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
