const hits = new Map<string, number[]>();

/**
 * true — с этого IP уже было max запросов за окно. IP берём из заголовка, который ставит Vercel.
 * ponytail: счётчик в памяти одного инстанса, при параллельных инстансах лимит мягче; если пойдёт
 * распределённый спам — правило Rate Limiting в Vercel Firewall.
 */
export function isRateLimited(request: Request, name: string, max: number, windowMs: number, now = Date.now()): boolean {
  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
  const key = `${name}:${ip}`;
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= max) return true;
  // Чтобы память не росла бесконечно: при переполнении забываем всех.
  if (hits.size > 10_000) hits.clear();
  hits.set(key, [...recent, now]);
  return false;
}
