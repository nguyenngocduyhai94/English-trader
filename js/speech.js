// Phát âm mẫu bằng giọng đọc có sẵn của máy (Web Speech API), giọng Mỹ en-US.
// Giai đoạn sau: chấm phát âm từng âm qua Azure Speech (cần key của Hải).

let voice = null;
let timer = 0;

function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.replace('_', '-').startsWith('en-US'));
  const prefer = ['Samantha', 'Ava', 'Allison', 'Susan', 'Alex', 'Google US English'];
  for (const name of prefer) {
    const v = voices.find((x) => x.name.includes(name));
    if (v) return v;
  }
  return voices[0] || null;
}

if ('speechSynthesis' in window) {
  voice = pickVoice();
  speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };
}

export function canSpeak() { return 'speechSynthesis' in window; }

// Đang đọc thì dừng. Không gọi cancel() thừa, vì Safari có thể nuốt luôn câu đọc kế tiếp.
export function stopSpeak() {
  clearTimeout(timer);
  if (canSpeak() && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
}
// Đọc sau một chút, bỏ nếu người dùng đã chuyển sang chỗ khác
export function speakSoon(text, ms = 300) { clearTimeout(timer); timer = setTimeout(() => speak(text), ms); }

export function speak(text, slow = false, onEnd = null) {
  if (!canSpeak()) return;
  stopSpeak();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  if (voice) u.voice = voice;
  u.rate = slow ? 0.6 : 0.9;
  if (onEnd) { u.onend = onEnd; u.onerror = onEnd; }
  speechSynthesis.speak(u);
}

// ---------- Nghe người học nói ----------
// Dùng bộ nhận giọng nói có sẵn của trình duyệt (iPhone: của Apple), miễn phí, chỉ trả về chữ.
// Trong app mở từ màn hình chính iPhone, Apple có thể không cho dùng (WebKit bug 225298), và có bản iOS
// "đang nghe" mà không trả về gì (bug 321436), nên mọi trường hợp im lặng đều phải có hẹn giờ và báo về onFail.
const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
let live = null; // phiên đang nghe
export function canListen() { return !!Rec; }

const START_MS = 8000;   // chờ mở micro (tính cả lúc hỏi quyền)
const SILENT_MS = 10000; // mở được mà không nghe ra chữ nào
const PAUSE_MS = 2500;   // đã có chữ, ngừng nói chừng này thì chốt

// onText(chữ đang nghe), onDone([các phương án]), onFail('unavailable' | 'denied' | 'silent' | 'network')
export function listen({ onText, onDone, onFail }) {
  stopListen(); stopSpeak();
  let rec, timer2, alts = [], over = false;
  const wait = (ms, fn) => { clearTimeout(timer2); timer2 = setTimeout(fn, ms); };
  const finish = (fn) => {
    if (over) return;
    over = true; clearTimeout(timer2); live = null;
    try { rec.abort(); } catch { /* đã dừng */ }
    fn();
  };
  const settle = () => finish(() => (alts.some(Boolean) ? onDone(alts) : onFail('silent')));
  try { rec = new Rec(); } catch { onFail('unavailable'); return; }
  rec.lang = 'en-US'; rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 3;
  rec.onstart = () => wait(SILENT_MS, settle);
  rec.onresult = (e) => {
    const rs = [...e.results];
    const best = rs.map((r) => r[0].transcript.trim()).join(' ').trim();
    const last = rs.at(-1), head = rs.slice(0, -1).map((r) => r[0].transcript.trim()).join(' ');
    alts = [...last].map((a) => `${head} ${a.transcript.trim()}`.trim());
    onText(best);
    wait(PAUSE_MS, settle); // Safari có lúc không báo kết thúc
  };
  rec.onerror = (e) => {
    if (e.error === 'no-speech') return settle();
    if (alts.some(Boolean)) return settle();
    return finish(() => onFail(e.error === 'not-allowed' ? 'denied' : e.error === 'network' ? 'network' : 'unavailable'));
  };
  rec.onend = settle;
  live = { settle, cancel: () => finish(() => {}) };
  wait(START_MS, () => finish(() => onFail('unavailable')));
  try { rec.start(); } catch { finish(() => onFail('unavailable')); }
}
export function finishListen() { if (live) live.settle(); } // người học bấm "nói xong"
export function stopListen() { if (live) live.cancel(); }    // rời màn hình: bỏ, không chấm
