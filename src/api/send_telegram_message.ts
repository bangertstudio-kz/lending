/** Telegram не принимает сообщения длиннее 4096 символов: длинный бриф режем на части. */
const MAX_LENGTH = 4000;

export interface TelegramResult {
  /** Весь текст дошёл. */
  ok: boolean;
  /** Имена файлов, которые Telegram не принял. */
  failedFiles: string[];
}

/**
 * Сообщение в чат студии. Всегда обычным текстом, без parse_mode: с Markdown Telegram отклонял всё
 * сообщение из-за одного «_» в нике клиента (@ivan_petrov), и заявка терялась.
 */
export async function sendTelegramMessage(message: string, files: File[] = []): Promise<TelegramResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error('Telegram: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set');
    return { ok: false, failedFiles: files.map((f) => f.name) };
  }

  // Адрес с токеном в лог не пишем, только метод и статус.
  const call = async (method: string, init: RequestInit) => {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', ...init });
      if (!res.ok) console.error(`Telegram ${method}: HTTP ${res.status}`);
      return res.ok;
    } catch {
      console.error(`Telegram ${method}: network error`);
      return false;
    }
  };
  const sendText = (text: string) =>
    call('sendMessage', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text }) });

  let ok = true;
  for (let i = 0; i < message.length; i += MAX_LENGTH) {
    ok = (await sendText(message.slice(i, i + MAX_LENGTH))) && ok;
  }

  const failedFiles: string[] = [];
  for (const file of files) {
    const form = new FormData();
    form.append('chat_id', chatId);
    form.append('document', file, file.name);
    if (!(await call('sendDocument', { body: form }))) failedFiles.push(file.name);
  }
  if (failedFiles.length) await sendText(`⚠️ Файл не дошёл, попросите клиента прислать ещё раз: ${failedFiles.join(', ')}`);

  return { ok, failedFiles };
}
