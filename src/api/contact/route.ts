import { isRateLimited } from '../rate_limit';
import { sendTelegramMessage } from '../send_telegram_message';

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function POST(request: Request) {
  if (isRateLimited(request, 'contact', 5, 10 * 60_000)) {
    return Response.json({ error: 'Too many requests' }, { status: 429 });
  }

  let fields: Record<string, unknown>;
  let files: File[] = [];
  try {
    if ((request.headers.get('content-type') ?? '').includes('application/json')) {
      fields = (await request.json()) ?? {};
    } else {
      const form = await request.formData();
      fields = Object.fromEntries(form);
      files = form.getAll('files').filter((f): f is File => f instanceof File && f.size > 0).slice(0, 5);
    }
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }

  const name = text(fields.name, 200);
  const contact = text(fields.contact, 200);
  const description = text(fields.description, 12_000);
  if (!name || !contact) {
    return Response.json({ error: 'Missing fields' }, { status: 400 });
  }

  const { ok, failedFiles } = await sendTelegramMessage(
    [`📩 Новая заявка с сайта`, `👤 Имя: ${name}`, `📞 Контакт: ${contact}`, description && `📋 Описание задачи:\n${description}`]
      .filter(Boolean)
      .join('\n\n'),
    files
  );
  if (!ok) return Response.json({ error: 'Telegram error' }, { status: 502 });

  return Response.json({ ok: true, failedFiles });
}
