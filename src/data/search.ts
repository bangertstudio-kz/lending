// Поиск в меню услуг: каждое слово запроса должно встретиться в тексте услуги, ниши или кейса.
// ponytail: грубый стемминг — у слов длиннее 5 букв срезаем 2 последние, чтобы «доставка» нашла «доставку»;
// заменить на морфологию, если в Метрике (services_search) будет много запросов без результатов.
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е');

export const searchWords = (query: string) =>
  norm(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 1)
    .map((w) => (w.length > 5 ? w.slice(0, -2) : w));

export const matches = (words: string[], text: string) => {
  const hay = norm(text);
  return words.length > 0 && words.every((w) => hay.includes(w));
};
