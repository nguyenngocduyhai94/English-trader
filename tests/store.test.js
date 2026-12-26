// Tiến độ, lịch ôn, chuỗi ngày. Chạy: npm test
import { test, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM } from '../js/data.js';

const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const S = await import('../js/store.js');
const KEY = 'english-trader-v1', DAY = 864e5;
const at = (d, h = 9) => new Date(2026, 5, d, h).getTime();
const daysToDue = (id) => Math.round((S.get().items[id].due - new Date(2026, 5, new Date().getDate()).getTime()) / DAY);

mock.timers.enable({ apis: ['Date'], now: at(1) });
beforeEach(() => { mock.timers.setTime(at(1)); for (const k in mem) delete mem[k]; S.set(S.freshState('Test')); });

test('mục vừa học được đưa vào ôn ngay và không ghi đè mục đã có', () => {
  S.introduce('w:review'); assert.deepEqual(S.dueIds(), ['w:review']);
  S.grade('w:review', true); S.introduce('w:review');
  assert.equal(S.get().items['w:review'].box, 1); assert.equal(daysToDue('w:review'), 1);
});

test('đúng thì giãn lịch 1, 2, 4, 7, 15, 30 ngày; sai thì ôn lại ngay', () => {
  S.introduce('w:pay');
  for (const d of [1, 2, 4, 7, 15, 30, 30]) { S.grade('w:pay', true); assert.equal(daysToDue('w:pay'), d); }
  S.grade('w:pay', false); assert.deepEqual(S.dueIds(), ['w:pay']);
});

test('luyện nhiều lượt trong ngày không làm thẻ nhảy lịch', () => {
  for (let i = 0; i < 5; i++) S.practice('s:bangkok:0', true);
  assert.equal(S.get().items['s:bangkok:0'].box, 1);
  mock.timers.setTime(at(2)); S.practice('s:bangkok:0', true); S.practice('s:bangkok:0', true);
  assert.equal(S.get().items['s:bangkok:0'].box, 2);
  S.practice('s:bangkok:0', false); assert.equal(S.get().items['s:bangkok:0'].box, 0);
});

test('sai một thẻ đã nhớ lâu thì chỉ lùi, không học lại từ đầu', () => {
  S.introduce('w:pay'); for (let i = 0; i < 5; i++) S.grade('w:pay', true);
  S.grade('w:pay', false); assert.deepEqual(S.dueIds(), ['w:pay']);
  S.grade('w:pay', true); assert.equal(S.get().items['w:pay'].box, 3); assert.equal(daysToDue('w:pay'), 4);
});

test('chỉ tiêu ôn mỗi ngày tối đa 40 thẻ, bài chính trước, quá hạn lâu trước', () => {
  const s = S.get();
  CURRICULUM.slice(0, 60).forEach((id, i) => { s.items[id] = { box: 2, due: at(1) - (i + 1) * 1000, right: 1, wrong: 0, added: 1 }; });
  s.items['t:0'] = { box: 2, due: 1, right: 1, wrong: 0, added: 1 };
  assert.equal(S.dueSorted()[0], CURRICULUM[59]); assert.equal(S.dueSorted().at(-1), 't:0');
  assert.equal(S.reviewTarget(), 40); assert.equal(S.reviewLeft(), 40); assert.equal(S.extraLock(), 'due');
  s.daily.reviewed = 40; assert.equal(S.reviewLeft(), 0); assert.equal(S.reviewTarget(), 40); assert.notEqual(S.extraLock(), 'due');
  s.items = {}; s.daily.reviewed = 0; assert.equal(S.reviewTarget(), 0); assert.equal(S.reviewLeft(), 0);
});

test('học thêm: mở được ngay ngày đầu, khóa khi còn thẻ đến hạn, khi chưa nhớ, khi đủ 20 mục', () => {
  const s = S.get();
  for (const id of CURRICULUM.slice(0, 10)) { S.introduce(id); S.grade(id, true); }
  s.daily.learned = 10; assert.equal(S.extraLock(), null);
  s.daily.learned = 20; assert.equal(S.extraLock(), 'max');
  mock.timers.setTime(at(2)); S.rollDay(); assert.equal(S.extraLock(), 'due');
  CURRICULUM.slice(0, 10).forEach((id, i) => { S.grade(id, i > 2); if (i <= 2) S.grade(id, true); });
  assert.equal(S.extraLock(), 'weak');
  for (const id of CURRICULUM.slice(0, 1)) S.grade(id, true);
  assert.equal(S.extraLock(), null);
});

test('mở tiến độ bản 1.5: tìm lại mục bị mất, hạ thẻ du lịch lên hộp quá nhanh, giữ nguyên phần còn lại', () => {
  const old = { v: 1, name: 'Cũ', createdAt: 1, coins: 777, city: 'bangkok', visited: ['bangkok'], cursor: 10,
    items: { [CURRICULUM[0]]: { box: 4, due: at(5), right: 4, wrong: 0, added: at(1) - 20 * DAY },
      's:bangkok:0': { box: 6, due: at(1) + 30 * DAY, right: 8, wrong: 0, added: at(1) - DAY },
      'd:bangkok:0': { box: 3, due: at(3), right: 3, wrong: 0, added: at(1) - 10 * DAY } },
    daily: { date: '2026-06-01', learned: 10, reviewed: 0, seconds: 5, done: false }, streak: { count: 4, last: '2026-05-31' }, bag: { rice: { qty: 3, cost: 20 } }, totals: { profit: 9, games: 1 } };
  mem[KEY] = JSON.stringify(old);
  const s = S.load();
  assert.equal(s.recovered, 9);
  assert.ok(CURRICULUM.slice(0, 10).every((id) => s.items[id]));
  assert.deepEqual(s.items[CURRICULUM[0]], old.items[CURRICULUM[0]]);
  assert.equal(s.items['s:bangkok:0'].box, 2); assert.equal(daysToDue('s:bangkok:0'), 2);
  assert.equal(s.items['d:bangkok:0'].box, 3);
  assert.equal(s.coins, 777); assert.equal(s.streak.count, 4); assert.deepEqual(s.bag, old.bag);
  delete s.recovered; S.save(); assert.equal(S.load().recovered, undefined);
});

test('chuỗi ngày: nghỉ 1 ngày thì mất, có vé thì giữ', () => {
  for (const [freezes, count, left] of [[0, 0, 0], [2, 5, 1]]) {
    mock.timers.setTime(at(1)); S.set({ ...S.freshState('T'), freezes, streak: { count: 5, last: '2026-06-01' } });
    mock.timers.setTime(at(3)); S.rollDay();
    assert.equal(S.get().streak.count, count); assert.equal(S.get().freezes, left);
  }
});

test('mã sao lưu: khôi phục y nguyên; mã hỏng không đụng tới tiến độ đang có', () => {
  S.get().coins = 1234; S.introduce('w:review'); const code = S.exportCode();
  S.set(S.freshState('Khác'));
  for (const bad of ['', 'abc', code.slice(0, 80), btoa('{"v":1,"items":{}}')]) assert.throws(() => S.parseCode(bad));
  const p = S.parseCode(` ${code.slice(0, 50)}\n${code.slice(50)} `);
  assert.equal(S.get().name, 'Khác');
  S.restore(p); assert.equal(S.get().coins, 1234); assert.ok(S.get().items['w:review']);
});

test('quán cà phê chỉ ôn từ vựng: bỏ món ăn, địa danh, câu gọi món nhưng vẫn giữ tiến độ của chúng', () => {
  const s = S.get(), old = { box: 2, due: 1, right: 3, wrong: 0, added: 1 };
  for (const id of ['d:bangkok:0', 's:bangkok:0', 'p:0:0', 't:0', 'w:pay']) s.items[id] = { ...old };
  assert.deepEqual(S.dueIds().sort(), ['t:0', 'w:pay']); assert.equal(S.reviewTarget(), 2);
  S.save(); S.load(); assert.deepEqual(S.get().items['d:bangkok:0'], old);
});
