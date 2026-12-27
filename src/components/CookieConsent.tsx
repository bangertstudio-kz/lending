'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cookie, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { getConsent, loadMetrika, setConsent, type Consent } from '@/src/analytics';

export function CookieConsent() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const consent = getConsent();
    if (consent === 'accepted') loadMetrika();
    if (consent) return;
    // Небольшая задержка перед показом плашки для плавности восприятия
    const timer = setTimeout(() => setIsOpen(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const choose = (value: Consent) => {
    setConsent(value);
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-label="Cookie consent"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="fixed bottom-6 left-6 right-6 z-50 sm:right-auto sm:max-w-[420px]"
        >
          <div className="relative flex flex-col gap-4 rounded-[20px] border border-white/12 bg-surface/95 p-5 shadow-[0_20px_60px_var(--shadow-pop)] backdrop-blur-xl font-montserrat text-white">
            <button
              type="button"
              onClick={() => choose('declined')}
              aria-label={t('cookies.decline')}
              className="absolute top-4 right-4 rounded-full p-1 text-white/40 transition-colors hover:text-white"
            >
              <X className="size-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-lime-fg/30 bg-lime-fg/10 text-lime-fg">
                <Cookie className="size-4" />
              </span>
              <p className="text-[13px] leading-5 text-white/70">
                {t('cookies.text')}{' '}
                <Link href="/privacy" className="underline underline-offset-2 transition-colors hover:text-lime-fg">
                  {t('footer.privacy')}
                </Link>
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-end pt-1">
              <button
                type="button"
                onClick={() => choose('declined')}
                className="cursor-pointer rounded-[30px] border border-white/15 px-4 py-2 text-[12px] font-medium tracking-[-0.01em] uppercase text-white/70 transition-colors hover:border-white/30 hover:text-white"
              >
                {t('cookies.decline')}
              </button>
              <button
                type="button"
                onClick={() => choose('accepted')}
                className="cursor-pointer rounded-[30px] bg-lime px-5 py-2 text-[12px] font-semibold tracking-[-0.01em] uppercase text-onlime transition-opacity hover:opacity-85 shadow-[0_0_16px_rgba(210,249,73,0.3)]"
              >
                {t('cookies.accept')}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
