'use client';

import { useContext, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowUpRight, ChevronDown, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';
import { ReadingProgress } from './ReadingProgress';
import { LimeButton } from './ui/block';
import { contactLinks } from './ContactLinks';
import { useTranslation } from 'react-i18next';
import { GOALS, trackGoal } from '@/src/analytics';
import { ALL_SERVICES, SERVICE_GROUPS } from '@/src/data/services';
import { ServicesMenu } from './ServicesMenu';
import { TechMenu } from './Technologies';
import { TECH_GROUPS, TECHNOLOGIES } from '@/src/data/technologies';
import { GeoNavContext } from './GeoNavContext';

type NavItem = { label: string; href: string; external?: boolean };

// Пункты шапки: страницы сайта, а не якоря главной. «География» раскрывает страны и города из Supabase;
// её href — запасной путь, когда список стран не пришёл.
const primaryItems: NavItem[] = [
  { label: 'header.caseStudies', href: '/cases' },
  { label: 'header.services', href: '/#services' },
  { label: 'header.technologies', href: '/technologies' },
  { label: 'header.geography', href: '/geo/kazakhstan' },
  { label: 'header.packages', href: '/packages' },
  { label: 'header.news', href: '/blog' },
];

// В шапке их нет — живут в меню за кнопкой. «Контакты» не нужны: в меню есть кнопка «Обсудить проект».
const secondaryItems: NavItem[] = [{ label: 'header.calculator', href: '/calculator' }];

const MENU_ROW =
  'flex items-center justify-between py-4 text-[22px] font-semibold tracking-[-0.03em] transition-colors hover:text-lime-fg sm:py-3 sm:text-[18px]';

/**
 * Внутренние переходы идут через next/link: он подставляет активную локаль в
 * адрес. Обычный <a href="/cases"> уводил на дефолтный (русский) префикс, и
 * язык сбрасывался при каждом переходе по меню.
 */
function NavLink({
  item,
  onClick,
  className,
  children,
}: {
  item: NavItem;
  onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  className: string;
  children: React.ReactNode;
}) {
  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={item.href} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}

export function Header() {
  const { t } = useTranslation();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const geo = useContext(GeoNavContext);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  /** Поддержка перехода по якорям из других страниц или при первой загрузке */
  useEffect(() => {
    if (router.asPath.includes('#')) {
      const hash = router.asPath.split('#')[1];
      if (hash) {
        const timer = setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) {
            const headerOffset = 130;
            const elementPosition = el.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
          }
        }, 120);
        return () => clearTimeout(timer);
      }
    }
  }, [router.asPath]);

  /** Якорь на главной, когда мы уже на ней, — плавно прокручиваем с комфортным отступом от шапки (130px). */
  const scrollToHash = (href: string) => {
    if (router.pathname !== '/' || !href.startsWith('/#')) return false;
    const id = href.slice(2);
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    const element = document.getElementById(id);
    if (!element) return false;
    const headerOffset = 130;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    return true;
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem, place: 'desktop' | 'menu') => {
    trackGoal(GOALS.navClick, { item: item.href, place, external: Boolean(item.external) });
    setIsMenuOpen(false);
    if (scrollToHash(item.href)) e.preventDefault();
  };

  const toggleMenu = () => {
    if (!isMenuOpen) trackGoal(GOALS.mobileMenuOpen);
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      {/* Заглушка над страницей для встроенного браузера Telegram на iOS: он не обрезает веб-вью под своей
          панелью, и в зазоре над шапкой видна прокрученная страница (TelegramMessenger/Telegram-iOS#2347).
          fixed-элементы WebKit там не рисует, а фон самого sticky-блока — рисует и не отстаёт при инерции.
          Блок всегда лежит выше вьюпорта (-200px…0) и места в потоке не занимает. */}
      <div aria-hidden className="pointer-events-none sticky top-[-200px] z-50 -mt-[200px] h-[200px] bg-ink" />
      {/* sticky вместо fixed: во встроенном браузере Telegram на iOS fixed-шапка остаётся на месте,
          когда его панель сворачивается, и над ней появляется пустая полоса. Обёртка нулевой высоты —
          шапка по-прежнему лежит поверх первого экрана и не занимает места в потоке. */}
      <div className="sticky top-0 z-50 h-0">
      <header
        className={`relative font-montserrat text-white transition-colors duration-300 ${
          isScrolled || isMenuOpen
            ? 'bg-ink/85 backdrop-blur-xl'
            : // В светлой теме под шапку уходят картинки первого экрана — подложка с самого верха.
              'bg-transparent header-light-solid'
        }`}
      >
        <nav className="mx-auto flex w-full max-w-[1920px] items-center justify-between gap-6 px-6 py-5 lg:px-20 xl:px-10 2xl:px-20">
          <div className="flex items-center gap-3">
            <Link
              href="/#hero"
              onClick={(e) => {
                trackGoal(GOALS.logoClick);
                if (scrollToHash('/#hero')) e.preventDefault();
              }}
              className="flex items-center gap-1"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/header/logo.svg" alt="" width={36} height={36} className="invert-light size-9" />
              <span className="text-[24px] leading-8 font-bold lg:text-[32px] xl:text-[26px] 2xl:text-[32px]">BangertStudio</span>
            </Link>
            <span aria-hidden className="hidden h-9 w-px bg-white opacity-20 sm:block xl:hidden min-[1800px]:block" />
            <span className="hidden text-[12px] leading-3 font-medium tracking-[-0.02em] opacity-60 sm:block xl:hidden min-[1800px]:block">
              DIGITAL
              <br />
              PRODUCT
              <br />
              STUDIO
            </span>
          </div>

          {/* Полная шапка из макета влезает от ~1365px. На 1280–1535 убираем подпись и сжимаем
              отступы, ниже 1280 пункты живут только в меню. */}
          <div className="hidden items-center gap-6 xl:flex xl:gap-5 2xl:gap-8 min-[1800px]:gap-[50px]">
            {primaryItems.map((item) =>
              item.label === 'header.services' ? (
                <ServicesMenu key={item.href}>
                  <NavLink
                    item={item}
                    onClick={(e) => handleNavClick(e, item, 'desktop')}
                    className="flex items-center gap-1 py-3 text-[14px] leading-6 font-medium tracking-[-0.02em] whitespace-nowrap uppercase opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                  >
                    {t(item.label)}
                    <ChevronDown size={16} aria-hidden className="transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
                  </NavLink>
                </ServicesMenu>
              ) : item.label === 'header.technologies' ? (
                <TechMenu key={item.href}>
                  <NavLink
                    item={item}
                    onClick={(e) => handleNavClick(e, item, 'desktop')}
                    className="flex items-center gap-1 py-3 text-[14px] leading-6 font-medium tracking-[-0.02em] whitespace-nowrap uppercase opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                  >
                    {t(item.label)}
                    <ChevronDown size={16} aria-hidden className="transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
                  </NavLink>
                </TechMenu>
              ) : item.label === 'header.geography' && geo.length > 0 ? (
                // Страны, у каждой справа выезжают её города.
                <div key={item.href} className="group relative">
                  {/* Своей страницы у «Географии» нет — пункт только раскрывает список стран. */}
                  <button
                    type="button"
                    aria-haspopup="true"
                    className="flex items-center gap-1 py-3 text-[14px] leading-6 font-medium tracking-[-0.02em] whitespace-nowrap uppercase opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                  >
                    {t(item.label)}
                    <ChevronDown size={16} aria-hidden className="transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
                  </button>
                  <div className="invisible absolute top-full left-1/2 w-[260px] -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className="flex flex-col rounded-[20px] border border-white/12 bg-ink p-2 shadow-[0_20px_60px_var(--shadow-pop)]">
                      {geo.map((country) => (
                        <li key={country.id} className="group/country relative">
                          <Link
                            href={`/geo/${country.id}`}
                            onClick={() => trackGoal(GOALS.navClick, { item: `/geo/${country.id}`, place: 'dropdown', external: false })}
                            className="flex items-center justify-between gap-3 rounded-[12px] px-4 py-3 text-[16px] leading-6 font-semibold tracking-[-0.02em] transition-colors group-hover/country:bg-white/6 focus-visible:bg-white/6"
                          >
                            {country.name}
                            <ChevronRight size={16} aria-hidden className="opacity-40" />
                          </Link>
                          {/* pl — мостик к подменю, как pt у основного списка. */}
                          <div className="invisible absolute top-0 left-full pl-3 opacity-0 transition-all duration-200 group-focus-within/country:visible group-focus-within/country:opacity-100 group-hover/country:visible group-hover/country:opacity-100">
                            <ul className="flex w-[220px] flex-col rounded-[20px] border border-white/12 bg-ink p-2 shadow-[0_20px_60px_var(--shadow-pop)]">
                              {country.cities.map((city) => (
                                <li key={city.id}>
                                  <Link
                                    href={`/geo/${country.id}/${city.id}`}
                                    onClick={() => trackGoal(GOALS.navClick, { item: `/geo/${country.id}/${city.id}`, place: 'dropdown', external: false })}
                                    className="block rounded-[12px] px-4 py-3 text-[16px] leading-6 font-medium tracking-[-0.02em] transition-colors hover:bg-white/6 focus-visible:bg-white/6"
                                  >
                                    {city.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <NavLink
                  key={item.href}
                  item={item}
                  onClick={(e) => handleNavClick(e, item, 'desktop')}
                  className="py-3 text-[14px] leading-6 font-medium tracking-[-0.02em] whitespace-nowrap uppercase opacity-60 transition-opacity hover:opacity-100"
                >
                  {t(item.label)}
                </NavLink>
              ),
            )}
          </div>

          <div className="flex items-center gap-10 xl:gap-6 2xl:gap-10">
            <div className="hidden sm:block">
              <LimeButton
                onClick={() => {
                  trackGoal(GOALS.heroCtaConsultation, { place: 'header' });
                  setIsMenuOpen(false);
                  if (!scrollToHash('/#contact')) router.push('/#contact');
                }}
              >
                {t('hero.ctaConsultation')}
              </LimeButton>
            </div>
            <button
              type="button"
              onClick={toggleMenu}
              aria-label={t(isMenuOpen ? 'header.menuClose' : 'header.menuOpen')}
              aria-expanded={isMenuOpen}
              className={`flex shrink-0 rounded-[40px] border p-[11px] transition-colors ${isMenuOpen ? 'border-lime bg-lime text-onlime' : 'border-white hover:border-lime-fg'}`}
            >
              {isMenuOpen ? (
                <X size={24} strokeWidth={1.5} aria-hidden />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/assets/header/menu.svg" alt="" width={24} height={24} className="invert-light" />
              )}
            </button>
          </div>
        </nav>
        <ReadingProgress />
      </header>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="fixed inset-0 z-40 font-montserrat text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 hidden bg-ink/70 backdrop-blur-sm sm:block" onClick={() => setIsMenuOpen(false)} />
            {/* Телефон — меню на весь экран под шапкой; с sm — карточка у кнопки. */}
            <motion.div
              className="absolute inset-0 flex flex-col overflow-y-auto bg-ink px-5 pt-[88px] pb-7 sm:inset-auto sm:top-[96px] sm:right-6 sm:max-h-[calc(100dvh-120px)] sm:w-[360px] sm:rounded-[20px] sm:border sm:border-white/12 sm:p-6 lg:right-20"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <nav className="flex flex-col">
                {/* Пункты, которые уже видны в шапке (xl+), в меню не дублируем. */}
                {[...primaryItems, ...secondaryItems].map((item) => {
                  const hiddenOnXl = primaryItems.includes(item) ? 'xl:hidden' : '';
                  if (item.label === 'header.services') {
                    return (
                      <details key={item.href} open className={`group border-b border-white/12 ${hiddenOnXl}`}>
                        <summary className={`${MENU_ROW} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                          {t(item.label)}
                          <ChevronDown size={18} aria-hidden className="opacity-60 transition-transform group-open:rotate-180" />
                        </summary>
                        <ul className="mb-3.5 flex flex-col border-l border-lime pb-1 pl-3">
                          {SERVICE_GROUPS.map((group) => (
                            <li key={group}>
                              <span className="block pt-2 pb-1 text-[12px] font-semibold tracking-[0.06em] text-white/50 uppercase">{t(`services.menu.${group}`)}</span>
                              <ul>
                                {ALL_SERVICES.filter((service) => service.group === group).map((service) => (
                                  <li key={service.slug}>
                                    <Link
                                      href={`/services/${service.slug}`}
                                      onClick={() => {
                                        trackGoal(GOALS.navClick, { item: `/services/${service.slug}`, place: 'menu', external: false });
                                        setIsMenuOpen(false);
                                      }}
                                      className="block py-2 text-[15px] text-white/75 transition-colors hover:text-lime-fg"
                                    >
                                      {t(`services.${service.key}.title`)}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </li>
                          ))}
                        </ul>
                      </details>
                    );
                  }
                  if (item.label === 'header.technologies') {
                    return (
                      <details key={item.href} className={`group border-b border-white/12 ${hiddenOnXl}`}>
                        <summary className={`${MENU_ROW} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                          {t(item.label)}
                          <ChevronDown size={18} aria-hidden className="opacity-60 transition-transform group-open:rotate-180" />
                        </summary>
                        <ul className="mb-3.5 flex flex-col border-l border-lime pb-1 pl-3">
                          {TECH_GROUPS.map((group) => (
                            <li key={group}>
                              <span className="block pt-2 pb-1 text-[12px] font-semibold tracking-[0.06em] text-white/50 uppercase">{t(`technologies.groups.${group}.short`)}</span>
                              <ul className="flex flex-wrap gap-x-4">
                                {TECHNOLOGIES.filter((tech) => tech.group === group).map((tech) => (
                                  <li key={tech.slug}>
                                    <Link
                                      href={`/technologies/${tech.slug}`}
                                      onClick={() => {
                                        trackGoal(GOALS.navClick, { item: `/technologies/${tech.slug}`, place: 'menu', external: false });
                                        setIsMenuOpen(false);
                                      }}
                                      className="block py-1.5 text-[15px] text-white/75 transition-colors hover:text-lime-fg"
                                    >
                                      {tech.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </li>
                          ))}
                          <li>
                            <Link
                              href="/technologies"
                              onClick={() => {
                                trackGoal(GOALS.navClick, { item: '/technologies', place: 'menu', external: false });
                                setIsMenuOpen(false);
                              }}
                              className="block py-2 text-[15px] font-semibold transition-colors hover:text-lime-fg"
                            >
                              {t('technologies.menu.all')} →
                            </Link>
                          </li>
                        </ul>
                      </details>
                    );
                  }
                  if (item.label === 'header.geography' && geo.length > 0) {
                    return (
                      <details key={item.href} className={`group border-b border-white/12 ${hiddenOnXl}`}>
                        <summary className={`${MENU_ROW} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                          {t(item.label)}
                          <ChevronDown size={18} aria-hidden className="opacity-60 transition-transform group-open:rotate-180" />
                        </summary>
                        <ul className="mb-3.5 flex flex-col gap-1 border-l border-lime pb-1 pl-3">
                          {geo.map((country) => (
                            <li key={country.id}>
                              <Link
                                href={`/geo/${country.id}`}
                                onClick={() => {
                                  trackGoal(GOALS.navClick, { item: `/geo/${country.id}`, place: 'menu', external: false });
                                  setIsMenuOpen(false);
                                }}
                                className="block py-2 text-[16px] font-semibold transition-colors hover:text-lime-fg"
                              >
                                {country.name}
                              </Link>
                              <ul className="flex flex-wrap gap-x-4 pb-1">
                                {country.cities.map((city) => (
                                  <li key={city.id}>
                                    <Link
                                      href={`/geo/${country.id}/${city.id}`}
                                      onClick={() => {
                                        trackGoal(GOALS.navClick, { item: `/geo/${country.id}/${city.id}`, place: 'menu', external: false });
                                        setIsMenuOpen(false);
                                      }}
                                      className="block py-1.5 text-[15px] text-white/75 transition-colors hover:text-lime-fg"
                                    >
                                      {city.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </li>
                          ))}
                        </ul>
                      </details>
                    );
                  }
                  return (
                    <NavLink
                      key={item.href}
                      item={item}
                      onClick={(e) => handleNavClick(e, item, 'menu')}
                      className={`${MENU_ROW} border-b border-white/12 ${hiddenOnXl}`}
                    >
                      {t(item.label)}
                      <ChevronRight size={22} aria-hidden className="text-white/40" />
                    </NavLink>
                  );
                })}
              </nav>

              <div className="mt-auto flex flex-col gap-4 pt-6">
                <LanguageSwitcher onLanguageChange={() => setIsMenuOpen(false)} />
                <ThemeSwitcher />
                <button
                  type="button"
                  onClick={() => {
                    trackGoal(GOALS.heroCtaConsultation, { place: 'menu' });
                    setIsMenuOpen(false);
                    if (!scrollToHash('/#contact')) router.push('/#contact');
                  }}
                  className="flex h-14 items-center justify-center gap-2.5 rounded-[40px] bg-lime text-[16px] font-semibold text-onlime transition-opacity hover:opacity-85"
                >
                  {t('hero.ctaConsultation')}
                  <ArrowUpRight size={20} aria-hidden />
                </button>
                <ul className="flex justify-center gap-6 text-[14px] font-semibold text-white/75">
                  {contactLinks.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackGoal(GOALS.contactLinkClick, { channel: link.name, place: 'menu' })}
                        className="transition-colors hover:text-lime-fg"
                      >
                        {'labelKey' in link ? t('header.call') : link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
