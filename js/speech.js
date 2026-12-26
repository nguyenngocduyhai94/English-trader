// Phát âm mẫu bằng giọng đọc có sẵn của máy (Web Speech API), giọng Mỹ en-US.
// Giai đoạn sau: chấm phát âm từng âm qua Azure Speech (cần key của Hải).

let voice = null;
let voice2 = null; // giọng nam cho bài nghe hai người, máy không có thì hạ giọng nữ xuống
let timer = 0;
let run = 0;       // số hiệu lượt đọc nhiều câu, đổi số là lượt cũ dừng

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
function pickSecond() {
  const voices = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.replace('_', '-').startsWith('en-US') && v !== voice);
  return ['Evan', 'Nathan', 'Tom', 'Alex', 'Aaron'].map((n) => voices.find((v) => v.name.includes(n))).find(Boolean) || null;
}
const loadVoices = () => { voice = pickVoice(); voice2 = pickSecond(); };

if ('speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

export function canSpeak() { return 'speechSynthesis' in window; }

// Đang đọc thì dừng. Không gọi cancel() thừa, vì Safari có thể nuốt luôn câu đọc kế tiếp.
export function stopSpeak() {
  clearTimeout(timer); run++;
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

// Đọc lần lượt từng lời thoại [{ who: 'W' | 'M', en }] từ câu thứ from. onLine(i) trước mỗi câu, onEnd() khi đọc hết.
// Đọc từng câu một vì Safari hay bỏ dở một đoạn dài. stopSpeak() hoặc speak() là dừng, không gọi onEnd.
let lineNow = null; // giữ tham chiếu, nếu không Safari có thể dọn mất và không báo đọc xong
export function speakLines(lines, from, onLine, onEnd) {
  if (!canSpeak()) return;
  stopSpeak();
  const me = run;
  const next = (i) => {
    if (me !== run) return;
    if (i >= lines.length) { onEnd(); return; }
    onLine(i);
    const u = lineNow = new SpeechSynthesisUtterance(lines[i].en), male = lines[i].who === 'M';
    u.lang = 'en-US'; u.rate = 0.9;
    if (male && voice2) u.voice = voice2; else { if (voice) u.voice = voice; if (male) u.pitch = 0.6; }
    u.onend = u.onerror = () => { if (me === run && lineNow === u) timer = setTimeout(() => next(i + 1), 350); };
    speechSynthesis.speak(u);
  };
  next(from);
}

// ---------- Nghe người học nói ----------
// Dùng bộ nhận giọng nói có sẵn của trình duyệt (iPhone: của Apple), miễn phí, chỉ trả về chữ.
// Trong app mở từ màn hình chính iPhone, Apple có thể không cho dùng (WebKit bug 225298).
//
// iOS 27 có lỗi (WebKit bug 321436): chỉ lần nghe đầu tiên chạy, các lần sau micro mở mà không nghe được gì.
// Cách tránh được nhiều người xác nhận: đọc một câu ngắn bằng giọng máy ngay trước khi nghe, và KHÔNG BAO GIỜ
// ngắt phiên nghe bằng stop() / abort(), để nó tự kết thúc. Vì vậy trên iPhone:
// - có kết quả thì chấm luôn, còn phiên nghe cứ để chạy nốt ở nền (lingering);
// - từ lần thứ hai, chờ phiên cũ kết thúc, đọc "Your turn." rồi mới nghe.
// Mọi trường hợp im lặng đều có hẹn giờ và báo về onFail.
const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let live = null;        // phiên đang nghe
let lingering = null;   // phiên cũ chưa tự kết thúc (chỉ iPhone)
let used = false;       // đã nghe lần nào từ lúc mở app chưa
export function canListen() { return !!Rec; }

const START_MS = 8000;   // chờ mở micro (tính cả lúc hỏi quyền)
const SILENT_MS = 10000; // mở được mà không nghe ra chữ nào
const PAUSE_MS = 2500;   // đã có chữ, ngừng nói chừng này thì chốt
const LAST_WORDS_MS = 2000; // bấm "nói xong" khi chưa có chữ: chờ thêm chút cho máy trả về
const LINGER_MS = 5000;  // chờ phiên cũ tự kết thúc, quá thì đành ngắt
const CUE_MS = 3000;     // máy không báo đọc xong thì vẫn nghe
const AFTER_CUE_MS = 400;

const cut = (rec) => { try { rec.abort(); } catch { /* đã dừng */ } };

// onStart(): micro đã mở, nói được rồi. onText(chữ đang nghe), onDone([các phương án]),
// onFail('unavailable' | 'denied' | 'silent' | 'network')
export function listen({ onStart, onText, onDone, onFail }) {
  stopListen(); stopSpeak();
  let rec = null, ended = false, timer2, alts = [], over = false;
  const wait = (ms, fn) => { clearTimeout(timer2); timer2 = setTimeout(fn, ms); };
  const finish = (fn) => {
    if (over) return;
    over = true; clearTimeout(timer2); live = null;
    if (rec && !ended) { if (IOS) lingering = rec; else cut(rec); }
    fn();
  };
  const settle = () => finish(() => (alts.some(Boolean) ? onDone(alts) : onFail('silent')));
  live = {
    done: () => (alts.some(Boolean) ? settle() : wait(LAST_WORDS_MS, settle)),
    cancel: () => finish(() => {}),
  };

  const start = () => {
    if (over) return;
    try { rec = new Rec(); } catch { finish(() => onFail('unavailable')); return; }
    const me = rec;
    rec.lang = 'en-US'; rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 3;
    rec.onstart = () => { if (over) return; onStart(); wait(SILENT_MS, settle); };
    rec.onresult = (e) => {
      if (over) return;
      const rs = [...e.results];
      const best = rs.map((r) => r[0].transcript.trim()).join(' ').trim();
      const last = rs.at(-1), head = rs.slice(0, -1).map((r) => r[0].transcript.trim()).join(' ');
      alts = [...last].map((a) => `${head} ${a.transcript.trim()}`.trim());
      onText(best);
      wait(PAUSE_MS, settle); // Safari có lúc không báo kết thúc
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || alts.some(Boolean)) return settle();
      return finish(() => onFail(e.error === 'not-allowed' ? 'denied' : e.error === 'network' ? 'network' : 'unavailable'));
    };
    rec.onend = () => { ended = true; if (lingering === me) lingering = null; settle(); };
    wait(START_MS, () => finish(() => onFail('unavailable')));
    used = true;
    try { rec.start(); } catch { ended = true; finish(() => onFail('unavailable')); }
  };

  // Lần đầu: mở micro ngay trong cú chạm để iPhone hỏi quyền được
  if (!IOS || !used) { start(); return; }
  const cue = () => {
    if (over) return;
    if (!canSpeak()) { start(); return; }
    let went = false;
    const next = () => { if (went) return; went = true; clearTimeout(backup); setTimeout(start, AFTER_CUE_MS); };
    const backup = setTimeout(next, CUE_MS);
    speak('Your turn.', false, next);
  };
  const since = Date.now();
  const whenFree = () => {
    if (over) return;
    if (lingering && Date.now() - since < LINGER_MS) { setTimeout(whenFree, 100); return; }
    if (lingering) { cut(lingering); lingering = null; }
    cue();
  };
  whenFree();
}
export function finishListen() { if (live) live.done(); }  // người học bấm "nói xong"
export function stopListen() { if (live) live.cancel(); }  // rời màn hình: bỏ, không chấm
