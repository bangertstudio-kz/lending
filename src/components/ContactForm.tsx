'use client';

import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GOALS, trackGoal } from '@/src/analytics';
import { ContactInlineForm } from './ContactInlineForm';
import { contactLinks } from './ContactLinks';

/** Заявка лаймовой карточкой: форма слева, прямые каналы справа. */
export function ContactForm() {
  const { t } = useTranslation();

  return (
    <section id="contact" className="scroll-mt-32 bg-ink font-montserrat">
      <div className="mx-auto w-full max-w-[1440px] px-3 pb-20 sm:px-6 lg:px-20 lg:pb-28">
        <div className="theme-dark grid grid-cols-1 gap-8 rounded-[24px] bg-lime px-5 py-7 text-ink sm:p-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:rounded-[28px] lg:p-12">
          <div className="flex flex-col gap-4">
            <h2 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] lg:text-[48px]">{t('contact.title')}</h2>
            <p className="mb-1 text-[15px] leading-[1.55] lg:mb-2 lg:text-[17px]">{t('contact.subtitle')}</p>
            <ContactInlineForm tone="lime" />
          </div>

          <div className="flex flex-col justify-end gap-2.5 lg:gap-3">
            <span className="text-[14px] font-semibold lg:text-[15px]">{t('contact.getInTouch')}</span>
            {contactLinks.map((link) => (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGoal(GOALS.contactLinkClick, { channel: link.name, place: 'home' })}
                className="flex items-center justify-between gap-4 rounded-[14px] bg-ink/8 px-[18px] py-4 text-[15px] font-semibold transition-colors hover:bg-ink/15 lg:rounded-[16px] lg:px-5 lg:py-[18px] lg:text-[16px]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <link.icon className="size-5 shrink-0" />
                  <span className="truncate">{'labelKey' in link ? t(link.labelKey) : `${link.name} · ${link.label}`}</span>
                </span>
                <ArrowUpRight aria-hidden className="size-5 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
