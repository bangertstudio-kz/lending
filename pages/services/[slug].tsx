import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '@/src/components/SeoHead';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { ContactForm } from '@/src/components/ContactForm';
import { ServiceCases, ServiceScope, PlatformIcon, casesOn } from '@/src/components/ServiceCases';
import { Faq } from '@/src/components/Faq';
import { LimeButton, goToContact } from '@/src/components/ui/block';
import { GOALS, trackGoal } from '@/src/analytics';
import { ALL_SERVICES, type Service } from '@/src/data/services';
import { getCases, getGeoNav, REVALIDATE, type Case, type NavCountry } from '@/src/data/content';
import { SITE_URL, metaDescription } from '@/src/seo';

// SSR, как у страниц географии: кейсы из Supabase на каждый запрос, CDN держит ответ REVALIDATE секунд.
export const getServerSideProps: GetServerSideProps<{ service: Service; cases: Case[]; geoNav: NavCountry[] }> = async ({ params, locale, res }) => {
  const service = ALL_SERVICES.find((s) => s.slug === params?.slug);
  if (!service) return { notFound: true };
  const [all, geoNav] = await Promise.all([getCases(locale), getGeoNav(locale)]);
  const cases = 'caseIds' in service ? all.filter((c) => (service.caseIds as readonly string[]).includes(c.id)) : all;
  res.setHeader('Cache-Control', `public, s-maxage=${REVALIDATE}, stale-while-revalidate=86400`);
  return { props: { service, cases, geoNav } };
};

export default function ServicePage({ service, cases }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const { t } = useTranslation();
  const text = (field: string) => t(`services.page.${service.key}.${field}`);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${text('title1')} ${text('title2')}`,
    serviceType: service.key,
    description: text('lead'),
    provider: {
      '@type': 'ProfessionalService',
      name: 'Bangert Studio',
      url: SITE_URL,
    },
    areaServed: [
      { '@type': 'Country', name: 'Kazakhstan' },
      { '@type': 'City', name: 'Almaty' },
      { '@type': 'City', name: 'Astana' },
      { '@type': 'City', name: 'Shymkent' },
      { '@type': 'City', name: 'Karaganda' },
      { '@type': 'City', name: 'Aktobe' },
      { '@type': 'City', name: 'Atyrau' },
      { '@type': 'City', name: 'Aktau' },
      { '@type': 'City', name: 'Pavlodar' },
      { '@type': 'AdministrativeArea', name: 'Worldwide' },
    ],
  };

  return (
    <>
      <SeoHead
        page="home"
        path={`/services/${service.slug}`}
        title={`${text('title1')} ${text('title2')} | Bangert Studio`}
        description={metaDescription(text('lead'), t(`services.${service.key}.description`))}
        includeFaq={true}
        faqKey={`services.faq.${service.key}`}
        breadcrumbs={[
          { name: t('caseStudies.page.home'), path: '/' },
          { name: t(`services.${service.key}.title`), path: `/services/${service.slug}` },
        ]}
        schema={serviceSchema}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main>
          {/* В макете фон уходит под шапку (664px вместе с ней) и гаснет книзу. */}
          <section className="relative isolate overflow-hidden bg-ink">
            {/* Фоновое свечение и градиенты */}
            <div aria-hidden className="pointer-events-none absolute -right-20 top-1/4 -z-20 h-[500px] w-[500px] rounded-full bg-lime-fg/10 blur-[130px]" />
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(2,2,2,0)_50%,var(--color-ink))]" />

            <div className="relative mx-auto flex w-full max-w-[1920px] flex-col justify-center px-6 pt-[128px] pb-20 lg:min-h-[664px] lg:px-20">
              {/* Иллюстрация только на десктопе (lg+): на мобилке и планшете её нет. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden lg:block w-[62%] 2xl:w-[60%] max-w-[1220px]"
              >
                {/* Высота — весь первый экран, прижата вправо; на узких экранах
                    обрезается слева (там тёмный фон картинки), край гаснет в ink. */}
                {/* Рядом светлая версия (<имя>-light.png) для светлой темы. Обе lazy: скрытая через display:none
                    браузер не качает, грузится только картинка текущей темы. */}
                {[service.image, service.image.replace('.png', '-light.png')].map((src, i) => (
                  <Image
                    key={src}
                    src={src}
                    alt=""
                    fill
                    quality={90}
                    sizes="1220px"
                    className={`${i ? 'show-light' : 'hide-light'} object-cover object-right mask-l-from-50% mask-b-from-85%`}
                  />
                ))}
              </div>

              {/* Текстовая колонка слева */}
              <div className="relative z-10 flex max-w-[680px] xl:max-w-[820px] 2xl:max-w-[960px] flex-col gap-8 xl:gap-10">
                <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-3 text-[14px] leading-6 font-medium tracking-[-0.02em]">
                  <Link href="/" className="opacity-60 transition-opacity hover:opacity-100">
                    {t('caseStudies.page.home')}
                  </Link>
                  <span aria-hidden className="opacity-60">
                    /
                  </span>
                  <span aria-current="page">{t(`services.${service.key}.title`)}</span>
                </nav>

                <h1 className="text-[clamp(1.85rem,4.8vw,5.25rem)] 2xl:text-[6.5rem] leading-[0.94] font-medium tracking-[-0.06em]">
                  <span className="block uppercase">{text('title1')}</span>
                  <span className="block text-lime-fg whitespace-nowrap">{text('title2')}</span>
                </h1>
                <p className="max-w-[560px] text-[18px] leading-8 font-medium tracking-[-0.02em] lg:text-[20px]">{text('lead')}</p>

                {service.platforms.length > 0 && (
                  <ul className="flex flex-wrap gap-3">
                    {service.platforms.map((p) => (
                      <li key={p}>
                        <a
                          href="#service-cases"
                          className="flex items-center gap-3 rounded-[40px] border border-white/20 bg-ink/60 py-2.5 pr-[18px] pl-3 transition-colors hover:border-lime-fg"
                        >
                          <PlatformIcon name={p} size={22} />
                          <span className="text-[15px] font-semibold">{p}</span>
                          <span className="text-[13px] text-white/60">{t('services.page.casesCount', { count: casesOn(cases, p).length })}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
                  <LimeButton
                    onClick={() => {
                      trackGoal(GOALS.heroCtaConsultation, { place: `service_${service.key}` });
                      goToContact();
                    }}
                  >
                    {t('hero.ctaConsultation')}
                  </LimeButton>
                  <Link
                    href="#service-cases"
                    onClick={() => trackGoal(GOALS.heroCtaWork, { place: `service_${service.key}` })}
                    className="group flex items-center gap-5 text-[14px] leading-6 font-semibold tracking-[-0.02em]"
                  >
                    <span className="flex rounded-[40px] border border-white p-[11px] transition-colors group-hover:border-lime-fg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/assets/hero/play.svg" alt="" width={24} height={24} className="invert-light" />
                    </span>
                    {t('services.page.portfolio')}
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <ServiceCases key={service.key} serviceKey={service.key} platforms={service.platforms} cases={cases} />
          <ServiceScope serviceKey={service.key} />
          <Faq key={service.key} itemsKey={`services.faq.${service.key}`} />
          <section className="bg-ink font-montserrat text-white">
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 lg:px-20">
              <h2 className="text-[22px] font-semibold tracking-[-0.02em]">{t('services.page.otherServices')}</h2>
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {ALL_SERVICES.filter((s) => s.key !== service.key).map((s) => (
                  <li key={s.key}>
                    <Link
                      href={`/services/${s.slug}`}
                      className="group flex h-full flex-col gap-1.5 rounded-[20px] border border-white/8 bg-white/[0.04] p-5 transition-colors hover:border-white/25"
                    >
                      <span className="flex justify-between gap-2 text-[17px] font-semibold transition-colors group-hover:text-lime-fg">
                        {t(`services.${s.key}.title`)}
                        <ArrowUpRight size={18} aria-hidden className="shrink-0" />
                      </span>
                      <span className="text-[13px] text-white/60">{t(`services.${s.key}.tags`)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <ContactForm />
        </main>

        <Footer />
      </div>
    </>
  );
}
