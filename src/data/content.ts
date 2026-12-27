// Кейсы и статьи блога живут в Supabase (таблицы cases и posts). Читаем только на сервере —
// из getStaticProps/getServerSideProps — и сразу отдаём тексты на языке страницы.
// Чтение открыто RLS-политикой, поэтому хватает публичного (publishable) ключа.

export const BLOG_CATEGORIES = ['dev', 'business'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

/** Через сколько секунд страница с контентом пересобирается после правки в базе. */
export const REVALIDATE = 300;

export interface Case {
  id: string;
  name: string;
  description: string;
  platforms: string[];
  /** На чём сделан: slug из src/data/technologies.ts. */
  technologies: string[];
  image: string;
  /** Куда ведут кнопки кейса; первая — основная. Ссылка на App Store подписывается «Открыть в App Store». */
  links: string[];
  /** Широкая обложка (≈16:9) для фона шапки страницы кейса; у квадратных постеров её нет. */
  wideCover?: string;
  /** Видео-превью кейса (16:9, без звука, по кругу). */
  video?: string;
  /** Наши pub.dev-пакеты в проекте и зачем каждый, на языке страницы. */
  packages: CasePackage[];
  /** Подзаголовок для <title>: «Toptom — маркетплейс для бизнеса». */
  seoTitle?: string;
  /** Разбор проекта: цифры, решения, вопросы. Есть не у всех кейсов. */
  text?: CaseText;
  /** Экраны приложения (598×1300). */
  screens?: string[];
  /** Для каких городов сделан проект (таблица case_cities). */
  cities: GeoLink[];
}

/** cases.details.text на одном языке. */
export interface CaseText {
  facts: { value: string; label: string }[];
  how: { title: string; text: string }[];
  faq: { q: string; a: string }[];
}

/** Ссылка на посадочную страницу города: /geo/<country>/<id>. */
export interface GeoLink {
  id: string;
  country: string;
  name: string;
}

export interface CasePackage {
  name: string;
  role: string;
}

export interface Post {
  slug: string;
  category: BlogCategory;
  image: string;
  date: string;
  /** Куда ведёт кнопка в конце статьи. */
  link?: string;
  title: string;
  excerpt: string;
  body: string[];
  linkLabel: string;
  /** Вопросы и ответы по теме статьи: блок FAQ и разметка FAQPage. */
  faq?: { q: string; a: string }[];
  /** Дата последней правки (posts.updated_at), для dateModified и lastmod. */
  updated: string;
}

const FALLBACK_LOCALE = 'ru';
const pick = <T,>(byLocale: Record<string, T>, locale = FALLBACK_LOCALE): T => byLocale[locale] ?? byLocale[FALLBACK_LOCALE];

async function select<T>(query: string): Promise<T[]> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY are not set');
  const res = await fetch(`${url}/rest/v1/${query}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!res.ok) throw new Error(`Supabase ${query}: ${res.status} ${await res.text()}`);
  return res.json();
}

interface CaseRow {
  id: string;
  name: string;
  description: Record<string, string>;
  platforms: string[];
  technologies: string[];
  image: string;
  links: string[];
  wide_cover: string | null;
  video: string | null;
  case_packages: { package: string; role: Record<string, string> }[];
  cities: { id: string; country_id: string; content: Record<string, GeoText> }[];
  seo_title: Record<string, string> | null;
}

interface CaseDetailsRow {
  details: { text: Record<string, CaseText>; screens: string[] } | null;
}

/** Разбор одного кейса. Отдельно от getCases: список кейсов уходит на многие страницы, и длинные тексты там лишние. */
export async function getCaseDetails(id: string, locale?: string): Promise<Pick<Case, 'text' | 'screens'>> {
  const [row] = await select<CaseDetailsRow>(`cases?select=details&id=eq.${encodeURIComponent(id)}`);
  return row?.details ? { text: pick(row.details.text, locale), screens: row.details.screens } : {};
}

export async function getCases(locale?: string): Promise<Case[]> {
  const rows = await select<CaseRow>('cases?select=id,name,description,platforms,technologies,image,links,wide_cover,video,seo_title,case_packages(package,role),cities(id,country_id,content)&order=sort&case_packages.order=sort&cities.order=sort');
  // undefined в props Next не сериализует — пустые поля просто не кладём.
  return rows.map(({ wide_cover, video, description, case_packages, cities, seo_title, ...row }) => ({
    ...row,
    description: pick(description, locale),
    packages: case_packages.map((p) => ({ name: p.package, role: pick(p.role, locale) ?? '' })),
    cities: cities.map((c) => ({ id: c.id, country: c.country_id, name: pick(c.content, locale).name })),
    ...(wide_cover && { wideCover: wide_cover }),
    ...(video && { video }),
    ...(seo_title && { seoTitle: pick(seo_title, locale) }),
  }));
}

/** Кейс для поиска в меню услуг: только то, что нужно карточке результата и сопоставлению. */
export interface SearchCase {
  id: string;
  name: string;
  platforms: string[];
  image: string;
  /** Ключ ниши: services.niches.<niche> в локалях. */
  niche: string | null;
  /** Первый абзац описания. */
  summary: string;
  keywords: string;
}

interface SearchCaseRow extends Omit<SearchCase, 'summary' | 'keywords'> {
  description: Record<string, string>;
  keywords: Record<string, string>;
}

export async function getSearchIndex(locale?: string): Promise<SearchCase[]> {
  const rows = await select<SearchCaseRow>('cases?select=id,name,platforms,image,niche,description,keywords&order=sort');
  return rows.map(({ description, keywords, ...row }) => ({
    ...row,
    summary: (pick(description, locale) ?? '').split('\n')[0],
    keywords: pick(keywords, locale) ?? '',
  }));
}

export interface Partner {
  id: string;
  name: string;
  logo: string;
  url: string;
  description: string;
  caseId: string | null;
}

interface PartnerRow extends Omit<Partner, 'description' | 'caseId'> {
  description: Record<string, string>;
  case_id: string | null;
}

export async function getPartners(locale?: string): Promise<Partner[]> {
  const rows = await select<PartnerRow>('partners?select=id,name,logo,url,description,case_id&order=sort');
  return rows.map(({ description, case_id, ...row }) => ({ ...row, description: pick(description, locale) ?? '', caseId: case_id }));
}

interface PostRow {
  slug: string;
  category: BlogCategory;
  image: string;
  date: string;
  link: string | null;
  updated_at: string;
  content: Record<string, Pick<Post, 'title' | 'excerpt' | 'body' | 'linkLabel' | 'faq'>>;
}

/** Новые статьи — сверху. */
export async function getPosts(locale?: string): Promise<Post[]> {
  const rows = await select<PostRow>('posts?select=slug,category,image,date,link,updated_at,content&order=date.desc,slug.desc');
  return rows.map(({ content, link, updated_at, ...row }) => ({ ...row, updated: updated_at.slice(0, 10), ...(link && { link }), ...pick(content, locale) }));
}

// ── География: посадочные страницы стран и городов (таблицы countries, cities) ──

/** Тексты страны или города на одном языке. nameIn — «в Москве», «in Moscow». */
export interface GeoText {
  name: string;
  nameIn: string;
  title: string;
  description: string;
  lead: string;
  body: string[];
  /** Вопросы про работу в этом городе или стране: блок FAQ и FAQPage. */
  faq?: { q: string; a: string }[];
}

/** Пункт меню «География»: страна и её города. */
export interface NavCountry {
  id: string;
  name: string;
  cities: { id: string; name: string }[];
}

interface CountryRow {
  id: string;
  content: Record<string, GeoText>;
  cities: { id: string; content: Record<string, GeoText> }[];
}

const countryRows = () => select<CountryRow>('countries?select=id,content,cities(id,content)&order=sort&cities.order=sort');

/** Меню «География» для шапки; нужна каждой странице, поэтому кладётся в props. */
export async function getGeoNav(locale?: string): Promise<NavCountry[]> {
  return (await countryRows()).map((c) => ({
    id: c.id,
    name: pick(c.content, locale).name,
    cities: c.cities.map((city) => ({ id: city.id, name: pick(city.content, locale).name })),
  }));
}

export interface GeoPlace extends GeoText {
  id: string;
  /** Страна города; у страницы страны — она сама. */
  country: { id: string; name: string };
  /** Города страны: на странице страны — все, на странице города — соседние. */
  cities: { id: string; name: string }[];
}

/** Страна или, если передан cityId, её город; null — такой страницы нет. */
export async function getGeoPlace(countryId: string, cityId: string | undefined, locale?: string): Promise<GeoPlace | null> {
  const country = (await countryRows()).find((c) => c.id === countryId);
  if (!country) return null;
  const text = pick(country.content, locale);
  const cities = country.cities.map((c) => ({ id: c.id, name: pick(c.content, locale).name }));
  const head = { country: { id: country.id, name: text.name } };
  if (!cityId) return { id: country.id, ...text, ...head, cities };
  const city = country.cities.find((c) => c.id === cityId);
  if (!city) return null;
  return { id: city.id, ...pick(city.content, locale), ...head, cities: cities.filter((c) => c.id !== cityId) };
}

export interface PackageText {
  body: string[];
  faq: { q: string; a: string }[];
}

/** Рассказ о пакете и вопросы к нему (packages.content): README на GitHub только на английском. */
export async function getPackageText(name: string, locale?: string): Promise<PackageText | null> {
  const [row] = await select<{ content: Record<string, PackageText> | null }>(`packages?select=content&name=eq.${encodeURIComponent(name)}`);
  return row?.content ? pick(row.content, locale) : null;
}

/** Постоянный редирект со старого адреса (таблица redirects); путь без префикса локали. */
export async function getRedirect(source: string): Promise<string | null> {
  const [row] = await select<{ destination: string }>(`redirects?select=destination&source=eq.${encodeURIComponent(source)}`);
  return row?.destination ?? null;
}
