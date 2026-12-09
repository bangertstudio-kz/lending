import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '@/src/components/SeoHead';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { getGeoNav, getPartners, REVALIDATE, type NavCountry, type Partner } from '@/src/data/content';

export const getStaticProps: GetStaticProps<{ partners: Partner[]; geoNav: NavCountry[] }> = async ({ locale }) => {
  const [partners, geoNav] = await Promise.all([getPartners(locale), getGeoNav(locale)]);
  return { props: { partners, geoNav }, revalidate: REVALIDATE };
};

const buttonClass =
  'rounded-[40px] border px-6 py-3 text-[14px] leading-6 font-semibold tracking-[-0.02em] transition-colors';

// ponytail: подробной страницы партнёра нет — её роль играет кейс студии (/cases/<case_id>).
export default function PartnersPage({ partners }: InferGetStaticPropsType<typeof getStaticProps>) {
  const { t } = useTranslation();

  return (
    <>
      <SeoHead
        page="home"
        path="/partners"
        title={`${t('partners.title')} | Bangert Studio`}
        description={t('partners.description')}
        breadcrumbs={[
          { name: t('caseStudies.page.home'), path: '/' },
          { name: t('partners.title'), path: '/partners' },
        ]}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main className="mx-auto flex w-full max-w-[1920px] flex-col gap-10 px-6 pt-[128px] pb-20 lg:px-20">
          <div className="flex flex-col gap-10">
            <nav aria-label="breadcrumb" className="flex items-center gap-3 text-[14px] leading-6 font-medium tracking-[-0.02em]">
              <Link href="/" className="opacity-60 transition-opacity hover:opacity-100">
                {t('caseStudies.page.home')}
              </Link>
              <span aria-hidden className="opacity-60">
                /
              </span>
              <span aria-current="page">{t('partners.title')}</span>
            </nav>
            <h1 className="text-[clamp(3rem,6.25vw,7.5rem)] leading-none font-medium tracking-[-0.06em]">{t('partners.title')}</h1>
            <p className="max-w-[960px] text-[18px] leading-7 tracking-[-0.02em] text-white/60 lg:text-[20px]">{t('partners.lead')}</p>
          </div>

          <ul className="grid gap-[22px] md:grid-cols-2 xl:grid-cols-3">
            {partners.map((p) => (
              <li key={p.id} className="flex flex-col gap-8 rounded-[20px] border border-white/12 bg-white/[0.03] p-6 lg:p-8">
                <img src={p.logo} alt={p.name} loading="lazy" width={160} height={40} className="h-10 w-auto self-start grayscale brightness-[.55]" />
                <div className="flex flex-1 flex-col gap-2">
                  <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.04em]">{p.name}</h2>
                  <p className="text-[16px] leading-6 text-white/60">{p.description}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {p.caseId && (
                    <Link href={`/cases/${p.caseId}`} className={`${buttonClass} border-lime bg-lime text-onlime hover:bg-transparent hover:text-lime-fg`}>
                      {t('partners.case')}
                    </Link>
                  )}
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className={`${buttonClass} border-white hover:border-lime-fg hover:text-lime-fg`}>
                    {t('partners.site')} ↗
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </main>

        <Footer />
      </div>
    </>
  );
}
