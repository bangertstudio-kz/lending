import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from 'next';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { formatDate, formatNumber } from '@/src/format';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '@/src/components/SeoHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { ContactForm } from '@/src/components/ContactForm';
import { Faq } from '@/src/components/Faq';
import { caseCover } from '@/src/components/CaseGridCard';
import { PLATFORM_LABEL, type DevPackage } from '@/src/store/packagesStore';
import { fetchPackage, fetchReadme, loadPackages } from '@/src/api/packages/route';
import { getCases, getGeoNav, getPackageText, type Case, type NavCountry, type PackageText } from '@/src/data/content';
import { GOALS, trackGoal } from '@/src/analytics';
import { metaDescription } from '@/src/seo';

const REVALIDATE_SECONDS = 3600;
/** Выше этого README сворачивается под кнопку «Развернуть». */
const README_COLLAPSED = 720;

// Всё на странице берётся из источника (pub.dev, GitHub) и из Supabase (рассказ и вопросы) — в коде текстов нет.
// blocking: пакет, опубликованный после сборки, отрисуется при первом заходе.
export const getStaticPaths: GetStaticPaths = async ({ locales = [] }) => ({
  paths: (await loadPackages()).flatMap((pkg) => locales.map((locale) => ({ params: { name: pkg.name }, locale }))),
  fallback: 'blocking',
});

export const getStaticProps: GetStaticProps<{
  pkg: DevPackage;
  readme: string | null;
  text: PackageText | null;
  cases: Case[];
  others: DevPackage[];
  geoNav: NavCountry[];
}> = async ({ params, locale }) => {
  const packages = await loadPackages();
  // pub.dev недоступен: бросаем, и Next оставит прошлую версию страницы, а не отдаст 404.
  if (packages.length === 0) throw new Error('pub.dev unavailable');
  const name = String(params?.name);
  const i = packages.findIndex((p) => p.name === name);
  // Пакета нет в списке: либо такого нет, либо его запрос сбоил при обходе — спрашиваем pub.dev напрямую,
  // чтобы разовый сбой не превратил живую страницу в 404 на час.
  const pkg = i >= 0 ? packages[i] : await fetchPackage(name);
  if (!pkg) return { notFound: true, revalidate: REVALIDATE_SECONDS };
  const [readme, text, allCases, geoNav] = await Promise.all([fetchReadme(pkg.repo), getPackageText(pkg.name, locale), getCases(locale), getGeoNav(locale)]);
  return {
    props: {
      pkg,
      readme,
      text,
      cases: allCases.filter((c) => c.packages.some((p) => p.name === pkg.name)),
      // Перелинковка: следующие 3 пакета по кругу.
      others: [1, 2, 3].map((k) => packages[(i + k) % packages.length]).filter((p) => p.name !== pkg.name),
      geoNav,
    },
    revalidate: REVALIDATE_SECONDS,
  };
};

const label = 'text-[14px] leading-5 tracking-[-0.02em] opacity-60';
const pill = 'rounded-[30px] border border-white/20 px-3 py-1 text-[14px] leading-6 tracking-[-0.02em]';
const h2 = 'text-[32px] leading-none font-medium tracking-[-0.05em] md:text-[40px]';
const more = 'flex min-h-11 items-center gap-1.5 text-[14px] font-medium whitespace-nowrap uppercase opacity-60 transition-opacity hover:opacity-100';

export default function PackagePage({ pkg, readme, text, cases, others }: InferGetStaticPropsType<typeof getStaticProps>) {
  const { t, i18n } = useTranslation();
  const describe = (p: DevPackage) => t(`packages.items.${p.name}`, { defaultValue: p.description });
  const sdk = pkg.sdk === 'dart' ? t('packages.sdkDart') : t('packages.sdkFlutter');
  const install = `${pkg.sdk === 'dart' ? 'dart' : 'flutter'} pub add ${pkg.name}`;
  const pubUrl = `https://pub.dev/packages/${pkg.name}`;

  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(install);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Кнопка «Развернуть» нужна, только если README длиннее свёрнутой высоты.
  const readmeRef = useRef<HTMLDivElement>(null);
  const [long, setLong] = useState(false);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    setLong((readmeRef.current?.scrollHeight ?? 0) > README_COLLAPSED);
  }, [readme]);

  // Раздел README по якорю (/packages/depend#user-content-installation, оглавление внутри README):
  // браузер сам прокручивает к цели, а мы разворачиваем README, если цель в свёрнутой части. README обрезан через
  // overflow: clip, а не hidden — hidden делает блок прокручиваемым контейнером, и браузер прокручивал его изнутри.
  useEffect(() => {
    const reveal = () => {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (!target || !readmeRef.current?.contains(target)) return;
      setExpanded(true);
      target.scrollIntoView();
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, [readme]);

  const stats = [
    { value: formatNumber(pkg.downloads30d, i18n.language), label: t('packages.downloads'), accent: true },
    { value: formatNumber(pkg.likes, i18n.language), label: t('packages.likes'), accent: true },
    { value: `${pkg.points}/160`, label: t('packages.page.points'), accent: true },
    ...(pkg.published ? [{ value: formatDate(pkg.published, i18n.language, 'digits'), label: t('packages.updated'), accent: false }] : []),
  ];
  const meta: { label: string; value: string; mono?: boolean }[] = [
    { label: t('packages.page.source'), value: 'pub.dev' },
    { label: t('packages.page.publisher'), value: 'bangertstudio.kz', mono: true },
    { label: t('packages.page.sdk'), value: sdk },
    ...(pkg.platforms.length ? [{ label: t('packages.platforms'), value: pkg.platforms.map((p) => PLATFORM_LABEL[p] ?? p).join(', ') }] : []),
    ...(pkg.license ? [{ label: t('packages.page.license'), value: pkg.license, mono: true }] : []),
  ];

  const crumbs = [
    { name: t('caseStudies.page.home'), path: '/' },
    { name: t('header.packages'), path: '/packages' },
    { name: pkg.name, path: `/packages/${pkg.name}` },
  ];

  return (
    <>
      <SeoHead
        page="packages"
        path={`/packages/${pkg.name}`}
        title={t('packages.page.metaTitle', { name: pkg.name, sdk })}
        description={metaDescription(describe(pkg), t('meta.packages.description'))}
        includeFaq={!!text}
        faqItems={text?.faq}
        breadcrumbs={crumbs}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: pkg.name,
          description: describe(pkg),
          programmingLanguage: 'Dart',
          version: pkg.version,
          url: pubUrl,
          ...(pkg.repo && { codeRepository: pkg.repo }),
          ...(pkg.license && { license: `https://spdx.org/licenses/${pkg.license}` }),
          author: { '@type': 'Organization', name: 'Bangert Studio' },
        }}
      />

      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main className="mx-auto flex w-full max-w-[1920px] flex-col gap-14 px-6 pt-[116px] pb-20 lg:gap-16 lg:px-20">
          <section className="flex flex-col gap-10">
            <Breadcrumbs items={crumbs} currentClassName="font-mono" />

            <div className="flex flex-wrap items-end gap-10 lg:gap-12">
              <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
                <ul className="flex flex-wrap gap-2">
                  <li className={`${pill} border-lime-fg text-lime-fg`}>pub.dev</li>
                  <li className={`${pill} font-mono`}><span className="opacity-60">v{pkg.version}</span></li>
                  <li className={pill}><span className="opacity-60">{sdk}</span></li>
                  {pkg.license && <li className={`${pill} font-mono`}><span className="opacity-60">{pkg.license}</span></li>}
                </ul>
                <h1 className="font-mono text-[clamp(2.5rem,7vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.06em] break-all">{pkg.name}</h1>
                <p className="max-w-[900px] text-[18px] leading-7 tracking-[-0.02em] opacity-70 lg:text-[22px] lg:leading-8">{describe(pkg)}</p>
              </div>

              <aside aria-label={t('packages.page.install')} className="flex flex-[1_1_380px] flex-col gap-4 rounded-[12px] border border-white/40 p-6 lg:p-7">
                <span className="text-[14px] font-medium uppercase opacity-60">{t('packages.page.install')}</span>
                <div className="flex items-center justify-between gap-3 rounded-[8px] bg-white/5 py-1.5 pr-1.5 pl-4">
                  <code className="overflow-x-auto font-mono text-[15px] whitespace-nowrap">
                    <span className="text-lime-fg">$</span> {install}
                  </code>
                  <button
                    type="button"
                    onClick={copy}
                    aria-label={copied ? t('packages.page.copied') : t('packages.page.copy')}
                    className="grid size-11 shrink-0 place-items-center rounded-[8px] border border-white/20 transition-colors hover:border-lime-fg"
                  >
                    {copied ? <Check size={18} aria-hidden className="text-lime-fg" /> : <Copy size={18} aria-hidden />}
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={pubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackGoal(GOALS.packagePubClick, { package: pkg.name, place: 'package' })}
                    className="flex flex-auto items-center justify-center gap-2 rounded-[40px] bg-lime px-5 py-3 text-[14px] font-semibold text-onlime uppercase transition-opacity hover:opacity-85"
                  >
                    {t('packages.viewOnPub')}
                    <ArrowUpRight size={18} aria-hidden />
                  </a>
                  {pkg.repo && (
                    <a
                      href={pkg.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackGoal(GOALS.packageGithubClick, { package: pkg.name, place: 'package' })}
                      className="flex flex-auto items-center justify-center gap-2 rounded-[40px] border border-white px-5 py-3 text-[14px] font-semibold uppercase transition-colors hover:border-lime-fg hover:text-lime-fg"
                    >
                      {t('packages.viewOnGithub')}
                      <ArrowUpRight size={18} aria-hidden />
                    </a>
                  )}
                </div>
              </aside>
            </div>
          </section>

          <dl className="grid grid-cols-2 border-y border-white/20 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col gap-2 border-white/20 px-0 py-6 odd:pr-4 even:border-l even:pl-4 lg:py-8 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:pl-6">
                <dd className={`order-1 flex items-center gap-2 font-mono text-[clamp(1.75rem,3.2vw,3.25rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums ${s.accent ? 'text-lime-fg' : ''}`}>
                  {s.value}
                </dd>
                <dt className={`order-2 ${label}`}>{s.label}</dt>
              </div>
            ))}
          </dl>

          {text && (
            <section className="flex flex-col gap-6">
              <h2 className={h2}>{t('packages.page.about')}</h2>
              <div className="flex max-w-[900px] flex-col gap-5 text-[18px] leading-8 tracking-[-0.02em] opacity-70">
                {text.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          )}

          {/* Две колонки как в макете: README слева, сведения справа — даже когда README не загрузился. */}
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
              <article aria-label="README" className="min-w-0 overflow-hidden rounded-[12px] border border-white/20">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20 px-5 py-4 lg:px-6">
                  <span className="font-mono text-[15px]">README.md</span>
                  <span className="text-[13px] opacity-60">{t('packages.page.readmeNote')}</span>
                </div>
                {readme ? (
                <div className="relative">
                  <div
                    ref={readmeRef}
                    className="readme overflow-clip px-5 py-6 lg:px-8 lg:py-8"
                    style={long && !expanded ? { maxHeight: README_COLLAPSED } : undefined}
                    // HTML отрендерил и очистил GitHub (api.github.com/…/readme), это наши же репозитории.
                    dangerouslySetInnerHTML={{ __html: readme }}
                  />
                  {long && !expanded && (
                    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
                  )}
                </div>
                ) : (
                  // GitHub не ответил (лимит запросов, сбой): только ссылка на README, описание уже есть в шапке.
                  <div className="px-5 py-6 lg:px-8 lg:py-8">
                    
                    <a
                      href={pkg.repo ? `${pkg.repo}#readme` : pubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-11 w-fit items-center gap-1.5 text-[14px] font-semibold text-lime-fg uppercase hover:opacity-85"
                    >
                      {t('packages.page.readmeLink')}
                      <ArrowUpRight size={16} aria-hidden />
                    </a>
                  </div>
                )}
                {readme && long && (
                  <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    aria-expanded={expanded}
                    className="min-h-11 px-5 pb-5 text-[14px] font-semibold text-lime-fg uppercase hover:opacity-85 lg:px-8"
                  >
                    {expanded ? t('packages.page.collapse') : t('packages.page.expand')}
                  </button>
                )}
              </article>

            <aside className="flex flex-col gap-10">
              <dl className="flex flex-col border-b border-white/20 text-[15px] leading-[22px]">
                {meta.map((m) => (
                  <div key={m.label} className="flex justify-between gap-4 border-t border-white/20 py-3.5">
                    <dt className="shrink-0 opacity-60">{m.label}</dt>
                    <dd className={`text-right [overflow-wrap:anywhere] ${m.mono ? 'font-mono' : ''}`}>{m.value}</dd>
                  </div>
                ))}
                {pkg.repo && (
                  <div className="flex justify-between gap-4 border-t border-white/20 py-3.5">
                    <dt className="shrink-0 opacity-60">{t('packages.page.repository')}</dt>
                    <dd className="text-right font-mono [overflow-wrap:anywhere]">
                      <a href={pkg.repo} target="_blank" rel="noopener noreferrer" className="text-lime-fg hover:opacity-85">
                        {pkg.repo.replace(/^https:\/\/(www\.)?github\.com\//, '')}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              {pkg.versions.length > 0 && (
                <section className="flex flex-col gap-4">
                  <h2 className="text-[14px] font-medium uppercase opacity-60">{t('packages.page.versions')}</h2>
                  <ol className="flex flex-col gap-3 font-mono text-[15px]">
                    {pkg.versions.map((v, i) => (
                      <li key={v.version} className="flex justify-between gap-4">
                        <span className={i === 0 ? 'text-lime-fg' : ''}>{v.version}</span>
                        {v.published && <time dateTime={v.published} className="opacity-60">{formatDate(v.published, i18n.language, 'digits')}</time>}
                      </li>
                    ))}
                  </ol>
                  <a
                    href={`${pubUrl}/changelog`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center gap-1.5 self-start text-[14px] font-medium text-lime-fg uppercase hover:opacity-85"
                  >
                    {t('packages.page.changelog')}
                    <ArrowUpRight size={16} aria-hidden />
                  </a>
                </section>
              )}
            </aside>
          </div>

          {cases.length > 0 && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className={h2}>{t('packages.page.usedIn')}</h2>
                <Link href="/cases" className={more}>
                  {t('packages.page.allCases')} →
                </Link>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cases.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/cases/${c.id}`}
                      onClick={() => trackGoal(GOALS.caseOpen, { name: c.name, platform: c.platforms.join(' / '), place: 'package' })}
                      className="group flex flex-col gap-3"
                    >
                      <span className="relative block aspect-[16/10] overflow-hidden rounded-[12px] bg-white/5">
                        <Image
                          src={caseCover(c)}
                          alt={c.name}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      </span>
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-[18px] font-medium md:text-[20px]">{c.name}</span>
                        <span className="text-[13px] opacity-60">{c.platforms.join(' / ')}</span>
                      </span>
                      {c.packages.find((p) => p.name === pkg.name)?.role && (
                        <span className="text-[14px] leading-5 opacity-60">{c.packages.find((p) => p.name === pkg.name)?.role}</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {others.length > 0 && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className={h2}>{t('packages.page.others')}</h2>
                <Link href="/packages" className={more}>
                  {t('packages.page.allPackages')} →
                </Link>
              </div>
              <ul className="grid gap-[22px] md:grid-cols-2 xl:grid-cols-3">
                {others.map((p) => (
                  <li key={p.name}>
                    <Link
                      href={`/packages/${p.name}`}
                      className="flex h-full flex-col gap-3 rounded-[12px] border border-white/40 p-6 transition-colors hover:border-lime-fg lg:p-7"
                    >
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[22px] font-semibold tracking-[-0.02em] break-all">{p.name}</span>
                        <span className="rounded-[30px] border border-white/20 px-2.5 py-0.5 text-[13px] opacity-60">pub.dev</span>
                      </span>
                      <span className="text-[16px] leading-6 tracking-[-0.02em] opacity-60">{describe(p)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </main>

        {text && <Faq items={text.faq} />}
        <ContactForm />
        <Footer />
      </div>
    </>
  );
}
