// Luật câu hỏi, giá chợ và nội dung học. Chạy: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tooClose, unitPrice, firstIpa, maskName, gradeSpeech, soundTips, readingWords } from '../js/logic.js';
import { AFFIXES, ROOTS, WORDS, CURRICULUM, ITEM_CITY, CITIES, ROUTE, TOPICS, wordsUpTo } from '../js/data.js';
import { READINGS } from '../js/readings.js';
import { SIGHTS, DISHES } from '../js/travel.js';
import { BUSINESSES, SOUVENIRS } from '../js/shop.js';
import { SENSES, WHY, MEMO_TIPS } from '../js/explain.js';

// Từ có chỗ nối đặc biệt, đã xem tay
const KNOWN_JOIN = new Set([]);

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

const VOCAB = CURRICULUM.filter((id) => id.startsWith('w:')).map((id) => WORDS[id.slice(2)].word);

test('bài đọc: mở được trong đúng thành phố, câu hỏi hợp lệ, mỗi thành phố đều có bài', () => {
  let prev = -1;
  for (const r of READINGS) {
    const used = readingWords(r, wordsUpTo(r.city)), last = Math.max(...used.map((w) => VOCAB.indexOf(w)));
    const city = ITEM_CITY[CURRICULUM.find((id) => id.startsWith('w:') && WORDS[id.slice(2)].word === VOCAB[last])];
    assert.equal(city, r.city, `${r.id}: từ mới nhất là "${VOCAB[last]}"`);
    assert.ok(used.length >= 5, `${r.id} chỉ có ${used.length} từ đã học`);
    assert.ok(last >= prev, `${r.id} mở trước bài đứng trên nó`); prev = last;
    for (const [q, opts, at] of r.q) { assert.ok(q && r.text[at], r.id); assert.equal(new Set(opts).size, 3, r.id); }
    for (const [en, vi] of r.text) assert.ok(en && vi, r.id);
  }
  assert.deepEqual(new Set(READINGS.map((r) => r.city)), new Set(ROUTE));
});

test('thành phố nào cũng đủ cảnh, món, cơ sở, quà; điều kiện mua vé đạt được bằng từ đã học', () => {
  assert.deepEqual(CITIES.map((c) => c.id), ROUTE);
  ROUTE.forEach((c, i) => {
    assert.equal(SIGHTS[c].length, 5, c); assert.equal(DISHES[c].length, 5, c);
    assert.equal(BUSINESSES[c].length, 2, c); assert.equal(SOUVENIRS[c].length, 3, c);
    for (const g of SOUVENIRS[c]) { assert.equal(g.story.length, 4, g.id); assert.equal(new Set(g.q[1]).size, 3, g.id); assert.equal(g.q[2], 0, g.id); }
    const city = CITIES[i];
    if (i) { assert.ok(city.needWords < wordsUpTo(ROUTE[i - 1]).length, c); assert.ok(city.needWords > CITIES[i - 1].needWords && city.ticket > CITIES[i - 1].ticket, c); }
  });
  const all = [...Object.values(BUSINESSES).flat(), ...Object.values(SOUVENIRS).flat()].map((x) => x.id);
  assert.equal(new Set(all).size, all.length, 'mã cơ sở, quà bị trùng');
});

// Tiến độ của người đang học là vị trí trong CURRICULUM: 194 mục của 5 thành phố đầu phải đứng yên
test('bài cũ không bị dời chỗ, gốc từ học trước từ dùng nó', () => {
  assert.equal(CURRICULUM.findIndex((id) => ITEM_CITY[id] === 'dublin'), 194);
  assert.deepEqual(CURRICULUM.slice(194), TOPICS.flatMap((t) => t.ids));
  const at = Object.fromEntries(CURRICULUM.map((id, i) => [id, i]));
  for (const [k, r] of Object.entries(ROOTS)) for (const w of r.words) if (at[`w:${w}`] >= 194) assert.ok(at[`r:${k}`] < at[`w:${w}`], `${k} sau ${w}`);
  for (const id of CURRICULUM.slice(194).filter((x) => x[0] === 'w')) for (const [form] of WORDS[id.slice(2)].parts || [])
    if (`a:${form}` in at) assert.ok(at[`a:${form}`] < at[id], `${form} sau ${id}`);
});

test('nói đúng từng câu mẫu và câu trong bài đọc thì được 100%', () => {
  const all = [...Object.values(WORDS).map((w) => [w.ex[0], w.word]), ...READINGS.flatMap((r) => r.text.map((t) => [t[0], null]))];
  for (const [en, word] of all) {
    const g = gradeSpeech(en, en.replace(/[.,!?"]/g, ''), word);
    assert.equal(g.pct, 100, en); assert.ok(g.pass, en);
    assert.ok(g.words.some((w) => !w.name), en);
    if (word) assert.ok(g.words.some((w) => w.target), `${word}: ${en}`);
  }
});

test('chấm nói: số, viết tắt, từ đồng âm, từ ghép không bị trừ oan', () => {
  assert.equal(gradeSpeech('Your flight leaves from gate 12.', 'your flight leaves from gate twelve', 'flight').pct, 100);
  assert.equal(gradeSpeech('The interest rate is four percent.', 'the interest rate is 4%', 'interest').pct, 100);
  assert.equal(gradeSpeech("Let's go to the floating market.", 'let us go to the floating market', 'market').pct, 100);
  assert.equal(gradeSpeech('Can we get the check, please?', 'can we get the cheque please', 'check').pct, 100);
  assert.equal(gradeSpeech('How do I get to the airport?', 'how do I get to the air port', 'airport').pct, 100);
  assert.equal(gradeSpeech('The train departs at nine.', 'the train departs at 9:00', 'depart').pct, 100);
});

test('chấm nói: sai từ cần tập thì chưa đạt; chỉ ra từ nghe nhầm và âm cuối bị thiếu', () => {
  const a = gradeSpeech('I would like to reserve a table for two.', 'I would like to observe a table for two', 'reserve');
  assert.ok(a.pct >= 80 && !a.pass); assert.equal(a.words.find((w) => w.target).heard, 'observe');
  const b = gradeSpeech('Vietnam exports rice and coffee.', 'export rice and coffee', 'export').words.find((w) => w.target);
  assert.ok(!b.ok && b.tail);
  assert.equal(gradeSpeech('One ticket to Tokyo, please.', '', 'ticket').pct, 0);
  assert.ok(gradeSpeech('One ticket to Tokyo, please.', 'one ticket to Kyoto please', 'ticket').pass, 'tên riêng không chấm');
});

test('mẹo phát âm theo đúng âm có trong từ', () => {
  assert.match(soundTips('/ɪkˈspɔːrt/')[0], /âm cuối \/t\//);
  assert.ok(soundTips('/ˈtʃeɪndʒ/').some((t) => t.includes('/tʃ/')));
  assert.ok(!soundTips('/ˈtʃiːp/').some((t) => t.includes('/ʃ/')));
  assert.deepEqual(soundTips(''), []);
});

test('mỗi từ ghép đều có lời giải thích vì sao ra nghĩa thật; không có lời giải thích thừa', () => {
  for (const [id, w] of Object.entries(WORDS)) if (!w.memorize) assert.ok(w.why && w.why.length > 25, `${id} thiếu WHY`);
  for (const id of Object.keys(WHY)) assert.ok(WORDS[id] && !WORDS[id].memorize, id);
  for (const id of Object.keys(MEMO_TIPS)) assert.ok(WORDS[id] && WORDS[id].memorize, id);
});

test('mỗi tiền tố/hậu tố đều có đủ nghĩa kèm ví dụ; in-/im- có cả "vào trong" lẫn "không"', () => {
  assert.deepEqual(Object.keys(SENSES).sort(), Object.keys(AFFIXES).sort());
  for (const [id, a] of Object.entries(AFFIXES)) for (const s of a.senses) {
    assert.ok(s.m && s.ex.length, id);
    for (const [en, vi] of s.ex) {
      assert.ok(vi, `${id} ${en}`);
      const w = WORDS[en]; if (!w || w.memorize) continue; // ví dụ là từ trong bài thì phải thật sự chứa mảnh này
      const forms = [...a.form.split(' / '), ...(id === '-able' ? ['-ible'] : [])];
      assert.ok(w.parts.some(([f]) => forms.includes(f)), `${en} không có mảnh ${a.form}`);
    }
  }
  assert.deepEqual(AFFIXES['im-'].senses.map((s) => s.m), ['vào trong', 'không']);
});

test('các mảnh ghép lại đúng thành từ (cho phép bỏ/đổi âm e, y ở chỗ nối)', () => {
  for (const w of Object.values(WORDS)) {
    if (w.memorize) continue;
    const parts = w.parts.map(([f]) => f.replace(/-/g, ''));
    const joined = parts.join(''), loose = (x) => x.replace(/[ey]/g, '');
    assert.ok(joined === w.word || loose(joined) === loose(w.word) || KNOWN_JOIN.has(w.word), `${w.word} ≠ ${parts.join('+')}`);
  }
});
