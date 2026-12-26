import type { GetStaticProps } from 'next';
import { getGeoNav, REVALIDATE } from '@/src/data/content';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '@/src/components/SeoHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { Faq } from '@/src/components/Faq';
import { Kicker, Lead } from '@/src/components/ui/block';
import CostCalculator from '@/src/components/Calculator/CostCalculator';
import { SocialSection } from '@/src/components/ContactLinks';

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: { geoNav: await getGeoNav(locale) },
  revalidate: REVALIDATE,
});

export default function CalculatorPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const description = typeof router.query.description === 'string' ? router.query.description : '';

  const crumbs = [
    { name: t('caseStudies.page.home'), path: '/' },
    { name: t('header.calculator'), path: '/calculator' },
  ];

  return (
    <>
      <SeoHead
        page="calculator"
        path="/calculator"
        includeFaq={true}
        breadcrumbs={crumbs}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main>
          <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-10 px-6 pt-[128px] pb-20 lg:px-20">
            <div className="flex flex-col gap-10">
              <Breadcrumbs items={crumbs} />
              <div className="flex flex-col gap-5">
                <Kicker>{t('calculator.badge')}</Kicker>
                <h1 className="max-w-[1400px] text-[clamp(2.75rem,5vw,6rem)] leading-none font-medium tracking-[-0.06em]">
                  {t('calculator.title')}
                </h1>
                <Lead className="gap-2.5">{t('calculator.subtitle')}</Lead>
              </div>
            </div>

            <CostCalculator projectDescription={description} />
          </div>

          <SocialSection place="calculator" />

          <Faq />
        </main>

        <Footer />
      </div>
    </>
  );
}
