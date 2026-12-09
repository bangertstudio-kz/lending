import type { ReactNode } from 'react';
import { MagneticButton } from '../MagneticButton';
import { cn } from './utils';

/** Подпись «0X / раздел» с лаймовой линией под ней — шапка блоков нового макета. */
export function Kicker({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-fit flex-col gap-0.5">
      <span className="text-[14px] leading-6 font-medium tracking-[-0.02em] uppercase opacity-60">{children}</span>
      <span
        aria-hidden
        className="h-px bg-[linear-gradient(90deg,color-mix(in_srgb,var(--color-lime-fg)_60%,transparent),transparent),linear-gradient(color-mix(in_srgb,var(--color-white)_20%,transparent),color-mix(in_srgb,var(--color-white)_20%,transparent))]"
      />
    </div>
  );
}

/** Строка-пояснение с лаймовой полосой слева. */
export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('flex gap-3 text-[18px] leading-8 font-medium tracking-[-0.02em] lg:text-[20px]', className)}>
      <span aria-hidden className="w-1 shrink-0 bg-lime-fg" />
      <span className="opacity-60">{children}</span>
    </p>
  );
}

/** Лаймовая кнопка «Обсудить проект» со стрелкой. */
export function LimeButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <MagneticButton
      onClick={onClick}
      className="flex shrink-0 items-center gap-2.5 rounded-[40px] bg-lime whitespace-nowrap px-6 py-3 text-[14px] leading-6 font-semibold tracking-[-0.02em] text-onlime transition-opacity hover:opacity-85"
    >
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/hero/arrow-dark.svg" alt="" width={24} height={24} className="shrink-0" />
    </MagneticButton>
  );
}

/** «Подробнее →» лаймом; стрелка сдвигается при наведении на родителя с классом group. */
export function More({ label }: { label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-3 py-3 text-[14px] leading-6 font-medium tracking-[-0.02em] text-lime-fg uppercase">
      {label}
      <span aria-hidden className="size-6 bg-lime-fg mask-[url(/assets/home-cases/arrow.svg)] mask-contain mask-center mask-no-repeat transition-transform duration-300 group-hover:translate-x-1" />
    </span>
  );
}

/** К форме заявки: на главной — плавный скролл, на страницах без формы — переход на /#contact. */
export function goToContact() {
  const form = document.getElementById('contact');
  if (form) {
    const headerOffset = 130;
    const elementPosition = form.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
  } else {
    window.location.href = '/#contact';
  }
}
