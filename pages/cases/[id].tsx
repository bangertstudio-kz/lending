import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '@/src/components/SeoHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { ContactForm } from '@/src/components/ContactForm';
import { SocialSection } from '@/src/components/ContactLinks';
import { caseCover, usePageLoaded, videoPoster } from '@/src/components/CaseGridCard';
import { GOALS, trackGoal } from '@/src/analytics';
import { SITE_URL, metaDescription } from '@/src/seo';
import { getCaseDetails, getCases, getGeoNav, getRedirect, REVALIDATE, type Case, type CasePackage, type NavCountry } from '@/src/data/content';
import { CaseDetails, CaseStack } from '@/src/components/CaseDetails';
import { Faq } from '@/src/components/Faq';
import { fetchPackage } from '@/src/api/packages/route';
import type { DevPackage } from '@/src/store/packagesStore';

/** Пакет кейса + свежие данные с pub.dev; stats нет, если pub.dev не ответил — карточка всё равно рисуется. */
type CaseLib = CasePackage & { stats: DevPackage | null };

// blocking: кейс, добавленный в базу после сборки, отрисуется при первом заходе, без пересборки.
export const getStaticPaths: GetStaticPaths = async ({ locales = [] }) => ({
  paths: (await getCases()).flatMap((c) => locales.map((locale) => ({ params: { id: c.id }, locale }))),
  fallback: 'blocking',
});

export const getStaticProps: GetStaticProps<{ project: Case; more: Case[]; libs: CaseLib[]; geoNav: NavCountry[] }> = async ({ params, locale }) => {
  const cases = await getCases(locale);
  const i = cases.findIndex((c) => c.id === params?.id);
  if (i < 0) {
    // Удалённый кейс: адрес мог остаться в индексе — постоянный редирект из таблицы redirects, иначе 404.
    const destination = await getRedirect(`/cases/${params?.id}`);
    if (!destination) return { notFound: true, revalidate: REVALIDATE };
    return { redirect: { destination: locale && locale !== 'ru' ? `/${locale}${destination}` : destination, permanent: true }, revalidate: REVALIDATE };
  }
  // Перелинковка: следующие 4 кейса по кругу — без них страница кейса тупиковая и Google медленно находит остальные.
  const more = [1, 2, 3, 4].map((k) => cases[(i + k) % cases.length]);
  const libs = await Promise.all(cases[i].packages.map(async (p) => ({ ...p, stats: await fetchPackage(p.name) })));
  const details = await getCaseDetails(cases[i].id, locale);
  return { props: { project: { ...cases[i], ...details }, more, libs, geoNav: await getGeoNav(locale) }, revalidate: REVALIDATE };
};

const ARROW = (
  <svg aria-hidden width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);
// Отступы страницы: телефон / планшет / десктоп.
const PAD = 'px-5 md:px-10 lg:px-20';

export default function CasePage({ project, more, libs }: InferGetStaticPropsType<typeof getStaticProps>) {
  const { t } = useTranslation();
  const pageLoaded = usePageLoaded();
  const isAppStore = (url: string) => url.includes('apps.apple.com');
  const isApp = project.links.some(isAppStore);
  // Подпись кнопки — по адресу ссылки: сторы, страница загрузки десктоп-версии, макет в Figma, иначе сайт.
  const linkLabel = (url: string) =>
    isAppStore(url)
      ? 'caseStudies.openApp'
      : url.includes('play.google.com')
        ? 'caseStudies.openGooglePlay'
        : /\/download\/?$/.test(url)
          ? 'caseStudies.openDownload'
          : url.includes('figma.com')
            ? 'caseStudies.openFigma'
            : url.includes('youtube.com')
              ? 'caseStudies.openYoutube'
              : 'caseStudies.openSite';
  const { description } = project;
  // Описание — весь текст кейса; абзацы в базе разделены пустой строкой.
  const paragraphs = description.split(/\n\s*\n/).filter(Boolean);
  // Без видео показываем широкую обложку; квадратный постер уже стоит в шапке.
  const media = project.video ?? project.wideCover;
  // Медиа части кейсов лежит в public/ — для og:image и schema нужен абсолютный адрес.
  const absImage = new URL(project.image, SITE_URL).href;

  const caseSchema = {
    '@context': 'https://schema.org',
    '@type': isApp ? 'SoftwareApplication' : 'CreativeWork',
    name: project.name,
    description,
    operatingSystem: project.platforms.join(', '),
    applicationCategory: 'BusinessApplication',
    image: absImage,
    author: {
      '@type': 'ProfessionalService',
      name: 'Bangert Studio',
      url: SITE_URL,
    },
    url: project.links[0],
    ...(project.links.length > 1 && { sameAs: project.links.slice(1) }),
  };

  const crumbs = [
    { name: t('caseStudies.page.home'), path: '/' },
    { name: t('caseStudies.page.title'), path: '/cases' },
    { name: project.name, path: `/cases/${project.id}` },
  ];

  return (
    <>
      <SeoHead
        page="cases"
        path={`/cases/${project.id}`}
        title={`${project.name}${project.seoTitle ? `: ${project.seoTitle}` : ''} | Bangert Studio`}
        description={metaDescription(...paragraphs)}
        image={absImage}
        breadcrumbs={crumbs}
        schema={caseSchema}
        includeFaq={Boolean(project.text)}
        faqItems={project.text?.faq}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        {/* pt — высота фиксированной шапки (88px в макете). */}
        <main className="mx-auto w-full max-w-[1920px] pt-[88px]">
          <section className={`flex flex-col gap-4 pt-4 pb-6 md:gap-6 md:pt-7 md:pb-10 ${PAD}`}>
            <Breadcrumbs items={crumbs} className="gap-2.5 text-[13px] leading-5 tracking-normal" />

            {/* Постер справа, текст обтекает его и ниже идёт на всю ширину. На телефоне постер — под заголовком. */}
            <div className="flex flex-col md:block">
              <div className="relative order-2 mb-5 aspect-square w-full overflow-hidden rounded-[14px] bg-white/5 md:float-right md:mb-7 md:ml-10 md:w-[300px] md:rounded-[16px] lg:ml-14 lg:w-[440px]">
                <Image src={project.image} alt={project.name} fill priority sizes="(min-width: 1024px) 440px, (min-width: 768px) 300px, 100vw" className="object-cover" />
              </div>
              <h1 className="order-1 mb-4 text-[48px] leading-none font-medium tracking-[-0.06em] md:mb-5 md:text-[64px] lg:text-[88px]">{project.name}</h1>
              <ul className="order-3 mb-4 flex flex-wrap gap-2 md:mb-[18px]">
                <li className="rounded-[30px] border border-white/20 px-3 py-1 text-[14px] leading-6 opacity-60">
                  {t('caseStudies.platform')}: {project.platforms.join(' / ')}
                </li>
                {isApp && <li className="rounded-[30px] border border-lime-fg/40 px-3 py-1 text-[14px] leading-6 text-lime-fg">{t('caseStudies.inAppStore')}</li>}
                {project.cities.length > 0 && (
                  <li className="rounded-[30px] border border-white/20 px-3 py-1 text-[14px] leading-6">
                    <span className="opacity-60">{t('caseStudies.madeFor')}: </span>
                    {project.cities.map((city, i) => (
                      <span key={city.id}>
                        {i > 0 && ', '}
                        <Link href={`/geo/${city.country}/${city.id}`} className="underline decoration-white/30 underline-offset-4 transition-colors hover:text-lime-fg">
                          {city.name}
                        </Link>
                      </span>
                    ))}
                  </li>
                )}
              </ul>
              {/* Первая ссылка — основная кнопка, остальные — контурные. */}
              <div className="order-4 mb-6 flex flex-col gap-2.5 md:mb-7 md:flex-row md:flex-wrap">
                {project.links.map((url, i) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackGoal(GOALS.caseSiteOpen, { name: project.name, platform: project.platforms.join(' / '), url })}
                    className={`flex min-h-12 items-center justify-center gap-2.5 rounded-[40px] px-[22px] py-3 text-[14px] leading-6 font-semibold whitespace-nowrap transition-colors ${
                      i === 0 ? 'bg-lime text-onlime hover:opacity-85' : 'border border-white text-white hover:border-lime-fg hover:text-lime-fg'
                    }`}
                  >
                    {t(linkLabel(url))}
                    {ARROW}
                  </a>
                ))}
              </div>
              <div className="order-5">
                {paragraphs.map((text) => (
                  <p key={text} className="mb-4 text-[16px] leading-[1.6] font-medium tracking-[-0.02em] text-white/60 md:text-[17px] lg:text-[18px]">
                    {text}
                  </p>
                ))}
              </div>
              <div className="clear-both" />
            </div>
          </section>

          {media && (
            <section className="pb-10 md:px-10 md:pb-14 lg:px-20">
              <div className="relative aspect-video w-full overflow-hidden bg-white/5 md:rounded-[12px]">
                {project.video ? (
                  <video
                    // Ролик в несколько МБ качаем после загрузки страницы, до этого виден постер.
                    src={pageLoaded ? project.video : undefined}
                    poster={videoPoster(project.video)}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label={`${project.name}: видео проекта`}
                    className="size-full object-cover"
                  />
                ) : (
                  <Image src={media} alt={project.name} fill sizes="(min-width: 1920px) 1760px, 100vw" className="object-cover" />
                )}
              </div>
            </section>
          )}

          {project.text && <CaseDetails name={project.name} text={project.text} screens={project.screens ?? []} className={PAD} />}
          <CaseStack technologies={project.technologies} className={PAD} />

          {libs.length > 0 && (
            <section className={`flex flex-col gap-2.5 pb-10 md:pb-14 ${PAD}`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[12px] font-semibold tracking-[0.1em] uppercase opacity-60">{t('caseStudies.page.underHood')}</h2>
                <Link href="/packages" className="flex min-h-11 items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap text-lime-fg hover:opacity-85">
                  {t('caseStudies.page.allPackages')}
                  {ARROW}
                </Link>
              </div>
              <ul className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-4">
                {libs.map(({ name, role, stats }) => (
                  <li key={name} className="min-w-0">
                    <Link
                      href={`/packages/${name}`}
                      title={role}
                      className="flex h-full flex-col gap-1 rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 py-3 transition-colors hover:border-lime-fg/40"
                    >
                      <span className="flex min-w-0 items-baseline gap-1.5 font-mono">
                        <span className="truncate text-[13px] text-lime-fg">{name}</span>
                        {stats?.version && <span className="text-[11px] opacity-60">{stats.version}</span>}
                      </span>
                      {role && <span className="line-clamp-2 text-[12px] leading-[17px] opacity-60">{role}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={`flex flex-col gap-5 pb-12 md:pb-16 ${PAD}`}>
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-[32px] leading-none font-medium tracking-[-0.05em] md:text-[40px]">{t('caseStudies.page.more')}</h2>
              <Link href="/cases" className="flex min-h-11 items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap text-lime-fg hover:opacity-85">
                {t('caseStudies.page.all')}
                {ARROW}
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {more.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/cases/${c.id}`}
                    onClick={() => trackGoal(GOALS.caseOpen, { name: c.name, platform: c.platforms.join(' / '), place: 'case' })}
                    className="group flex flex-col gap-2"
                  >
                    <span className="relative block h-[120px] overflow-hidden rounded-[12px] bg-white/5 md:h-[220px] lg:h-[180px]">
                      <Image
                        src={caseCover(c)}
                        alt={c.name}
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className="flex flex-col justify-between gap-x-2 gap-y-0.5 md:flex-row md:items-baseline">
                      <span className="text-[14px] font-medium md:text-[16px]">{c.name}</span>
                      <span className="text-[12px] opacity-60">{c.platforms.join(' / ')}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {project.text && <Faq key={project.id} items={project.text.faq} />}
          <ContactForm />
          <SocialSection place="case" />
        </main>

        <Footer />
      </div>
    </>
  );
}
