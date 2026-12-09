'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { GOALS, trackGoal } from '@/src/analytics';
import { SERVICES } from '@/src/data/services';

const STEPS = [1, 2, 3, 4] as const;

/** Услуги списком и под ними четыре шага работы — на главной вместо отдельного блока «Процесс». */
export function Services() {
  const { t } = useTranslation();

  return (
    <section id="services" className="scroll-mt-32 bg-ink font-montserrat text-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 pt-20 lg:gap-14 lg:px-20 lg:pt-28">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          <div className="flex flex-col gap-4">
            <h2 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] lg:text-[48px]">{t('services.home.title')}</h2>
            <p className="text-[15px] leading-[1.55] text-white/70 lg:text-[17px]">{t('services.home.lead')}</p>
          </div>
          <ul className="border-t border-white/12">
            {SERVICES.map(({ key, slug }) => (
              <li key={key} className="border-b border-white/12">
                <Link
                  href={`/services/${slug}`}
                  onClick={() => trackGoal(GOALS.navClick, { item: `/services/${slug}`, place: 'home_services' })}
                  className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 lg:py-[22px]"
                >
                  <span className="text-[18px] font-semibold tracking-[-0.02em] transition-colors group-hover:text-lime-fg lg:text-[22px] lg:tracking-[-0.03em]">
                    {t(`services.${key}.title`)}
                  </span>
                  <span className="text-[13px] text-white/60 sm:text-right lg:text-[14px]">{t(`services.${key}.tags`)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <ol id="process" className="grid scroll-mt-32 grid-cols-2 gap-x-4 gap-y-5 rounded-[20px] bg-white/[0.04] p-5 lg:grid-cols-4 lg:gap-8 lg:rounded-[24px] lg:p-8">
          {STEPS.map((n) => (
            <li key={n} className="flex flex-col gap-1 lg:gap-2">
              <span className="text-[12px] font-semibold text-lime-fg lg:text-[13px]">{t('process.stepLabel', { n })}</span>
              <span className="text-[16px] font-semibold lg:text-[18px]">{t(`process.step${n}.title`)}</span>
              <span className="text-[13px] leading-[1.5] text-white/65 lg:text-[15px]">{t(`process.step${n}.text`)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
