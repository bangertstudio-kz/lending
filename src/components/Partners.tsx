import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import type { Partner } from '@/src/data/content';

// Сколько раз повторить список в одной половине дорожки, чтобы она была шире экрана
// даже при паре партнёров. Вторая половина — копия для бесшовного цикла.
const MIN_PER_HALF = 8;

export function Partners({ partners }: { partners: Partner[] }) {
  const { t } = useTranslation();
  if (!partners.length) return null;

  const half = Array.from({ length: Math.ceil(MIN_PER_HALF / partners.length) }, () => partners).flat();
  const row = (hidden: boolean) => (
    // Копия и повторы нужны только для бесшовной анимации: inert/aria-hidden убирают их из дерева доступности.
    <ul inert={hidden} aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-16 pr-16 lg:gap-24 lg:pr-24">
      {half.map((p, i) => (
        <li key={`${p.id}-${i}`} aria-hidden={!hidden && i >= partners.length ? true : undefined} className="shrink-0">
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={hidden || i >= partners.length ? -1 : undefined}
            className="block opacity-70 transition-opacity hover:opacity-100"
          >
            <img src={p.logo} alt={p.name} loading="lazy" width={160} height={40} className="h-8 w-auto grayscale brightness-[.55] lg:h-10" />
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <section className="border-y border-white/10 py-8 lg:py-10" aria-labelledby="partners-title">
      <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6">
        <div className="flex items-center justify-between gap-6 px-6 lg:px-20">
          <h2 id="partners-title" className="text-[12px] leading-5 font-medium tracking-[0.02em] text-white/60 uppercase">
            {t('contact.partnersTitle')}
          </h2>
          <Link href="/partners" className="text-[14px] leading-5 font-semibold tracking-[-0.02em] transition-colors hover:text-lime-fg">
            {t('partners.all')} ↗
          </Link>
        </div>
        <div className="group overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <div className="marquee flex w-max">
            {row(false)}
            {row(true)}
          </div>
        </div>
      </div>
    </section>
  );
}
