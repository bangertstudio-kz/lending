import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '@/src/components/SeoHead';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { Process } from '@/src/components/Process';
import { Faq } from '@/src/components/Faq';
import { ContactForm } from '@/src/components/ContactForm';
import { SocialSection } from '@/src/components/ContactLinks';
import { CaseGridCard, useCardVariant } from '@/src/components/CaseGridCard';
import { LimeButton, goToContact } from '@/src/components/ui/block';
import { GOALS, trackGoal } from '@/src/analytics';
import { SITE_URL, metaDescription } from '@/src/seo';
import type { Case, GeoPlace } from '@/src/data/content';

/** Посадочная страница страны (/geo/<country>) или города (/geo/<country>/<city>). Тексты — из Supabase. */
export function GeoPage({ place, cases, isCity }: { place: GeoPlace; cases: Case[]; isCity: boolean }) {
  const { t } = useTranslation();
  const variant = useCardVariant();
  const countryPath = `/geo/${place.country.id}`;
  const path = isCity ? `${countryPath}/${place.id}` : countryPath;
  const crumbs = [
    { name: t('caseStudies.page.home'), path: '/' },
    { name: place.country.name, path: countryPath },
    ...(isCity ? [{ name: place.name, path }] : []),
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: place.title,
    description: place.description,
    provider: { '@type': 'ProfessionalService', name: 'Bangert Studio', url: SITE_URL },
    areaServed: isCity
      ? { '@type': 'City', name: place.name, containedInPlace: { '@type': 'Country', name: place.country.name } }
      : { '@type': 'Country', name: place.name },
  };

  return (
    <>
      <SeoHead
        page="home"
        path={path}
        title={`${place.title} | Bangert Studio`}
        description={metaDescription(place.description, place.lead)}
        breadcrumbs={crumbs}
        includeFaq={true}
        faqItems={place.faq}
        schema={schema}
        placename={isCity ? `${place.name}, ${place.country.name}` : place.name}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main>
          <section className="relative isolate overflow-hidden">
            <div aria-hidden className="pointer-events-none absolute -right-20 top-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-lime-fg/10 blur-[130px]" />
            <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-8 px-6 pt-[128px] pb-16 lg:px-20 xl:gap-10">
              <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-3 text-[14px] leading-6 font-medium tracking-[-0.02em]">
                {crumbs.map((crumb, i) =>
                  i < crumbs.length - 1 ? (
                    <span key={crumb.path} className="flex items-center gap-3">
                      <Link href={crumb.path} className="opacity-60 transition-opacity hover:opacity-100">
                        {crumb.name}
                      </Link>
                      <span aria-hidden className="opacity-60">
                        /
                      </span>
                    </span>
                  ) : (
                    <span key={crumb.path} aria-current="page">
                      {crumb.name}
                    </span>
                  ),
                )}
              </nav>

              <h1 className="max-w-[1400px] text-[clamp(2rem,4.8vw,5.25rem)] leading-[0.98] font-medium tracking-[-0.06em]">{place.title}</h1>
              <p className="max-w-[760px] text-[18px] leading-8 font-medium tracking-[-0.02em] lg:text-[20px]">{place.lead}</p>
              <div className="flex max-w-[760px] flex-col gap-4 text-[16px] leading-7 tracking-[-0.02em] opacity-60 lg:text-[18px]">
                {place.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              <div>
                <LimeButton
                  onClick={() => {
                    trackGoal(GOALS.heroCtaConsultation, { place: `geo_${place.id}` });
                    goToContact();
                  }}
                >
                  {t('hero.ctaConsultation')}
                </LimeButton>
              </div>

              {place.cities.length > 0 && (
                <div className="flex flex-col gap-4">
                  <span className="text-[14px] leading-6 font-medium tracking-[-0.02em] uppercase opacity-60">
                    {t(isCity ? 'geo.otherCities' : 'geo.cities')}
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {place.cities.map((city) => (
                      <Link
                        key={city.id}
                        href={`${countryPath}/${city.id}`}
                        className="rounded-[40px] border border-white px-6 py-2 text-[14px] leading-6 font-semibold tracking-[-0.02em] transition-colors hover:border-lime-fg hover:text-lime-fg"
                      >
                        {city.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {cases.length > 0 && (
            <section className="mx-auto flex w-full max-w-[1920px] flex-col gap-10 px-6 pb-20 lg:px-20">
              <h2 className="text-[clamp(2rem,3.125vw,3.75rem)] leading-[1.1] font-semibold tracking-[-0.06em] uppercase">
                {t('geo.cases', { name: place.name, nameIn: place.nameIn })}
              </h2>
              {/* До гидрации вариант карточки неизвестен — сетка проявляется, когда он выбран. */}
              <div className={`grid gap-[22px] transition-opacity duration-300 md:grid-cols-2 ${variant ? '' : 'opacity-0'}`}>
                {cases.map((project) => (
                  <CaseGridCard key={project.id} project={project} variant={variant ?? 'caption'} />
                ))}
              </div>
            </section>
          )}

          <Process />
          <Faq items={place.faq} />
          <ContactForm />
          <SocialSection place="geo" />
        </main>

        <Footer />
      </div>
    </>
  );
}
