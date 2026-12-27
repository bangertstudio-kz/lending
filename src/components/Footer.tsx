'use client';

import Link from 'next/link';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useContext, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { GOALS, trackGoal } from '@/src/analytics';
import { ALL_SERVICES } from '@/src/data/services';
import { contactLinks, socialLinks } from './ContactLinks';
import { GeoNavContext } from './GeoNavContext';
import { goToContact } from './ui/block';

const PHONE = '+7 (707) 405-4407';
const EMAIL = 'alexganbert@gmail.com';

const linkClass = 'text-[15px] leading-[1.4] text-white/80 transition-colors hover:text-lime-fg';

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title} className="flex min-w-0 flex-col gap-3.5">
      <span className="text-[13px] font-semibold text-white/60">{title}</span>
      <ul className="flex flex-col gap-2.5">{children}</ul>
    </nav>
  );
}

export function Footer() {
  const { t } = useTranslation();
  const geo = useContext(GeoNavContext);
  const company = [
    { href: '/cases', label: t('footer.cases') },
    { href: '/technologies', label: t('header.technologies') },
    { href: '/packages', label: t('header.packages') },
    { href: '/blog', label: t('header.news') },
    { href: '/calculator', label: t('header.calculator') },
  ];

  return (
    <footer className="border-t border-white/12 bg-ink font-montserrat text-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 pt-12 pb-8 lg:gap-12 lg:px-20 lg:pt-16 lg:pb-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:gap-10">
          <div className="col-span-2 flex max-w-[360px] flex-col gap-4 lg:col-span-1 lg:gap-5">
            <Link href="/#hero" className="flex items-center gap-1" onClick={() => trackGoal(GOALS.logoClick)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/header/logo.svg" alt="" width={32} height={32} className="invert-light size-8" />
              <span className="text-[22px] leading-none font-bold lg:text-[24px]">BangertStudio</span>
            </Link>
            <p className="text-[15px] leading-[1.55] text-white/65">{t('footer.description')}</p>
            <button
              type="button"
              onClick={() => {
                trackGoal(GOALS.heroCtaConsultation, { place: 'footer' });
                goToContact();
              }}
              className="flex w-fit items-center gap-2.5 rounded-[40px] bg-lime px-[22px] py-3 text-[14px] font-semibold text-onlime transition-opacity hover:opacity-85"
            >
              {t('hero.ctaConsultation')}
              <ArrowUpRight size={18} aria-hidden />
            </button>
          </div>

          <Column title={t('footer.services')}>
            {ALL_SERVICES.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className={linkClass}>
                  {t(`services.${s.key}.title`)}
                </Link>
              </li>
            ))}
          </Column>

          <div className="flex flex-col gap-6">
            <Column title={t('footer.company')}>
              {company.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </Column>
            {geo.length > 0 && (
              <Column title={t('footer.geography')}>
                {geo.map((country) => (
                  <li key={country.id}>
                    <Link href={`/geo/${country.id}`} className={linkClass}>
                      {country.name}
                    </Link>
                  </li>
                ))}
              </Column>
            )}
          </div>

          <div className="col-span-2 flex flex-col gap-6 lg:col-span-1">
            <Column title={t('footer.connect')}>
              {contactLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackGoal(GOALS.footerSocialClick, { channel: link.name.toLowerCase() })}
                    className={linkClass}
                  >
                    {'labelKey' in link ? t(link.labelKey) : link.name}
                  </a>
                </li>
              ))}
              <li>
                <a href={`tel:${PHONE.replace(/[^\d+]/g, '')}`} onClick={() => trackGoal(GOALS.footerSocialClick, { channel: 'phone' })} className={linkClass}>
                  {PHONE}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} onClick={() => trackGoal(GOALS.footerEmailClick)} className={`break-all ${linkClass}`}>
                  {EMAIL}
                </a>
              </li>
            </Column>
            <ul aria-label={t('footer.social')} className="flex flex-wrap gap-2">
              {socialLinks.map((social) => (
                <li key={social.url}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackGoal(GOALS.footerSocialClick, { channel: social.name.toLowerCase(), kind: 'social' })}
                    className="flex h-9 items-center rounded-[40px] border border-white/20 px-3.5 text-[13px] font-semibold transition-colors hover:border-lime-fg hover:text-lime-fg"
                  >
                    {'footerKey' in social ? t(social.footerKey) : social.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/12 pt-6 text-[13px] leading-5 text-white/60 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="flex flex-col gap-1">
            <span>© {new Date().getFullYear()} BangertStudio</span>
            <span className="whitespace-pre-line">{t('footer.legal')}</span>
            <Link href="/privacy" className="w-fit underline underline-offset-2 transition-colors hover:text-white">
              {t('footer.privacy')}
            </Link>
          </div>
          <a href="#" className="flex shrink-0 items-center gap-1.5 transition-colors hover:text-white">
            {t('footer.toTop')}
            <ArrowUp size={16} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
