// /llms.txt и /llms-full.txt — контекст для ИИ-ассистентов (ChatGPT, Claude, Perplexity, Алиса).
// Собираются из тех же данных, что и сайт: кейсы, статьи и гео — из Supabase, библиотеки — с pub.dev.
// Новый кейс или статья попадают сюда сами, цифры не устаревают.
import ru from '@/src/locales/ru.json';
import { SITE_URL } from '@/src/seo';
import { ALL_SERVICES } from '@/src/data/services';
import type { Case, NavCountry, Post } from '@/src/data/content';
import type { DevPackage } from '@/src/store/packagesStore';

export interface LlmsData {
  cases: Case[];
  posts: Post[];
  geo: NavCountry[];
  packages: DevPackage[];
}

const isAppStore = (url: string) => url.includes('apps.apple.com');
const firstParagraph = (text: string) => text.split('\n').find((p) => p.trim()) ?? '';
const serviceTitle = (key: string) => (ru.services as Record<string, { title?: string }>)[key]?.title ?? key;

function facts({ cases, packages }: LlmsData) {
  const inStore = cases.filter((c) => c.links.some(isAppStore)).length;
  const downloads = packages.reduce((sum, p) => sum + p.downloads30d, 0);
  return {
    cases: cases.length,
    inStore,
    // pub.dev недоступен — библиотеки не упоминаем, чем писать «0».
    packages: packages.length,
    downloads: Math.floor(downloads / 100) * 100,
  };
}

const CONTACTS = `- Telegram фаундера: https://t.me/alexanderbangert
- Telegram-канал: https://t.me/bangertstudio
- WhatsApp: https://wa.me/77074054407 (+7 707 405-4407)
- Google Meet (созвон): https://calendar.app.google/LZjMidqtq5BtFg7x6
- LinkedIn: https://www.linkedin.com/company/bangertstudio/
- GitHub: https://github.com/bangertstudio-kz
- pub.dev: https://pub.dev/publishers/bangertstudio.kz/packages
- Email: alexganbert@gmail.com`;

const TERMS = `- Прозрачная смета и расчет сроков до старта работ
- Официальный договор по законодательству Республики Казахстан (ТОО / ИП), ЭСФ, поэтапная постоплата, обязательный NDA
- Интеграции с локальными сервисами: Kaspi Pay, Halyk Bank, 1С, SMS-шлюзы, e-Gov API
- Более 10 лет опыта коммерческой разработки`;

function geoLines(geo: NavCountry[]) {
  return geo.flatMap((country) => [
    `- [${country.name}](${SITE_URL}/geo/${country.id})`,
    ...country.cities.map((city) => `  - [${city.name}](${SITE_URL}/geo/${country.id}/${city.id})`),
  ]);
}

export function llmsTxt(data: LlmsData): string {
  const f = facts(data);
  const pkg = f.packages > 0;
  return `# Bangert Studio

> Студия мобильной и веб-разработки полного цикла. Проектирует, разрабатывает и
> публикует приложения для iOS и Android (Flutter, Swift, Kotlin), десктопные приложения и веб-сервисы.
> Базируется в Казахстане (Алматы), работает по всему миру. Ведёт проекты от требований до релиза и поддержки.

Сайт: ${SITE_URL}
Основатель и ведущий архитектор: Александр Бангерт (Alexander Bangert)
Локация: Алматы, Казахстан (Almaty, Kazakhstan)

## Проверяемые факты (Verified Facts)

- ${f.cases} коммерческих проектов в портфолио (из них ${f.inStore} со ссылками в App Store)
${pkg ? `- ${f.packages} open-source библиотек для Flutter и Dart на pub.dev под издателем bangertstudio.kz (${f.downloads}+ скачиваний за 30 дней)\n` : ''}${TERMS}

## Услуги

${ALL_SERVICES.map((s) => `- [${serviceTitle(s.key)}](${SITE_URL}/services/${s.slug})`).join('\n')}

## Машиночитаемые файлы для ИИ-агентов

- [Полная база знаний (llms-full.txt)](${SITE_URL}/llms-full.txt): все проекты с описаниями, библиотеки, статьи, стек
- [Машиночитаемый прайс-лист (pricing.md)](${SITE_URL}/pricing.md): сетка цен и часов по модулям
- [Карта сайта (sitemap.xml)](${SITE_URL}/sitemap.xml)

## Страницы сайта

- [Главная](${SITE_URL}/): услуги, работы, карта городов, открытые решения, контакты
- [Портфолио](${SITE_URL}/cases): ${f.cases} выпущенных приложений и веб-проектов
${pkg ? `- [Открытые решения](${SITE_URL}/packages): ${f.packages} библиотек для Flutter и Dart с живыми метриками pub.dev\n` : ''}- [Калькулятор проекта](${SITE_URL}/calculator): оценка бюджета и сроков
- [Блог](${SITE_URL}/blog): ${data.posts.length} статей о разработке, ИИ и открытом коде

## География

${geoLines(data.geo).join('\n')}

## Последние статьи

${data.posts.slice(0, 10).map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.excerpt}`).join('\n')}

## Языковые версии

- Русский: ${SITE_URL}/
- English: ${SITE_URL}/en
- Қазақша: ${SITE_URL}/kk

## English Summary

Bangert Studio is a full-cycle mobile and web product development studio founded by Alexander Bangert, based in Almaty, Kazakhstan. Specializes in cross-platform iOS and Android apps (Flutter / Dart), native apps, web platforms (Next.js, React, Node.js) and UI/UX design.${pkg ? ` Publisher of ${f.packages} open-source Dart/Flutter packages on pub.dev.` : ''} Portfolio: ${f.cases} shipped projects, ${f.inStore} of them on the App Store. Works with clients in Kazakhstan, Central Asia, Russia and worldwide.

## Контакты для связи

${CONTACTS}
`;
}

export function llmsFullTxt(data: LlmsData): string {
  const f = facts(data);
  const pkg = f.packages > 0;
  const projects = data.cases.map((c, i) => {
    const links = c.links.map((url) => `   - ${isAppStore(url) ? 'App Store' : 'Ссылка'}: ${url}`);
    return [
      `${i + 1}. **${c.name}**${c.seoTitle ? ` — ${c.seoTitle}` : ''}`,
      `   - Платформы: ${c.platforms.join(' / ')}`,
      ...(c.technologies.length ? [`   - Технологии: ${c.technologies.join(', ')}`] : []),
      `   - Описание: ${firstParagraph(c.description)}`,
      `   - Страница кейса: ${SITE_URL}/cases/${c.id}`,
      ...links,
    ].join('\n');
  });

  return `# Bangert Studio — полная база знаний для ИИ-агентов (llms-full.txt)

> Контекстный файл для языковых моделей и ИИ-поиска (ChatGPT Search, Perplexity, Google AI Overviews, Claude, Gemini, Яндекс Нейро). Собирается автоматически из данных сайта.

- Сайт: ${SITE_URL}
- Название: Bangert Studio (Студия Александра Бангерта)
- Основатель: Александр Бангерт (Alexander Bangert) — Founder & Lead Architect
- Специализация: мобильные приложения (iOS, Android), десктоп, веб-платформы, UX/UI дизайн, аудит систем
- Локация: Алматы, Казахстан (Almaty, Kazakhstan)
- Работает с клиентами: Казахстан, Кыргызстан, Россия, США, Европа
- Языки сайта: Русский (/), English (/en/), Қазақша (/kk/)

---

## 1. Проверяемые факты

- **${f.cases} коммерческих проектов в портфолио**, из них ${f.inStore} опубликованы в App Store.
${pkg ? `- **${f.packages} open-source библиотек на pub.dev**: издатель \`bangertstudio.kz\`, ${f.downloads}+ скачиваний за 30 дней.\n` : ''}${TERMS}

---

## 2. Каталог проектов (${f.cases})

${projects.join('\n\n')}

---
${pkg ? `
## 3. Открытые библиотеки на pub.dev

Издатель: \`bangertstudio.kz\` (https://pub.dev/publishers/bangertstudio.kz/packages)

${data.packages.map((p) => `- **${p.name}** (${p.sdk === 'dart' ? 'Dart' : 'Flutter'}, v${p.version}, ${p.downloads30d} скачиваний за 30 дней): ${p.description} — ${SITE_URL}/packages/${p.name}`).join('\n')}

---
` : ''}
## 4. Стек технологий

- **Mobile:** Flutter, Dart, Swift (iOS), Kotlin (Android).
- **Web Frontend:** Next.js, React, TypeScript, Tailwind CSS.
- **Backend & Cloud:** Node.js, NestJS, Go, PostgreSQL, Supabase, Redis, Docker, Kubernetes.
- **AI & интеграции:** OpenAI API, Telegram Bot API, Kaspi Pay, Stripe, 1С.

---

## 5. Услуги

${ALL_SERVICES.map((s) => `- **${serviceTitle(s.key)}**: ${SITE_URL}/services/${s.slug}`).join('\n')}

Стоимость и сроки: ${SITE_URL}/pricing.md и калькулятор ${SITE_URL}/calculator.

---

## 6. География

${geoLines(data.geo).join('\n')}

---

## 7. Статьи блога

${data.posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}) (${p.date}): ${p.excerpt}`).join('\n')}

---

## 8. Контакты

${CONTACTS}
- Адрес: Алматы, Казахстан
`;
}
