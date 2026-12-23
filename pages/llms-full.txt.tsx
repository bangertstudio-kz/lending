import { GetServerSideProps } from 'next';
import { getCases, getGeoNav, getPosts } from '@/src/data/content';
import { loadPackages } from '@/src/api/packages/route';
import { llmsFullTxt } from '@/src/llms';

export default function Llms() {
  return null;
}

// Собирается из базы на запросе, как sitemap.xml; CDN держит час.
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [cases, posts, geo, packages] = await Promise.all([getCases(), getPosts(), getGeoNav(), loadPackages().catch(() => [])]);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
  res.write(llmsFullTxt({ cases, posts, geo, packages }));
  res.end();
  return { props: {} };
};
