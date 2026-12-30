// Cách dạy từ, từ dễ nhầm và câu của game phản xạ. Chạy: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORDS, ROOTS, AFFIXES, CURRICULUM, LEARN_ORDER, ANCHOR, ITEM_CITY, ROUTE } from '../js/data.js';
import { IPA } from '../js/ipa.js';
import { PAIRS, pairQs } from '../js/word-groups.js';
import { STORIES } from '../js/stories.js';
import { ROOT_ART, moveOf, picOf, sceneSvg, prefixScene, hookOf, rootKeyOf, keyMarks } from '../js/teach.js';
import { REFLEX, plain, askOf, reflexDeck } from '../js/reflex.js';

test('từ nào cũng có chuyện nhỏ; cụm tiếng Anh chứa đúng từ; từ học thuộc không lộ nghĩa trước khi đoán', () => {
  assert.deepEqual(Object.keys(STORIES).sort(), Object.keys(WORDS).sort());
  for (const [id, x] of Object.entries(STORIES)) {
    const w = WORDS[id];
    assert.ok(x.pic && x.tale && x.en && x.vi, id); assert.ok(x.tale.split(/\s+/).length <= 30, `${id}: chuyện dài quá`);
    assert.match(x.en, new RegExp(w.word.replace(/[ey]$/, ''), 'i'), id);
    if (w.memorize) for (const m of w.meaning.replace(/\([^)]*\)/g, '').split(/[;,]/).map((t) => t.trim()).filter(Boolean)) assert.ok(!x.tale.toLowerCase().includes(m), `${id}: lộ "${m}"`);
  }
});

test('gốc nào cũng có hình và câu hỏi mở đầu; từ ghép nào cũng vẽ được hình', () => {
  assert.deepEqual(Object.keys(ROOT_ART).sort(), Object.keys(ROOTS).sort());
  for (const k of Object.keys(ROOTS)) {
    const h = hookOf(k); if (h.pair) { assert.notEqual(h.pair[0][1], h.pair[1][1], k); for (const [x] of h.pair) assert.ok(ROOTS[k].words.includes(x), `${k}: ${x}`); }
    for (const x of ROOTS[k].words) assert.ok(WORDS[x] && rootKeyOf(x), x);
  }
  for (const w of Object.values(WORDS).filter((x) => x.parts)) {
    for (const p of w.parts) { if (p[2] === 'prefix') assert.ok(moveOf(p), `${w.id} ${p[0]}`); if (p[2] === 'root') assert.ok(picOf(p[0]), `${w.id} ${p[0]}`); }
    assert.ok(!/undefined|NaN/.test(sceneSvg(w)), w.id);
  }
  for (const a of Object.values(AFFIXES)) assert.equal(prefixScene(a) !== '', a.kind === 'prefix', a.form);
  assert.equal(keyMarks('Tiền ĐI RA khỏi ví.', (x) => x), 'Tiền <mark class="key">đi ra</mark> khỏi ví.');
});

test('từ thêm sau học chen ngay sau anh em cùng gốc, không mất mục nào, gốc vẫn học trước từ', () => {
  assert.deepEqual([...LEARN_ORDER].sort(), [...CURRICULUM].sort());
  assert.deepEqual(LEARN_ORDER.filter((id) => !ANCHOR[id]), CURRICULUM.slice(0, CURRICULUM.length - Object.keys(ANCHOR).length));
  const at = Object.fromEntries(LEARN_ORDER.map((id, i) => [id, i]));
  for (const id of Object.keys(ANCHOR)) if (id.startsWith('w:')) for (const [k, r] of Object.entries(ROOTS)) if (r.words.includes(id.slice(2))) assert.ok(at[`r:${k}`] < at[id], `${k} sau ${id}`);
  let city = 0; for (const id of LEARN_ORDER) { const c = ROUTE.indexOf(ITEM_CITY[id]); assert.ok(c >= city, id); city = c; }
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
  for (const f of ['word-groups', 'reflex', 'stories', 'teach']) assert.ok(sw.includes(`./js/${f}.js`));
});
