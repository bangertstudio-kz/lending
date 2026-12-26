import { useState } from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import { useTranslation } from 'react-i18next';
import { getCases, getGeoNav, REVALIDATE, type Case, type NavCountry } from '@/src/data/content';
import { SeoHead } from '@/src/components/SeoHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { Faq } from '@/src/components/Faq';
import { CaseGridCard, HOME_COVERS, useCardVariant } from '@/src/components/CaseGridCard';

export const getStaticProps: GetStaticProps<{ cases: Case[]; geoNav: NavCountry[] }> = async ({ locale }) => {
  const [cases, geoNav] = await Promise.all([getCases(locale), getGeoNav(locale)]);
  return { props: { cases, geoNav }, revalidate: REVALIDATE };
};

// Сначала кейсы с обложками из макета главной, затем остальные с видео, дальше — в порядке поля sort.
const rank = (c: Case) => (HOME_COVERS.includes(c.id) ? HOME_COVERS.indexOf(c.id) : HOME_COVERS.length + (c.video ? 0 : 1));

// Фильтры — строки из cases.platforms в базе; названия платформ не переводятся.
const FILTERS = ['all', 'iOS', 'Android', 'Web', 'Windows', 'macOS'] as const;
type Filter = (typeof FILTERS)[number];

export default function CasesPage({ cases }: InferGetStaticPropsType<typeof getStaticProps>) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<Filter>('all');
  const variant = useCardVariant();
  const visible = [...cases].sort((a, b) => rank(a) - rank(b)).filter((project) => filter === 'all' || project.platforms.includes(filter));

  const crumbs = [
    { name: t('caseStudies.page.home'), path: '/' },
    { name: t('caseStudies.page.title'), path: '/cases' },
  ];

  return (
    <>
      <SeoHead
        page="cases"
        path="/cases"
        includeFaq={true}
        breadcrumbs={crumbs}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main>
          <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-10 px-6 pt-[116px] pb-20 lg:px-20">
            <div className="flex flex-col gap-10">
              <Breadcrumbs items={crumbs} />
              <h1 className="text-[clamp(3.5rem,6.25vw,7.5rem)] leading-none font-medium tracking-[-0.06em]">
                {t('caseStudies.page.title')}
              </h1>
            </div>

            <div className="flex flex-wrap gap-3 sm:gap-5">
              {FILTERS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                  className={`cursor-pointer rounded-[40px] border border-white px-6 py-2 text-[14px] leading-6 font-semibold tracking-[-0.02em] transition-colors ${
                    filter === key ? 'bg-white text-ink' : 'hover:border-lime-fg hover:text-lime-fg'
                  }`}
                >
                  {key === 'all' ? t('caseStudies.page.all') : key}
                </button>
              ))}
            </div>

            {/* До гидрации вариант неизвестен — сетка проявляется, когда он выбран, без прыжка вёрстки. */}
            <div className={`grid gap-[22px] transition-opacity duration-300 md:grid-cols-2 ${variant ? '' : 'opacity-0'}`}>
              {visible.map((project, i) => (
                <CaseGridCard
                  key={project.id}
                  project={project}
                  variant={variant ?? 'caption'}
                  // Как в макете: первым в «Все проекты» идёт широкий Sapian со слоганом и описанием.
                  {...(filter === 'all' && i === 0 && {
                    featured: { tagline: t('caseStudies.home.sapianTagline'), text: t('caseStudies.home.sapianText') },
                    aspect: 'aspect-[16/9]',
                    sizes: '100vw',
                    preload: true,
                    className: 'md:col-span-2',
                  })}
                />
              ))}
            </div>
          </div>

          <Faq />
        </main>

        <Footer />
      </div>
    </>
  );
}
