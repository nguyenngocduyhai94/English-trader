// Ngữ pháp: nội dung 20 bài và cách chấm. Chạy: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, lessonQs, getQ, answerOf, fill, gradeGram, mixIds } from '../js/grammar-logic.js';
import { variants } from '../js/translate.js';

const ALL = LESSONS.flatMap(lessonQs);
const q = (id) => getQ(id);

test('nội dung: 20 bài đủ phần, câu nào cũng có nghĩa và lời giải thích', () => {
  assert.equal(LESSONS.length, 20); assert.equal(new Set(LESSONS.map((L) => L.id)).size, 20);
  for (const L of LESSONS) {
    assert.ok(L.idea && L.sub && L.forms.length >= 3 && L.ex.length === 3 && L.slips.length, L.id);
    assert.deepEqual([...new Set(L.q.map((x) => x[0]))].sort(), ['fix', 'order', 'pick', 'say', 'type'], L.id);
    for (const f of L.forms) assert.equal(f.length, 3, L.id);
  }
  for (const x of ALL) assert.ok(x.vi && x.why, x.id);
});

test('đáp án đúng được chấm đúng, mọi đáp án sai đều có lý do', () => {
  for (const x of ALL) {
    assert.ok(!/___|[()[\]|]|undefined/.test(answerOf(x)), answerOf(x));
    if (x.kind === 'pick') {
      assert.equal(new Set(x.opts).size, 3, x.id); assert.ok(gradeGram(x, x.answer).ok, x.id);
      for (const o of x.opts.slice(1)) { const g = gradeGram(x, o); assert.ok(!g.ok && g.diffs[0], `${x.id} ${o}`); }
    } else if (x.kind === 'order') assert.ok(gradeGram(x, x.text).ok);
    else for (const a of x.kind === 'type' ? x.answers : variants(x.pattern)) {
      assert.ok(gradeGram(x, a.toLowerCase().replace(/[.?!,]/g, '')).ok, `${x.id} ${a}`);
      assert.ok(!/ [.,?!]|\ba [aeiou](?!ne|ni|su)|\ban [^aeiouh]/i.test(a), a);
    }
  }
});

test('câu có lỗi nộp lại y nguyên thì không bao giờ được tính đúng hay "vẫn đúng ý"', () => {
  for (const x of ALL.filter((y) => y.kind === 'fix')) { const g = gradeGram(x, x.text); assert.ok(!g.ok && !g.maybe && (g.diffs.length || g.far), x.id); }
});

test('viết tắt, gõ cả câu, chỗ trống đầu câu và hai chỗ trống', () => {
  assert.ok(gradeGram(q('be.8'), "This hotel isn't expensive").ok);
  assert.ok(gradeGram(q('polite.7'), "I'd like to pay by card").ok);
  assert.ok(gradeGram(q('dodoes.4'), 'don’t').ok); assert.ok(gradeGram(q('pres.4'), 'The train leaves at nine every day').ok);
  assert.ok(gradeGram(q('art.5'), 'The').ok); assert.equal(answerOf(q('art.5')), 'I bought a bag. The bag was cheap.');
  assert.equal(fill('___ you ___ for someone?', 'Are / waiting'), 'Are you waiting for someone?');
});

test('sai thì nói đúng lý do; khác từ vựng thì để người học tự nhận', () => {
  const why = (id, t) => gradeGram(q(id), t).diffs.join('\n');
  assert.match(why('pres.4', 'leave'), /thiếu -s/); assert.match(why('past.4', 'sell'), /quá khứ của "sell"/);
  assert.match(why('did.7', 'She did not paid the bill'), /nguyên mẫu "pay"/); assert.match(why('art.8', 'She is tour guide'), /Thiếu "a"/);
  assert.ok(gradeGram(q('be.8'), 'This hotel is not pricey').maybe);
  assert.ok(!gradeGram(q('dodoes.8'), 'You sell coffee').maybe);
  assert.ok(gradeGram(q('be.8'), null).shown);
});

test('ôn trộn: chỉ lấy bài đã học, câu từng sai đi trước, nhiều bài thì xen kẽ', () => {
  assert.deepEqual(mixIds({ done: {}, q: {} }), []);
  const now = Date.now(), done = { be: { best: 9 }, pres: { best: 8 }, art: { best: 7 } };
  const ids = mixIds({ done, q: { 'art.3': { ok: false, last: now }, 'pres.1': { ok: true, last: now } } });
  assert.equal(new Set(ids).size, 10); assert.ok(ids.includes('art.3')); assert.ok(!ids.includes('pres.1'));
  assert.equal(new Set(ids.map((x) => x.split('.')[0])).size, 3);
  assert.equal(mixIds({ done: { be: { best: 9 } }, q: {} }).length, 9);
});
