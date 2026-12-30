// Lưu tiến độ trên máy (localStorage). Mỗi điện thoại = một người chơi.
// Sau này nối Supabase thì chỉ cần thay load()/save() ở đây.

import { CURRICULUM } from './data.js';

const KEY = 'english-trader-v1';
const DAY = 24 * 60 * 60 * 1000;

// Khoảng cách ôn (ngày) theo hộp Leitner: hộp 0 = ôn ngay
export const INTERVALS = [0, 1, 2, 4, 7, 15, 30];
export const SOLID_BOX = 2; // từ ở hộp >= 2 coi như "nhớ chắc"

export function todayStr(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function startOfDay(ts) { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }

export function freshState(name) {
  return {
    v: 1, name, createdAt: Date.now(),
    coins: 200, city: 'bangkok', visited: ['bangkok'],
    cursor: 0,              // vị trí mục mới tiếp theo trong CURRICULUM
    items: {},              // id -> { box, due, right, wrong, added }
    daily: { date: todayStr(), learned: 0, reviewed: 0, seconds: 0, done: false },
    streak: { count: 0, last: null },
    bag: {},                // hàng hóa: id -> { qty, cost }
    totals: { profit: 0, games: 0 },
    biz: {}, souvenirs: [], freezes: 0, hints: 3, read: {}, writings: [],
    lesson: null,           // bài đang học dở: { queue, idx }
    draft: null,            // câu đang viết dở ở Góc viết: { id, text }
    speak: {},              // tập nói: id từ -> { ok: số lần đạt, last: lúc nói gần nhất, paid: ngày đã thưởng }
    readings: {},           // bài tập đọc đã xong: id -> số câu trả lời đúng cao nhất
    trans: {},              // tập dịch: "ve:id câu" hoặc "ev:id câu" -> { ok, last, paid, text: bản dịch gần nhất }
    transDir: 've',         // chiều đang tập: ve = Việt → Anh, ev = Anh → Việt
    micFix: true,
    gram: { done: {}, q: {} }, // ngữ pháp: done[bài] = { best, last }; q['bài.số'] = { ok: lần gần nhất đúng?, last, paid }
    exam: { done: {}, draft: {} }, // phòng thi: done[phần] = { best, right, total, n: số lần nộp, last }; draft[phần] = { ans, secs, plays, seed }
    pairs: {},              // cặp từ dễ nhầm: id -> { best, last }
    reflex: 0,              // game phản xạ: số câu đúng cao nhất một lượt
    kbMic: false,           // micro trong app không chạy, nói qua bàn phím iPhone
    noHaggle: null,         // món đã mặc cả hụt trong phiên chợ này: { session, keys }
    srsFixed: true,
  };
}

let state = null;

export function load() {
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch { state = null; }
  if (state) { migrate(); rollDay(); save(); }
  return state;
}
export function get() { return state; }
export function set(s) { state = s; save(); }
export function save() { if (state) localStorage.setItem(KEY, JSON.stringify(state)); }
export function reset() { localStorage.removeItem(KEY); state = null; }

// Bổ sung trường mới cho tiến độ cũ
function migrate() {
  state.biz = state.biz || {}; state.souvenirs = state.souvenirs || [];
  state.freezes = state.freezes ?? 0; state.hints = state.hints ?? 3; state.read = state.read || {}; state.writings = state.writings || [];
  state.speak = state.speak || {}; state.readings = state.readings || {};
  state.trans = state.trans || {}; state.transDir = state.transDir || 've';
  // Bản 1.8, 1.9: lỗi iOS 27 làm app tưởng micro hỏng rồi khóa luôn sang bàn phím. Cho thử lại micro.
  if (!state.micFix) { state.kbMic = false; state.micFix = true; }
  state.gram = state.gram || { done: {}, q: {} };
  state.exam = state.exam || { done: {}, draft: {} };
  state.pairs = state.pairs || {}; state.reflex = state.reflex || 0;
  recoverLostItems();
  if (!state.srsFixed) { clampTravelBoxes(); state.srsFixed = true; }
}

// Bản 1.5 trở về trước: thoát giữa bài kiểm tra thì các mục chưa trả lời bị mất. Đưa chúng vào ôn tập.
function recoverLostItems() {
  const lost = CURRICULUM.slice(0, state.cursor).filter((id) => !state.items[id]);
  lost.forEach(introduce);
  if (lost.length) state.recovered = lost.length;
}

// Bản 1.5 trở về trước: luyện nhiều lượt trong một ngày đẩy thẻ du lịch lên hộp quá cao.
// Hạ về hộp cao nhất có thể đạt được nếu ôn đúng lịch kể từ ngày học.
function clampTravelBoxes() {
  for (const [id, it] of Object.entries(state.items)) {
    if (!/^[dstp]:/.test(id)) continue;
    const days = Math.round((startOfDay(Date.now()) - startOfDay(it.added || Date.now())) / DAY);
    let max = 1;
    for (let sum = INTERVALS[1]; max < INTERVALS.length - 1 && sum <= days; sum += INTERVALS[max]) max++;
    if (it.box > max) { it.box = max; it.due = Math.min(it.due, dueFor(max)); }
  }
}

// Sang ngày mới thì làm mới nhiệm vụ ngày; mất chuỗi nếu bỏ quá 1 ngày
export function rollDay() {
  const t = todayStr();
  if (state.daily.date !== t) state.daily = { date: t, learned: 0, reviewed: 0, seconds: 0, done: false };
  if (state.streak.last) {
    const gap = Math.round((startOfDay(Date.now()) - startOfDay(new Date(state.streak.last + 'T00:00:00').getTime())) / DAY);
    if (gap > 1) {
      const missed = gap - 1;
      if (state.freezes >= missed && state.streak.count > 0) {
        // dùng vé nghỉ phép để giữ chuỗi
        state.freezes -= missed;
        const y = new Date(); y.setDate(y.getDate() - 1);
        state.streak.last = todayStr(y);
        state.freezeUsed = missed;
      } else state.streak.count = 0;
    }
  }
}

// ---------- Ôn tập ngắt quãng ----------
// Mục vừa học xong, chưa kiểm tra: đến hạn ôn ngay
export function introduce(id) {
  if (!state.items[id]) state.items[id] = { box: 0, due: Date.now(), right: 0, wrong: 0, added: Date.now() };
}

// Luyện tự do: đúng khi thẻ CHƯA đến hạn thì không lên hộp (tránh nhảy lịch ôn), sai thì vẫn ôn lại sớm
export function practice(id, correct) {
  const it = state.items[id];
  if (!it) { addItem(id, correct); return; }
  if (correct && it.due > Date.now()) { it.right++; return; }
  grade(id, correct);
}

export function addItem(id, correct) {
  const box = correct ? 1 : 0;
  state.items[id] = { box, due: dueFor(box), right: correct ? 1 : 0, wrong: correct ? 0 : 1, added: Date.now() };
}

function dueFor(box) {
  if (box === 0) return Date.now();
  return startOfDay(Date.now()) + INTERVALS[Math.min(box, INTERVALS.length - 1)] * DAY;
}

// Sai: ôn lại ngay và lùi 3 hộp (ôn lại đúng thì lên 1, tổng cộng lùi 2), không bắt học lại từ đầu
const LAPSE = 3;
export function grade(id, correct) {
  const it = state.items[id];
  if (!it) return;
  if (correct) { it.right++; it.box = Math.min(it.box + 1, INTERVALS.length - 1); }
  else { it.wrong++; it.box = Math.max(0, it.box - LAPSE); }
  it.due = correct ? dueFor(it.box) : Date.now();
}

// Sai trong game: hạ 1 hộp và đưa vào danh sách ôn ngay
export function slip(id) {
  const it = state.items[id];
  if (!it) return;
  it.wrong++; it.box = Math.max(0, it.box - 1); it.due = Date.now();
}

// Quán cà phê chỉ ôn từ vựng. Món ăn (d:), địa danh (s:), câu gọi món (p:) chỉ luyện ở Nhà hàng và Ngắm cảnh;
// tiến độ của chúng vẫn được lưu.
const isVocab = (id) => !/^[dsp]:/.test(id);
export function dueIds() {
  const now = Date.now();
  return Object.entries(state.items).filter(([id, it]) => isVocab(id) && it.due <= now).map(([id]) => id);
}
// Thẻ đến hạn theo thứ tự nên ôn: bài học chính trước từ vị giác, quá hạn lâu trước
export function dueSorted() {
  const main = (id) => (/^[arw]:/.test(id) ? 0 : 1);
  return dueIds().sort((a, b) => main(a) - main(b) || state.items[a].due - state.items[b].due);
}
// Chỉ tiêu ôn mỗi ngày: không bắt ôn hết khi thẻ dồn nhiều
export const DAILY_REVIEW = 40;
export function reviewTarget() { return Math.min(DAILY_REVIEW, state.daily.reviewed + dueIds().length); }
export function reviewLeft() { return Math.max(0, Math.min(DAILY_REVIEW - state.daily.reviewed, dueIds().length)); }

export function solidCount(prefix = 'w:') {
  return Object.entries(state.items).filter(([id, it]) => id.startsWith(prefix) && it.box >= SOLID_BOX).length;
}

// Điều kiện "Học thêm": ôn đủ chỉ tiêu hôm nay và nhớ chắc phần lớn bài của những hôm trước.
// Không xét mục học hôm nay, vì sớm nhất ngày mai chúng mới được ôn lần hai.
export const EXTRA_SOLID_RATIO = 0.8;
export const MAX_NEW_PER_DAY = 20;
export function extraLock() {
  if (state.daily.learned >= MAX_NEW_PER_DAY) return 'max';
  if (reviewLeft()) return 'due';
  const today = startOfDay(Date.now());
  const older = Object.entries(state.items).filter(([id, it]) => /^[arw]:/.test(id) && it.added < today).map(([, it]) => it);
  if (older.filter((it) => it.box >= SOLID_BOX).length < older.length * EXTRA_SOLID_RATIO) return 'weak';
  return null;
}

export function exportCode() {
  return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
}
// Đọc mã nhưng CHƯA ghi đè, để app hỏi lại người dùng trước
export function parseCode(code) {
  const s = JSON.parse(decodeURIComponent(escape(atob(code.replace(/\s+/g, '')))));
  const obj = (x) => x && typeof x === 'object';
  if (!obj(s) || s.v !== 1 || !obj(s.items) || !obj(s.daily) || !obj(s.streak) || !obj(s.bag) || !obj(s.totals)
    || !Array.isArray(s.visited) || !Number.isFinite(s.coins) || !Number.isInteger(s.cursor)) throw new Error('Mã không hợp lệ');
  return s;
}
export function restore(s) { state = s; migrate(); rollDay(); save(); }
