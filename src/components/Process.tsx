'use client';

import { useTranslation } from 'react-i18next';

const STEPS = [1, 2, 3, 4] as const;
const TAGS = [1, 2, 3] as const;

/** Четыре шага работы — в той же сетке, что «Что входит в работу» на страницах услуг. */
export function Process() {
  const { t } = useTranslation();

  return (
    <section id="process" className="scroll-mt-32 bg-ink font-montserrat text-white">
      <div className="mx-auto grid w-full max-w-[1440px] gap-6 px-6 pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:px-20 lg:pt-28">
        <div className="flex flex-col gap-4">
          <h2 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] lg:text-[48px]">
            {t('process.title1')} {t('process.title2')} <span className="text-lime-fg">{t('process.title3')}</span>
          </h2>
          <p className="text-[16px] leading-relaxed text-white/70 lg:text-[17px]">{t('process.lead')}</p>
        </div>
        <ol className="border-t border-white/12">
          {STEPS.map((n) => (
            <li key={n} className="grid grid-cols-[48px_minmax(0,1fr)] gap-4 border-b border-white/12 py-5 lg:grid-cols-[56px_minmax(0,1fr)] lg:py-6">
              <span className="text-[14px] font-semibold text-lime-fg">{String(n).padStart(2, '0')}</span>
              <span className="flex flex-col gap-1.5">
                <span className="text-[18px] font-semibold tracking-[-0.02em] lg:text-[20px]">{t(`process.step${n}.title`)}</span>
                <span className="text-[14px] leading-relaxed text-white/65 lg:text-[15px]">{t(`process.step${n}.text`)}</span>
                <span className="mt-1.5 flex flex-wrap gap-1.5">
                  {TAGS.map((k) => (
                    <span key={k} className="rounded-[30px] border border-white/15 px-2.5 py-0.5 text-[12px] font-medium text-white/65">
                      {t(`process.step${n}.tag${k}`)}
                    </span>
                  ))}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
