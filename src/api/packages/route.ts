import type { DevPackage } from '@/src/store/packagesStore';
import { NextResponse } from 'next/server';

const PUB_API = 'https://pub.dev/api/packages';
const PUB_SEARCH = 'https://pub.dev/api/search';
const PUBLISHER = 'bangertstudio.kz';
const REVALIDATE_SECONDS = 3600;
const MAX_SEARCH_PAGES = 10;

const pubFetch = (url: string) => fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });

/** Every package name published under the studio's pub.dev publisher. */
async function fetchPublishedNames(): Promise<string[]> {
  const names: string[] = [];
  let url: string | null = `${PUB_SEARCH}?q=${encodeURIComponent(`publisher:${PUBLISHER}`)}`;

  for (let page = 0; url && page < MAX_SEARCH_PAGES; page += 1) {
    const res: Response = await pubFetch(url);
    if (!res.ok) break;

    const body = await res.json();
    for (const item of body?.packages ?? []) {
      if (item?.package) names.push(item.package);
    }
    url = body?.next ?? null;
  }

  return names;
}

export async function fetchPackage(name: string): Promise<DevPackage | null> {
  try {
    const [infoRes, metricsRes] = await Promise.all([
      pubFetch(`${PUB_API}/${name}`),
      pubFetch(`${PUB_API}/${name}/metrics`),
    ]);
    if (!infoRes.ok || !metricsRes.ok) return null;

    const info = await infoRes.json();
    const latest = info?.latest ?? {};
    const pubspec = latest.pubspec ?? {};
    const score = (await metricsRes.json())?.score ?? {};
    const tags: string[] = score.tags ?? [];

    return {
      source: 'pub',
      name,
      // Tagged for the plain Dart SDK means it runs without Flutter.
      sdk: tags.includes('sdk:dart') ? 'dart' : 'flutter',
      repo: pubspec.repository ?? pubspec.homepage ?? null,
      description: pubspec.description ?? '',
      version: latest.version ?? '',
      likes: score.likeCount ?? 0,
      downloads30d: score.downloadCount30Days ?? 0,
      published: latest.published ?? null,
      platforms: tags.filter((tag) => tag.startsWith('platform:')).map((tag) => tag.slice('platform:'.length)),
      points: score.grantedPoints ?? 0,
      // Кроме license:<spdx> pub.dev ставит служебные license:osi-approved / fsf-libre — их пропускаем.
      license:
        tags
          .filter((tag) => tag.startsWith('license:'))
          .map((tag) => tag.slice('license:'.length))
          .find((id) => id !== 'osi-approved' && id !== 'fsf-libre') ?? null,
      versions: ((info?.versions ?? []) as { version: string; published?: string }[])
        .slice(-5)
        .reverse()
        .map((v) => ({ version: v.version, published: v.published ?? null })),
    };
  } catch {
    return null;
  }
}

/**
 * Результат запроса живёт в памяти процесса час: страницы одного пакета на трёх языках и сборка в несколько
 * воркеров иначе повторяют одни и те же запросы к pub.dev и GitHub. Пустой результат (источник не ответил)
 * не запоминаем — следующий вызов попробует снова.
 */
const memory = new Map<string, { at: number; value: Promise<unknown> }>();
function hourly<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = memory.get(key);
  if (hit && Date.now() - hit.at < REVALIDATE_SECONDS * 1000) return hit.value as Promise<T>;
  const entry = { at: Date.now(), value: load() };
  memory.set(key, entry);
  entry.value.then((v) => {
    if ((v === null || (Array.isArray(v) && v.length === 0)) && memory.get(key) === entry) memory.delete(key);
  });
  return entry.value;
}

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/#?]+?)(?:\.git)?\/?$/;

/**
 * README репозитория как HTML: GitHub сам рендерит markdown и вычищает опасную разметку.
 * Относительные картинки и ссылки переписываем на GitHub, якоря — на id с префиксом user-content-.
 * null — репозиторий не на GitHub или GitHub не ответил: блок README просто не показываем.
 * ponytail: только корень репозитория; пакет из подпапки монорепо (…/tree/main/pkg) README не получит.
 */
export function fetchReadme(repo: string | null): Promise<string | null> {
  const match = repo?.match(GITHUB_REPO);
  if (!match) return Promise.resolve(null);
  const [, owner, name] = match;
  return hourly(`readme:${owner}/${name}`, () => renderReadme(owner, name));
}

async function renderReadme(owner: string, name: string): Promise<string | null> {
  try {
    // Без токена GitHub даёт 60 запросов в час с IP — на Vercel этого мало. trim: токен, вставленный в панель
    // Vercel с переводом строки, GitHub отвергает как неверный.
    const token = process.env.GITHUB_TOKEN?.trim();
    const res = await fetch(`https://api.github.com/repos/${owner}/${name}/readme`, {
      headers: { Accept: 'application/vnd.github.html+json', ...(token && { Authorization: `Bearer ${token}` }) },
      // Не через кэш данных Next: он мог запомнить отказ (403 по лимиту) и отдавать его час, уже с токеном.
      // Страница и так кэшируется через ISR, а повторы в пределах процесса гасит hourly().
      cache: 'no-store',
    });
    if (!res.ok) {
      // Видно в логах Vercel: 401 — токен неверный, 403/429 с remaining=0 — лимит.
      console.error(
        `README ${owner}/${name}: GitHub ${res.status}, token=${token ? 'set' : 'missing'}, ` +
          `remaining=${res.headers.get('x-ratelimit-remaining')}/${res.headers.get('x-ratelimit-limit')}, ` +
          (await res.text()).slice(0, 300),
      );
      return null;
    }
    const isRelative = (url: string) => !/^([a-z][a-z0-9+.-]*:|\/\/|#|\/)/i.test(url);
    return (await res.text())
      // Заголовки README на уровень ниже: h1 на странице один — название пакета.
      .replace(/<(\/?)h([1-5])\b/g, (_, slash, level) => `<${slash}h${Number(level) + 1}`)
      .replace(/(<img[^>]*?\ssrc=")([^"]+)"/g, (all, head, url) =>
        isRelative(url) ? `${head}https://raw.githubusercontent.com/${owner}/${name}/HEAD/${url}"` : all)
      .replace(/(<a[^>]*?\shref=")([^"]+)"/g, (all, head, url) =>
        url.startsWith('#')
          ? `${head}#user-content-${url.slice(1)}"`
          : isRelative(url) ? `${head}https://github.com/${owner}/${name}/blob/HEAD/${url}"` : all);
  } catch (error) {
    console.error(`README ${owner}/${name}:`, error);
    return null;
  }
}

/** All of the studio's pub.dev packages, most downloaded first. Empty only when pub.dev is unreachable. */
async function fetchAllPackages(): Promise<DevPackage[]> {
  const names = await fetchPublishedNames().catch(() => [] as string[]);
  const resolved = await Promise.all(names.map(fetchPackage));
  return resolved
    .filter((entry): entry is DevPackage => entry !== null)
    .sort((a, b) => b.downloads30d - a.downloads30d);
}

// Один обход pub.dev на процесс в пределах часа. Без этого каждая из страниц /packages/[name] (пакеты × языки)
// заново шлёт ~40 запросов, и при сборке в 13 воркеров pub.dev начинает отказывать — сборка падала.
export const loadPackages = (): Promise<DevPackage[]> => hourly('pub:all', fetchAllPackages);

export async function GET() {
  const data = await loadPackages();

  // Nothing resolved means pub.dev is unreachable, not that we publish nothing —
  // fail loudly so the UI shows its error state instead of an empty page.
  if (data.length === 0) {
    return NextResponse.json({ error: 'pub.dev unavailable' }, { status: 502 });
  }

  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
