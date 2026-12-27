// Заявка не должна теряться: проверяем обработчик формы с подменённым Telegram, ничего не отправляя.
// Запуск: npm run check:contact
import assert from 'node:assert';
import { registerHooks } from 'node:module';

// Импорты в проекте без расширений — Node сам .ts не подставляет.
registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith('.') && !/\.\w+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
process.env.TELEGRAM_BOT_TOKEN = 'test';
process.env.TELEGRAM_CHAT_ID = '1';
console.error = () => {};

let sent = [];
let failing = '';
globalThis.fetch = async (url, init) => {
  const method = String(url).split('/').pop();
  sent.push({ method, body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body });
  return new Response('{}', { status: method === failing ? 400 : 200 });
};

const { POST } = await import('../src/api/contact/route.ts');
let ip = 0;
const post = async (fields, file, sameIp) => {
  sent = [];
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.append(k, v);
  if (file) body.append('files', new File(['x'], file));
  if (!sameIp) ip += 1;
  const res = await POST(new Request('http://localhost/api/contact', { method: 'POST', body, headers: { 'x-real-ip': `ip${ip}` } }));
  return { status: res.status, ...(await res.json()) };
};

let res = await post({ name: 'Иван', contact: '@ivan_petrov', description: 'a*b [c' });
assert.equal(res.status, 200);
assert.ok(sent[0].body.text.includes('@ivan_petrov'));
assert.equal(sent[0].body.parse_mode, undefined, 'разметка снова отклонит ники с «_»');

res = await post({ name: 'a', contact: 'b', description: 'x'.repeat(9000) });
assert.equal(res.status, 200);
assert.ok(sent.length > 1 && sent.every((m) => m.body.text.length <= 4096), 'длинный бриф делится на части');

failing = 'sendDocument';
res = await post({ name: 'a', contact: 'b' }, 'tz.pdf');
assert.deepEqual([res.status, res.failedFiles], [200, ['tz.pdf']], 'о потерянном файле узнают обе стороны');
assert.ok(sent.at(-1).body.text.includes('tz.pdf'));

failing = 'sendMessage';
assert.equal((await post({ name: 'a', contact: 'b' })).status, 502);
failing = '';
assert.equal((await post({ name: 'a' })).status, 400);

const statuses = [];
ip += 1;
for (let i = 0; i < 6; i += 1) statuses.push((await post({ name: 'a', contact: 'b' }, null, true)).status);
assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
console.log('contact ok');
