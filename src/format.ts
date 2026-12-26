// В Chrome нет полных казахских данных Intl: сервер отдаёт «8 желтоқсан» и «1 785», а браузер рисует «2026-12-08»
// и «1,785» — гидрация ломается. Числа и цифровые даты у kk и ru совпадают, а месяцы для kk держим здесь.
const KK_MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];

const intlLocale = (lang: string) => (lang === 'kk' ? 'ru' : lang);

export const formatNumber = (value: number, lang: string) => new Intl.NumberFormat(intlLocale(lang)).format(value);

/** long — «8 декабря 2026 г.», month — «дек. 2026 г.», digits — «08.12.2026». */
export function formatDate(iso: string, lang: string, style: 'long' | 'month' | 'digits'): string {
  const date = new Date(iso);
  if (lang === 'kk' && style !== 'digits') {
    const month = KK_MONTHS[date.getUTCMonth()];
    return `${date.getUTCFullYear()} ж. ${style === 'long' ? `${date.getUTCDate()} ${month}` : `${month.slice(0, 3)}.`}`;
  }
  const options: Intl.DateTimeFormatOptions = {
    long: { day: 'numeric', month: 'long', year: 'numeric' } as const,
    month: { month: 'short', year: 'numeric' } as const,
    digits: { day: '2-digit', month: '2-digit', year: 'numeric' } as const,
  }[style];
  return new Intl.DateTimeFormat(intlLocale(lang), { ...options, timeZone: 'UTC' }).format(date);
}
