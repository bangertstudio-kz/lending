// Проверка поиска меню услуг: node scripts/check-search.mjs
import assert from 'node:assert/strict';
import { matches, searchWords } from '../src/data/search.ts';

const hit = (q, text) => matches(searchWords(q), text);
assert(hit('доставку', 'маркетплейс доставка'), 'окончания слов не мешают');
assert(hit('Telegram-бот', 'Telegram-боты и мини-аппы'), 'дефис делит слова');
assert(hit('Ёлка', 'елка'), 'ё = е');
assert(hit('музыка и радио', 'Музыка и радио'), 'однобуквенные слова не учитываются');
assert(!hit('музыка завод', 'Музыка и радио'), 'нужны все слова');
assert(!hit('  ', 'что угодно'), 'пустой запрос ничего не находит');
assert(hit('Денсаулық', 'денсаулық сақтау'), 'казахские буквы');
console.log('search ok');
