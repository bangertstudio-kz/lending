'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const BASE = 'https://zmrnbqmgocsnqudctdbn.supabase.co/storage/v1/object/public/media/hero';
// Первый кадр 32×18: лежит прямо в HTML и виден сразу, пока грузится полный кадр.
const BLUR = {
  light: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAAAQABAAD//gAPTGF2YzYzLjEuMTAyAP/bAEMACAwMDgwOEBAQEBAQExITFBQUExMTExQUFBUVFRkZGRUVFRQUFRUYGBkZGxwbGhoZGhwcHh4eJCQiIioqKzMzPv/EAGwAAAMBAQEAAAAAAAAAAAAAAAYEBQAHAgEBAQEBAAAAAAAAAAAAAAAAAAIDARAAAQIEAwcFAQEAAAAAAAAAAQIAIREEAzGxEnEyciJBgcGCsjPwYUJREQEBAQEAAAAAAAAAAAAAAAAAARES/8AAEQgAEgAgAwEiAAIRAAMRAP/aAAwDAQACEQMRAD8A7s8wI3llACFAyEQFSUkfmqfqlF+RcqSddu+knDfjD/QYfcXloP3mGIqa1BBJSqcJYiHWE5Ho2VV1QmYOgEiGBAO0QfOgLXYW1cKc2jSHnOzy3b3xK4UZtGl31bPIdAkqCUpRIkcpwh/LlqJ0K7ZOlU4J4D7XMVuK7ZOoP//Z',
  dark: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAAAQABAAD//gAPTGF2YzYzLjEuMTAyAP/bAEMACAwMDgwOEBAQEBAQExITFBQUExMTExQUFBUVFRkZGRUVFRQUFRUYGBkZGxwbGhoZGhwcHh4eJCQiIioqKzMzPv/EAHMAAQEBAQEAAAAAAAAAAAAAAAUEAAMHAQEBAQEAAAAAAAAAAAAAAAACAQADEAABAgQEBAUFAQAAAAAAAAABAhEAIQMSQQQxBbE0E3MzcZFRMrKzIqFhwREAAgICAwEAAAAAAAAAAAAAAAERMQJB8LFxUf/AABEIABIAIAMBIgACEQADEQD/2gAMAwEAAhEDEQA/APAI0J9GmEOXc/F3Sl8ZmUh/YwTSQr86VQpOjFlDyJTafSDJJDI0KCnl16GogNIlN0/aXGOBoCdqrgAS7Gc8OM40mk7ZZRKK4ct0nZ5OFhi3uMIR26ou5Kb1W9TRy2hwgzLaV+yfrTF23eInuf5HPKnzRPovnPHy4wvXLD5xNunMk4uv9aekVZzmMv3F/ciXdOYPnU4wMbXj7ArP/9k=',
} as const;

/**
 * Горы на фоне: размытый кадр из HTML → полный кадр → видео облёта поверх, как у кейсов.
 * Видео начинает качаться только после полного кадра, чтобы не отбирать у него канал.
 * Видео качается только для видимой версии (вторую тема прячет через display:none)
 * и не качается, если в системе включено «уменьшить движение».
 */
export function MountainLoop({ variant, className = '' }: { variant: 'light' | 'dark'; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [playing, setPlaying] = useState(false);
  const [posterReady, setPosterReady] = useState(false);

  useEffect(() => {
    if (!posterReady || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const check = () => {
      if (ref.current?.offsetParent) setSrc(`${BASE}/${variant}.mp4`);
    };
    check();
    // Тема переключается атрибутом data-theme на <html>.
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, [variant, posterReady]);

  return (
    <div className={`absolute inset-0 ${className}`}>
      <Image
        src={`${BASE}/${variant}.jpg`}
        alt=""
        fill
        fetchPriority="high"
        sizes="100vw"
        placeholder={BLUR[variant]}
        onLoad={() => setPosterReady(true)}
        className="object-cover object-bottom"
      />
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
