import { ImageResponse } from 'next/og';

// Картинка для соцсетей и мессенджеров (og:image) 1200×630 в стиле сайта: логотип, раздел, заголовок
// страницы и, если есть, обложка кейса или статьи. Адрес собирает SeoHead: /api/og?title=…&kicker=…&img=…
export const config = { runtime: 'edge' };

// Обложки берём только из своих хранилищ: иначе через параметр можно заставить сервер качать что угодно.
const ALLOWED_IMG = ['https://zmrnbqmgocsnqudctdbn.supabase.co/storage/v1/object/public/media/', 'https://images.unsplash.com/'];

const INK = '#020202';
const LIME = '#D2F949';

/** Montserrat с Google Fonts, только нужные символы. Без User-Agent Google отдаёт TTF — его и понимает Satori. */
async function font(weight: number, text: string): Promise<ArrayBuffer> {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Montserrat:wght@${weight}&text=${encodeURIComponent(text)}`)).text();
  const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
  if (!url) throw new Error('Montserrat: no TTF in Google Fonts response');
  return (await fetch(url)).arrayBuffer();
}

export default async function handler(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const title = (searchParams.get('title') ?? 'Bangert Studio').slice(0, 140);
  // Заглавные — здесь, а не через text-transform: шрифт грузится только с символами из текста.
  const kicker = (searchParams.get('kicker') ?? '').slice(0, 60).toUpperCase();
  const imgParam = searchParams.get('img');
  const img = imgParam && ALLOWED_IMG.some((p) => imgParam.startsWith(p)) ? imgParam : null;
  const brand = 'BangertStudio';
  const site = 'bangertstudio.kz';
  // Чем длиннее заголовок, тем мельче — чтобы влез в три строки.
  const size = title.length > 70 ? 54 : title.length > 40 ? 64 : 76;

  // Логотип встраиваем data-адресом: ImageResponse не ходит на localhost (защита от SSRF), и локально картинка падала.
  const [semibold, bold, logo] = await Promise.all([
    font(600, title + kicker + site),
    font(700, brand),
    fetch(`${origin}/assets/header/logo.svg`).then((res) => res.text()),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          color: '#fff',
          fontFamily: 'Montserrat',
          // Свечение в правом нижнем углу, как на сайте.
          backgroundColor: INK,
          backgroundImage: 'radial-gradient(circle at 100% 100%, rgba(210,249,73,0.22) 0%, rgba(210,249,73,0) 55%)',
        }}
      >

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/svg+xml;base64,${btoa(logo)}`} width={48} height={48} alt="" />
            <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: '-0.02em' }}>{brand}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: img ? 640 : 1000 }}>
            {kicker && <span style={{ fontSize: 26, fontWeight: 600, color: LIME, letterSpacing: '0.02em' }}>{kicker}</span>}
            <span style={{ fontSize: size, fontWeight: 600, lineHeight: 1.05, letterSpacing: '-0.05em' }}>{title}</span>
          </div>

          <span style={{ fontSize: 24, fontWeight: 600, opacity: 0.45 }}>{site}</span>
        </div>

        {img && (
          <div style={{ display: 'flex', alignItems: 'center', paddingRight: 72 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} width={400} height={400} alt="" style={{ borderRadius: 28, objectFit: 'cover' }} />
          </div>
        )}
      </div>
    ),
    {
      fonts: [
        { name: 'Montserrat', data: semibold, weight: 600, style: 'normal' },
        { name: 'Montserrat', data: bold, weight: 700, style: 'normal' },
      ],
      // Картинка зависит только от адреса — CDN держит её сутки.
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800' },
    },
  );
}
