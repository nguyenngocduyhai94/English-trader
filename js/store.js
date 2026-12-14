// Lưu tiến độ trên máy (localStorage). Mỗi điện thoại = một người chơi.
// Sau này nối Supabase thì chỉ cần thay load()/save() ở đây.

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
  };
}

let state = null;

export function load() {
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch { state = null; }
  if (state) { migrate(); rollDay(); }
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
export function addItem(id, correct) {
  const box = correct ? 1 : 0;
  state.items[id] = { box, due: dueFor(box), right: correct ? 1 : 0, wrong: correct ? 0 : 1, added: Date.now() };
}

function dueFor(box) {
  if (box === 0) return Date.now();
  return startOfDay(Date.now()) + INTERVALS[Math.min(box, INTERVALS.length - 1)] * DAY;
}

export function grade(id, correct) {
  const it = state.items[id];
  if (!it) return;
  if (correct) { it.right++; it.box = Math.min(it.box + 1, INTERVALS.length - 1); }
  else { it.wrong++; it.box = 0; }
  it.due = dueFor(it.box);
}

// Sai trong game: hạ 1 hộp và đưa vào danh sách ôn ngay
export function slip(id) {
  const it = state.items[id];
  if (!it) return;
  it.wrong++; it.box = Math.max(0, it.box - 1); it.due = Date.now();
}

export function dueIds() {
  const now = Date.now();
  return Object.entries(state.items).filter(([, it]) => it.due <= now).map(([id]) => id);
}

export function solidCount(prefix = 'w:') {
  return Object.entries(state.items).filter(([id, it]) => id.startsWith(prefix) && it.box >= SOLID_BOX).length;
}

export function allSolid() {
  // chỉ tính bài học chính (tiền tố, gốc từ, từ vựng), không tính thẻ du lịch
  return Object.entries(state.items).filter(([id]) => /^[arw]:/.test(id)).every(([, it]) => it.box >= SOLID_BOX);
}

export function exportCode() {
  return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
}
export function importCode(code) {
  const s = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if (!s || s.v !== 1 || !s.items) throw new Error('Mã không hợp lệ');
  state = s; migrate(); rollDay(); save();
}
