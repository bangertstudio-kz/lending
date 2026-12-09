'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const BASE = 'https://zmrnbqmgocsnqudctdbn.supabase.co/storage/v1/object/public/media/hero';

/**
 * Горы на фоне: сначала первый кадр (картинка), затем видео облёта поверх, как у кейсов.
 * Видео качается только для видимой версии (вторую тема прячет через display:none)
 * и не качается, если в системе включено «уменьшить движение».
 */
export function MountainLoop({ variant, className = '' }: { variant: 'light' | 'dark'; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const check = () => {
      if (ref.current?.offsetParent) setSrc(`${BASE}/${variant}.mp4`);
    };
    check();
    // Тема переключается атрибутом data-theme на <html>.
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, [variant]);

  return (
    <div className={`absolute inset-0 ${className}`}>
      <Image src={`${BASE}/${variant}.jpg`} alt="" fill fetchPriority="high" sizes="100vw" className="object-cover object-bottom" />
      <video
        ref={ref}
        src={src}
        muted
        loop
        autoPlay
        playsInline
        onPlaying={() => setPlaying(true)}
        className={`absolute inset-0 size-full object-cover object-bottom transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
