// Сообщает Bing, Яндексу и другим участникам IndexNow обо всех адресах из sitemap.
// ChatGPT Search опирается на индекс Bing — без пинга новые страницы ждут обхода неделями.
// Запускать после деплоя или правки контента в Supabase: npm run indexnow [-- /blog/slug ...]
// Без аргументов — весь sitemap; с путями — только они (во всех языках).
const HOST = 'bangertstudio.kz';
const KEY = '7ce11ac476a3688600bf3dcf0eee0401'; // public/<KEY>.txt — подтверждает, что домен наш
const LOCALES = ['', '/en', '/kk'];

const paths = process.argv.slice(2);
const urls = paths.length
  ? paths.flatMap((p) => LOCALES.map((l) => `https://${HOST}${p === '/' ? l || '/' : l + p}`))
  : [...(await (await fetch(`https://${HOST}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${urls.length} URL → ${res.status} ${res.statusText}`);
if (!res.ok) process.exit(1);
