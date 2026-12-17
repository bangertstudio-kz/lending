import type { NextApiHandler } from 'next';
import { getSearchIndex } from '@/src/data/content';

// Кейсы для поиска в меню услуг. Меню грузит их при первом открытии, а не каждая страница в props:
// в шапке они нужны редко. CDN держит ответ, как ISR — страницы (REVALIDATE).
const handler: NextApiHandler = async (req, res) => {
  const locale = typeof req.query.locale === 'string' ? req.query.locale : undefined;
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.json(await getSearchIndex(locale));
};

export default handler;
