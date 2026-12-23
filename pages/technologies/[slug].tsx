import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getCases, getGeoNav, REVALIDATE, type Case, type NavCountry } from '@/src/data/content';
import { techBySlug, type Technology } from '@/src/data/technologies';
import { ALL_SERVICES } from '@/src/data/services';
import { SeoHead } from '@/src/components/SeoHead';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { ContactForm } from '@/src/components/ContactForm';
import { Faq } from '@/src/components/Faq';
import { CaseGridCard, useCardVariant } from '@/src/components/CaseGridCard';
import { TechTile } from '@/src/components/Technologies';
import { LimeButton, goToContact } from '@/src/components/ui/block';
import { GOALS, trackGoal } from '@/src/analytics';
import { metaDescription } from '@/src/seo';

// Страницы собираются при первом запросе и обновляются раз в REVALIDATE: кейсы технологии — из cases.technologies.
export const getStaticPaths: GetStaticPaths = async () => ({ paths: [], fallback: 'blocking' });

export const getStaticProps: GetStaticProps<{ tech: Technology; cases: Case[]; geoNav: NavCountry[] }> = async ({ params, locale }) => {
  const tech = techBySlug(String(params?.slug));
  if (!tech) return { notFound: true };
  const [cases, geoNav] = await Promise.all([getCases(locale), getGeoNav(locale)]);
  return { props: { tech, cases: cases.filter((c) => c.technologies.includes(tech.slug)), geoNav }, revalidate: REVALIDATE };
};

const H2 = 'text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] lg:text-[48px]';

export default function TechnologyPage({ tech, cases }: InferGetStaticPropsType<typeof getStaticProps>) {
  const { t } = useTranslation();
  const variant = useCardVariant();
  const text = (field: string) => t(`technologies.items.${tech.slug}.${field}`);
  const why = t(`technologies.items.${tech.slug}.why`, { returnObjects: true }) as { title: string; text: string }[];
  const services = tech.services.map((slug) => ALL_SERVICES.find((s) => s.slug === slug)).filter((s) => s !== undefined);
  const pairs = tech.pairs.map(techBySlug).filter((p) => p !== undefined);
  // Наши pub.dev-пакеты — из кейсов на Flutter (case_packages), страницы пакетов — /packages/<name>.
  const packages = tech.slug === 'flutter' ? [...new Set(cases.flatMap((c) => c.packages.map((p) => p.name)))] : [];

  return (
    <>
      <SeoHead
        page="home"
        path={`/technologies/${tech.slug}`}
        title={`${text('title1')} ${text('title2')} | Bangert Studio`}
        description={metaDescription(text('lead'), (t(`technologies.items.${tech.slug}.why`, { returnObjects: true }) as { text: string }[])[0]?.text)}
        includeFaq={true}
        faqKey={`technologies.items.${tech.slug}.faq`}
        breadcrumbs={[
          { name: t('caseStudies.page.home'), path: '/' },
          { name: t('technologies.title'), path: '/technologies' },
          { name: tech.name, path: `/technologies/${tech.slug}` },
        ]}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main>
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-20 px-6 pt-[128px] pb-20 lg:gap-28 lg:px-20">
            <section className="flex flex-col gap-8 xl:gap-10">
              <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-3 text-[14px] leading-6 font-medium tracking-[-0.02em]">
                <Link href="/" className="opacity-60 transition-opacity hover:opacity-100">
                  {t('caseStudies.page.home')}
                </Link>
                <span aria-hidden className="opacity-60">
                  /
                </span>
                <Link href="/technologies" className="opacity-60 transition-opacity hover:opacity-100">
                  {t('technologies.title')}
                </Link>
                <span aria-hidden className="opacity-60">
                  /
                </span>
                <span aria-current="page">{tech.name}</span>
              </nav>
              <div className="flex items-start gap-5">
                <TechTile tech={tech} size="lg" />
                <span className="pt-3 text-[14px] font-semibold text-white/60">{t(`technologies.groups.${tech.group}.title`)}</span>
              </div>
              <h1 className="text-[clamp(2.25rem,5.5vw,6.5rem)] leading-[0.94] font-medium tracking-[-0.06em]">
                <span className="block uppercase">{text('title1')}</span>
                <span className="block text-lime-fg">{text('title2')}</span>
              </h1>
              <p className="max-w-[640px] text-[18px] leading-8 font-medium tracking-[-0.02em] lg:text-[20px]">{text('lead')}</p>
              <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
                <LimeButton
                  onClick={() => {
                    trackGoal(GOALS.heroCtaConsultation, { place: `technology_${tech.slug}` });
                    goToContact();
                  }}
                >
                  {t('hero.ctaConsultation')}
                </LimeButton>
                {cases.length > 0 && (
                  <a href="#tech-cases" className="text-[14px] font-semibold transition-colors hover:text-lime-fg">
                    {t('technologies.page.cases', { name: tech.name })} ↓
                  </a>
                )}
              </div>
            </section>

            <section className="flex flex-col gap-7">
              <h2 className={H2}>{t('technologies.page.why', { name: tech.name })}</h2>
              <ol className="grid gap-4 md:grid-cols-3">
                {why.map((item, i) => (
                  <li key={item.title} className="flex flex-col gap-2.5 rounded-[20px] bg-white/[0.04] p-6">
                    <span className="text-[14px] font-semibold text-lime-fg">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-[19px] leading-6 font-semibold">{item.title}</span>
                    <span className="text-[14px] leading-relaxed text-white/65">{item.text}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="flex flex-col gap-7">
              <h2 className={H2}>{t('technologies.page.services')}</h2>
              <ul className="grid gap-4 md:grid-cols-3">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={`/services/${s.slug}`}
                      className="group flex h-full flex-col gap-2 rounded-[20px] border border-white/10 p-6 transition-colors hover:border-lime-fg"
                    >
                      <span className="flex justify-between gap-2 text-[20px] font-semibold transition-colors group-hover:text-lime-fg">
                        {t(`services.${s.key}.title`)}
                        <ArrowUpRight size={20} aria-hidden className="shrink-0" />
                      </span>
                      <span className="text-[14px] leading-relaxed text-white/65">{t(`services.${s.key}.description`)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {cases.length > 0 && (
              <section id="tech-cases" className="flex scroll-mt-[130px] flex-col gap-7">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className={H2}>{t('technologies.page.cases', { name: tech.name })}</h2>
                  <Link href="/cases" className="text-[15px] font-semibold text-white/80 transition-colors hover:text-lime-fg">
                    {t('technologies.page.allCases')} →
                  </Link>
                </div>
                {/* До гидрации вариант карточки неизвестен — сетка проявляется, когда он выбран (как в /cases). */}
                <div className={`grid gap-[22px] transition-opacity duration-300 md:grid-cols-2 ${variant ? '' : 'opacity-0'}`}>
                  {cases.map((project) => (
                    <CaseGridCard key={project.id} project={project} variant={variant ?? 'caption'} place="technology" />
                  ))}
                </div>
              </section>
            )}

            {packages.length > 0 && (
              <section className="flex flex-col gap-5">
                <h2 className={H2}>{t('technologies.page.packages')}</h2>
                <p className="max-w-[680px] text-[16px] leading-relaxed text-white/70">{t('technologies.page.packagesText')}</p>
                <ul className="flex flex-wrap gap-2.5">
                  {packages.map((name) => (
                    <li key={name}>
                      <Link
                        href={`/packages/${name}`}
                        className="block rounded-[12px] border border-white/20 px-4 py-2.5 font-mono text-[14px] transition-colors hover:border-lime-fg hover:text-lime-fg"
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="flex flex-col gap-5">
              <h2 className={H2}>{t('technologies.page.pairs')}</h2>
              <ul className="flex flex-wrap gap-3">
                {pairs.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/technologies/${p.slug}`}
                      className="flex items-center gap-3 rounded-[16px] border border-white/15 py-3 pr-5 pl-3 transition-colors hover:border-lime-fg"
                    >
                      <TechTile tech={p} />
                      <span className="flex flex-col">
                        <span className="text-[16px] font-semibold">{p.name}</span>
                        <span className="text-[13px] text-white/60">{t(`technologies.items.${p.slug}.short`)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <Faq key={tech.slug} itemsKey={`technologies.items.${tech.slug}.faq`} />
          <ContactForm />
        </main>

        <Footer />
      </div>
    </>
  );
}
