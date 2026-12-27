import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '@/src/components/SeoHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { getGeoNav, REVALIDATE, type NavCountry } from '@/src/data/content';
import { PRIVACY, PRIVACY_UPDATED, type Privacy } from '@/src/data/privacy';
import { resetConsent } from '@/src/analytics';
import { formatDate } from '@/src/format';

export const getStaticProps: GetStaticProps<{ privacy: Privacy; updated: string; geoNav: NavCountry[] }> = async ({ locale }) => ({
  props: { privacy: PRIVACY[locale ?? 'ru'], updated: PRIVACY_UPDATED, geoNav: await getGeoNav(locale) },
  revalidate: REVALIDATE,
});

export default function PrivacyPage({ privacy, updated }: InferGetStaticPropsType<typeof getStaticProps>) {
  const { t, i18n } = useTranslation();
  const crumbs = [
    { name: t('caseStudies.page.home'), path: '/' },
    { name: privacy.title, path: '/privacy' },
  ];

  return (
    <>
      <SeoHead page="home" path="/privacy" title={`${privacy.title} | Bangert Studio`} description={privacy.description} breadcrumbs={crumbs} />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />
        <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-6 pt-[116px] pb-20 lg:px-20">
          <div className="flex flex-col gap-8">
            <Breadcrumbs items={crumbs} />
            <h1 className="text-[clamp(2.25rem,5vw,5rem)] leading-none font-medium tracking-[-0.06em] break-words">{privacy.title}</h1>
            <p className="text-[15px] text-white/60">
              {privacy.updated}: {formatDate(updated, i18n.language, 'digits')}
            </p>
          </div>
          <div className="flex max-w-[760px] flex-col gap-10">
            {privacy.sections.map((section) => (
              <section key={section.title} className="flex flex-col gap-3">
                <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.04em]">{section.title}</h2>
                {section.text.map((p) => (
                  <p key={p} className="text-[16px] leading-7 break-words text-white/75">
                    {p}
                  </p>
                ))}
              </section>
            ))}
            <button
              type="button"
              onClick={resetConsent}
              className="w-fit cursor-pointer rounded-[40px] border border-white/40 px-6 py-3 text-[14px] font-semibold transition-colors hover:border-lime-fg hover:text-lime-fg"
            >
              {privacy.resetCookies}
            </button>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
