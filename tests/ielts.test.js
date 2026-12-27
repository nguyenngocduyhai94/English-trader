// Phòng thi: nội dung đề và cách chấm. Chạy: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXAMS, EXAM_LEVELS } from '../js/ielts.js';
import { PARTS, getPart, gradeQ, gradeExam, seeded, nextPart } from '../js/ielts-logic.js';

const ALL = PARTS.map(getPart), words = (p) => p.sents.map((s) => s.en).join(' ').split(/\s+/).length;
const q = (id, n) => getPart(id).qs[n];

test('nội dung: đề nào cũng đủ bài, nghĩa, bằng chứng và lời giải thích', () => {
  assert.equal(new Set(EXAMS.map((e) => e.id)).size, EXAMS.length);
  for (const L of EXAM_LEVELS) assert.ok(EXAMS.some((e) => e.level === L.n));
  assert.deepEqual(EXAMS.map((e) => e.level), EXAMS.map((e) => e.level).sort());
  for (const p of ALL) {
    for (const s of p.sents) assert.ok(s.en && s.vi, `${p.id} ${s.en}`);
    for (const x of p.qs) {
      const at = `${p.id} câu ${x.n + 1}`;
      assert.ok(x.text && x.why.length > 20 && x.ev.length && (x.kind === 'head' || x.vi), at);
      for (const i of x.ev) assert.ok(p.sents[i], at);
      if (x.kind === 'mc') { assert.equal(new Set(x.opts).size, 3, at); assert.ok(x.opts.slice(1).every((o) => x.wrong[o]), at); }
      if (x.kind === 'tf') assert.ok(['T', 'F', 'NG'].includes(x.answer), at);
      if (x.kind === 'gap') { // đáp án phải nằm nguyên văn trong câu bằng chứng và không quá một từ
        assert.equal(x.text.split('___').length, 2, at); assert.ok(!/\s/.test(x.answer), at);
        assert.ok(x.ev.some((i) => p.sents[i].en.toLowerCase().includes(x.answer.toLowerCase())), at);
      }
      if (x.kind === 'head') assert.ok(x.ev.every((i) => p.sents[i].para === x.para), at);
    }
    const tf = p.qs.filter((x) => x.kind === 'tf').map((x) => x.answer);
    if (tf.length) assert.equal(new Set(tf).size, 3, `${p.id}: cần đủ TRUE, FALSE, NOT GIVEN`);
    if (p.heads.length) assert.equal(p.heads.length, p.p.text.length + 2, p.id);
  }
});

test('bài đọc dài dần theo mức, đúng như lời giới thiệu', () => {
  const min = [0, 80, 150, 250];
  for (const p of ALL.filter((x) => x.kind === 'r')) assert.ok(words(p) >= min[p.e.level], `${p.id} ${words(p)} từ`);
});

test('đáp án đúng được trọn điểm, bỏ trống thì 0 điểm', () => {
  for (const p of ALL) {
    const g = gradeExam(p, Object.fromEntries(p.qs.map((x) => [x.n, x.answer])));
    assert.equal(g.right, g.total, p.id); assert.equal(gradeExam(p, {}).right, 0);
    assert.equal(Object.values(g.byKind).reduce((a, k) => a + k.total, 0), g.total);
  }
});

test('điền từ: nhận nhiều cách viết, nói rõ vì sao sai', () => {
  assert.ok(gradeQ(q('travel.r', 3), '20').ok); assert.ok(gradeQ(q('travel.r', 3), ' Twenty ').ok); assert.ok(gradeQ(q('travel.l', 2), '$60').ok);
  for (const t of ['8:30', '8.30', '8:30 a.m.', '8:30am']) assert.ok(gradeQ(q('work.l', 1), t).ok, t);
  assert.ok(!gradeQ(q('work.l', 1), '5').ok);
  assert.match(gradeQ(q('environment.l', 0), 'glove').note, /Thiếu s/);
  assert.match(gradeQ(q('travel.r', 4), 'luggages').note, /Thừa s/);
  assert.match(gradeQ(q('travel.r', 4), 'lugage').note, /chính tả/);
  assert.match(gradeQ(q('food.l', 2), 'the garden').note, /thừa chữ/);
  assert.equal(gradeQ(q('food.l', 2), 'kitchen').note, '');
});

test('trắc nghiệm và TRUE/FALSE: chọn sai thì có lý do cho đúng lựa chọn đó', () => {
  assert.match(gradeQ(q('work.l', 4), 'On Monday').note, /thường lệ/);
  assert.match(gradeQ(q('travel.r', 2), 'T').note, /không có thông tin/);
  assert.match(gradeQ(q('travel.r', 0), 'NG').note, /CÓ nói/);
  assert.match(gradeQ(q('travel.r', 1), 'T').note, /ngược/);
});

test('đáp án đúng không dồn vào một vị trí; thứ tự giữ nguyên trong một lần làm', () => {
  const at = [0, 0, 0];
  for (const p of ALL) for (const x of p.qs.filter((y) => y.kind === 'mc')) {
    const o = seeded(x.opts, `${p.id}.${x.n}.0`); assert.deepEqual(o, seeded(x.opts, `${p.id}.${x.n}.0`)); at[o.indexOf(x.answer)]++;
  }
  assert.ok(Math.min(...at) >= 7, at.join(' '));
});

test('gợi ý đề kế tiếp: đề đầu tiên chưa đạt 70%', () => {
  assert.equal(nextPart({}), 'travel.r');
  assert.equal(nextPart({ 'travel.r': { best: 5, total: 6 }, 'travel.l': { best: 4, total: 6 } }), 'travel.l');
});
