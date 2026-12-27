import type { GetStaticProps } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getGeoNav, REVALIDATE, type NavCountry } from '@/src/data/content';
import { TECH_GROUPS, TECH_TOOLS, TECHNOLOGIES } from '@/src/data/technologies';
import { SeoHead } from '@/src/components/SeoHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { ContactForm } from '@/src/components/ContactForm';
import { TechTile } from '@/src/components/Technologies';
import { LimeButton, goToContact } from '@/src/components/ui/block';
import { GOALS, trackGoal } from '@/src/analytics';

export const getStaticProps: GetStaticProps<{ geoNav: NavCountry[] }> = async ({ locale }) => ({
  props: { geoNav: await getGeoNav(locale) },
  revalidate: REVALIDATE,
});

const H2 = 'text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] lg:text-[48px]';

export default function TechnologiesPage() {
  const { t } = useTranslation();
  type Step = { title: string; text: string };

  const crumbs = [
    { name: t('caseStudies.page.home'), path: '/' },
    { name: t('technologies.title'), path: '/technologies' },
  ];

  return (
    <>
      <SeoHead
        page="home"
        path="/technologies"
        title={`${t('technologies.title')} | Bangert Studio`}
        description={t('technologies.lead')}
        breadcrumbs={crumbs}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main>
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-18 px-6 pt-[116px] pb-20 lg:gap-24 lg:px-20">
            <div className="flex flex-col gap-8">
              <Breadcrumbs items={crumbs} />
              <h1 className="text-[clamp(3.5rem,6.25vw,7.5rem)] leading-none font-medium tracking-[-0.06em]">{t('technologies.title')}</h1>
              <p className="max-w-[720px] text-[18px] leading-8 font-medium tracking-[-0.02em] text-white/85 lg:text-[20px]">{t('technologies.lead')}</p>
              <ul className="flex flex-wrap gap-2.5">
                {TECH_GROUPS.map((group) => (
                  <li key={group}>
                    <a
                      href={`#${group}`}
                      className="block rounded-[40px] border border-white/30 px-4.5 py-2 text-[14px] font-semibold transition-colors hover:border-lime-fg hover:text-lime-fg"
                    >
                      {t(`technologies.groups.${group}.title`)} · {TECHNOLOGIES.filter((tech) => tech.group === group).length}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {TECH_GROUPS.map((group) => (
              <section key={group} id={group} className="flex scroll-mt-[130px] flex-col gap-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/12 pb-4">
                  <h2 className={H2}>{t(`technologies.groups.${group}.title`)}</h2>
                  <span className="text-[15px] text-white/60">{t(`technologies.groups.${group}.platforms`)}</span>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {TECHNOLOGIES.filter((tech) => tech.group === group).map((tech) => (
                    <li key={tech.slug}>
                      <Link
                        href={`/technologies/${tech.slug}`}
                        className="group flex h-full flex-col gap-4 rounded-[20px] border border-white/10 bg-white/[0.03] p-5.5 transition-colors hover:border-lime-fg"
                      >
                        <TechTile tech={tech} size="lg" />
                        <span className="flex flex-col gap-1.5">
                          <span className="text-[20px] font-semibold">{tech.name}</span>
                          <span className="text-[14px] leading-5 text-white/65">{t(`technologies.items.${tech.slug}.short`)}</span>
                        </span>
                        <span className="mt-auto flex items-center gap-1.5 text-[13px] font-semibold text-white/75 transition-colors group-hover:text-lime-fg">
                          {t('technologies.more')}
                          <ArrowRight size={14} aria-hidden />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <section className="flex flex-col gap-6">
              <h2 className={H2}>{t('technologies.tools.title')}</h2>
              <dl className="flex flex-col">
                {TECH_TOOLS.map(({ label, names }) => (
                  <div key={label} className="grid gap-3 border-t border-white/12 py-5 md:grid-cols-[240px_1fr]">
                    <dt className="text-[15px] leading-9 text-white/60">{t(label)}</dt>
                    <dd>
                      <ul className="flex flex-wrap gap-2.5">
                        {names.map((name) => (
                          <li key={name} className="rounded-[40px] border border-white/20 px-4 py-1.5 text-[14px] font-semibold">
                            {name}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="flex flex-col gap-6">
              <h2 className={H2}>{t('technologies.choose.title')}</h2>
              <ol className="grid gap-4 md:grid-cols-3">
                {(t('technologies.choose.items', { returnObjects: true }) as Step[]).map((step, i) => (
                  <li key={step.title} className="flex flex-col gap-2 rounded-[20px] bg-white/[0.04] p-6">
                    <span className="text-[14px] font-semibold text-lime-fg">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-[18px] font-semibold">{step.title}</span>
                    <span className="text-[14px] leading-relaxed text-white/65">{step.text}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] border border-white/12 bg-white/[0.04] p-8 lg:p-10">
              <div className="flex max-w-[640px] flex-col gap-2">
                <h2 className="text-[26px] font-semibold tracking-[-0.04em] lg:text-[36px]">{t('technologies.cta.title')}</h2>
                <p className="text-[16px] leading-6 text-white/75">{t('technologies.cta.text')}</p>
              </div>
              <LimeButton
                onClick={() => {
                  trackGoal(GOALS.heroCtaConsultation, { place: 'technologies' });
                  goToContact();
                }}
              >
                {t('hero.ctaConsultation')}
              </LimeButton>
            </section>
          </div>

          <ContactForm />
        </main>

        <Footer />
      </div>
    </>
  );
}
