// Luật câu hỏi, giá chợ và nội dung học. Chạy: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tooClose, unitPrice, firstIpa, maskName } from '../js/logic.js';
import { AFFIXES, ROOTS, WORDS, CURRICULUM } from '../js/data.js';

const card = (id) => ({ id, vi: { a: AFFIXES, r: ROOTS, w: WORDS }[id[0]][id.slice(2)].meaning });

test('nghĩa gần trùng không đứng chung một câu', () => {
  for (const [a, b] of [['a:-ment', 'a:-ure'], ['r:port', 'r:fer'], ['r:view', 'r:vis'], ['a:con-', 'a:co-'], ['w:bill', 'w:check'], ['w:tourist', 'w:traveler'], ['w:profit', 'w:interest'], ['w:customer', 'w:visitor']]) {
    assert.ok(tooClose(card(a), card(b)) && tooClose(card(b), card(a)), `${a} ~ ${b}`);
  }
  assert.ok(!tooClose(card('w:ticket'), card('w:luggage')));
});

test('mỗi mục vẫn còn đủ đáp án sai để hỏi', () => {
  for (const id of CURRICULUM) {
    const pool = CURRICULUM.filter((x) => x[0] === id[0] && !tooClose(card(id), card(x)));
    assert.ok(pool.length >= 3, id);
  }
});

test('mua rồi bán ngay cùng chỗ không bao giờ lời', () => {
  for (let p = 1; p <= 1000; p++) assert.ok(unitPrice(p, 'sell', true) <= unitPrice(p, 'buy', true), `giá ${p}`);
});

test('câu mô tả món không lộ tên món', () => {
  assert.equal(maskName('Rice noodles with shrimp, and noodle soup.', 'Fried noodles'), 'Rice ___ with shrimp, and ___ soup.');
  assert.equal(maskName('A sour soup.', 'Tom yum goong'), 'A sour soup.');
});

test('IPA hai cách đọc lấy được cách đầu', () => {
  assert.equal(firstIpa(WORDS.export.ipa), '/ɪkˈspɔːrt/'); assert.equal(firstIpa(''), '');
});

test('giáo trình không trùng, không thiếu nội dung, câu mẫu có đủ hai ngôn ngữ', () => {
  assert.equal(new Set(CURRICULUM).size, CURRICULUM.length);
  for (const id of CURRICULUM) assert.ok(card(id).vi, id);
  for (const w of Object.values(WORDS)) { assert.ok(firstIpa(w.ipa), w.word); assert.equal(w.ex.length, 2, w.word); }
});
