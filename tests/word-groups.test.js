// Vườn từ và câu của game phản xạ. Chạy: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORDS, ROOTS, CURRICULUM } from '../js/data.js';
import { IPA } from '../js/ipa.js';
import { FAMILIES, PAIRS, pairQs, clozeOf } from '../js/word-groups.js';
import { REFLEX, plain, askOf, reflexDeck } from '../js/reflex.js';

test('họ từ: đủ 5 từ có đúng gốc, có trong lộ trình, câu mẫu đục lỗ được', () => {
  for (const f of FAMILIES) {
    const ws = Object.keys(f.words); assert.equal(ws.length, 5);
    assert.ok(CURRICULUM.includes(`r:${f.root}`));
    for (const x of ws) {
      const w = WORDS[x]; assert.ok(ROOTS[f.root].words.includes(x), x); assert.ok(CURRICULUM.includes(`w:${x}`), x);
      assert.ok(w.parts[1][0].startsWith(f.root), x); assert.equal(w.parts[0][2], 'prefix', x);
      assert.equal(clozeOf(w).split('___').length, 2, x);
      assert.ok(!ws.some((y) => clozeOf(w).includes(y)), `${x}: câu lộ từ khác cùng họ`);
    }
    assert.equal(new Set(ws.map((x) => WORDS[x].meaning)).size, 5);
  }
});

test('cặp dễ nhầm: mỗi câu một chỗ trống, đáp án nằm trong lựa chọn, từ nào cũng được hỏi', () => {
  for (const P of PAIRS) {
    assert.equal(P.rows.length, P.words.length, P.id);
    const qs = pairQs(P); assert.ok(qs.length >= 6, P.id); assert.equal(new Set(qs.map((q) => q.text)).size, qs.length);
    for (const q of qs) {
      assert.equal(q.text.split('___').length, 2, q.text); assert.ok(q.opts.includes(q.answer), q.text); assert.ok(q.vi && q.why, q.text);
      assert.ok(!q.full.includes('___') && /^[A-Z]/.test(q.full), q.full);
    }
    if (!P.q[0][4]) for (const w of P.words) assert.ok(qs.some((q) => q.answer === w), `${P.id}: chưa hỏi ${w}`);
  }
});

test('game phản xạ: không trùng câu, mảnh gài khác mảnh đúng, bộ câu đủ và mở đầu bằng câu dễ', () => {
  const all = Object.values(REFLEX).flat();
  assert.equal(new Set(all.map(plain)).size, all.length);
  for (const r of all) {
    assert.equal(r[3].length, 2, r[0]); assert.ok(r[1].endsWith('?') || r[1].includes('?'), r[0]); assert.ok(r[4], r[0]);
    assert.equal(new Set([...r[2], ...r[3]]).size, r[2].length + 2, r[0]);
    assert.match(askOf(r), /^[A-Z].*\?$/);
  }
  for (const r of REFLEX.wh) assert.match(r[0], /\[.+\]/); for (const r of REFLEX.yesno) assert.ok(!r[0].includes('['));
  const deck = reflexDeck(); assert.equal(new Set(deck).size, all.length); assert.ok(deck.slice(0, 5).every((r) => REFLEX.yesno.includes(r)));
});

test('câu mới có đủ IPA; tệp mới có trong bộ nhớ ngoại tuyến', () => {
  const texts = [...PAIRS.flatMap((P) => pairQs(P).map((q) => q.full)), ...Object.values(REFLEX).flat().map(askOf)];
  const has = (w) => IPA[w] || WORDS[w] || ['lan'].includes(w);
  const miss = new Set(texts.join(' ').toLowerCase().split(/[^a-z']+/).filter((w) => w && !has(w)));
  assert.deepEqual([...miss], []);
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['word-groups', 'reflex']) assert.ok(sw.includes(`./js/${f}.js`));
});
