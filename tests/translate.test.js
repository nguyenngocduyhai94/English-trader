// Tập dịch: nội dung và cách chấm. Chạy: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../js/translations.js';
import { variants, levelItems, gradeEn, gradeVi } from '../js/translate.js';

const ALL = LEVELS.flatMap(levelItems);
const item = (en) => { const x = ALL.find((q) => q.en.startsWith(en)); assert.ok(x, en); return x; };
const whys = (en, text) => gradeEn(item(en), text).diffs.map((d) => d.why).join('\n');

test('mẫu câu: chọn một trong nhiều cách, phần có cũng được không có cũng được', () => {
  assert.deepEqual(variants('(I|we) go[, now].|stop.'), ['I go, now.', 'I go.', 'We go, now.', 'We go.', 'Stop.']);
  assert.throws(() => variants('(a|b')); assert.throws(() => variants('a [b'));
});

test('nội dung: 5 level, không trùng mã, mọi cách dịch đã soạn đều được chấm đúng', () => {
  assert.deepEqual(LEVELS.map((L) => L.n), [1, 2, 3, 4, 5]);
  assert.equal(new Set(ALL.map((x) => x.id)).size, ALL.length);
  for (const x of ALL) {
    assert.ok(x.note && x.vi, x.id);
    for (const v of variants(x.pattern)) {
      assert.ok(!/[()[\]|]| [.,?!]|\ba [aeiou](?!ne|ni|su)|\ban [^aeiouh]/i.test(v), v);
      assert.equal(gradeEn(x, v.toLowerCase().replace(/[.,?!]/g, '')).status, 'match', v);
    }
    const g = gradeVi(x, x.vi); assert.equal(g.status, 'match', `${x.vi} ${JSON.stringify(g)}`);
    const bare = x.vi.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'); // gõ không dấu
    assert.equal(gradeVi(x, bare).status, 'match', bare);
    const words = x.en.toLowerCase().split(/[^a-z']+/);
    for (const k of x.keys) for (const w of k.en.toLowerCase().split(' ')) assert.ok(words.includes(w) || (w === 'not' && words.includes('cannot')), `${x.id}: "${k.en}" không có trong "${x.en}"`);
  }
});

test('Việt → Anh: viết tắt, số, dấu câu, chính tả Anh không bị bắt lỗi oan', () => {
  for (const [en, text] of [['I would like a ticket', 'I’d like one ticket to Tokyo please'], ['Can I pay', 'can i pay by card'], ['The market opens', 'The market opens at 6 a.m.'], ['The market opens', 'The market opens at 6:00.'],
    ['I do not eat', "I don't eat meat!"], ['She cannot', "She can't eat spicy food, so we asked for less chilli."], ['We are from', "We're from Viet Nam"], ['The seller', 'The seller asked for $20, but Lan said it was too expensive.'],
    ['We save money', 'We save money by travelling when there are fewer tourists'], ['The interest rate', 'The interest rate is 8% a year, which is quite high.'], ['There is a problem', "There's a problem with my bill"]]) assert.equal(gradeEn(item(en), text).status, 'match', text);
});

test('Việt → Anh: chỉ đúng chỗ khác và giải thích', () => {
  assert.match(whys('She works', 'She work at a bank'), /thiếu -s/);
  assert.match(whys('She works', 'She works at bank'), /Thiếu "a"/);
  assert.match(whys('This hotel', 'This hotel very clean'), /Thiếu "is"/);
  assert.match(whys('We went to Bangkok', 'We go to Bangkok last year'), /quá khứ của "go"/);
  assert.match(whys('I have a small bag', 'I have a bag small'), /vị trí/);
  assert.match(whys('I lost', 'I lost my pasport at the airport'), /thiếu chữ "s"/);
  assert.match(whys('I do not eat', 'I do eat meat'), /nghĩa bị ngược/);
  assert.match(whys('Could you speak', 'Could you speak more slow'), /-ly/);
  assert.equal(gradeEn(item('I lost'), 'I lost my passport at the airport because').status, 'diff');
  assert.equal(gradeEn(item('She works'), 'She works at bank').slips, 1);
  assert.equal(gradeEn(item('He sells'), 'He sells rice at the bazaar').slips, 0);
  assert.ok(gradeEn(item('I lost'), 'hello my friend').far);
  assert.ok(gradeEn(item('I lost'), 'I lót my passport at the airport').telex);
  // "its" viết sai cho "it is" thì phải báo
  assert.equal(gradeEn(item('Although'), 'Although the room is small, its very clean').status, 'diff');
});

test('Anh → Việt: chấp nhận từ đồng nghĩa, gõ không dấu, cách đặt dấu; báo ý thiếu và ý ngược', () => {
  const ok = (en, text) => assert.equal(gradeVi(item(en), text).status, 'match', text);
  ok('We have to check out', 'Bọn mình cần trả phòng trước 12h trưa'); ok('This hotel', 'khach san nay rat sach');
  ok('The invoice', 'Hoá đơn phải được thanh toán trong 30 ngày.'); ok('Is the airport far', 'Sân bay có xa đây không?'); ok('Did you pay', 'Bạn trả tiền chưa?');
  assert.deepEqual(gradeVi(item('I lost'), 'Tôi bị mất hộ chiếu').missing.map((k) => k.en), ['airport']);
  assert.ok(gradeVi(item('This hotel'), 'Khách sạn này không sạch').negated); assert.ok(gradeVi(item('This hotel'), 'khach san nay khong sach').negated);
  assert.deepEqual(gradeVi(item('I do not eat'), 'Tôi ăn thịt').missing.map((k) => k.en), ['not']);
});
