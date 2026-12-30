// Mở app thật bằng trình duyệt và đi lại các luồng từng lỗi. Chạy: npm run test:e2e
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { CURRICULUM, LEARN_ORDER, ANCHOR, WORDS, ROUTE, CITIES, ITEM_CITY } from '../js/data.js';
import { READINGS } from '../js/readings.js';
import { LEVELS } from '../js/translations.js';
import { levelItems, passageItems } from '../js/translate.js';
import { getPart } from '../js/ielts-logic.js';
import { PAIRS, pairQs } from '../js/word-groups.js';
import { REFLEX, plain } from '../js/reflex.js';
import { getLesson, lessonQs, answerOf } from '../js/grammar-logic.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', svg: 'image/svg+xml' };
const server = createServer(async (q, r) => {
  const path = q.url.split('?')[0];
  try {
    const f = path === '/' ? '/index.html' : path;
    const body = await readFile(new URL(`..${f}`, import.meta.url));
    r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }).end(body);
  } catch { r.writeHead(404).end('not found'); }
}).listen(0);
const URL_ = `http://localhost:${server.address().port}/`;
const KEY = 'english-trader-v1', DAY = 864e5;
const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Tiến độ đúng dạng bản 1.5 (không có trường mới nào)
const old = (over = {}) => ({ v: 1, name: 'Cũ', createdAt: 1, coins: 1000, city: 'bangkok', visited: ['bangkok'], cursor: 30,
  items: Object.fromEntries(CURRICULUM.slice(0, 30).map((id) => [id, { box: 2, due: Date.now() + DAY, right: 2, wrong: 0, added: Date.now() - 5 * DAY }])),
  daily: { date: today, learned: 0, reviewed: 0, seconds: 0, done: false }, streak: { count: 3, last: null }, bag: {}, totals: { profit: 0, games: 0 }, ...over });

const browser = await chromium.launch();
const errors = [];
async function open(state, opts = {}) {
  const c = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, ...opts });
  await c.route('**/w/api.php**', (r) => r.abort());
  await c.addInitScript(([k, s]) => { if (s && !localStorage.getItem(k)) localStorage.setItem(k, s); }, [KEY, state && JSON.stringify(state)]);
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(URL_);
  return p;
}
const saved = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
const go = (p, name) => p.evaluate((n) => { const e = document.createElement('button'); e.dataset.go = n; document.body.append(e); e.click(); e.remove(); }, name);
async function card(p) { // học xong một thẻ
  if (await p.locator('[data-guess]').count()) await p.locator('[data-guess]').first().click();
  if (await p.locator('[data-act=reveal]').count()) await p.locator('[data-act=reveal]').click();
  await p.locator('[data-act=lesson-next]').click();
}
// ONLY="tập nói" npm run test:e2e: chỉ chạy các bước có tên chứa chữ đó
const step = async (name, fn) => { if (process.env.ONLY && !name.includes(process.env.ONLY)) return; await fn(); console.log('✓', name); };

await step('bỏ dở bài thì học tiếp đúng thẻ; bỏ dở kiểm tra không mất từ', async () => {
  const p = await open(old());
  await go(p, 'lesson');
  for (let i = 0; i < 4; i++) await card(p);
  await p.reload(); await go(p, 'lesson');
  assert.match(await p.locator('.count').innerText(), /^5\/10/);
  for (let i = 0; i < 6; i++) await card(p);
  if (await p.locator('[data-act=recap-go]').count()) await p.locator('[data-act=recap-go]').click();
  await p.locator('[data-ans]').first().click();
  await p.reload();
  const s = await saved(p);
  const had = new Set(CURRICULUM.slice(0, 30)), next = LEARN_ORDER.filter((id) => !had.has(id)).slice(0, 10);
  assert.equal(s.lesson, null); assert.ok(next.every((id) => s.items[id])); assert.equal(Object.keys(s.items).length, 40);
  assert.equal(s.cursor, CURRICULUM.findIndex((id) => !s.items[id]));
});

await step('tiến độ bản cũ: tìm lại từ mất, báo một lần, xu và chuỗi giữ nguyên', async () => {
  const st = old(); for (const id of CURRICULUM.slice(20, 27)) delete st.items[id];
  const p = await open(st);
  await p.locator('.toast', { hasText: 'tìm lại 7 mục' }).waitFor();
  const s = await saved(p);
  assert.ok(CURRICULUM.slice(0, 30).every((id) => s.items[id]));
  assert.equal(s.coins, 1000); assert.equal(s.recovered, undefined);
  await p.reload(); await p.waitForTimeout(500);
  assert.equal(await p.locator('.toast', { hasText: 'tìm lại' }).count(), 0);
});

await step('học thêm 5 mục mở được khi đã nhớ bài cũ', async () => {
  const p = await open(old({ daily: { date: today, learned: 10, reviewed: 0, seconds: 0, done: false } }));
  await go(p, 'lesson'); await p.locator('[data-act=extra]').click();
  assert.match(await p.locator('.count').innerText(), /^1\/5/);
});

await step('đáp án tiếng Việt không có IPA', async () => {
  const items = Object.fromEntries(CURRICULUM.slice(0, 30).map((id) => [id, { box: 0, due: 1, right: 0, wrong: 0, added: 1 }]));
  const p = await open(old({ items }));
  await go(p, 'review');
  const meanings = new Set(Object.values(WORDS).map((w) => w.meaning));
  for (let i = 0; i < 25; i++) {
    for (const o of await p.locator('[data-ans]').all()) {
      const text = await o.evaluate((e) => e.firstChild.textContent);
      if (meanings.has(text)) assert.equal(await o.locator('.opt-ipa').count(), 0, text);
    }
    await p.locator('[data-ans]').first().click(); await p.locator('[data-act=review-next]').click();
  }
});

await step('chợ: bỏ ngang mặc cả thì món đó hết mặc cả; bán ngay tại chỗ không lời', async () => {
  const p = await open(old());
  await go(p, 'market');
  const buy = p.locator('[data-trade^="buy"]').first();
  await buy.click();
  await p.locator('[data-act=trade-go]', { hasText: 'Mặc cả' }).click();
  await p.locator('.sheet-bg').click({ position: { x: 10, y: 10 } });
  await buy.click();
  assert.match(await p.locator('[data-act=trade-go]').innerText(), /Chốt giao dịch/);
  await p.locator('[data-act=trade-go]').click();
  assert.ok((await saved(p)).coins < 1000);
});

await step('khôi phục bằng mã ở màn hình chào và hỏi lại khi đang có tiến độ', async () => {
  const code = Buffer.from(JSON.stringify(old({ coins: 4321 }))).toString('base64');
  const p = await open(null);
  await p.locator('[data-act=import]').click();
  await p.fill('#importcode', 'abc'); await p.locator('[data-act=import-go]').click();
  await p.locator('.toast', { hasText: 'Bản sao lưu bị thiếu' }).waitFor();
  assert.equal(await saved(p), null);
  await p.fill('#importcode', code); await p.locator('[data-act=import-go]').click();
  await p.waitForTimeout(200); assert.equal((await saved(p)).coins, 4321);

  const q = await open(old());
  await go(q, 'profile'); await q.locator('[data-act=import]').click(); await q.fill('#importcode', code);
  let msg = ''; q.once('dialog', (x) => { msg = x.message(); x.dismiss(); });
  await q.locator('[data-act=import-go]').click(); assert.match(msg, /30 mục đã học/); assert.equal((await saved(q)).coins, 1000);
  q.once('dialog', (x) => x.accept());
  await q.locator('[data-act=import-go]').click(); await q.waitForTimeout(200); assert.equal((await saved(q)).coins, 4321);
});

await step('thẻ mới luôn mở từ đầu trang, nút Tiếp luôn trong màn hình', async () => {
  const p = await open(old({ items: Object.fromEntries(CURRICULUM.slice(0, 30).map((id) => [id, { box: 2, due: 1, right: 1, wrong: 0, added: 1 }])) }), { viewport: { width: 393, height: 659 } });
  const inView = (sel) => p.locator(sel).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
  const top = async () => { assert.equal(await p.evaluate(() => scrollY), 0); assert.ok(await p.locator('.count').evaluate((e) => e.getBoundingClientRect().top > 50)); };
  await go(p, 'lesson');
  for (let i = 0; i < 9; i++) {
    await top(); await p.evaluate(() => scrollTo(0, 9999));
    if (await p.locator('[data-guess]').count()) await p.locator('[data-guess]').first().click();
    if (await p.locator('[data-act=reveal]').count()) { assert.ok(await inView('[data-act=reveal]')); await p.locator('[data-act=reveal]').click(); await top(); }
    assert.ok(await inView('[data-act=lesson-next]'), `thẻ ${i}`); await p.locator('[data-act=lesson-next]').click();
  }
  await go(p, 'review');
  for (let i = 0; i < 8; i++) {
    await top(); await p.locator('[data-ans]').first().click();
    assert.ok(await inView('[data-act=review-next]'), `ôn ${i}`); assert.ok(await inView('.fb-title'), `giải thích ${i}`);
    await p.locator('[data-act=review-next]').click();
  }
});

await step('ôn theo lượt 20 thẻ và báo đúng số thẻ còn lại', async () => {
  const p = await open(old({ items: Object.fromEntries(CURRICULUM.slice(0, 30).map((id) => [id, { box: 2, due: 1, right: 1, wrong: 0, added: 1 }])) }));
  assert.match(await p.locator('.mission').innerText(), /0\/30/);
  await go(p, 'review');
  while (await p.locator('[data-ans]').count()) { await p.locator('[data-ans]').first().click(); await p.locator('[data-act=review-next]').click(); }
  const end = await saved(p), due = Object.values(end.items).filter((i) => i.due <= Date.now()).length, left = Math.min(40 - end.daily.reviewed, due);
  const text = await p.locator('main').innerText(); assert.match(text, /Xong lượt này/); assert.ok(text.includes(left > 0 ? `còn ${left} thẻ nữa` : `Còn ${due} thẻ đến hạn`), text);
  await p.locator('[data-go=review]').click(); assert.ok(await p.locator('[data-ans]').count());
});

await step('mở lại app sáng hôm sau thì nhiệm vụ là của ngày mới', async () => {
  const c = await browser.newContext(); const p = await c.newPage(); p.on('pageerror', (e) => errors.push(e.message));
  await p.clock.install({ time: new Date('2027-01-04T21:00:00') });
  const s = old({ daily: { date: '2027-01-04', learned: 10, reviewed: 0, seconds: 600, done: true } });
  await p.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [KEY, JSON.stringify(s)]);
  await p.goto(URL_); assert.match(await p.locator('.mission').innerText(), /10\/10/);
  await p.clock.fastForward(12 * 3600e3); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  assert.match(await p.locator('.mission').innerText(), /0\/10/);
});

await step('sao lưu bằng tệp: lưu ra rồi khôi phục ở máy mới', async () => {
  const p = await open(old({ coins: 777 })); await go(p, 'profile');
  await p.evaluate(() => { navigator.canShare = undefined; });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-act=backup]').click()]);
  const q = await open(null); await q.locator('[data-act=import]').click();
  await q.setInputFiles('#importfile', await dl.path()); await q.waitForFunction((k) => localStorage.getItem(k), KEY);
  assert.equal((await saved(q)).coins, 777);
});

await step('giọng đọc dừng khi rời màn hình và khi bấm Dừng đọc', async () => {
  const p = await open(old({ souvenirs: [] }));
  await p.evaluate(() => {
    let on = false; window.__on = () => on;
    Object.defineProperty(speechSynthesis, 'speaking', { get: () => on });
    speechSynthesis.speak = () => { on = true; }; speechSynthesis.cancel = () => { on = false; };
  });
  await go(p, 'gifts'); await p.locator('[data-buygift]:not([disabled])').first().click(); await p.locator('[data-story]').first().click();
  const play = p.locator('[data-act=story-play]');
  await play.click(); assert.ok(await p.evaluate(() => __on())); assert.match(await play.innerText(), /Dừng/);
  await play.click(); assert.ok(!(await p.evaluate(() => __on()))); assert.match(await play.innerText(), /Nghe/);
  await play.click(); await go(p, 'home'); assert.ok(!(await p.evaluate(() => __on())));
});

await step('góc viết: giữ câu nháp, mỗi câu chỉ thưởng một lần, đổi từ lúc đang kiểm tra không lẫn kết quả', async () => {
  const p = await open(old()); let wait = 0;
  await p.context().route('**/v2/check', async (r) => { await new Promise((z) => setTimeout(z, wait)); await r.fulfill({ json: { matches: [] }, headers: { 'access-control-allow-origin': '*' } }); });
  await go(p, 'write');
  const w = await p.locator('.q-word').innerText();
  await p.fill('#wtext', `I like the ${w} here`); await go(p, 'home'); await p.reload(); await go(p, 'write');
  assert.equal(await p.inputValue('#wtext'), `I like the ${w} here`); assert.equal(await p.locator('.q-word').innerText(), w);
  for (let i = 0; i < 2; i++) { await p.locator('[data-act=w-check]').click(); await p.waitForTimeout(200); }
  assert.equal((await saved(p)).coins, 1005);
  wait = 400; await p.fill('#wtext', `We need this ${w} today`); await p.locator('[data-act=w-check]').click();
  await p.locator('[data-act=w-new]').click(); await p.waitForTimeout(600);
  assert.equal((await saved(p)).coins, 1005); assert.equal(await p.inputValue('#wtext'), '');
});

// Bộ nhận giọng giả: window.say = chữ máy sẽ "nghe" được, hoặc { error } / { hang: true }
const fakeMic = (p) => p.addInitScript(() => {
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() {
      window.micStarts = (window.micStarts || 0) + 1; const s = window.say;
      if (s && s.hang) return;
      setTimeout(() => { if (this.dead) return; if (s.error) { this.onerror({ error: s.error }); return this.onend(); }
        this.onstart(); this.onresult({ results: [Object.assign([{ transcript: s }], { isFinal: true })] }); this.onend(); }, 20);
    }
    abort() { this.dead = true; }
  };
});
const shot = (p, name) => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
const byWord = (w) => Object.values(WORDS).find((x) => x.ex[1] === w || x.ex[0] === w);

await step('tập nói: nói sai được chỉ chỗ và nói lại, nói đúng được thưởng, lần sau tự nói', async () => {
  const p = await open(old()); await fakeMic(p); await p.reload(); await go(p, 'speak'); await shot(p, 'speak');
  const target = () => p.locator('.card.q .meta').first().innerText().then(byWord);
  for (let i = 0; i < 6; i++) {
    const w = await target(); assert.ok(w, `câu ${i}`);
    if (i === 0) {
      await p.evaluate((t) => { window.say = t; }, 'something else'); await p.locator('[data-act=sp-listen]').click();
      await p.locator('.fb.bad').waitFor(); await shot(p, 'speak-bad'); assert.ok(await p.locator('.said .bad').count());
      await p.locator('[data-act=sp-again]').click();
    }
    await p.evaluate((t) => { window.say = t; }, w.ex[0]); await p.locator('[data-act=sp-listen]').click();
    await p.locator('.fb.ok').waitFor(); await p.locator('[data-act=sp-next]').click();
  }
  assert.match(await p.locator('h2', { hasText: 'Đạt hết' }).innerText(), /Qua hải quan/);
  const s = await saved(p); assert.equal(s.coins, 1018); assert.equal(Object.keys(s.speak).length, 6);
  for (const id in s.items) if (id.startsWith('w:') && !s.speak[id]) s.speak[id] = { ok: 1, last: Date.now() + DAY, paid: null }; // để tới lượt nói lại các từ vừa rồi
  const q = await open(s); await fakeMic(q); await q.reload(); await go(q, 'speak'); await shot(q, 'recall');
  const vi = await q.locator('.q-word').innerText(), w = byWord(vi); assert.ok(w, vi);
  assert.ok(!(await q.locator('main').innerText()).includes(w.ex[0]));
  await q.evaluate((t) => { window.say = t; }, w.ex[0]); await q.locator('[data-act=sp-listen]').click(); await q.locator('.fb.ok').waitFor();
  assert.equal((await saved(q)).coins, 1018); // hôm nay đã thưởng từ này
});

await step('tập nói: micro bị chặn, treo hoặc im lặng thì chuyển sang bàn phím và vẫn chấm được', async () => {
  for (const say of [{ error: 'service-not-allowed' }, { error: 'not-allowed' }, { hang: true }]) {
    const p = await open(old()); await fakeMic(p); await p.clock.install(); await p.reload(); await go(p, 'speak');
    await p.evaluate((s) => { window.say = s; }, say); await p.locator('[data-act=sp-listen]').click();
    await p.clock.runFor(9000); await p.locator('#sptext').waitFor(); await shot(p, 'speak-kb');
    const w = byWord(await p.locator('.card.q .meta').first().innerText());
    await p.fill('#sptext', w.ex[0]); await p.locator('[data-act=sp-grade]').click(); await p.locator('.fb.ok').waitFor();
    assert.equal((await saved(p)).kbMic, true);
    await p.locator('[data-act=sp-next]').click(); assert.ok(await p.locator('#sptext').count());
    await p.locator('[data-act=sp-mic]').click(); assert.ok(await p.locator('[data-act=sp-listen]').count());
  }
  const q = await open(old()); await fakeMic(q); await q.reload(); await go(q, 'speak');
  await q.evaluate(() => { window.say = { error: 'no-speech' }; });
  await q.locator('[data-act=sp-listen]').click(); await q.locator('.hint', { hasText: 'Chưa nghe thấy' }).waitFor();
  await q.locator('[data-act=sp-listen]').click(); await q.locator('#sptext').waitFor();
});

await step('tập nói: rời màn hình lúc đang nghe thì không chấm nữa', async () => {
  const p = await open(old()); await fakeMic(p); await p.reload(); await go(p, 'speak');
  await p.evaluate(() => { window.say = 'one ticket to Tokyo please'; document.querySelector('[data-act=sp-listen]').click(); document.querySelector('.back').click(); });
  await p.waitForTimeout(200); assert.ok(await p.locator('.mission').count()); assert.deepEqual((await saved(p)).speak, {});
});

// iPhone chạy iOS 27 (WebKit bug 321436): lần nghe thứ hai trở đi chỉ nghe được nếu giọng máy vừa đọc xong
// và chưa phiên nào bị ngắt bằng stop() / abort(). Có lúc phiên nghe không tự báo kết thúc ngay.
await step('tập nói trên iOS 27: nói nhiều lần liên tiếp micro vẫn nghe được', async () => {
  const p = await open(old({ kbMic: true }), { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1' });
  await p.addInitScript(() => {
    let n = 0, spoke = 0, broken = false, active = 0; window.mic = { deaf: 0, cut: 0, overlap: 0 };
    Object.defineProperty(window, 'speechSynthesis', { value: { speaking: false, pending: false, getVoices: () => [], cancel() {}, speak(u) { setTimeout(() => { spoke = Date.now(); if (u.onend) u.onend(); }, 50); } } });
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() {
        n++; if (active) window.mic.overlap++; active++;
        const deaf = n > 1 && (broken || Date.now() - spoke > 1000);
        setTimeout(() => { this.onstart(); if (deaf) { window.mic.deaf++; return; }
          this.onresult({ results: [Object.assign([{ transcript: window.say }], { isFinal: false })] });
          setTimeout(() => { active--; this.onend(); }, 3200); }, 20); // lâu hơn lúc app chốt câu
      }
      stop() { broken = true; window.mic.cut++; } abort() { broken = true; window.mic.cut++; }
    };
  });
  await p.reload(); await go(p, 'speak'); assert.equal((await saved(p)).kbMic, false); // bản cũ khóa nhầm sang bàn phím
  for (let i = 0; i < 4; i++) {
    const w = byWord(await p.locator('.card.q .meta').first().innerText());
    await p.evaluate((t) => { window.say = t; }, w.ex[0]); await p.locator('[data-act=sp-listen]').click();
    await p.locator('#sphead', { hasText: 'Nói đi' }).waitFor();
    if (i % 2) await p.locator('[data-act=sp-stop]').click(); // xen kẽ: tự chốt / bấm "nói xong"
    await p.locator('.fb.ok').waitFor(); await p.locator('[data-act=sp-next]').click();
  }
  assert.deepEqual(await p.evaluate(() => window.mic), { deaf: 0, cut: 0, overlap: 0 });
});

await step('tập đọc: khóa bài có từ chưa học, trả lời đúng được thưởng một lần, đọc to cả bài', async () => {
  const p = await open(old()); await fakeMic(p); await p.reload(); await go(p, 'library'); await shot(p, 'library');
  assert.equal(await p.locator('.game.locked').count(), READINGS.length - 3);
  for (let round = 0; round < 2; round++) {
    await go(p, 'library'); await p.locator('[data-reading=trip]').click(); if (!round) await shot(p, 'reading');
    await p.locator('[data-word]').first().click(); await p.locator('.sheet .word').waitFor(); await p.locator('.sheet > [data-act=sheet-close]').click();
    await p.locator('[data-act=rd-ask]').click();
    for (const a of ['On Monday', 'In a small bag']) { await p.locator('[data-readans]', { hasText: a }).click(); await p.locator('.fb.ok').waitFor(); if (!round) await shot(p, 'question'); await p.locator('[data-act=rd-next]').click(); }
    assert.equal((await saved(p)).coins, 1020);
  }
  await p.locator('[data-act=rd-aloud]').click(); assert.match(await p.locator('.count').innerText(), /^1\/7/);
  await p.evaluate(() => { window.say = 'my wants to go to Bangkok'; }); await p.locator('[data-act=sp-listen]').click(); await p.locator('.fb.ok').waitFor();
});

await step('chữ trên nút nền xanh đủ tương phản (≥ 4,5:1), kể cả khi rê chuột', async () => {
  const p = await open(old());
  const ratio = (sel) => p.locator(sel).first().evaluate((e) => {
    const lum = (c) => c.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    const s = getComputedStyle(e), [a, b] = [lum(s.color), lum(s.backgroundColor)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  });
  await go(p, 'food'); assert.ok(await ratio('.seg button.on') >= 4.5, 'tab');
  await go(p, 'market'); await p.locator('[data-trade^="buy"]').first().click();
  assert.ok(await ratio('.btn.primary') >= 4.5, 'nút');
  await p.locator('.btn.primary').first().hover(); await p.waitForTimeout(400);
  assert.ok(await ratio('.btn.primary') >= 4.5, 'nút khi rê chuột');
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/button.png` });
});

const lt = (p, matches, calls = []) => p.context().route('**/v2/check', (r) => { calls.push(r.request().postData()); return r.fulfill({ json: { matches }, headers: { 'access-control-allow-origin': '*' } }); });

await step('tập dịch: câu Việt → Anh, sai được chỉ chỗ, khác mẫu vẫn tự nhận đúng ý, thưởng một lần', async () => {
  const p = await open(old()), calls = []; await lt(p, [], calls);
  await go(p, 'translate'); await shot(p, 'translate'); await p.locator('[data-trlevel="1"]').click(); await shot(p, 'trans');
  const items = levelItems(LEVELS[0]), cur = async () => { const t = await p.locator('.q-word').innerText(); return items.find((x) => x.vi === t); };
  await p.locator('[data-act=tr-hint]').click(); await p.locator('.tip', { hasText: 'ticket: vé' }).waitFor();
  await p.fill('#trtext', 'I would like ticket to Tokyo'); await p.locator('[data-act=tr-check]').click();
  await p.locator('.fb.bad', { hasText: 'Thiếu "a"' }).waitFor(); assert.match(await p.locator('.dock .primary').innerText(), /Dịch lại/); await shot(p, 'trans-bad');
  await p.locator('[data-act=tr-again]').click(); assert.equal(await p.inputValue('#trtext'), 'I would like ticket to Tokyo');
  for (let i = 0; i < 3; i++) { await p.fill('#trtext', (await cur()).en); await p.locator('[data-act=tr-check]').click(); await p.locator('.fb.ok').waitFor(); if (!i) await shot(p, 'trans-ok'); await p.locator('[data-act=tr-next]').click(); }
  assert.equal(calls.length, 1); // khớp mẫu thì không gửi câu đi đâu
  await p.fill('#trtext', 'How much is this thing'); await p.locator('[data-act=tr-check]').click();
  await p.locator('.fb', { hasText: 'không thấy lỗi ngữ pháp' }).waitFor(); assert.match(await p.locator('.dock .primary').innerText(), /Vẫn đúng ý/); await shot(p, 'trans-maybe'); await p.locator('[data-act=tr-mine]').click();
  await p.locator('[data-act=tr-model]').click(); await p.locator('.fb', { hasText: 'Bản mẫu' }).waitFor(); await p.locator('[data-act=tr-next]').click();
  await p.locator('h2', { hasText: 'Đạt 4/5 câu' }).waitFor(); assert.equal((await saved(p)).coins, 1012); await shot(p, 'trans-end');
  await p.locator('[data-act=tr-retry]').click(); await p.fill('#trtext', (await cur()).en); await p.locator('[data-act=tr-check]').click(); await p.locator('[data-act=tr-next]').click();
  await p.locator('h2', { hasText: 'Đạt 1/1' }).waitFor(); await p.locator('[data-go=translate]').first().click();
  assert.match(await p.locator('[data-trlevel="1"]').innerText(), /5\/16/);
  await p.locator('[data-trdir=ev]').click(); assert.match(await p.locator('[data-trlevel="1"]').innerText(), /0\/16/);
});

await step('tập dịch: đoạn Anh → Việt, bỏ dở rồi làm tiếp, thiếu ý được nhắc', async () => {
  const p = await open(old({ transDir: 'ev' })); const items = passageItems(LEVELS[3].passages[0]);
  await go(p, 'translate'); await p.locator('[data-trpass=arrival]').click(); await shot(p, 'passage');
  assert.equal(await p.locator('mark.cur').innerText(), items[0].en);
  await p.fill('#trtext', 'Chúng tôi đã tới Bangkok'); await p.locator('[data-act=tr-check]').click(); await p.locator('.fb.bad', { hasText: 'last night' }).waitFor(); await shot(p, 'passage-miss');
  await p.locator('[data-act=tr-again]').click(); await p.fill('#trtext', items[0].vi); await p.locator('[data-act=tr-check]').click(); await p.locator('.fb.ok').waitFor();
  await p.reload(); await go(p, 'translate'); await p.locator('[data-trpass=arrival]').click();
  assert.equal(await p.locator('mark.cur').innerText(), items[1].en);
  for (const x of items.slice(1)) { await p.fill('#trtext', x.vi); await p.locator('[data-act=tr-check]').click(); await p.locator('[data-act=tr-next]').click(); }
  await p.locator('h2', { hasText: 'Đạt 4/4' }).waitFor(); await shot(p, 'passage-end');
  assert.ok((await p.locator('main').innerText()).includes(`Bạn: ${items[0].vi}`)); assert.equal((await saved(p)).coins, 1012);
});

await step('tập nói: đang nghe thì không phát câu mẫu (micro sẽ thu giọng máy)', async () => {
  const p = await open(old()); await fakeMic(p); await p.addInitScript(() => { window.said = []; SpeechSynthesis.prototype.speak = (u) => { window.said.push(u.text); }; });
  await p.reload(); await go(p, 'speak'); const said = () => p.evaluate(() => window.said.length);
  await p.locator('.listen-big [data-say]').click(); assert.equal(await said(), 1);
  await p.evaluate(() => { window.say = { hang: true }; }); await p.locator('[data-act=sp-listen]').click();
  await p.locator('.listen-big [data-say]').click(); assert.equal(await said(), 1);
});
await step('tập dịch: câu lệch quá xa thì gợi ý dịch lại trước', async () => {
  for (const [dir, text] of [['ve', 'My cat go school yesterday and very happy'], ['ev', 'tôi không biết']]) {
    const p = await open(old({ transDir: dir })); await lt(p, [], []);
    await go(p, 'translate'); await p.locator('[data-trlevel="1"]').click(); await p.fill('#trtext', text); await p.locator('[data-act=tr-check]').click();
    await p.locator('.fb').waitFor(); assert.match(await p.locator('.dock .primary').innerText(), /Dịch lại/, dir);
  }
});
await step('tập dịch: mất mạng vẫn chấm được; LanguageTool trả lời trễ không lẫn sang câu sau', async () => {
  const p = await open(old()); await p.context().route('**/v2/check', async (r) => { await new Promise((z) => setTimeout(z, 400)); await r.abort(); });
  await go(p, 'translate'); await p.locator('[data-trlevel="1"]').click();
  await p.fill('#trtext', 'Give me ticket Tokyo'); await p.locator('[data-act=tr-check]').click(); await p.locator('[data-act=tr-mine]').click();
  await p.fill('#trtext', 'Where is'); await p.waitForTimeout(600); assert.equal(await p.inputValue('#trtext'), 'Where is');
  await p.context().setOffline(true); await p.locator('[data-act=tr-check]').click(); await p.locator('.fb.bad').waitFor();
  assert.ok(!(await p.locator('main').innerText()).includes('Đang nhờ'));
});

await step('giải thích: thẻ in-/im- có đủ hai nghĩa; từ ghép có phần vì sao ở bài học, ôn tập, ghép mảnh', async () => {
  const at = CURRICULUM.indexOf('a:im-');
  const mk = (n) => old({ cursor: n, items: Object.fromEntries(CURRICULUM.slice(0, n).map((id) => [id, { box: 2, due: Date.now() - 1000, right: 2, wrong: 0, added: Date.now() - 5 * DAY }])) });
  const p = await open(mk(at)); await go(p, 'lesson');
  assert.deepEqual(await p.locator('.sense-m b').allInnerTexts(), ['vào trong', 'không']);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await card(p); await card(p); // im-, port
  await p.locator('[data-guess]').first().click(); await p.locator('[data-act=reveal]').click();
  assert.match(await p.locator('.why').innerText(), /nhập khẩu/);
  const g = await open(mk(at)); await go(g, 'games'); await g.locator('[data-game=build]').click();
  await g.locator('[data-tile]').first().click(); await g.locator('[data-act=build-check]').click();
  assert.ok(await g.locator('.fb .why').isVisible());
});

await step('ngữ pháp: học bài, sai được giải thích và hỏi lại, thưởng một lần, qua bài', async () => {
  const p = await open(old()); await shot(p, 'home');
  await go(p, 'grammar'); await shot(p, 'grammar'); assert.equal(await p.locator('[data-act=gm-mix]').count(), 0);
  await p.locator('.btn[data-gram=be]').click(); await shot(p, 'gram-lesson'); await p.locator('[data-act=gm-go]').click();
  const qs = lessonQs(getLesson('be'));
  const answer = async (q, given) => {
    if (q.kind === 'pick') return p.locator('.opt', { hasText: new RegExp(`^${given ?? q.answer}$`) }).click();
    if (q.kind === 'order') for (const w of q.text.split(' ')) await p.locator('.tile:not(.used):not(.in)', { hasText: new RegExp(`^${w.replace('?', '\\?')}$`) }).first().click();
    else await p.fill('#gmtext', given ?? (q.kind === 'type' ? q.answers[0] : answerOf(q)));
    return p.locator('[data-act=gm-check]').click();
  };
  const next = () => p.locator('[data-act=gm-next]').click();
  await answer(qs[0], 'are'); await p.locator('.fb.bad', { hasText: 'chỉ là một phòng' }).waitFor(); await shot(p, 'gram-pick'); await next();
  for (const q of qs.slice(1, 7)) { if (q.kind === 'order' || q.id === 'be.4') await shot(p, `gram-${q.kind}`); await answer(q); await p.locator('.fb.ok').waitFor(); await next(); }
  assert.equal(await p.inputValue('#gmtext'), qs[7].text); await answer(qs[7], qs[7].text); await p.locator('.fb.bad', { hasText: 'Thiếu "is"' }).waitFor(); await shot(p, 'gram-fix'); await next();
  await answer(qs[8], 'This hotel is not pricey'); await shot(p, 'gram-maybe'); await p.locator('[data-act=gm-mine]').click();
  assert.match(await p.locator('.count').innerText(), /Làm lại câu sai · còn 2/);
  await answer(qs[0]); await next(); await answer(qs[7]); await next();
  await p.locator('h2', { hasText: 'Đúng ngay 7/9' }).waitFor(); await shot(p, 'gram-end');
  const s = await saved(p); assert.equal(s.coins, 1021); assert.equal(s.gram.done.be.best, 7);
  await p.reload(); await go(p, 'grammar'); assert.match(await p.locator('.btn.primary[data-gram]').getAttribute('data-gram'), /pres/);
  await p.locator('[data-act=gm-mix]').click(); assert.match(await p.locator('.count').innerText(), /Câu 1\/9 · am/);
});

// Giọng đọc giả: đọc xong ngay, ghi lại câu đã đọc
const fakeVoice = () => {
  window.said = [];
  const synth = { speaking: false, pending: false, getVoices: () => [{ name: 'Samantha', lang: 'en-US' }], cancel() { this.speaking = false; const u = this.u; this.u = null; u?.onerror?.({ error: 'canceled' }); },
    speak(u) { this.u = u; this.speaking = true; window.said.push([u.text, u.pitch]); setTimeout(() => { if (this.u !== u) return; this.u = null; this.speaking = false; u.onend?.(); }, 30); } };
  Object.defineProperty(window, 'speechSynthesis', { value: synth });
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.pitch = 1; } };
};
async function answerExam(p, part, over = {}) {
  for (const q of part.qs) {
    const v = q.n in over ? over[q.n] : q.answer;
    if (v === null) continue;
    if (q.kind === 'gap') await p.fill(`[data-exin="${q.n}"]`, v);
    else if (q.kind === 'head') await p.selectOption(`[data-exin="${q.n}"]`, v);
    else await p.locator(`[data-exans="${q.n}:${v}"]`).click();
  }
}
const noOverflow = async (p) => assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);

await step('phòng thi: bài đọc, thoát ra làm nốt, chấm điểm, giải thích từng câu, thưởng không lặp', async () => {
  const P = getPart('travel.r'), p = await open(old());
  await go(p, 'exams'); await noOverflow(p); await shot(p, 'exams');
  await p.locator('.btn.primary[data-exam="travel.r"]').click(); await shot(p, 'exam-text');
  await p.locator('.dock [data-extab=q]').click();
  assert.equal(await p.evaluate(() => scrollY), 0); await noOverflow(p);
  await answerExam(p, P, { 1: 'T', 4: 'lugage', 5: null }); // sai câu 2, sai chính tả câu 5, bỏ câu 6
  await shot(p, 'exam-q');
  assert.match(await p.locator('.ex-seg .on').innerText(), /5\/6/);
  await p.reload(); await go(p, 'exams'); await p.locator('.btn.primary[data-exam="travel.r"]').click(); await p.locator('.dock [data-extab=q]').click();
  assert.equal(await p.inputValue('[data-exin="4"]'), 'lugage'); assert.equal(await p.locator('.opt.picked').count(), 3);
  await p.locator('[data-act=ex-submit]').click(); await p.locator('.toast', { hasText: 'Còn 1 câu' }).waitFor(); assert.equal(await p.locator('.ex-res').count(), 0);
  await p.locator('[data-act=ex-submit]').click();
  await p.locator('h2', { hasText: '3/6 câu đúng · 50%' }).waitFor(); assert.equal(await p.locator('.ex-res .why').count(), 6);
  await noOverflow(p); await shot(p, 'exam-result');
  await p.locator('[data-exfilter=wrong]').click(); assert.equal(await p.locator('.ex-res').count(), 3);
  assert.match(await p.locator('.ex-res', { hasText: 'Câu 5' }).innerText(), /Sai chính tả/); await shot(p, 'exam-wrong');
  let s = await saved(p); assert.equal(s.coins, 1015); assert.deepEqual(s.exam.draft, {});
  await p.locator('.dock [data-exam="travel.r"]').click(); await p.locator('.dock [data-extab=q]').click();
  await answerExam(p, P); await p.locator('[data-act=ex-submit]').click(); await p.locator('h2', { hasText: '6/6' }).waitFor();
  s = await saved(p); assert.equal(s.coins, 1030); assert.equal(s.exam.done['travel.r'].best, 6);
  assert.equal(await p.locator('.dock .primary').getAttribute('data-exam'), 'travel.l');
});

await step('phòng thi: bài nghe đọc đủ câu, dừng và nghe tiếp, vừa nghe vừa trả lời', async () => {
  const P = getPart('travel.l'), p = await open(null); await p.context().addInitScript(fakeVoice);
  await p.evaluate(([k, s]) => localStorage.setItem(k, s), [KEY, JSON.stringify(old())]); await p.reload();
  await go(p, 'exams'); await p.locator('[data-exam="travel.l"]').click(); await shot(p, 'exam-listen');
  assert.ok(!(await p.locator('main').innerText()).includes('River Hotel')); // không lộ lời thoại trước khi nộp
  await p.locator('[data-act=ex-play]').click(); await p.fill('[data-exin="0"]', 'double');
  await p.waitForFunction(() => window.said.length >= 3); await p.locator('[data-act=ex-stop]').click();
  const n = await p.evaluate(() => window.said.length); await p.waitForTimeout(600); assert.equal(await p.evaluate(() => window.said.length), n);
  assert.equal(await p.inputValue('[data-exin="0"]'), 'double');
  await p.locator('[data-act=ex-resume]').click(); await p.locator('[data-exans]').first().click();
  await p.locator('[data-act=ex-play]').waitFor({ timeout: 15000 });
  const said = await p.evaluate(() => window.said); assert.deepEqual([...new Set(said.map((x) => x[0]))], P.sents.map((x) => x.en)); assert.equal(said.length, P.sents.length + 1);
  assert.notEqual(said[0][1], said[1][1]); // hai người nói hai giọng
  await answerExam(p, P); await p.locator('[data-act=ex-submit]').click(); await p.locator('h2', { hasText: '6/6' }).waitFor();
  assert.match(await p.locator('main').innerText(), /Nghe 1 lần/);
  await p.locator('[data-act=ex-text]').click(); assert.equal(await p.locator('.card.big .example').count(), P.sents.length);
});

await step('phòng thi: mức 3 có ghép tiêu đề, không tràn ngang trên iPhone nhỏ', async () => {
  const P = getPart('education.r'), p = await open(old(), { viewport: { width: 375, height: 667 } });
  await go(p, 'exams'); await p.locator('[data-exam="education.r"]').click(); await noOverflow(p);
  await p.evaluate(() => scrollTo(0, 400)); await p.locator('.dock [data-extab=q]').click(); await noOverflow(p); await shot(p, 'exam-head');
  await answerExam(p, P); const y = await p.evaluate(() => scrollY); assert.ok(y > 500);
  await p.locator('.dock [data-extab=text]').click(); assert.ok(await p.evaluate(() => scrollY) >= 300);
  await p.locator('.dock [data-extab=q]').click(); assert.ok(Math.abs(await p.evaluate(() => scrollY) - y) < 5); await shot(p, 'exam-sticky');
  await p.locator('[data-act=ex-submit]').click(); await p.locator('h2', { hasText: '13/13' }).waitFor(); await noOverflow(p);
});

// Người đã học hết bài của các thành phố đứng trước `city`
const upTo = (city, over = {}) => {
  const n = CURRICULUM.findIndex((id) => ITEM_CITY[id] === city), at = ROUTE.indexOf(city);
  return old({ cursor: n, coins: 20000, city: ROUTE[at - 1], visited: ROUTE.slice(0, at),
    items: Object.fromEntries(LEARN_ORDER.filter((id) => ROUTE.indexOf(ITEM_CITY[id]) < at).map((id) => [id, { box: 3, due: Date.now() + DAY, right: 3, wrong: 0, added: Date.now() - 9 * DAY }])), ...over });
};

await step('thành phố mới: mua vé Dublin, học từ theo chủ đề, đủ cảnh, món, chợ, quà', async () => {
  const p = await open(upTo('dublin'));
  await go(p, 'lesson'); await p.getByText('Bài mới đang chờ ở').waitFor();
  await go(p, 'airport'); assert.equal(await p.locator('.city').count(), ROUTE.length);
  assert.equal(await p.locator('[data-fly=reykjavik]').isDisabled(), true); await shot(p, 'airport');
  await p.locator('[data-fly=dublin]').click();
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('english-trader-v1')).city === 'dublin');
  assert.equal((await saved(p)).coins, 20000 - CITIES.find((c) => c.id === 'dublin').ticket);
  await go(p, 'lesson'); assert.match(await p.locator('.count').innerText(), /Du lịch & văn hóa/); await shot(p, 'lesson-dublin');
  await go(p, 'market'); await p.getByText('Áo len').waitFor(); assert.equal(await p.getByText('Mỹ phẩm').count(), 0);
  await go(p, 'dict'); await p.locator('.roadmap summary').click(); assert.equal(await p.locator('.road').count(), ROUTE.length); await shot(p, 'roadmap');
});

await step('7 thành phố mới: cảnh, món và quà nào cũng mở được', async () => {
  for (const c of ROUTE.slice(5)) {
    const p = await open(upTo(c, { city: c, visited: ROUTE.slice(0, ROUTE.indexOf(c) + 1) }));
    await go(p, 'sights'); assert.equal(await p.locator('.photo').count(), 5, c); await shot(p, `sights-${c}`);
    await go(p, 'food'); assert.equal(await p.locator('[data-dish]').count(), 5, c); await p.locator('[data-dish="0"]').click(); await shot(p, `dish-${c}`);
    await go(p, 'invest'); await shot(p, `invest-${c}`);
    await p.context().close();
  }
});

await step('bài học kiểu mới: câu hỏi mở đầu, hình, đoán, chuyện nhỏ, ôn cả họ rồi mới kiểm tra', async () => {
  const from = CURRICULUM.indexOf('r:port'), items = Object.fromEntries(CURRICULUM.slice(0, from).map((id) => [id, { box: 2, due: Date.now() + DAY, right: 2, wrong: 0, added: 1 }]));
  const p = await open(old({ cursor: from, items }));
  await go(p, 'home'); assert.equal(await p.locator('[data-go=garden]').count(), 0); await shot(p, 'home-114');
  await go(p, 'lesson'); await p.locator('.hook').waitFor(); await p.waitForTimeout(600); await shot(p, 'hook');
  await p.locator('[data-act=reveal]').click(); await p.locator('.kin').waitFor(); await p.waitForTimeout(600); await shot(p, 'root');
  await p.locator('[data-act=lesson-next]').click();
  await p.locator('.scene').waitFor(); await p.waitForTimeout(3200); await shot(p, 'word-1');
  await p.locator('[data-guess]').first().click(); assert.equal(await p.locator('.scene.still').count(), 1);
  await p.locator('[data-act=reveal]').click(); await p.locator('.why mark.key').first().waitFor(); assert.equal(await p.locator('.story').count(), 1); await p.waitForTimeout(1100); await shot(p, 'word-2');
  await p.locator('[data-act=lesson-next]').click();
  const n = +(await p.locator('.count').innerText()).match(/\/(\d+)/)[1];
  for (let i = 2; i < n; i++) await card(p);
  assert.ok(Object.keys((await saved(p)).items).length === from + n, 'phải lưu trước khi ôn');
  await p.locator('.recap').first().waitFor(); assert.equal(await p.locator('.rc span', { hasText: /^\?$/ }).count(), await p.locator('.rc').count());
  await p.locator('[data-recap]').first().click(); assert.notEqual(await p.locator('.rc span').first().innerText(), '?'); await shot(p, 'recap');
  await p.locator('[data-act=recap-go]').click();
  for (let i = 0; i < n; i++) { assert.equal(await p.locator('[data-ans]').count(), 4); await p.locator('[data-ans]').first().click(); await p.locator('.fb').waitFor(); if (!i) await shot(p, 'quiz-114'); await p.locator('[data-act=quiz-next]').click(); }
  await p.getByText('Xong bài!').waitFor();
});

await step('từ học thuộc: nghe chuyện, đoán, rồi mới hiện nghĩa', async () => {
  const at = CURRICULUM.findIndex((id) => id.startsWith('w:') && WORDS[id.slice(2)].memorize), w = WORDS[CURRICULUM[at].slice(2)];
  const p = await open(old({ cursor: at, items: Object.fromEntries(CURRICULUM.slice(0, at).map((id) => [id, { box: 2, due: Date.now() + DAY, right: 2, wrong: 0, added: 1 }])) }));
  await go(p, 'lesson'); await p.locator('.story').waitFor(); assert.equal(await p.locator('.story .vi').count(), 0); await p.waitForTimeout(1000); await shot(p, 'memo-1');
  await p.locator('[data-guess]').first().click(); await p.locator('[data-act=reveal]').click();
  assert.equal(await p.locator('.mean-big b').innerText(), w.meaning); assert.equal(await p.locator('.story .vi').count(), 1); await p.waitForTimeout(1000); await shot(p, 'memo-2');
});

await step('từ mới: người đã học qua chỗ đó được học bù ngay; từ học sớm ở Vườn từ bản cũ không học lại', async () => {
  const rec = { box: 2, due: Date.now() + DAY, right: 2, wrong: 0, added: 1 }, cur = CURRICULUM.indexOf('w:exit') + 5;
  const items = Object.fromEntries([...CURRICULUM.slice(0, cur), 'r:mit', 'w:emit', 'w:submit'].map((id) => [id, rec]));
  const p = await open(old({ cursor: cur, items })); const seen = [];
  await go(p, 'lesson');
  const late = LEARN_ORDER.filter((id) => ANCHOR[id] && items[ANCHOR[id].startsWith('w:') ? ANCHOR[id] : ''] && !items[id]);
  assert.ok(late.length >= 5); assert.match(await p.locator('.count').innerText(), /^1\/10/);
  for (let i = 0; i < 10; i++) { seen.push(await p.locator('h1.word, .hook h2 em').first().innerText()); await card(p); }
  const s = await saved(p); assert.equal(s.daily.learned, 10); assert.ok(late.slice(0, 5).every((id) => s.items[id]), seen.join());
  assert.ok(CURRICULUM.slice(0, s.cursor).every((id) => s.items[id])); assert.ok(!seen.includes('submit'));

  // gần hết hành trình: chỉ học phần còn thiếu, bỏ dở thì học tiếp đúng thẻ
  const miss = ['w:emit', 'w:congestion', 'w:erupt'];
  const q = await open(old({ cursor: CURRICULUM.indexOf('w:emit'), items: Object.fromEntries(CURRICULUM.filter((id) => !miss.includes(id)).map((id) => [id, rec])), city: 'bali', visited: ROUTE }));
  await go(q, 'lesson'); assert.match(await q.locator('.count').innerText(), /^1\/3/);
  await card(q); await q.reload(); await go(q, 'lesson'); assert.match(await q.locator('.count').innerText(), /^2\/3/); await card(q); await card(q);
  const e = await saved(q); assert.ok(miss.every((id) => e.items[id])); assert.equal(e.cursor, CURRICULUM.length);
  await go(q, 'lesson'); await q.getByText(`Bạn đã đi hết ${ROUTE.length} thành phố`).waitFor();
});

await step('cặp dễ nhầm: xem cách phân biệt, làm hết câu, chỉ thưởng phần hơn lần trước', async () => {
  const p = await open(old());
  await go(p, 'pairs'); await shot(p, 'pairs');
  for (const P of PAIRS) {
    await p.locator(`[data-pair=${P.id}]`).click(); assert.equal(await p.locator('.forms > div').count(), P.rows.length); await shot(p, `pair-${P.id}`);
    await p.locator('[data-act=pair-go]').click();
    for (let i = 0; i < P.q.length; i++) {
      const text = await p.locator('.q-word').evaluate((e) => e.innerHTML.replace(/<span.*?<\/span>/, '___'));
      const q = pairQs(P).find((x) => x.text === text.replace(/&amp;/g, '&'));
      await p.locator('[data-popt]', { hasText: new RegExp(`^${q.answer}$`) }).click(); if (!i) await shot(p, `pair-${P.id}-q`);
      await p.locator('[data-act=pair-next]').click();
    }
    assert.equal((await saved(p)).pairs[P.id].best, P.q.length); await go(p, 'pairs');
  }
  const c = (await saved(p)).coins; assert.equal(c, 1000 + 3 * PAIRS.reduce((n, x) => n + x.q.length, 0));
  await p.locator('[data-pair=few]').click(); await p.locator('[data-act=pair-go]').click();
  for (let i = 0; i < 7; i++) { await p.locator('[data-popt]').first().click(); await p.locator('[data-act=pair-next]').click(); }
  assert.equal((await saved(p)).coins, c); assert.equal((await saved(p)).pairs.few.best, 7);
});

await step('game phản xạ: xếp đúng, xếp sai thì đồng hồ dừng, hết giờ có tổng kết và kỷ lục', async () => {
  const p = await open(old({ items: {}, cursor: 0 }));
  await go(p, 'games'); await p.locator('[data-game=reflex]').click();
  const all = Object.values(REFLEX).flat();
  const now = async () => { const t = (await p.locator('.q-word').innerText()).trim(); return all.find((r) => plain(r) === t); };
  const put = async (t) => p.locator('[data-rtile]:not([disabled])').filter({ hasText: new RegExp(`^${t.replace(/[?]/g, '\\?')}$`) }).first().click();
  let r = await now(); await put(r[2][0]); await p.locator('[data-rback="0"]').click(); assert.equal(await p.locator('[data-rback]').count(), 0); await shot(p, 'reflex');
  for (const t of r[2]) await put(t);
  await p.locator('.fb.ok').waitFor(); await p.locator('[data-rtile]').first().waitFor();
  r = await now(); for (const t of [r[3][0], ...r[2].slice(1)]) await put(t);
  await p.locator('.fb.bad').waitFor(); await shot(p, 'reflex-bad');
  const left = await p.locator('#speedleft').innerText(); await p.waitForTimeout(1300); assert.equal(await p.locator('#speedleft').innerText(), left);
  await p.locator('[data-act=reflex-next]').click();
  await p.evaluate(() => { const real = Date.now; Date.now = () => real() + 95e3; });
  await p.getByText('Kỷ lục mới').waitFor(); await p.getByText('Đúng 1/2').waitFor(); await shot(p, 'reflex-end');
  assert.equal((await saved(p)).reflex, 1);
});

await step('chạy được khi mất mạng', async () => {
  const p = await open(old());
  // app chỉ tự đăng ký khi chạy https, ở đây đăng ký hộ
  await p.evaluate(async () => { await navigator.serviceWorker.register('./sw.js'); await navigator.serviceWorker.ready; });
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await p.context().setOffline(true); await p.reload();
  assert.match(await p.locator('main').innerText(), /\S/);
});

assert.deepEqual(errors, []);
if (process.env.SHOTS) {
  const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  const w = await open(null, { userAgent: ua }); await w.screenshot({ path: `${process.env.SHOTS}/welcome.png`, fullPage: true });
  const m = await open(old(), { userAgent: ua }); await m.screenshot({ path: `${process.env.SHOTS}/home.png` });
  await go(m, 'market'); await m.screenshot({ path: `${process.env.SHOTS}/market.png` });
}
await browser.close(); server.close();
