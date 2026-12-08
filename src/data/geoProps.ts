import type { GetServerSideProps } from 'next';
import { getCases, getGeoNav, getGeoPlace, REVALIDATE, type Case, type GeoPlace, type NavCountry } from '@/src/data/content';

export type GeoPageProps = { place: GeoPlace; cases: Case[]; isCity: boolean; geoNav: NavCountry[] };

/**
 * SSR: страница собирается на сервере на каждый запрос из Supabase, CDN держит ответ REVALIDATE секунд
 * и пока обновляет — отдаёт прежний. Правка в базе видна на сайте без деплоя.
 */
export const getGeoProps: GetServerSideProps<GeoPageProps> = async ({ params, locale, res }) => {
  const country = String(params?.country);
  const city = params?.city ? String(params.city) : undefined;
  const [place, cases, geoNav] = await Promise.all([getGeoPlace(country, city, locale), getCases(locale), getGeoNav(locale)]);
  if (!place) return { notFound: true };
  res.setHeader('Cache-Control', `public, s-maxage=${REVALIDATE}, stale-while-revalidate=86400`);
  const inPlace = (c: Case) => c.cities.some((x) => (city ? x.id === city : x.country === country));
  return { props: { place, cases: cases.filter(inPlace), isCity: Boolean(city), geoNav } };
};
