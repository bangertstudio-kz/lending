import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import type { CaseText } from '@/src/data/content';
import { techBySlug } from '@/src/data/technologies';

const H2 = 'text-[32px] leading-none font-medium tracking-[-0.05em] md:text-[40px]';

/** Стек проекта ссылками на страницы технологий. */
export function CaseStack({ technologies, className }: { technologies: string[]; className?: string }) {
  const { t } = useTranslation();
  const items = technologies.map(techBySlug).filter((tech) => tech !== undefined);
  if (items.length === 0) return null;
  return (
    <section className={`flex flex-col gap-3 pb-10 md:pb-14 ${className}`}>
      <h2 className="text-[12px] font-semibold tracking-[0.1em] uppercase opacity-60">{t('caseStudies.page.stack')}</h2>
      <ul className="flex flex-wrap gap-2.5">
        {items.map((tech) => (
          <li key={tech.slug}>
            <Link
              href={`/technologies/${tech.slug}`}
              className="flex min-h-11 items-center rounded-[40px] border border-white/20 px-4 text-[14px] font-semibold transition-colors hover:border-lime-fg hover:text-lime-fg"
            >
              {tech.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Цифры, экраны и решения кейса (cases.details). Вопросы рисует страница через Faq. */
export function CaseDetails({ name, text, screens, className }: { name: string; text: CaseText; screens: string[]; className?: string }) {
  const { t } = useTranslation();
  return (
    <div className={`flex flex-col gap-12 pb-12 md:gap-16 md:pb-16 ${className}`}>
      <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
        {text.facts.map((fact) => (
          <li key={fact.label} className="flex flex-col gap-1.5 rounded-[16px] border border-white/12 bg-white/[0.03] p-5 md:p-6">
            <span className="text-[36px] leading-none font-medium tracking-[-0.05em] text-lime-fg md:text-[44px]">{fact.value}</span>
            <span className="text-[15px] leading-6 text-white/70">{fact.label}</span>
          </li>
        ))}
      </ul>

      <section className="flex flex-col gap-6 md:gap-8">
        <h2 className={H2}>{t('caseStudies.page.how')}</h2>
        <ol className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {text.how.map((item, i) => (
            <li key={item.title} className="flex flex-col gap-2.5 border-t border-white/12 pt-5">
              <span className="text-[14px] font-semibold text-lime-fg">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="text-[20px] leading-7 font-semibold tracking-[-0.03em] md:text-[22px]">{item.title}</h3>
              <p className="text-[16px] leading-7 text-white/70">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {screens.length > 0 && (
        <section className="flex flex-col gap-6">
          <h2 className={H2}>{t('caseStudies.page.screens')}</h2>
          <ul tabIndex={0} aria-label={t('caseStudies.page.screens')} className="flex snap-x gap-3 overflow-x-auto pb-3 md:gap-4">
            {screens.map((src, i) => (
              <li key={src} className="w-[200px] shrink-0 snap-start md:w-[260px]">
                {/* Экраны уже нужного размера (598×1300) — оптимизатор Vercel не тратим. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${name}: ${t('caseStudies.page.screen')} ${i + 1}`} width={598} height={1300} loading="lazy" className="h-auto w-full rounded-[18px] bg-white/5" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
