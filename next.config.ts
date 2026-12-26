import { execSync } from 'node:child_process';
import type { NextConfig } from 'next';

// Файлы, из которых sitemap берёт lastmod. mtime на Vercel бесполезен — там
// у всех файлов сборки стоит 2018-10-20, — поэтому берём дату последнего
// коммита. git есть только на этапе сборки, так что считаем здесь.
// ponytail: Vercel клонирует репозиторий неглубоко; если файл давно не менялся,
// git вернёт пустоту и lastmod просто не попадёт в sitemap.
const SITEMAP_SOURCES = ['src/locales/ru.json', 'src/data/calculator.json'];

function gitDate(file: string): string {
  try {
    return execSync(`git log -1 --format=%cs -- ${file}`, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return '';
  }
}

const nextConfig: NextConfig = {
  env: {
    SITEMAP_LASTMOD: JSON.stringify(Object.fromEntries(SITEMAP_SOURCES.map((f) => [f, gitDate(f)]))),
  },
  // 90 — для иллюстраций услуг: на 75 в WebP мылятся свечения и градиенты.
  // Обложки кейсов и статей лежат в Supabase Storage (bucket media).
  images: {
    qualities: [75, 90],
    // Обложки части статей блога: бесплатные фото с Unsplash (Unsplash License), ссылкой на их CDN.
    remotePatterns: [
      new URL('https://zmrnbqmgocsnqudctdbn.supabase.co/storage/v1/object/public/media/**'),
      // Объектом, а не new URL: у URL пустой search, и ссылки с ?w=…&q=… не прошли бы проверку.
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/photo-**' },
    ],
  },
  // Редиректы удалённых кейсов живут в Supabase (таблица redirects), см. pages/cases/[id].tsx.
  // Здесь — только структура адресов: португальская и испанская версии убраны (почти не индексировались
  // и не приносили переходов) — их адреса ведут на английскую.
  // pt и es больше не локали, поэтому Next видит /pt/x как русскую страницу и с locale: false сверяет
  // путь вместе с префиксом языка по умолчанию — /ru/pt/x. Поэтому в source стоит /ru.
  // По той же причине нельзя добавить редирект /ru/... → /...: он совпал бы с любой русской страницей.
  redirects: async () => [
    // Google вытаскивает шаблоны маршрутов (/cases/[id]) из скриптов Next и сканирует их как страницы.
    { source: '/home', destination: '/', permanent: true },
    { source: '/:section(cases|blog|packages|technologies)/:param(\\[.*|%5B.*)', destination: '/:section', permanent: true },
    { source: '/:section(geo|services)/:param(\\[.*|%5B.*)', destination: '/', permanent: true },
    ...['pt', 'es'].flatMap((lang) => [
      { source: `/ru/${lang}`, destination: '/en', permanent: true, locale: false as const },
      { source: `/ru/${lang}/:path*`, destination: '/en/:path*', permanent: true, locale: false as const },
    ]),
  ],
  i18n: {
    locales: ['ru', 'en', 'kk'],
    defaultLocale: 'ru',
    // Автоопределение выключено намеренно: иначе Next редиректит корень по
    // заголовку Accept-Language, и посетитель попадает не туда, куда вёл
    // переход, а краулер видит нестабильный ответ на "/".
    localeDetection: false,
  },
};

export default nextConfig;
