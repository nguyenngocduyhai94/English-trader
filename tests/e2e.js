// Mở app thật bằng trình duyệt và đi lại các luồng từng lỗi. Chạy: npm run test:e2e
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { CURRICULUM, WORDS } from '../js/data.js';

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
  const c = await browser.newContext({ viewport: { width: 393, height: 852 }, ...opts });
  await c.route('**/w/api.php**', (r) => r.abort());
  await c.addInitScript(([k, s]) => { if (s && !localStorage.getItem(k)) localStorage.setItem(k, s); }, [KEY, state && JSON.stringify(state)]);
  const p = await c.newPage();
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
const step = async (name, fn) => { await fn(); console.log('✓', name); };

await step('bỏ dở bài thì học tiếp đúng thẻ; bỏ dở kiểm tra không mất từ', async () => {
  const p = await open(old());
  await go(p, 'lesson');
  for (let i = 0; i < 4; i++) await card(p);
  await p.reload(); await go(p, 'lesson');
  assert.match(await p.locator('.count').innerText(), /^5\/10/);
  for (let i = 0; i < 6; i++) await card(p);
  await p.locator('[data-ans]').first().click();
  await p.reload();
  const s = await saved(p);
  assert.equal(s.cursor, 40); assert.equal(s.lesson, null);
  assert.ok(CURRICULUM.slice(0, 40).every((id) => s.items[id]));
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
