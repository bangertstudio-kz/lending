'use client';

import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

const ASSETS = '/assets/faq';

export type FaqItem = { q: string; a: string };
type Item = FaqItem;

/** Ответ раскрывается через grid-rows 0fr → 1fr: анимирует высоту до auto во всех браузерах. */
function Question({ item, open, onToggle }: { item: Item; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div
      className={`rounded-[12px] border transition-colors duration-200 ${
        open
          ? 'border-white/30 bg-white/[0.03]'
          : 'border-white/15 bg-white/[0.01] hover:border-white/30'
      } px-5 py-3.5 sm:px-6 sm:py-4`}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="group flex w-full cursor-pointer items-center justify-between gap-4 text-left text-[16px] leading-snug font-medium tracking-[-0.02em] sm:text-[18px] sm:font-semibold"
        >
          <span className="transition-colors group-hover:text-lime-fg/90">{item.q}</span>
          <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full border border-white/20 transition-colors group-hover:border-white/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${ASSETS}/closed.svg`}
              alt=""
              width={18}
              height={18}
              className={`invert-light transition-all duration-300 ${open ? 'rotate-90 opacity-0' : ''}`}
            />
            {/* Лаймовая стрелка — маской, цвет из токена акцента: в светлой теме чистый лайм на белом не виден. */}
            <span
              className={`absolute size-[18px] bg-lime-fg mask-[url(/assets/faq/open.svg)] mask-contain mask-center mask-no-repeat transition-all duration-300 ${open ? '' : '-rotate-90 opacity-0'}`}
            />
          </span>
        </button>
      </h3>
      <div
        id={id}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden" inert={!open}>
          <p className="pt-3 text-[14px] leading-relaxed tracking-[-0.01em] text-white/60 sm:text-[15px] lg:text-[16px]">
            {item.a}
          </p>
        </div>
      </div>
    </div>
  );
}

/** itemsKey: ключ локали со списком вопросов; у страниц услуг свои вопросы.
 *  items — вопросы из базы (гео-страницы, статьи); пустые — берутся из локали. */
export function Faq({ itemsKey = 'faq.items', items: own }: { itemsKey?: string; items?: Item[] }) {
  const { t } = useTranslation();
  const items = own?.length ? own : (t(itemsKey, { returnObjects: true }) as Item[]);
  // Открыт один ответ за раз; по умолчанию первый, как в макете.
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-32 bg-ink font-montserrat text-white">
      <div className="mx-auto grid w-full max-w-[1440px] gap-6 px-6 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:px-20 lg:py-28">
        <h2 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] lg:text-[48px]">
          {t('faq.title')}
          {t('faq.accent')}
        </h2>
        <div className="flex flex-col gap-3">
          {items.map((item, index) => (
            <Question
              key={item.q}
              item={item}
              open={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
          <p className="pt-1 text-[13px] leading-5 tracking-[-0.02em] text-white/60 sm:text-[14px]">{t('faq.note')}</p>
        </div>
      </div>
    </section>
  );
}
