import Link from 'next/link';
import type { BreadcrumbItem } from './SeoHead';
import { cn } from './ui/utils';

/** Видимые хлебные крошки; тот же список уходит в SeoHead для BreadcrumbList. Последний пункт — текущая страница. */
export function Breadcrumbs({ items, className, currentClassName }: { items: BreadcrumbItem[]; className?: string; currentClassName?: string }) {
  return (
    <nav aria-label="breadcrumb" className={cn('flex flex-wrap items-center gap-3 text-[14px] leading-6 font-medium tracking-[-0.02em]', className)}>
      {items.map((item, i) =>
        i < items.length - 1 ? (
          <span key={item.path} className="flex items-center gap-[inherit]">
            <Link href={item.path} className="opacity-60 transition-opacity hover:opacity-100">
              {item.name}
            </Link>
            <span aria-hidden className="opacity-60">
              /
            </span>
          </span>
        ) : (
          <span key={item.path} aria-current="page" className={currentClassName}>
            {item.name}
          </span>
        ),
      )}
    </nav>
  );
}
