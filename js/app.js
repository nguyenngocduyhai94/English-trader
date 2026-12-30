import { AFFIXES, ROOTS, WORDS, CURRICULUM, CITIES, GOODS, ROUTE, ITEM_CITY, ITEM_TOPIC, TOPICS, wordsUpTo } from './data.js';
import { SIGHTS, DISHES, TASTE_WORDS, REQUESTS } from './travel.js';
import { BUSINESSES, SOUVENIRS, ITEMS } from './shop.js';
import { IPA } from './ipa.js';
import { naturalRewrites, topicMatches } from './phrasebank.js';
import { READINGS } from './readings.js';
import { LEVELS } from './translations.js';
import { levelItems, passageItems, getLevel, gradeEn, gradeVi } from './translate.js';
import { STAGES } from './grammar.js';
import { LESSONS, getLesson, lessonQs, getQ, typedText, gradeGram, mixIds, GRAM_PASS } from './grammar-logic.js';
import { EXAMS, EXAM_LEVELS } from './ielts.js';
import { getPart, gradeExam, seeded, examPassed, nextPart, EXAM_PASS, PARTS, TF, letter } from './ielts-logic.js';
import { FAMILIES, PAIRS, getPair, pairQs, clozeOf } from './word-groups.js';
import { REFLEX_SECONDS, askOf, plain, reflexDeck } from './reflex.js';
import * as S from './store.js';
import { tooClose, unitPrice, firstIpa, maskName, gradeSpeech, SPEAK_PASS, soundTips, readingWords, isForm, VI_MARKS, spellWhy } from './logic.js';
import { speak, speakLines, speakSoon, stopSpeak, canSpeak, canListen, listen, finishListen, stopListen } from './speech.js';

const $app = document.getElementById('app');
const DAILY_NEW = 10;
const DAILY_SECONDS = 600;
const ACTIVE_SCREENS = new Set(['lesson', 'review', 'game', 'market', 'sights', 'food', 'tprac', 'story', 'write', 'speak', 'reading', 'trans', 'gram', 'exam', 'pair']);

let screen = 'home';
let ctx = {};          // trạng thái của màn hình hiện tại
let sheet = null;      // bảng trượt (modal) đang mở

// ================= Tiện ích =================
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const fmt = (n) => Math.round(n).toLocaleString('vi-VN');
const st = () => S.get();

function info(id) {
  if (/^[dstp]:/.test(id)) return travelInfo(id);
  const [t, key] = [id.slice(0, 1), id.slice(2)];
  if (t === 'a') { const a = AFFIXES[key]; return { id, type: a.kind, en: a.form, vi: a.meaning, data: a }; }
  if (t === 'r') { const r = ROOTS[key]; return { id, type: 'root', en: r.form, vi: r.meaning, data: r }; }
  const w = WORDS[key]; return { id, type: w.memorize ? 'memo' : 'word', en: w.word, vi: w.meaning, data: w };
}
const TYPE_LABEL = { prefix: 'Tiền tố', suffix: 'Hậu tố', root: 'Gốc từ', word: 'Từ ghép nghĩa', memo: 'Từ học thuộc', dish: 'Món ăn', sight: 'Địa danh', taste: 'Từ vị giác', phrase: 'Câu gọi món' };

const learnedWordIds = () => Object.keys(st().items).filter((id) => id.startsWith('w:'));

function toast(msg, ms = 2200) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}

function addCoins(n) { st().coins += n; S.save(); }

function go(name, params = {}) {
  stopSpeak(); stopListen();
  if (name === 'write') { startWrite(); return; }
  if (name === 'pairs') { name = 'garden'; params = { tab: 'pair' }; }
  screen = name; ctx = params; sheet = null;
  window.scrollTo(0, 0);
  render();
}

// Sang thẻ / câu mới: luôn bắt đầu từ đầu trang
function renderTop() { stopSpeak(); window.scrollTo(0, 0); render(); }
// Vừa trả lời: kéo phần giải thích vào tầm mắt (nút Tiếp đã ghim ở đáy)
function renderAnswer() {
  render();
  const fb = document.querySelector('.fb'), dock = document.querySelector('.dock');
  if (!fb) return;
  const r = fb.getBoundingClientRect(), top = document.querySelector('.backbar').getBoundingClientRect().bottom + 12;
  const over = r.bottom - (window.innerHeight - (dock ? dock.offsetHeight + 24 : 24));
  if (over > 0) window.scrollBy(0, Math.min(over, r.top - top));
}
const dock = (html) => `<div class="dock">${html}</div>`;

// ================= Nhiệm vụ ngày =================
// Số mục mới còn học được (chỉ nội dung của các thành phố đã đến)
function newIds() {
  const s = st(), out = [];
  for (let i = s.cursor; i < CURRICULUM.length && s.visited.includes(ITEM_CITY[CURRICULUM[i]]); i++) if (!s.items[CURRICULUM[i]]) out.push(CURRICULUM[i]);
  return out; // mục đã học sớm ở Vườn từ thì không học lại
}
const availableNew = () => newIds().length;
function nextLockedCity() {
  const s = st(); const id = CURRICULUM.find((x, i) => i >= s.cursor && !s.items[x]);
  return id ? CITIES.find((c) => c.id === ITEM_CITY[id]) : null;
}
function dailyTarget() {
  return Math.min(DAILY_NEW, st().daily.learned + availableNew());
}

function checkMission() {
  const s = st(), d = s.daily;
  if (d.done) return;
  if (d.learned >= dailyTarget() && S.reviewLeft() === 0 && d.seconds >= DAILY_SECONDS) {
    d.done = true;
    const inc = dailyIncome();
    s.coins += 100 + inc;
    if (s.streak.last !== d.date) { s.streak.count += 1; s.streak.last = d.date; }
    S.save();
    toast(`🎉 Xong nhiệm vụ ngày! +100 xu${inc ? ` · Lãi đầu tư +${fmt(inc)}` : ''} · Chuỗi ${s.streak.count} ngày`);
  }
}

setInterval(() => {
  const s = st();
  if (!s || document.visibilityState !== 'visible' || !ACTIVE_SCREENS.has(screen)) return;
  S.rollDay();
  s.daily.seconds++;
  if (screen === 'exam') examTick();
  if (s.daily.seconds % 10 === 0) { S.save(); checkMission(); }
  const bar = document.getElementById('timebar');
  if (bar) bar.style.width = Math.min(100, (s.daily.seconds / DAILY_SECONDS) * 100) + '%';
}, 1000);

// ================= Khung chung =================
function header() {
  const s = st();
  const city = CITIES.find((c) => c.id === s.city);
  return `
  <header class="topbar">
    <div class="who"><span class="flag">${city.flag}</span><div><b>${esc(s.name)}</b><small>${city.name}</small></div></div>
    <div class="pills">
      <span class="pill" title="Chuỗi ngày học">🔥 ${s.streak.count}</span>
      <span class="pill coin" title="Xu">🪙 ${fmt(s.coins)}</span>
    </div>
  </header>`;
}

function tabbar() {
  const tabs = [['home', '🗺️', 'Thành phố'], ['dict', '📖', 'Sổ từ'], ['profile', '👤', 'Hồ sơ']];
  return `<nav class="tabbar">${tabs.map(([k, i, l]) =>
    `<button class="tab ${screen === k ? 'on' : ''}" data-go="${k}"><span>${i}</span>${l}</button>`).join('')}</nav>`;
}

function backbar(title, to = 'home') {
  return `<div class="backbar"><button class="back" data-go="${to}">‹ Quay lại</button><h2>${title}</h2></div>`;
}

function speakBtn(text, label = '🔊') {
  if (!canSpeak()) return '';
  return `<button class="spk" data-say="${esc(text)}" aria-label="Nghe">${label}</button><button class="spk slow" data-say-slow="${esc(text)}" aria-label="Nghe chậm">🐢</button>`;
}

// ================= Thẻ nội dung =================
function partsHtml(parts) {
  return `<div class="parts">${parts.map(([f, m, t], i) =>
    `${i ? '<span class="plus">+</span>' : ''}<div class="part ${t}"><b>${esc(f)}</b><small>${esc(m)}</small></div>`).join('')}</div>`;
}

// Cầu nối từ nghĩa ghép sang nghĩa thật
const whyHtml = (w) => (w.why ? `<div class="why"><small>Vì sao ghép lại ra nghĩa này?</small><p>${esc(w.why)}</p></div>` : '');

// Mảnh có nhiều nghĩa: liệt kê từng nghĩa kèm ví dụ, rồi cách nhận ra
function sensesHtml(a) {
  const many = a.senses.length > 1;
  return `<ol class="senses ${many ? '' : 'one'}">${a.senses.map((x, i) => `<li>
      <div class="sense-m">${many ? `<i>${i + 1}</i>` : ''}<b>${esc(x.m)}</b></div>
      ${x.ex.map(([en, vi]) => `<div class="sense-ex"><div><b>${esc(en)}</b><span>${esc(vi)}</span></div>${speakBtn(en)}</div>`).join('')}
    </li>`).join('')}</ol>
    ${a.tell ? `<div class="tip">💡 <b>Cách nhận ra:</b> ${esc(a.tell)}</div>` : ''}
    ${a.warn ? `<div class="tip warn">⚠️ ${esc(a.warn)}</div>` : ''}`;
}

function wordDetail(w) {
  const lines = [];
  if (!w.memorize) {
    lines.push(`<div class="mean-flow"><div><small>Nghĩa ghép</small><b>${esc(w.literal)}</b></div><span>→</span><div class="real"><small>Nghĩa thật</small><b>${esc(w.meaning)}</b></div></div>`);
    lines.push(whyHtml(w));
  } else {
    lines.push(`<div class="mean-flow single"><div class="real"><small>Nghĩa</small><b>${esc(w.meaning)}</b></div></div>`);
  }
  if (w.ex) lines.push(`<div class="example"><div class="en">${esc(w.ex[0])} ${speakBtn(w.ex[0])}</div><div class="vi">${esc(w.ex[1])}</div></div>`);
  if (w.family && w.family.length) lines.push(`<div class="meta"><b>Cùng họ:</b> ${w.family.map(esc).join(' · ')}</div>`);
  if (w.tip) lines.push(`<div class="tip">💡 ${esc(w.tip)}</div>`);
  if (w.src) lines.push(`<a class="src" href="${w.src}" target="_blank" rel="noopener">Nguồn gốc từ: Etymonline ↗</a>`);
  return lines.join('');
}

function wordHead(w) {
  return `
    <div class="word-head">
      <div class="badge">${w.memorize ? 'Từ học thuộc' : 'Từ ghép nghĩa'} · ${esc(w.pos)}</div>
      <h1 class="word">${esc(w.word)}</h1>
      <div class="ipa">${esc(w.ipa)} ${speakBtn(w.word)}</div>
      ${w.stress ? `<div class="stress">Trọng âm: <b>${esc(w.stress)}</b></div>` : ''}
    </div>`;
}

function affixCard(a) {
  return `
    <div class="card big">
      <div class="badge">${a.kind === 'prefix' ? 'Tiền tố' : 'Hậu tố'}${a.pos ? ' · tạo ' + a.pos : ''}</div>
      <h1 class="word">${esc(a.form)}</h1>
      ${a.senses.length > 1 ? `<div class="meta">Có <b>${a.senses.length} nghĩa</b>, tùy từ:</div>` : ''}
      ${sensesHtml(a)}
      <p class="note">${esc(a.note)}</p>
      <a class="src" href="https://www.etymonline.com/word/${a.form.split(' ')[0]}" target="_blank" rel="noopener">Nguồn: Etymonline ↗</a>
    </div>`;
}

function rootCard(r) {
  return `
    <div class="card big">
      <div class="badge">Gốc từ</div>
      <h1 class="word">${esc(r.form)}</h1>
      <div class="mean-flow single"><div class="real"><small>Nghĩa gốc</small><b>${esc(r.meaning)}</b></div></div>
      <p class="note">${esc(r.origin)}</p>
      ${r.trap ? (r.trap.startsWith('Bẫy') ? `<div class="tip warn">⚠️ ${esc(r.trap)}</div>` : `<div class="tip">💡 ${esc(r.trap)}</div>`) : ''}
      <div class="meta">Tiếp theo: ghép gốc này với tiền tố/hậu tố đã học rồi <b>ĐOÁN NGHĨA</b> từng từ.</div>
    </div>`;
}

// ================= Câu hỏi trắc nghiệm =================
function makeQuestion(id, forceKind) {
  if (/^[dstp]:/.test(id)) return travelQuestion(id, forceKind);
  const it = info(id);
  const sameType = (x) => (it.type === 'word' || it.type === 'memo') ? (x.type === 'word' || x.type === 'memo') : x.type === it.type || (it.type !== 'root' && (x.type === 'prefix' || x.type === 'suffix'));
  const pool = allIds().filter((x) => x !== id).map(info).filter(sameType);
  let kind = forceKind;
  if (!kind) {
    if (it.type === 'word' || it.type === 'memo') kind = pick(canSpeak() ? ['en2vi', 'vi2en', 'listen'] : ['en2vi', 'vi2en'], 1)[0];
    else kind = 'en2vi';
  }
  const distract = pick(pool.filter((x) => x.en !== it.en && !tooClose(it, x)), 3);
  const opts = shuffle([it, ...distract]);
  if (kind === 'en2vi') {
    const label = it.type === 'prefix' ? 'Tiền tố này nghĩa là?' : it.type === 'suffix' ? 'Hậu tố này nghĩa là?' : it.type === 'root' ? 'Gốc từ này nghĩa là?' : 'Từ này nghĩa là?';
    return { id, kind, prompt: `<div class="q-label">${label}</div><div class="q-word">${esc(it.en)}</div>${it.type === 'word' || it.type === 'memo' ? `<div class="ipa">${esc(it.data.ipa)} ${speakBtn(it.en)}</div>` : ''}`, opts: opts.map((o) => ({ text: o.vi, ok: o.id === id, noIpa: true })), say: (it.type === 'word' || it.type === 'memo') ? it.en : null };
  }
  if (kind === 'vi2en') {
    return { id, kind, prompt: `<div class="q-label">Từ tiếng Anh nào nghĩa là</div><div class="q-word vi">${esc(it.vi)}</div>`, opts: opts.map((o) => ({ text: o.en, ok: o.id === id })) };
  }
  // listen
  return { id, kind, prompt: `<div class="q-label">Nghe và chọn đúng từ</div><div class="listen-big">${speakBtn(it.en, '🔊 Nghe lại')}</div>`, opts: opts.map((o) => ({ text: o.en, ok: o.id === id })), autoSay: it.en };
}

function allIds() {
  return CURRICULUM;
}


// ---------- Phiên âm IPA cho từng từ ----------
// Ưu tiên IPA Cambridge US của bộ từ vựng chính, còn lại lấy từ CMU (js/ipa.js)
let VOCAB_IPA = null;
function wordIpa(w) {
  if (!VOCAB_IPA) {
    VOCAB_IPA = {};
    for (const x of Object.values(WORDS)) if (x.word && x.ipa) VOCAB_IPA[x.word.toLowerCase()] = x.ipa;
    for (const [en, ipa] of TASTE_WORDS) if (!en.includes(' ')) VOCAB_IPA[en.toLowerCase()] = ipa;
  }
  const k = w.toLowerCase().replace(/’/g, "'").replace(/^[^a-z]+|[^a-z']+$/g, '').replace(/^'+|'+$/g, '');
  if (!k) return '';
  const hit = firstIpa(VOCAB_IPA[k] || IPA[k]);
  if (hit) return hit;
  if (k.includes('-')) { const parts = k.split('-').map(wordIpa); if (parts.every(Boolean)) return '/' + parts.map((x) => x.replace(/\//g, '')).join('-') + '/'; }
  return '';
}
const isEnglish = (t) => /[a-z]/i.test(t) && !/[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i.test(t);
// Từ có hai cách đọc (động từ / danh từ): hiện đủ cả hai
function optIpa(text) {
  const w = WORDS[text] && WORDS[text].ipa;
  if (w) return w;
  const ip = ipaPlain(text);
  return ip ? `/${ip}/` : '';
}
// Dòng IPA gọn (dùng dưới đáp án / mảnh ghép)
function ipaPlain(text) {
  if (!text || !isEnglish(text)) return '';
  const ws = text.split(/\s+/).filter(Boolean);
  const got = ws.map(wordIpa);
  if (!got.some(Boolean)) return '';
  return got.map((x, i) => x ? x.slice(1, -1) : ws[i].replace(/[^A-Za-z'-]/g, '')).join(' ');
}
// Từng từ kèm IPA bên dưới (dùng ở phần giải thích)
function ipaRuby(text) {
  if (!text || !isEnglish(text)) return '';
  const ws = text.split(/\s+/).filter(Boolean);
  if (!ws.some(wordIpa)) return '';
  return `<div class="ruby">${ws.map((w) => `<span class="rw"><b>${esc(w)}</b><small>${esc(wordIpa(w).slice(1, -1) || ' ')}</small></span>`).join('')}</div>`;
}

function questionHtml(q, answered) {
  const canHint = answered == null && !q.hinted && q.opts.length >= 4 && st().hints > 0;
  return `
    <div class="card q">${q.prompt}</div>
    <div class="opts">${q.opts.map((o, i) => {
      let cls = '';
      if (answered != null) { if (o.ok) cls = 'ok'; else if (i === answered) cls = 'bad'; else cls = 'dim'; }
      if (q.hidden && q.hidden.includes(i) && answered == null) cls = 'gone';
      const ip = o.noIpa ? '' : optIpa(o.text);
      return `<button class="opt ${cls}" data-ans="${i}" ${answered != null || cls === 'gone' ? 'disabled' : ''}>${esc(o.text)}${ip ? `<small class="opt-ipa">${esc(ip)}</small>` : ''}</button>`;
    }).join('')}</div>
    ${canHint ? `<button class="hint-btn" data-act="hint">💡 Gợi ý: loại 2 đáp án sai (còn ${st().hints})</button>` : ''}`;
}

function currentQ() {
  if (sheet && sheet.q && screen === 'market') return sheet.q;
  if (screen === 'lesson' && ctx.quiz) return ctx.quiz.list[ctx.quiz.idx];
  if (screen === 'tprac') return ctx.list[ctx.idx];
  if (screen === 'review' || screen === 'game') return ctx.q;
  return null;
}

// ================= Màn hình: Chào mừng =================
function renderWelcome() {
  return `
  <div class="welcome">
    <div class="logo">🧳</div>
    <h1>Thương nhân<br>vòng quanh thế giới</h1>
    <p>Đi buôn khắp thế giới, học tiếng Anh du lịch và kinh tế mỗi ngày 10 phút.</p>
    ${installHint()}
    <label class="field"><span>Tên nhà buôn của bạn</span>
      <input id="name" maxlength="20" placeholder="Ví dụ: Hải" autocomplete="off"></label>
    <button class="btn primary big" data-act="start">Bắt đầu hành trình ✈️</button>
    ${ctx.importing
      ? importHtml()
      : '<button class="btn" data-act="import">Tôi có bản sao lưu</button>'}
  </div>`;
}

function importHtml() {
  return `<label class="btn filebtn">📂 Chọn tệp sao lưu<input type="file" id="importfile" accept=".txt,text/plain"></label>
    <textarea class="code" id="importcode" aria-label="Mã sao lưu" placeholder="Hoặc dán mã vào đây"></textarea><button class="btn" data-act="import-go">Khôi phục từ mã</button>`;
}
function restoreFrom(code) {
  let s;
  try { s = S.parseCode(code); }
  catch { toast('Bản sao lưu bị thiếu hoặc sai. Lấy lại tệp từ máy cũ rồi thử lại nhé.', 4000); return; }
  const cur = st(), line = (x) => `${x.name}: ${Object.keys(x.items).length} mục đã học, ${fmt(x.coins)} xu, mở app lần cuối ${String(x.daily.date).split('-').reverse().join('/')}`;
  if (cur && !confirm(`Thay tiến độ trên máy này?\n\nĐang có:\n${line(cur)}\n\nThay bằng:\n${line(s)}\n\nTiến độ đang có sẽ mất, không hoàn tác được.`)) return;
  S.restore(s); toast('Đã khôi phục tiến độ'); go('home');
}
// iPhone: mở bảng Chia sẻ để lưu vào Tệp hoặc gửi Zalo. Máy khác: tải tệp về.
async function saveBackup() {
  const name = `thuong-nhan-sao-luu-${S.todayStr()}.txt`;
  const file = new File([S.exportCode()], name, { type: 'text/plain' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); toast('Đã tạo tệp sao lưu'); return; }
    catch (err) { if (err.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  toast('Đã tải tệp sao lưu về máy');
}

function isStandalone() { return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; }

function installHint() {
  if (isStandalone()) return '';
  return `<div class="card hint">📲 <b>Cài lên iPhone:</b> mở link này bằng <b>Safari</b> → bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) → chọn <b>Thêm vào MH chính</b>.
    ${st() ? '<br>⚠️ Tiến độ trong Safari <b>không tự chuyển</b> sang app ngoài màn hình chính. Vào <b>Hồ sơ</b> bấm <b>Lưu tệp sao lưu</b> trước, rồi mở app mới và bấm <b>Tôi có bản sao lưu</b>.' : '<br>⚠️ Hãy cài xong rồi mới bắt đầu học trong app ngoài màn hình chính, vì tiến độ học trong Safari <b>không tự chuyển</b> sang.'}</div>`;
}

// ================= Màn hình: Thành phố =================
function renderHome() {
  const s = st(), d = s.daily;
  if (s.freezeUsed) { const used = s.freezeUsed, cnt = s.streak.count; setTimeout(() => toast(`🧊 Đã dùng ${used} vé nghỉ phép để giữ chuỗi ${cnt} ngày!`), 300); delete s.freezeUsed; S.save(); }
  if (s.recovered) { const n = s.recovered; setTimeout(() => toast(`🔧 Đã tìm lại ${n} mục bị mất ở bản cũ. Ôn ở Quán cà phê nhé!`, 5000), 300); delete s.recovered; S.save(); }
  const city = CITIES.find((c) => c.id === s.city);
  const due = S.dueIds().length;
  const target = dailyTarget();
  const left = Math.max(0, target - d.learned);
  const mins = Math.floor(d.seconds / 60);
  const step = (ok, text) => `<li class="${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${text}</li>`;
  const places = [
    { go: 'lesson', icon: '🏨', name: 'Khách sạn', sub: left ? `Học ${left} mục mới` : 'Đã học đủ hôm nay', hot: left > 0 },
    { go: 'review', icon: '☕', name: 'Quán cà phê', sub: due ? S.reviewLeft() ? `Ôn ${S.reviewLeft()} thẻ hôm nay` : `Đủ hôm nay, còn ${due} thẻ` : 'Không có thẻ cần ôn', hot: S.reviewLeft() > 0 },
    { go: 'garden', icon: '🌳', name: 'Vườn từ', sub: 'Họ từ và cặp dễ nhầm' },
    { go: 'grammar', icon: '🏫', name: 'Trường học', sub: nextGram() ? `Ngữ pháp: ${esc(nextGram().name)}` : 'Ôn trộn ngữ pháp' },
    { go: 'write', icon: '✍️', name: 'Góc viết', sub: 'Tự đặt câu, được sửa lỗi' },
    { go: 'speak', icon: '🛂', name: 'Hải quan', sub: 'Tập nói bằng từ đã học' },
    { go: 'library', icon: '📚', name: 'Thư viện', sub: 'Tập đọc bằng từ đã học' },
    { go: 'translate', icon: '🔁', name: 'Phòng dịch', sub: 'Dịch câu, đoạn theo level' },
    { go: 'exams', icon: '📝', name: 'Phòng thi', sub: 'Luyện đề IELTS, có giải thích' },
    { go: 'food', icon: '🍜', name: 'Nhà hàng', sub: 'Món đặc sản & cách gọi món' },
    { go: 'sights', icon: '📸', name: 'Ngắm cảnh', sub: 'Địa danh nổi tiếng' },
    { go: 'market', icon: '🛒', name: 'Chợ', sub: 'Mua rẻ, bán đắt' },
    { go: 'games', icon: '🎲', name: 'Khu vui chơi', sub: 'Mini game ôn từ, đặt câu hỏi' },
    { go: 'invest', icon: '💼', name: 'Đầu tư', sub: dailyIncome() ? `Lãi ${fmt(dailyIncome())} 🪙/ngày` : 'Mua cơ sở kinh doanh' },
    { go: 'gifts', icon: '🎁', name: 'Tiệm quà', sub: 'Quà lưu niệm & vật phẩm' },
    { go: 'airport', icon: '✈️', name: 'Sân bay', sub: 'Mua vé đi thành phố mới' },
    { soon: 'Sắp có: luyện hội thoại mẫu với đối tác theo tình huống.', icon: '🤝', name: 'Đối tác', sub: 'Sắp có' },
  ];
  return `
  ${header()}
  <main class="page">
    ${installHint()}
    <section class="card mission ${d.done ? 'done' : ''}">
      <div class="row"><h3>${d.done ? '🎉 Đã xong nhiệm vụ hôm nay' : '🎯 Nhiệm vụ hôm nay'}</h3><span class="reward">+100 🪙</span></div>
      <ul class="steps">
        ${step(d.learned >= target, `Học mục mới: <b>${Math.min(d.learned, target)}/${target}</b>`)}
        ${step(S.reviewLeft() === 0, `Ôn thẻ: <b>${S.reviewTarget() ? `${Math.min(d.reviewed, S.reviewTarget())}/${S.reviewTarget()}` : 'chưa có thẻ cần ôn'}</b>`)}
        ${step(d.seconds >= DAILY_SECONDS, `Thời gian học: <b>${Math.min(mins, 10)}/10 phút</b>`)}
      </ul>
      ${dailyIncome() ? `<p class="meta">💼 Xong nhiệm vụ nhận thêm lãi đầu tư <b>+${fmt(dailyIncome())} 🪙</b></p>` : ''}
      <div class="bar"><i id="timebar" style="width:${Math.min(100, (d.seconds / DAILY_SECONDS) * 100)}%"></i></div>
    </section>
    <h3 class="section-title">${city.flag} ${city.name} <small>${esc(city.blurb)}</small></h3>
    <div class="places">
      ${places.map((p) => `
        <button class="place ${p.hot ? 'hot' : ''} ${p.soon ? 'soon' : ''}" ${p.go ? `data-go="${p.go}"` : `data-soon="${esc(p.soon)}"`}>
          <span class="icon">${p.icon}</span><b>${p.name}</b><small>${p.sub}</small>
        </button>`).join('')}
    </div>
  </main>
  ${tabbar()}`;
}

// ================= Học từ mới (Khách sạn) =================
function startLesson(extra = false) {
  const s = st();
  // Đang học dở thì học tiếp từ đúng thẻ đó
  const L = s.lesson;
  if (L && Array.isArray(L.queue) && L.queue.length && L.idx < L.queue.length && L.queue.every((id) => !s.items[id] && CURRICULUM.indexOf(id) >= s.cursor)) {
    return { queue: L.queue, idx: L.idx, phase: 'show', quiz: null };
  }
  let n = Math.max(0, dailyTarget() - s.daily.learned);
  if (extra) n = Math.min(5, availableNew());
  const queue = newIds().slice(0, n);
  s.lesson = queue.length ? { queue, idx: 0 } : null; S.save();
  return { queue, idx: 0, phase: 'show', quiz: null };
}

function renderLesson() {
  const s = st();
  if (!ctx.queue) ctx = startLesson(ctx.extra);
  const L = ctx;
  if (!L.queue.length && !L.quiz) {
    const more = availableNew() > 0;
    const next = nextLockedCity();
    const lock = S.extraLock();
    const lockMsg = {
      max: `Hôm nay đã học ${s.daily.learned} mục, đủ nhiều rồi. Mai học tiếp nhé!`,
      due: `🔒 Ôn thêm ${S.reviewLeft()} thẻ ở <b>Quán cà phê</b> là mở học thêm.`,
      weak: '🔒 Học thêm mở khi nhớ chắc ít nhất 80% bài của các hôm trước. Ôn đúng ở <b>Quán cà phê</b> mỗi ngày để đạt mức này.',
    };
    return `${backbar('Khách sạn · Học từ mới')}
      <main class="page center">
        <div class="card big">
          <div class="logo">${more ? '😴' : '🏁'}</div>
          <h2>${more ? 'Hôm nay học đủ mục mới rồi!' : next ? 'Đã học hết bài ở các thành phố đã đến' : 'Đã học hết toàn bộ hành trình!'}</h2>
          <p class="note">${more ? 'Nhớ chắc lứa trước rồi mới học thêm sẽ hiệu quả hơn.' : next ? `Bài mới đang chờ ở <b>${next.flag} ${next.name}</b>. Ra <b>Sân bay</b> mua vé (cần ${next.needWords} từ nhớ chắc và ${fmt(next.ticket)} 🪙).` : `Bạn đã đi hết ${ROUTE.length} thành phố. Hãy ôn và chơi để giữ từ thật chắc.`}</p>
          ${!more && next ? '<button class="btn primary" data-go="airport">✈️ Ra sân bay</button>' : ''}
          ${more ? (!lock
            ? `<button class="btn primary" data-act="extra">Học thêm 5 mục</button>`
            : `<p class="meta">${lockMsg[lock]}</p>`) : ''}
          <button class="btn" data-go="home">Về thành phố</button>
        </div>
      </main>`;
  }

  // Phần kiểm tra cuối bài
  if (L.quiz) {
    const Q = L.quiz;
    if (Q.idx >= Q.list.length) {
      const right = Q.results.filter(Boolean).length;
      if (L.fam) return famDone(L, right);
      return `${backbar('Khách sạn · Học từ mới')}
        <main class="page center">
          <div class="card big">
            <div class="logo">🎉</div>
            <h2>Xong bài! Đúng ${right}/${Q.list.length}</h2>
            <p class="note">Mục trả lời sai sẽ hiện lại ở <b>Quán cà phê</b> (ôn tập) sớm hơn.</p>
            <p class="meta">+${L.queue.length * 5} 🪙 tiền học</p>
            <button class="btn primary" data-go="home">Về thành phố</button>
            <button class="btn" data-go="review">Ôn tập ngay</button>
          </div>
        </main>`;
    }
    const q = Q.list[Q.idx];
    return `${backbar(L.fam ? famOf(L.fam).name : 'Kiểm tra nhanh', L.fam ? 'garden' : 'home')}
      <main class="page">
        <div class="progress"><i style="width:${(Q.idx / Q.list.length) * 100}%"></i></div>
        ${L.fam ? `<div class="count">${Q.idx + 1}/${Q.list.length}</div>` : ''}${questionHtml(q, Q.answered)}
        ${L.fam && Q.answered != null ? feedback(q, q.opts[Q.answered].ok) : ''}
        ${Q.answered != null ? dock(`<button class="btn primary big" data-act="quiz-next">Tiếp ›</button>`) : ''}
      </main>`;
  }

  const id = L.queue[L.idx];
  const it = info(id);
  const prog = `<div class="progress"><i style="width:${(L.idx / L.queue.length) * 100}%"></i></div><div class="count">${L.idx + 1}/${L.queue.length} · ${TYPE_LABEL[it.type]}${L.fam ? ` · ${famOf(L.fam).icon} ${famOf(L.fam).name}` : ITEM_TOPIC[id] ? ` · ${ITEM_TOPIC[id].icon} ${ITEM_TOPIC[id].name}` : ''}</div>`;
  let body = '';
  if (it.type === 'prefix' || it.type === 'suffix') {
    body = `${affixCard(it.data)}${dock(`<button class="btn primary big" data-act="lesson-next">Đã hiểu ›</button>`)}`;
  } else if (it.type === 'root') {
    body = `${rootCard(it.data)}${dock(`<button class="btn primary big" data-act="lesson-next">Đã hiểu ›</button>`)}`;
  } else if (it.type === 'memo') {
    const w = it.data;
    body = `<div class="card big">${wordHead(w)}
        ${L.phase === 'show' ? `<p class="note center">Thử nhớ xem từ này nghĩa là gì, rồi lật thẻ.</p>` : wordDetail(w)}
      </div>
      ${dock(L.phase === 'show' ? `<button class="btn primary big" data-act="reveal">Lật thẻ</button>` : `<button class="btn primary big" data-act="lesson-next">Tiếp ›</button>`)}`;
  } else {
    const w = it.data;
    if (L.phase === 'show') {
      if (!L.guess) {
        const near = (x) => tooClose({ id, vi: w.meaning }, { id: `w:${x.id}`, vi: x.meaning });
        const others = pick(Object.values(WORDS).filter((x) => !near(x)), 3).map((x) => x.meaning);
        L.guess = { opts: shuffle([{ text: w.meaning, ok: true }, ...others.map((t) => ({ text: t, ok: false }))]), answered: null };
      }
      const G = L.guess;
      body = `<div class="card big">${wordHead(w)}
          ${partsHtml(w.parts)}
          <div class="q-label center">🤔 Ghép nghĩa các mảnh lại, ĐOÁN nghĩa thật của từ:</div>
        </div>
        <div class="opts">${G.opts.map((o, i) => {
          let cls = '';
          if (G.answered != null) { if (o.ok) cls = 'ok'; else if (i === G.answered) cls = 'bad'; else cls = 'dim'; }
          return `<button class="opt ${cls}" data-guess="${i}" ${G.answered != null ? 'disabled' : ''}>${esc(o.text)}</button>`;
        }).join('')}</div>
        ${G.answered != null ? dock(`<button class="btn primary big" data-act="reveal">Xem phân tích ›</button>`) : ''}`;
    } else {
      body = `<div class="card big">${wordHead(w)}${partsHtml(w.parts)}${wordDetail(w)}</div>
        ${dock(`<button class="btn primary big" data-act="lesson-next">Tiếp ›</button>`)}`;
    }
  }
  return `${L.fam ? backbar('Vườn từ', 'garden') : backbar('Khách sạn · Học từ mới')}<main class="page">${prog}${body}</main>`;
}

function lessonNext() {
  const L = ctx;
  L.idx++; L.phase = 'show'; L.guess = null;
  if (L.idx >= L.queue.length) {
    L.quiz = L.fam ? famQuiz(L.fam) : { list: shuffle(L.queue).map((id) => makeQuestion(id, 'en2vi')), idx: 0, answered: null, results: [] };
    // ghi nhận đã học: lưu cả lứa vào ôn tập TRƯỚC khi kiểm tra, thoát giữa chừng cũng không mất
    const s = st();
    L.queue.forEach(S.introduce);
    if (!L.fam) { s.lesson = null; s.cursor = CURRICULUM.indexOf(L.queue[L.queue.length - 1]) + 1; }
    s.daily.learned += L.queue.length;
    s.coins += L.queue.length * 5;
    S.save();
  } else {
    if (!L.fam && st().lesson) { st().lesson.idx = L.idx; S.save(); }
  }
  renderTop();
  if (!L.quiz) autoSayCurrent();
}

function autoSayCurrent() {
  if (screen !== 'lesson' || !ctx.queue) return;
  const id = ctx.queue[ctx.idx];
  if (id && id.startsWith('w:')) speakSoon(WORDS[id.slice(2)].word, 300);
}

// ================= Ôn tập (Nhà hàng) =================
const REVIEW_BATCH = 20;
function renderReview() {
  if (!ctx.queue) {
    const ids = shuffle(S.dueSorted().slice(0, REVIEW_BATCH));
    ctx = { queue: ids, idx: 0, answered: null, q: null, right: 0, total: 0, retry: {} };
  }
  const R = ctx;
  if (!R.queue.length || R.idx >= R.queue.length) {
    const rest = S.dueIds().length;
    return `${backbar('Quán cà phê · Ôn tập')}
      <main class="page center"><div class="card big">
        <div class="logo">🍜</div>
        <h2>${R.total ? `${rest ? 'Xong lượt này!' : 'Ôn hết thẻ rồi!'} Đúng ${R.right}/${R.total}` : 'Chưa có thẻ nào đến hạn ôn'}</h2>
        <p class="note">${!R.total ? 'Vào Khách sạn học từ mới, hoặc Khu vui chơi để luyện thêm.'
          : S.reviewLeft() ? `Hôm nay còn <b>${S.reviewLeft()}</b> thẻ nữa là đủ.`
          : rest ? `Đã đủ thẻ ôn hôm nay 🎉 Còn <b>${rest}</b> thẻ đến hạn, ôn tiếp hoặc để mai đều được.` : 'Thẻ sai đã được hẹn ôn lại sớm hơn.'}</p>
        ${rest ? `<button class="btn ${S.reviewLeft() ? 'primary' : ''}" data-go="review">Ôn tiếp</button>` : ''}
        <button class="btn ${S.reviewLeft() ? '' : 'primary'}" data-go="home">Về thành phố</button>
        <button class="btn" data-go="games">Chơi mini game</button>
      </div></main>`;
  }
  if (!R.q) { R.q = makeQuestion(R.queue[R.idx]); { const t = R.q.autoSay; if (t) speakSoon(t, 300); } }
  return `${backbar('Quán cà phê · Ôn tập')}
    <main class="page">
      <div class="progress"><i style="width:${(R.idx / R.queue.length) * 100}%"></i></div>
      <div class="count">${R.idx + 1}/${R.queue.length} · ${TYPE_LABEL[info(R.q.id).type]}</div>
      ${questionHtml(R.q, R.answered)}
      ${R.answered != null ? feedback(R.q, R.q.opts[R.answered].ok) + dock(`<button class="btn primary big" data-act="review-next">Tiếp ›</button>`) : ''}
    </main>`;
}

function feedback(q, ok) {
  const it = info(q.id);
  const extra = it.type === 'word' || it.type === 'memo'
    ? `<div><b>${esc(it.en)}</b> ${esc(it.data.ipa)} ${speakBtn(it.en)} = ${esc(it.vi)}</div>${it.data.parts ? partsHtml(it.data.parts) + whyHtml(it.data) : ''}`
    : `<div><b>${esc(it.en)}</b> ${it.type === 'dish' || it.type === 'sight' || it.type === 'taste' || it.type === 'phrase' ? speakBtn(it.en) : ''} = ${esc(it.vi)}</div>${it.type === 'dish' || it.type === 'sight' ? '' : ipaRuby(it.en)}${it.type === 'dish' ? `<div class="meta">${esc(it.data.native)}</div>` : ''}${q.kind === 'desc' ? `<div class="example"><div class="en">${esc(it.data.desc[0])} ${speakBtn(it.data.desc[0])}</div></div>${ipaRuby(it.data.desc[0])}` : ''}`;
  return `<div class="card fb ${ok ? 'ok' : 'bad'}"><div class="fb-title">${ok ? '✅ Chính xác!' : '❌ Chưa đúng'}</div>${extra}</div>`;
}

// ================= Khu vui chơi =================
const GAMES = [
  { id: 'build', icon: '🧩', name: 'Ghép mảnh', sub: 'Ghép tiền tố + gốc + hậu tố theo nghĩa', min: 3 },
  { id: 'speed', icon: '⚡', name: 'Đoán nghĩa nhanh', sub: '60 giây, đúng càng nhiều càng giàu', min: 4 },
  { id: 'listen', icon: '🎧', name: 'Nghe chọn từ', sub: 'Nghe giọng Mỹ, chọn đúng từ', min: 4 },
  { id: 'match', icon: '🃏', name: 'Lật thẻ tìm cặp', sub: 'Ghép từ tiếng Anh với nghĩa', min: 3 },
  { id: 'reflex', icon: '🎤', name: 'Phản xạ đặt câu hỏi', sub: `${REFLEX_SECONDS} giây, nghe câu kể rồi xếp thành câu hỏi`, min: 0 },
];

function renderGames() {
  const n = learnedWordIds().length;
  const built = learnedWordIds().filter((id) => !WORDS[id.slice(2)].memorize).length;
  return `${backbar('Khu vui chơi')}
    <main class="page">
      <p class="note">Chơi bằng các từ <b>đã học</b>. Mỗi câu đúng +2 🪙. Từ trả lời sai sẽ được đưa vào danh sách ôn.</p>
      <div class="list">
        ${GAMES.map((g) => {
          const have = g.id === 'build' ? built : n;
          const lock = have < g.min;
          return `<button class="game ${lock ? 'locked' : ''}" ${lock ? `data-soon="Cần học ít nhất ${g.min} từ ${g.id === 'build' ? 'ghép nghĩa ' : ''}để mở game này."` : `data-game="${g.id}"`}>
            <span class="icon">${g.icon}</span><div><b>${g.name}</b><small>${lock ? `🔒 Cần ${g.min} từ` : g.sub}</small></div><span class="chev">›</span></button>`;
        }).join('')}
      </div>
    </main>`;
}

function startGame(id) {
  const words = learnedWordIds();
  if (id === 'build') {
    const pool = words.filter((x) => !WORDS[x.slice(2)].memorize);
    ctx = { game: id, rounds: pick(pool, Math.min(5, pool.length)), idx: 0, chosen: [], score: 0, done: false };
    buildTiles();
  } else if (id === 'speed') {
    ctx = { game: id, end: Date.now() + 60000, score: 0, total: 0, q: null, answered: null };
  } else if (id === 'listen') {
    ctx = { game: id, rounds: pick(words, Math.min(8, words.length)), idx: 0, score: 0, q: null, answered: null };
  } else if (id === 'match') {
    const pref = words.filter((x) => WORDS[x.slice(2)].memorize);
    const set = pick(pref.length >= 6 ? pref : words, Math.min(6, words.length));
    const cards = shuffle(set.flatMap((wid) => [{ wid, text: WORDS[wid.slice(2)].word, en: true }, { wid, text: WORDS[wid.slice(2)].meaning }]));
    ctx = { game: id, cards, open: [], matched: new Set(), moves: 0, lock: false };
  } else if (id === 'reflex') {
    ctx = { game: id, deck: reflexDeck(), idx: 0, end: Date.now() + REFLEX_SECONDS * 1000, score: 0, total: 0, missed: [] };
    reflexTiles();
  }
  screen = 'game'; st().totals.games++; S.save();
  renderTop();
  if (id === 'listen') sayListen();
  if (id === 'reflex') speakSoon(plain(ctx.deck[0]), 250);
}

function buildTiles() {
  const G = ctx;
  const wid = G.rounds[G.idx];
  if (!wid) return;
  const w = WORDS[wid.slice(2)];
  const correct = w.parts.map((p) => p[0]);
  const known = learnedWordIds().map((x) => WORDS[x.slice(2)]).filter((x) => x.parts);
  const allParts = [...new Set(known.flatMap((x) => x.parts.map((p) => p[0])))].filter((p) => !correct.includes(p));
  G.tiles = shuffle([...correct, ...pick(allParts, 3)]);
  G.chosen = []; G.result = null;
}

function renderGame() {
  const G = ctx;
  const title = GAMES.find((g) => g.id === G.game).name;
  const over = (score, total, extra = '', head = `Đúng ${score}/${total}`) => `${backbar(title, 'games')}
    <main class="page center"><div class="card big">
      <div class="logo">🏆</div><h2>${head}</h2>
      <p class="meta">+${score * 2} 🪙</p>${extra}
      <button class="btn primary" data-game="${G.game}">Chơi lại</button>
      <button class="btn" data-go="games">Chọn game khác</button>
    </div></main>`;

  if (G.game === 'build') {
    if (G.idx >= G.rounds.length) return over(G.score, G.rounds.length);
    const w = WORDS[G.rounds[G.idx].slice(2)];
    const built = G.chosen.map((i) => G.tiles[i]);
    return `${backbar(title, 'games')}<main class="page">
      <div class="count">${G.idx + 1}/${G.rounds.length}</div>
      <div class="card q"><div class="q-label">Ghép các mảnh thành từ có nghĩa:</div><div class="q-word vi">${esc(w.meaning)}</div><div class="meta center">Gợi ý nghĩa ghép: "${esc(w.literal)}"</div></div>
      <div class="slot">${built.length ? built.map((p) => `<span class="tile in">${esc(p)}</span>`).join('') : '<span class="ph">Chạm vào các mảnh bên dưới</span>'}</div>
      ${G.result ? `<div class="card fb ${G.result === 'ok' ? 'ok' : 'bad'}"><div class="fb-title">${G.result === 'ok' ? '✅ Chuẩn!' : '❌ Đáp án đúng:'}</div>
          <div><b>${esc(w.word)}</b> ${esc(w.ipa)} ${speakBtn(w.word)}</div>${partsHtml(w.parts)}${whyHtml(w)}</div>
        ${dock(`<button class="btn primary big" data-act="build-next">Tiếp ›</button>`)}`
      : `<div class="tiles">${G.tiles.map((p, i) => `<button class="tile ${G.chosen.includes(i) ? 'used' : ''}" data-tile="${i}" ${G.chosen.includes(i) ? 'disabled' : ''}>${esc(p)}</button>`).join('')}</div>
        ${dock(`<div class="row gap"><button class="btn" data-act="build-clear">Xóa</button><button class="btn primary" data-act="build-check" ${built.length ? '' : 'disabled'}>Kiểm tra</button></div>`)}`}
    </main>`;
  }

  if (G.game === 'speed') {
    const left = Math.max(0, Math.ceil((G.end - Date.now()) / 1000));
    if (left <= 0 && G.answered == null) return over(G.score, G.total);
    if (!G.q) G.q = makeQuestion(pick(learnedWordIds(), 1)[0], 'en2vi');
    return `${backbar(title, 'games')}<main class="page">
      <div class="row"><span class="pill">⏱️ <b id="speedleft">${left}</b>s</span><span class="pill">✅ ${G.score}</span></div>
      ${questionHtml(G.q, G.answered)}
    </main>`;
  }

  if (G.game === 'reflex') return renderReflex(G, title, over);

  if (G.game === 'listen') {
    if (G.idx >= G.rounds.length) return over(G.score, G.rounds.length);
    if (!G.q) G.q = makeQuestion(G.rounds[G.idx], 'listen');
    return `${backbar(title, 'games')}<main class="page">
      <div class="count">${G.idx + 1}/${G.rounds.length}</div>
      ${questionHtml(G.q, G.answered)}
      ${G.answered != null ? feedback(G.q, G.q.opts[G.answered].ok) + dock(`<button class="btn primary big" data-act="listen-next">Tiếp ›</button>`) : ''}
    </main>`;
  }

  if (G.game === 'match') {
    const pairs = G.cards.length / 2;
    if (G.matched.size === pairs) {
      return over(pairs, pairs, `<p class="note">${G.moves} lượt lật${G.moves <= pairs * 1.5 ? ' · Trí nhớ siêu đỉnh!' : ''}</p>`, `Ghép đủ ${pairs} cặp!`);
    }
    return `${backbar(title, 'games')}<main class="page">
      <div class="row"><span class="pill">Cặp: ${G.matched.size}/${pairs}</span><span class="pill">Lượt: ${G.moves}</span></div>
      <div class="grid-cards">${G.cards.map((c, i) => {
        const open = G.open.includes(i) || G.matched.has(c.wid);
        return `<button class="mcard ${open ? 'open' : ''} ${G.matched.has(c.wid) ? 'done' : ''} ${c.en ? 'en' : ''}" data-card="${i}">${open ? esc(c.text) : '❓'}</button>`;
      }).join('')}</div>
    </main>`;
  }
  return '';
}

// ---------- Phản xạ đặt câu hỏi ----------
function reflexTiles() { const G = ctx, r = G.deck[G.idx]; G.tiles = shuffle([...r[2], ...r[3]]); G.chosen = []; G.result = null; }
const reflexLeft = (G) => Math.max(0, Math.ceil((G.end - (G.pausedAt || Date.now())) / 1000));
function renderReflex(G, title, over) {
  const left = reflexLeft(G);
  if (G.finished || (left <= 0 && !G.result)) {
    if (!G.saved) { G.saved = true; G.record = G.score > st().reflex; if (G.record) { st().reflex = G.score; S.save(); } }
    return over(G.score, G.total, `<p class="note">${G.record ? '🏅 Kỷ lục mới!' : `Kỷ lục của bạn: ${st().reflex} câu`}</p>
      ${G.missed.length ? `<div class="left"><div class="q-label">Câu cần nhớ lại</div>${G.missed.map((r) => `<div class="example"><div class="vi">${esc(plain(r))}</div><div class="en">${esc(askOf(r))} ${speakBtn(askOf(r))}</div><p class="meta">${esc(r[4])}</p></div>`).join('')}</div>` : ''}`);
  }
  const r = G.deck[G.idx], built = G.chosen.map((i) => G.tiles[i]);
  return `${backbar(title, 'games')}<main class="page">
    <div class="row"><span class="pill">⏱️ <b id="speedleft">${left}</b>s</span><span class="pill">✅ ${G.score}</span></div>
    <div class="card q"><div class="q-label">${r[0].includes('[') ? 'Đặt câu hỏi cho phần tô xanh' : 'Đổi thành câu hỏi'}</div><div class="q-word vi">${esc(r[0]).replace('[', '<span class="hl ask">').replace(']', '</span>')}</div><div class="center">${speakBtn(plain(r))}</div></div>
    <div class="slot ${G.result || ''}">${built.map((t, k) => `<button class="tile in sm" data-rback="${k}" ${G.result ? 'disabled' : ''}>${esc(t)}</button>`).join('')}${G.result ? '' : r[2].slice(built.length).map(() => '<i class="gap"></i>').join('')}<b>?</b></div>
    ${G.result === 'bad' ? `<div class="card fb bad"><div class="fb-title">❌ Câu đúng</div><div class="example"><div class="en">${esc(askOf(r))} ${speakBtn(askOf(r))}</div>${ipaRuby(askOf(r))}<div class="vi">${esc(r[1])}</div></div><div class="tip">💡 ${esc(r[4])}</div><p class="meta">Đồng hồ đang dừng, cứ đọc từ từ.</p></div>${dock('<button class="btn primary big" data-act="reflex-next">Tiếp ›</button>')}`
      : G.result === 'ok' ? `<div class="card fb ok"><div class="fb-title">✅ ${esc(askOf(r))}</div><div class="vi">${esc(r[1])}</div></div>`
      : `<div class="tiles">${G.tiles.map((t, i) => `<button class="tile sm ${G.chosen.includes(i) ? 'used' : ''}" data-rtile="${i}" ${G.chosen.includes(i) ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div><p class="meta center">Có 2 mảnh gài bẫy. Chạm mảnh đã xếp để trả lại.</p>`}
  </main>`;
}
function reflexPick(i) {
  const G = ctx, r = G.deck[G.idx];
  if (G.result || G.finished || reflexLeft(G) <= 0) return;
  G.chosen.push(i);
  if (G.chosen.length < r[2].length) { render(); return; }
  const ok = G.chosen.map((k) => G.tiles[k]).join('|') === r[2].join('|');
  G.total++; G.result = ok ? 'ok' : 'bad'; G.pausedAt = Date.now();
  if (ok) { G.score++; gameReward(true); } else G.missed.push(r);
  renderAnswer(); speak(askOf(r));
  if (ok) setTimeout(() => { if (screen === 'game' && ctx === G) reflexNext(); }, 1300);
}
function reflexNext() {
  const G = ctx;
  if (!G.result) return;
  G.end += Date.now() - G.pausedAt; G.pausedAt = null;
  G.idx++;
  if (G.idx >= G.deck.length) { G.finished = true; G.result = null; renderTop(); return; }
  reflexTiles(); renderTop();
  if (reflexLeft(G) > 0) speakSoon(plain(G.deck[G.idx]), 200);
}

function sayListen() { const t = ctx.q && ctx.q.autoSay; if (t) speakSoon(t, 350); }

function gameReward(ok, wid) {
  if (ok) addCoins(2); else if (wid) { S.slip(wid); S.save(); }
}

setInterval(() => {
  if (screen === 'game' && ctx.game === 'speed') {
    const el = document.getElementById('speedleft');
    const left = Math.max(0, Math.ceil((ctx.end - Date.now()) / 1000));
    if (el) el.textContent = left;
    if (left <= 0 && ctx.answered == null && !ctx.finished) { ctx.finished = true; render(); }
  }
  if (screen === 'game' && ctx.game === 'reflex' && !ctx.finished && !ctx.result) {
    const el = document.getElementById('speedleft'), left = reflexLeft(ctx);
    if (el) el.textContent = left;
    if (left <= 0) { ctx.finished = true; renderTop(); }
  }
}, 250);

// ================= Chợ =================
function session() { return Math.floor(Date.now() / (4 * 3600 * 1000)); }
function rand(seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
function cityFactor(g, city) { return g.cheap.includes(city) ? 0.6 : g.dear.includes(city) ? 1.45 : 1.0; }
function priceOf(g) { const c = st().city; return Math.max(1, Math.round(g.base * cityFactor(g, c) * (0.8 + 0.4 * rand(`${g.id}:${c}:${session()}`)))); }
function nextSessionIn() { const ms = (session() + 1) * 4 * 3600 * 1000 - Date.now(); const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000); return `${h} giờ ${m} phút`; }

function renderMarket() {
  const s = st();
  const canHaggle = learnedWordIds().length >= 4;
  const seen = (g) => !g.later || g.cheap.some((c) => s.visited.includes(c)) || (s.bag[g.id] && s.bag[g.id].qty);
  const rows = GOODS.filter(seen).map((g) => {
    const p = priceOf(g), own = s.bag[g.id] || { qty: 0, cost: 0 };
    const ratio = p / g.base; const local = g.cheap.includes(s.city);
    const tag = ratio < 0.85 ? '<span class="tag good">Rẻ</span>' : ratio > 1.15 ? '<span class="tag hot">Đắt</span>' : '<span class="tag">Bình thường</span>';
    const sellP = unitPrice(p, 'sell');
    const pl = own.qty ? (sellP - own.cost) * own.qty : 0;
    return `<div class="card good">
      <div class="row"><div class="gname"><span class="icon">${g.icon}</span><div><b>${g.name}</b><small>${g.en} ${speakBtn(g.en)}</small>${local ? '<span class="tag good">Đặc sản nơi này</span>' : ''}</div></div><div class="price"><b>${p} 🪙</b>${tag}</div></div>
      <div class="row meta"><span>Trong kho: <b>${own.qty}</b>${own.qty ? ` · giá vốn ${Math.round(own.cost)}` : ''}</span>${own.qty ? `<span class="${pl >= 0 ? 'up' : 'down'}">${pl >= 0 ? 'Lời' : 'Lỗ'} ${fmt(Math.abs(pl))} nếu bán</span>` : ''}</div>
      <div class="row gap"><button class="btn small" data-trade="buy:${g.id}">Mua</button><button class="btn small" data-trade="sell:${g.id}" ${own.qty ? '' : 'disabled'}>Bán</button></div>
    </div>`;
  }).join('');
  return `${header()}${backbar('Chợ ' + CITIES.find((c) => c.id === s.city).name)}
    <main class="page">
      <div class="card hint">🕓 Giá đổi mỗi phiên chợ (4 tiếng). Phiên sau: <b>${nextSessionIn()}</b>. Mua <b>đặc sản</b> nơi này giá rẻ, bay sang nước khác bán giá <b>Đắt</b> để lời to. Chợ mua lại bằng 80% giá niêm yết, nên bán ngay tại chỗ sẽ lỗ.<br>
      ${canHaggle ? '🗣️ Mỗi lần mua/bán được <b>mặc cả bằng tiếng Anh</b>: trả lời đúng thì giá tốt hơn 10%. Trả lời sai hoặc bỏ ngang thì món đó hết mặc cả tới phiên sau.' : '🗣️ Học đủ 4 từ để mở tính năng mặc cả bằng tiếng Anh.'}</div>
      ${rows}
      <p class="meta center">Tổng lời từ buôn bán: <b>${fmt(s.totals.profit)} 🪙</b></p>
    </main>
    ${sheet ? sheetHtml() : ''}`;
}

// Mặc cả hụt (sai hoặc bỏ ngang) thì món đó hết lượt mặc cả trong phiên này
function haggleKeys() {
  const s = st();
  if (!s.noHaggle || s.noHaggle.session !== session()) s.noHaggle = { session: session(), keys: [] };
  return s.noHaggle.keys;
}
const haggleKey = (T) => `${st().city}:${T.side}:${T.good}`;
const canHaggleNow = (T) => learnedWordIds().length >= 4 && !haggleKeys().includes(haggleKey(T));

function sheetHtml() {
  const T = sheet; const g = GOODS.find((x) => x.id === T.good);
  const s = st(); const p = priceOf(g);
  const unit = unitPrice(p, T.side);
  const max = T.side === 'buy' ? Math.floor(s.coins / unit) : (s.bag[g.id]?.qty || 0);
  let inner = '';
  if (T.phase === 'qty') {
    inner = `<h3>${T.side === 'buy' ? 'Mua' : 'Bán'} ${g.icon} ${g.name}</h3>
      <p class="meta">Giá: ${unit} 🪙 / đơn vị · Tối đa: ${max}</p>
      <div class="stepper"><button class="btn" data-qty="-5">−5</button><button class="btn" data-qty="-1">−1</button><b>${T.qty}</b><button class="btn" data-qty="1">+1</button><button class="btn" data-qty="5">+5</button></div>
      <p class="center">Thành tiền: <b>${fmt(unit * T.qty)} 🪙</b></p>
      <button class="btn primary big" data-act="trade-go" ${T.qty > 0 && T.qty <= max ? '' : 'disabled'}>${canHaggleNow(T) ? 'Mặc cả bằng tiếng Anh ›' : 'Chốt giao dịch'}</button>
      ${learnedWordIds().length >= 4 && !canHaggleNow(T) ? '<p class="meta center">Món này đã mặc cả hụt. Phiên chợ sau mặc cả lại được.</p>' : ''}
      <button class="btn" data-act="sheet-close">Thôi</button>`;
  } else if (T.phase === 'haggle') {
    inner = `<h3>🗣️ Mặc cả</h3><p class="meta">Người bán nói một từ. Trả lời đúng để được giá tốt hơn 10%!</p>
      ${questionHtml(T.q, T.answered)}
      ${T.answered != null ? dock(`<button class="btn primary big" data-act="trade-done">Chốt giao dịch ›</button>`) : ''}`;
  }
  return `<div class="sheet-bg" data-act="sheet-close"></div><div class="sheet">${inner}</div>`;
}

function doTrade(bonus) {
  const T = sheet, s = st(), g = GOODS.find((x) => x.id === T.good);
  const p = priceOf(g);
  const own = s.bag[g.id] || (s.bag[g.id] = { qty: 0, cost: 0 });
  if (T.side === 'buy') {
    const unit = unitPrice(p, 'buy', bonus);
    const cost = unit * T.qty;
    if (cost > s.coins) { toast('Không đủ xu'); return; }
    s.coins -= cost;
    own.cost = (own.cost * own.qty + cost) / (own.qty + T.qty);
    own.qty += T.qty;
    toast(`Đã mua ${T.qty} ${g.name} giá ${unit} 🪙${bonus ? ' (mặc cả thành công!)' : ''}`);
  } else {
    const unit = unitPrice(p, 'sell', bonus);
    const q = Math.min(T.qty, own.qty);
    s.coins += unit * q;
    const profit = (unit - own.cost) * q;
    s.totals.profit += profit;
    own.qty -= q; if (!own.qty) own.cost = 0;
    toast(`Bán ${q} ${g.name}: ${profit >= 0 ? 'lời' : 'lỗ'} ${fmt(Math.abs(profit))} 🪙${bonus ? ' (mặc cả thành công!)' : ''}`);
  }
  S.save(); sheet = null; render();
}

// ================= Sân bay =================
function renderAirport() {
  const s = st();
  const solid = S.solidCount('w:');
  return `${header()}${backbar('Sân bay')}
    <main class="page">
      <p class="note">Muốn bay sang thành phố mới cần <b>đủ xu mua vé</b> và <b>đủ số từ nhớ chắc</b> (ôn đúng ít nhất 2 lần). Bạn đang có <b>${solid}</b> từ nhớ chắc.</p>
      <div class="route">
      ${ROUTE.map((id) => CITIES.find((c) => c.id === id)).map((c, i) => {
        const here = s.city === c.id, been = s.visited.includes(c.id);
        let action = '';
        if (here) action = '<span class="tag good">Bạn đang ở đây</span>';
        else if (been) action = `<button class="btn small" data-fly="${c.id}">Bay tới (miễn phí)</button>`;
        else if (!c.ready) action = `<span class="tag">🛠️ Nội dung đang soạn</span>`;
        else {
          const ok = s.coins >= c.ticket && solid >= c.needWords;
          action = `<button class="btn small primary" data-fly="${c.id}" ${ok ? '' : 'disabled'}>Mua vé ${fmt(c.ticket)} 🪙</button>`;
        }
        return `<div class="card city ${here ? 'here' : ''}">
          <div class="row"><div class="gname"><span class="icon">${c.flag}</span><div><b>${c.name}</b><small>${c.country}</small></div></div>${action}</div>
          <div class="meta">${esc(c.blurb)}</div>
          ${i > 0 ? `<div class="meta">Vé: ${fmt(c.ticket)} 🪙 · Cần ${c.needWords} từ nhớ chắc ${solid >= c.needWords ? '✅' : `(còn ${c.needWords - solid})`}</div>` : ''}
        </div>`;
      }).join('<div class="dash">✈︎</div>')}
      </div>
    </main>`;
}

// ================= Sổ từ =================
const PER_DAY = 10; // nhịp học 10 mục mới mỗi ngày
// Lộ trình: còn bao nhiêu từ, học tới khi nào thì hết
function routeCard() {
  const s = st(), left = CURRICULUM.filter((id) => !s.items[id]).length;
  const words = CURRICULUM.filter((id) => id.startsWith('w:'));
  const rows = ROUTE.map((c) => {
    const city = CITIES.find((x) => x.id === c), ids = words.filter((id) => ITEM_CITY[id] === c), got = ids.filter((id) => s.items[id]).length;
    const topics = TOPICS.filter((t) => t.city === c).map((t) => t.name).join(', ');
    return `<div class="road"><div class="row"><span>${city.flag} <b>${city.name}</b>${topics ? ` <small>${esc(topics)}</small>` : ''}</span><span>${got}/${ids.length} từ</span></div><div class="progress"><i style="width:${(got / ids.length) * 100}%"></i></div></div>`;
  }).join('');
  return `<details class="card roadmap"><summary><b>🗺️ Lộ trình từ vựng</b><span class="meta">${words.filter((id) => s.items[id]).length}/${words.length} từ · ${left ? `còn khoảng ${Math.ceil(left / PER_DAY)} ngày` : 'đã học hết'}</span></summary>
    ${rows}<p class="meta">Tính theo nhịp ${PER_DAY} mục mới mỗi ngày, gồm cả tiền tố, hậu tố và gốc từ.</p></details>`;
}

function renderDict() {
  const s = st();
  const ids = CURRICULUM.filter((id) => s.items[id]);
  const groups = ['prefix', 'suffix', 'root', 'word', 'memo'];
  const dots = (box) => '●'.repeat(Math.min(box, 5)) + '○'.repeat(Math.max(0, 5 - box));
  const html = groups.map((t) => {
    const list = ids.map(info).filter((x) => x.type === t);
    if (!list.length) return '';
    return `<h3 class="section-title">${TYPE_LABEL[t]} <small>${list.length}</small></h3>
      <div class="list">${list.map((x) => `<button class="dict" data-detail="${x.id}"><b>${esc(x.en)}</b><span>${esc(x.vi)}</span><i title="Độ nhớ">${dots(s.items[x.id].box)}</i></button>`).join('')}</div>`;
  }).join('');
  return `${header()}<main class="page">
    <h2>📖 Sổ từ</h2>
    <p class="meta">Đã học ${ids.length}/${CURRICULUM.length} mục · ${S.solidCount('w:')} từ nhớ chắc. Chấm tròn = độ nhớ.</p>
    ${routeCard()}
    ${html || '<div class="card center"><p class="note">Chưa học mục nào. Vào Khách sạn để bắt đầu!</p></div>'}
  </main>
  ${sheet ? `<div class="sheet-bg" data-act="sheet-close"></div><div class="sheet tall">${detailHtml(sheet.id)}<button class="btn" data-act="sheet-close">Đóng</button></div>` : ''}
  ${tabbar()}`;
}

function detailHtml(id) {
  const it = info(id);
  if (it.type === 'prefix' || it.type === 'suffix') return affixCard(it.data);
  if (it.type === 'root') return rootCard(it.data);
  const w = it.data;
  return `<div class="card big">${wordHead(w)}${w.parts ? partsHtml(w.parts) : ''}${wordDetail(w)}</div>`;
}

// ================= Hồ sơ =================
function renderProfile() {
  const s = st();
  return `${header()}<main class="page">
    <h2>👤 ${esc(s.name)}</h2>
    <div class="stats">
      <div class="card"><b>${Object.keys(s.items).length}</b><small>mục đã học</small></div>
      <div class="card"><b>${S.solidCount('w:')}</b><small>từ nhớ chắc</small></div>
      <div class="card"><b>${s.streak.count}</b><small>ngày liên tiếp</small></div>
      <div class="card"><b>${fmt(s.totals.profit)}</b><small>xu lời buôn bán</small></div>
      <div class="card"><b>${Object.keys(s.biz).length}</b><small>cơ sở kinh doanh</small></div>
      <div class="card"><b>${s.souvenirs.length}/${allSouvenirs().length}</b><small>quà sưu tập</small></div>
      <div class="card"><b>${s.freezes}</b><small>vé nghỉ phép 🧊</small></div>
      <div class="card"><b>${s.hints}</b><small>lượt gợi ý 💡</small></div>
    </div>
    <div class="card">
      <h3>🔊 Thử giọng đọc</h3>
      <p class="meta">Phát âm mẫu dùng giọng Mỹ có sẵn trong iPhone. Nếu không nghe thấy tiếng: tắt chế độ im lặng (gạt nút bên hông máy).</p>
      <button class="btn" data-say="Welcome to Bangkok. Your reservation is confirmed.">Nghe thử</button>
    </div>
    <div class="card">
      <h3>💾 Sao lưu tiến độ</h3>
      <p class="meta">Tiến độ lưu trên máy này. Muốn chuyển sang máy khác: bấm <b>Lưu tệp sao lưu</b> rồi chọn <b>Lưu vào Tệp</b> hoặc gửi cho chính mình, sau đó ở máy mới bấm <b>Khôi phục</b>.</p>
      <div class="row gap"><button class="btn" data-act="backup">Lưu tệp sao lưu</button><button class="btn" data-act="import">Khôi phục</button></div>
      <button class="link-btn" data-act="export">Không lưu được tệp? Chép mã thay thế</button>
      ${ctx.code ? `<textarea class="code" readonly>${ctx.code}</textarea>` : ''}
      ${ctx.importing ? importHtml() : ''}
    </div>
    <div class="card">
      <h3>📲 Cài lên màn hình chính</h3>
      <ol class="meta"><li>Mở link app bằng <b>Safari</b>.</li><li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên).</li><li>Kéo xuống chọn <b>Thêm vào MH chính</b> → <b>Thêm</b>.</li></ol>
      <p class="meta">Gửi link cho người khác: mỗi máy là một hành trình riêng.</p>
    </div>
    <div class="card">
      <h3>⚠️ Chơi lại từ đầu</h3>
      <button class="btn danger" data-act="reset">Xóa toàn bộ tiến độ</button>
    </div>
    <p class="meta center">Phiên bản 1.13 · ${ROUTE.length} thành phố</p>
  </main>${tabbar()}`;
}


// ================= Ảnh từ Wikipedia / Wikimedia Commons =================
const IMG_KEY = 'english-trader-img-v1';
let imgCache = {};
const noImage = new Set(); // không có ảnh: chỉ nhớ trong lần mở app này, lần sau thử lại
try { imgCache = JSON.parse(localStorage.getItem(IMG_KEY)) || {}; } catch { imgCache = {}; }

async function wikiImage(q) {
  if (imgCache[q]) return imgCache[q];
  if (noImage.has(q)) return null;
  const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&prop=pageimages&piprop=thumbnail%7Cname&pithumbsize=800&gsrsearch=' + encodeURIComponent(q);
  try {
    const res = await fetch(url);
    const data = await res.json();
    const page = data.query && Object.values(data.query.pages)[0];
    const val = page && page.thumbnail ? { src: page.thumbnail.source, file: page.pageimage, title: page.title } : null;
    if (!val) { noImage.add(q); return null; }
    imgCache[q] = val;
    localStorage.setItem(IMG_KEY, JSON.stringify(imgCache));
    return val;
  } catch { return null; } // mất mạng: giữ biểu tượng emoji
}

function photoBox(q, icon) {
  return `<div class="photo" data-wiki="${esc(q)}"><span class="ph-icon">${icon}</span></div>`;
}

function fillPhotos() {
  document.querySelectorAll('.photo[data-wiki]:not([data-done])').forEach(async (el) => {
    el.dataset.done = '1';
    const img = await wikiImage(el.dataset.wiki);
    if (!img || !el.isConnected) return;
    const alt = el.parentElement.querySelector('.if-no-photo'); if (alt) alt.remove(); // có ảnh thì không cần gợi ý chữ
    el.innerHTML = `<img src="${esc(img.src)}" alt="${esc(img.title)}" loading="lazy">
      <a class="credit" href="https://en.wikipedia.org/wiki/File:${encodeURIComponent(img.file || '')}" target="_blank" rel="noopener">Ảnh: Wikimedia Commons ↗</a>`;
  });
}

const cityOf = () => CITIES.find((c) => c.id === st().city);

// ================= Ngắm cảnh =================
function renderSights() {
  const c = cityOf();
  const list = SIGHTS[c.id] || [];
  return `${header()}${backbar('Ngắm cảnh ' + c.name)}
    <main class="page">
      <button class="btn primary big" data-act="tprac-sights">🎯 Luyện tập: đoán địa danh & ghép câu</button>
      <p class="note">Những nơi nên ghé ở ${c.flag} ${c.name}. Bấm 🔊 để nghe câu tiếng Anh hay dùng ở đó.</p>
      ${list.map((x) => `
        <div class="card sight">
          ${photoBox(x.q, x.icon)}
          <div class="sight-body">
            <h3>${esc(x.en)} ${speakBtn(x.en)}</h3>
            <div class="meta"><b>${esc(x.vi)}</b></div>
            <p class="note">${esc(x.about)}</p>
            <div class="example"><div class="en">${esc(x.say[0])} ${speakBtn(x.say[0])}</div><div class="vi">${esc(x.say[1])}</div></div>
          </div>
        </div>`).join('')}
      <p class="meta center">Ảnh lấy từ Wikipedia / Wikimedia Commons (giấy phép tự do). Bấm "Ảnh" để xem tác giả.</p>
    </main>`;
}

// ================= Nhà hàng: món ăn & gọi món =================
function renderFood() {
  const c = cityOf();
  const tab = ctx.tab || 'menu';
  const list = DISHES[c.id] || [];
  const tabs = `<div class="seg"><button class="${tab === 'menu' ? 'on' : ''}" data-tab="menu">🍽️ Món đặc sản</button><button class="${tab === 'ask' ? 'on' : ''}" data-tab="ask">🗣️ Gọi món theo khẩu vị</button></div>`;
  let body = '';
  if (tab === 'menu') {
    body = `<p class="note">Món nên thử ở ${c.flag} ${c.name}. Bấm vào món để xem cách mô tả và gọi món bằng tiếng Anh.</p>
      <div class="dish-grid">${list.map((d, i) => `
        <button class="dish" data-dish="${i}">${photoBox(d.q, d.icon)}<b>${esc(d.en)}</b><small>${esc(d.native)}</small></button>`).join('')}</div>`;
  } else {
    body = `<div class="card"><h3>👅 Từ chỉ vị & yêu cầu</h3>
        <div class="chips">${TASTE_WORDS.map(([en, ipa, vi]) => `<button class="chip" data-say="${esc(en)}"><b>${esc(en)}</b> <small>${esc(ipa)}</small><span>${esc(vi)}</span></button>`).join('')}</div></div>
      ${REQUESTS.map((g) => `<div class="card"><h3>${esc(g.group)}</h3>
        <div class="phrases">${g.items.map(([en, vi]) => `<div class="example"><div class="en">${esc(en)} ${speakBtn(en)}</div><div class="vi">${esc(vi)}</div></div>`).join('')}</div></div>`).join('')}`;
  }
  return `${header()}${backbar('Nhà hàng ' + c.name)}
    <main class="page"><button class="btn primary big" data-act="tprac-food">🎯 Luyện tập: đoán món, gọi món, ghép câu</button>${tabs}${body}</main>
    ${sheet && sheet.dish != null ? dishSheet(list[sheet.dish]) : ''}`;
}

function dishSheet(d) {
  return `<div class="sheet-bg" data-act="sheet-close"></div><div class="sheet tall">
    ${photoBox(d.q, d.icon)}
    <div><h2>${esc(d.en)} ${speakBtn(d.en)}</h2><div class="meta">${esc(d.native)}</div></div>
    <p class="note">${esc(d.vi)}</p>
    <div class="card"><div class="q-label">📝 Mô tả món bằng tiếng Anh</div>
      <div class="example"><div class="en">${esc(d.desc[0])} ${speakBtn(d.desc[0])}</div><div class="vi">${esc(d.desc[1])}</div></div></div>
    <div class="card"><div class="q-label">🗣️ Gọi món cho hợp khẩu vị</div>
      <div class="example"><div class="en">${esc(d.ask[0])} ${speakBtn(d.ask[0])}</div><div class="vi">${esc(d.ask[1])}</div></div></div>
    <button class="btn" data-tab="ask">Xem thêm câu yêu cầu khẩu vị</button>
    <button class="btn" data-act="sheet-close">Đóng</button>
  </div>`;
}


// ================= Thẻ du lịch: món ăn, địa danh, từ vị giác, câu gọi món =================
const REQ_FLAT = REQUESTS.flatMap((g, gi) => g.items.map((it, ii) => ({ id: `p:${gi}:${ii}`, en: it[0], vi: it[1], group: g.group })));
function travelInfo(id) {
  const [t, a, b] = id.split(':');
  if (t === 'd') { const d = DISHES[a][+b]; return { id, type: 'dish', en: d.en, vi: d.vi, data: d, city: a }; }
  if (t === 's') { const x = SIGHTS[a][+b]; return { id, type: 'sight', en: x.en, vi: x.vi, data: x, city: a }; }
  if (t === 't') { const w = TASTE_WORDS[+a]; return { id, type: 'taste', en: w[0], vi: w[2], ipa: w[1], data: {} }; }
  const p = REQ_FLAT.find((x) => x.id === id); return { id, type: 'phrase', en: p.en, vi: p.vi, data: p };
}
const dishIds = (c) => (DISHES[c] || []).map((_, i) => `d:${c}:${i}`);
const sightIds = (c) => (SIGHTS[c] || []).map((_, i) => `s:${c}:${i}`);
const tasteIds = () => TASTE_WORDS.map((_, i) => `t:${i}`);
const phraseIds = () => REQ_FLAT.map((x) => x.id);
const visitedOf = (fn) => st().visited.flatMap(fn);

function opts4(it, pool, field) {
  const others = pick(pool.filter((x) => x !== it.id).map(travelInfo).filter((x) => x[field] !== it[field]), 3);
  // tên món / địa danh là tên riêng nước ngoài → không ghi IPA để tránh đọc sai
  // nghĩa tiếng Việt cũng không ghi IPA
  const noIpa = field === 'vi' || it.type === 'dish' || it.type === 'sight';
  return shuffle([it, ...others]).map((o) => ({ text: o[field], ok: o.id === it.id, noIpa }));
}

function travelQuestion(id, kind) {
  const it = travelInfo(id);
  if (it.type === 'dish') {
    const pool = visitedOf(dishIds);
    kind = kind || pick(['img', 'desc'], 1)[0];
    if (kind === 'desc') {
      const text = it.data.desc[0], masked = maskName(text, it.en), open = masked === text; // có từ bị che thì chỉ đọc sau khi trả lời
      return { id, kind, prompt: `<div class="q-label">Món nào được mô tả thế này?</div><div class="q-word vi en-s">"${esc(masked)}"</div>${open ? speakBtn(text) : ''}`, opts: opts4(it, pool, 'en'), autoSay: open ? text : null };
    }
    return { id, kind, prompt: `${photoBox(it.data.q, '🍽️')}<div class="q-label">Món này tên tiếng Anh là gì?</div>${imgCache[it.data.q] ? '' : `<div class="meta if-no-photo">${esc(it.vi)}</div>`}`, opts: opts4(it, pool, 'en') };
  }
  if (it.type === 'sight') {
    const pool = visitedOf(sightIds);
    return { id, kind: 'img', prompt: `${photoBox(it.data.q, '📍')}<div class="q-label">Đây là địa danh nào?</div><div class="meta">${esc(it.data.about)}</div>`, opts: opts4(it, pool, 'en') };
  }
  if (it.type === 'taste') {
    kind = kind || pick(canSpeak() ? ['en2vi', 'vi2en', 'listen'] : ['en2vi', 'vi2en'], 1)[0];
    const pool = tasteIds();
    if (kind === 'vi2en') return { id, kind, prompt: `<div class="q-label">Muốn nói "<b>${esc(it.vi)}</b>" thì dùng từ nào?</div>`, opts: opts4(it, pool, 'en') };
    if (kind === 'listen') return { id, kind, prompt: `<div class="q-label">Nghe và chọn nghĩa đúng</div><div class="listen-big">${speakBtn(it.en, '🔊 Nghe lại')}</div>`, opts: opts4(it, pool, 'vi'), autoSay: it.en };
    return { id, kind: 'en2vi', prompt: `<div class="q-label">Từ này nghĩa là?</div><div class="q-word">${esc(it.en)}</div><div class="ipa">${esc(it.ipa)} ${speakBtn(it.en)}</div>`, opts: opts4(it, pool, 'vi') };
  }
  // phrase
  kind = kind || pick(canSpeak() ? ['situation', 'listen'] : ['situation'], 1)[0];
  const pool = phraseIds();
  if (kind === 'listen') return { id, kind, prompt: `<div class="q-label">Người phục vụ / khách nói gì? Nghe và chọn nghĩa</div><div class="listen-big">${speakBtn(it.en, '🔊 Nghe lại')}</div>`, opts: opts4(it, pool, 'vi'), autoSay: it.en };
  if (kind === 'arrange') return { id, kind, arrange: it.en.split(' '), prompt: `<div class="q-label">Ghép các từ thành câu tiếng Anh:</div><div class="q-word vi">${esc(it.vi)}</div>` };
  return { id, kind: 'situation', prompt: `<div class="q-label">🍽️ Tình huống: bạn muốn nói</div><div class="q-word vi">"${esc(it.vi)}"</div><div class="q-label">Câu tiếng Anh nào đúng?</div>`, opts: opts4(it, pool, 'en') };
}

// Câu ghép từ địa danh: dùng câu mẫu ở mỗi địa danh
function sightArrange(id) {
  const it = travelInfo(id);
  return { id, kind: 'arrange', arrange: it.data.say[0].split(' '), prompt: `<div class="q-label">Ghép câu bạn sẽ nói ở <b>${esc(it.en)}</b>:</div><div class="q-word vi">${esc(it.data.say[1])}</div>`, sayAfter: it.data.say[0] };
}

function startTravelPractice(kind) {
  const c = st().city;
  let list = [];
  if (kind === 'food') {
    const dishes = shuffle(dishIds(c)).map((id) => travelQuestion(id));
    const tastes = pick(tasteIds(), 4).map((id) => travelQuestion(id));
    const phr = pick(phraseIds(), 5);
    const phrases = phr.map((id, i) => travelQuestion(id, i < 2 ? 'arrange' : undefined));
    list = [...dishes.slice(0, 3), ...tastes.slice(0, 2), phrases[2], phrases[0], ...dishes.slice(3), ...tastes.slice(2), phrases[3], phrases[1], phrases[4]];
  } else {
    const ids = shuffle(sightIds(c));
    list = [...ids.map((id) => travelQuestion(id)), ...pick(ids, 3).map(sightArrange)];
  }
  ctx = { tp: kind, list, idx: 0, answered: null, chosen: [], right: 0, from: kind === 'food' ? 'food' : 'sights' };
  prepArrange();
  screen = 'tprac'; window.scrollTo(0, 0); render(); sayCurrentTP();
}

function prepArrange() {
  const q = ctx.list[ctx.idx];
  if (q && q.kind === 'arrange') { ctx.tiles = shuffle(q.arrange); ctx.chosen = []; ctx.result = null; }
}
function sayCurrentTP() { const q = ctx.list && ctx.list[ctx.idx]; const t = q && q.autoSay; if (t) speakSoon(t, 350); }

function recordTravel(id, ok) {
  S.practice(id, ok);
  if (ok) { ctx.right++; st().coins += 3; }
  S.save();
}

function renderTravelPractice() {
  const T = ctx;
  const title = T.tp === 'food' ? 'Luyện tập · Nhà hàng' : 'Luyện tập · Ngắm cảnh';
  if (T.idx >= T.list.length) {
    return `${backbar(title, T.from)}<main class="page center"><div class="card big">
      <div class="logo">🏆</div><h2>Đúng ${T.right}/${T.list.length}</h2>
      <p class="meta">+${T.right * 3} 🪙</p>
      <p class="note">Muốn nhớ lâu thì vài hôm quay lại đây luyện một lượt. Quán cà phê chỉ ôn từ vựng${T.tp === 'food' ? ', gồm cả từ chỉ vị giác vừa luyện' : ''}.</p>
      <button class="btn primary" data-act="tprac-${T.tp === 'food' ? 'food' : 'sights'}">Luyện lượt mới</button>
      <button class="btn" data-go="${T.from}">Quay lại</button>
    </div></main>`;
  }
  const q = T.list[T.idx];
  const prog = `<div class="progress"><i style="width:${(T.idx / T.list.length) * 100}%"></i></div><div class="count">${T.idx + 1}/${T.list.length} · ${TYPE_LABEL[info(q.id).type]}</div>`;
  if (q.kind === 'arrange') {
    const built = T.chosen.map((i) => T.tiles[i]);
    const answer = q.arrange.join(' ');
    return `${backbar(title, T.from)}<main class="page">${prog}
      <div class="card q">${q.prompt}</div>
      <div class="slot">${built.length ? built.map((p) => `<span class="tile in sm">${esc(p)}</span>`).join('') : '<span class="ph">Chạm các từ bên dưới theo đúng thứ tự</span>'}</div>
      ${T.result ? `<div class="card fb ${T.result === 'ok' ? 'ok' : 'bad'}"><div class="fb-title">${T.result === 'ok' ? '✅ Chuẩn!' : '❌ Câu đúng là:'}</div>
          <div class="example"><div class="en">${esc(answer)} ${speakBtn(answer)}</div>${ipaRuby(answer)}</div></div>
        ${dock(`<button class="btn primary big" data-act="tp-next">Tiếp ›</button>`)}`
      : `<div class="tiles">${T.tiles.map((p, i) => `<button class="tile sm ${T.chosen.includes(i) ? 'used' : ''}" data-tile="${i}" ${T.chosen.includes(i) ? 'disabled' : ''}>${esc(p)}${wordIpa(p) ? `<small>${esc(wordIpa(p))}</small>` : ''}</button>`).join('')}</div>
        ${dock(`<div class="row gap"><button class="btn" data-act="tp-clear">Xóa</button><button class="btn primary" data-act="tp-check" ${built.length === T.tiles.length ? '' : 'disabled'}>Kiểm tra</button></div>`)}`}
    </main>`;
  }
  return `${backbar(title, T.from)}<main class="page">${prog}
    ${questionHtml(q, T.answered)}
    ${T.answered != null ? feedback(q, q.opts[T.answered].ok) + dock(`<button class="btn primary big" data-act="tp-next">Tiếp ›</button>`) : ''}
  </main>`;
}


// ================= Góc viết: tự đặt câu + sửa lỗi =================
// Kiểm tra chính tả & ngữ pháp bằng LanguageTool (API công khai miễn phí, ~20 lượt/phút)
const LT_URL = 'https://api.languagetool.org/v2/check';
const LT_CAT = { TYPOS: 'Chính tả', GRAMMAR: 'Ngữ pháp', CASING: 'Viết hoa', PUNCTUATION: 'Dấu câu', TYPOGRAPHY: 'Trình bày', CONFUSED_WORDS: 'Dễ nhầm từ', REDUNDANCY: 'Thừa từ', STYLE: 'Văn phong', COLLOCATIONS: 'Kết hợp từ', SEMANTICS: 'Nghĩa', NONSTANDARD_PHRASES: 'Cụm từ', MISC: 'Khác' };
const LT_RULE_VI = {
  MORFOLOGIK_RULE_EN_US: 'Từ này có vẻ viết sai chính tả.',
  EN_CONTRACTION_SPELLING: 'Viết sai chính tả dạng rút gọn (vd: doesn\'t, don\'t, can\'t).',
  UPPERCASE_SENTENCE_START: 'Chữ đầu câu phải viết hoa.',
  I_LOWERCASE: 'Chữ "I" (tôi) luôn viết hoa.',
  EN_A_VS_AN: 'Dùng "a" hay "an" chưa đúng: "an" đứng trước âm nguyên âm (an apple), "a" trước phụ âm (a book).',
  HE_VERB_AGR: 'Động từ chưa hợp với chủ ngữ (he/she/it thì động từ thêm -s).',
  PERS_PRONOUN_AGREEMENT: 'Động từ chưa hợp với chủ ngữ.',
  SINGULAR_AGREEMENT_SENT_START: 'Động từ chưa hợp với chủ ngữ.',
  NON3PRS_VERB: 'Chủ ngữ I/you/we/they thì động từ KHÔNG thêm -s.',
  MD_BASEFORM: 'Sau can/could/will/should… động từ phải ở dạng nguyên mẫu.',
  DT_DT: 'Có hai mạo từ/từ hạn định đứng liền nhau.',
  ENGLISH_WORD_REPEAT_RULE: 'Lặp một từ hai lần liền nhau.',
  WHITESPACE_RULE: 'Thừa khoảng trắng.',
  COMMA_PARENTHESIS_WHITESPACE: 'Khoảng trắng quanh dấu câu chưa đúng.',
  PUNCTUATION_PARAGRAPH_END: 'Cuối câu nên có dấu chấm (.), chấm hỏi (?) hoặc chấm than (!).',
  A_PLURAL: 'Không dùng "a/an" trước danh từ số nhiều.',
  BEEN_PART_AGREEMENT: 'Sau "been" cần động từ dạng V3/V-ed.',
  IT_VBZ: 'Sau "it" động từ thêm -s.',
  DID_BASEFORM: 'Sau "did/didn\'t" động từ ở dạng nguyên mẫu.',
  DOES_X_HAS: 'Sau "does/doesn\'t" dùng "have" chứ không dùng "has".',
  MISSING_VERB_AFTER_WHAT: 'Câu có vẻ thiếu động từ.',
};


const LT_CAT_VI = {
  GRAMMAR: 'Cấu trúc ngữ pháp ở chỗ này chưa đúng, so với gợi ý sửa bên dưới để thấy khác ở đâu.',
  PUNCTUATION: 'Dấu câu đặt chưa đúng.',
  CASING: 'Chữ hoa / thường chưa đúng (đầu câu, tên riêng và chữ "I" phải viết hoa).',
  CONFUSED_WORDS: 'Hai từ dễ nhầm: cách viết hoặc âm gần giống nhưng nghĩa khác nhau.',
  REDUNDANCY: 'Có từ bị thừa hoặc lặp ý.',
  STYLE: 'Câu không sai nhưng chưa tự nhiên.',
  COLLOCATIONS: 'Hai từ này thường không đi với nhau trong tiếng Anh.',
  TYPOGRAPHY: 'Lỗi trình bày (khoảng trắng, dấu nháy…).',
  SEMANTICS: 'Ý nghĩa chỗ này có vẻ không hợp lý.',
};
function whyWrong(m, text) {
  const span = text.slice(m.offset, m.offset + m.length);
  if (VI_MARKS.test(span)) return `Chữ "${span}" đang bị dính dấu tiếng Việt (bàn phím đang bật Telex/VNI). Tiếng Anh không có dấu: chuyển bàn phím sang English (bấm 🌐) rồi gõ lại${m.reps[0] ? ` thành "${m.reps[0]}"` : ''}.`;
  if (m.cat === 'TYPOS' && m.reps[0]) return spellWhy(span, m.reps[0]);
  if (LT_RULE_VI[m.rule]) return LT_RULE_VI[m.rule];
  if (m.cat === 'TYPOS') return 'Từ này có vẻ viết sai chính tả.';
  return LT_CAT_VI[m.cat] || 'Chỗ này chưa đúng, xem gợi ý sửa bên dưới.';
}
function naturalHtml(base) {
  const rw = naturalRewrites(base);
  const topics = topicMatches(base);
  if (!rw.length && !topics.length) return '';
  const seen = new Set(rw.map((r) => r[0].toLowerCase()));
  return `<div class="card natural">
    <div class="fb-title">🗣️ Nói tự nhiên hơn</div>
    ${rw.map(([en, why]) => `<div class="example"><div class="en">${esc(en)} ${speakBtn(en)}</div>${ipaRuby(en)}<div class="vi">💬 ${esc(why)}</div></div>`).join('')}
    ${topics.map((t) => { const list = t.say.filter(([en]) => !seen.has(en.toLowerCase())); return list.length ? `<div class="q-label">Câu mẫu người bản xứ hay nói · chủ đề ${esc(t.name)}</div>${list.map(([en, vi]) => `<div class="example"><div class="en">${esc(en)} ${speakBtn(en)}</div><div class="vi">${esc(vi)}</div></div>`).join('')}` : ''; }).join('')}
    <p class="meta wcredit">Gợi ý lấy từ bộ câu mẫu và quy tắc có sẵn trong app (không dùng AI), nên chỉ có khi câu thuộc các mẫu / chủ đề quen thuộc.</p>
  </div>`;
}

function writeWordPool() {
  return Object.keys(st().items).filter((id) => id.startsWith('w:') || id.startsWith('t:'));
}
function writeTarget(id) {
  const it = info(id);
  const ex = it.data && it.data.ex ? it.data.ex : null;
  return { id, en: it.en, vi: it.vi, ipa: it.data && it.data.ipa ? it.data.ipa : it.ipa, ex };
}
function startWrite(keep = '') {
  const d = st().draft; // câu viết dở lần trước
  if (!keep && d && d.text && st().items[d.id]) {
    ctx = { target: writeTarget(d.id), text: d.text, result: null, loading: false, showEx: false };
    screen = 'write'; window.scrollTo(0, 0); render(); return;
  }
  const pool = writeWordPool();
  const recent = (st().writings || []).slice(0, 5).map((w) => w.id);
  const fresh = pool.filter((id) => !recent.includes(id));
  const id = pool.length ? pick(fresh.length ? fresh : pool, 1)[0] : null;
  ctx = { target: id ? writeTarget(id) : null, text: keep, result: null, loading: false, showEx: false };
  screen = 'write'; window.scrollTo(0, 0); render();
}
// Từ mục tiêu có xuất hiện trong câu không (chấp nhận dạng -s, -ed, -ing…)
function usesWord(text, word) {
  const t = ' ' + text.toLowerCase().replace(/[^a-z' -]/g, ' ') + ' ';
  const w = word.toLowerCase();
  const stem = w.replace(/e$/, '').replace(/y$/, '');
  if (w.includes(' ')) return t.includes(' ' + w + ' ') || t.includes(' ' + stem);
  return t.split(/\s+/).some((x) => x === w || (stem.length >= 3 && x.startsWith(stem) && x.length <= w.length + 4));
}
async function ltCheck(text) {
  const body = new URLSearchParams({ text, language: 'en-US' });
  const r = await fetch(LT_URL, { method: 'POST', body });
  if (r.status === 429) throw new Error('busy');
  if (!r.ok) throw new Error('http ' + r.status);
  const j = await r.json();
  return (j.matches || []).map((m) => {
    const span = text.slice(m.offset, m.offset + m.length);
    let reps = (m.replacements || []).map((x) => x.value);
    // bỏ gợi ý tách từ vô nghĩa (pasport → "pa sport") khi đã có gợi ý liền một từ
    if (!span.includes(' ')) { const solid = reps.filter((x) => !x.includes(' ')); if (solid.length) reps = solid; }
    let cat = m.rule && m.rule.category ? m.rule.category.id : 'MISC';
    const rule = m.rule ? m.rule.id : '';
    if (/typo|spelling|misspell/i.test(m.message) || /TYPO|SPELL|MORFOLOGIK/.test(rule)) cat = 'TYPOS';
    return { offset: m.offset, length: m.length, msg: m.message, rule, cat, reps: reps.slice(0, 3) };
  });
}
function applyAll(text, matches) {
  let out = text;
  [...matches].filter((m) => m.reps.length).sort((a, b) => b.offset - a.offset).forEach((m) => {
    out = out.slice(0, m.offset) + m.reps[0] + out.slice(m.offset + m.length);
  });
  return out;
}
function saveDraft(text) { st().draft = text.trim() && ctx.target ? { id: ctx.target.id, text } : null; S.save(); }
const sameText = (a, b) => a.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === b.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
async function checkWriting() {
  const T = ctx; // đổi từ hoặc rời màn hình lúc đang kiểm tra thì bỏ kết quả này
  const text = (document.getElementById('wtext') || {}).value || '';
  ctx.text = text.trim();
  if (ctx.text.split(/\s+/).length < 3) { toast('Viết ít nhất 3 từ nhé'); return; }
  if (!navigator.onLine) { toast('Cần có mạng để sửa lỗi câu'); return; }
  ctx.loading = true; saveDraft(ctx.text); render();
  try {
    const matches = await ltCheck(T.text);
    if (ctx !== T) return;
    // Sửa hết rồi kiểm lại câu đã sửa (tối đa 2 vòng) để bắt lỗi mới sinh ra, vd "I dosen't" → "I doesn't" → "I don't"
    let fixed = ctx.text;
    if (matches.length) {
      fixed = applyAll(ctx.text, matches);
      for (let round = 0; round < 2; round++) {
        const more = await ltCheck(fixed);
        if (ctx !== T) return;
        if (!more.length) break;
        const next = applyAll(fixed, more);
        if (next === fixed) break;
        fixed = next;
      }
    }
    const used = ctx.target ? usesWord(ctx.text, ctx.target.en) : true;
    const usedFixed = ctx.target ? usesWord(fixed, ctx.target.en) : true;
    ctx.result = { matches, used, usedFixed, checked: ctx.text, fixed: fixed !== ctx.text ? fixed : null };
    const perfect = !matches.length && used;
    const s = st();
    const paid = (s.writings || []).some((w) => w.errors === 0 && w.used && sameText(w.text, ctx.text));
    s.writings = [{ id: ctx.target ? ctx.target.id : '', text: ctx.text, errors: matches.length, used, at: Date.now() }, ...(s.writings || [])].slice(0, 50);
    if (perfect) {
      s.draft = null;
      if (paid) toast('✅ Câu chuẩn! Câu này đã được thưởng rồi, viết câu mới nhé.', 3000);
      else { s.coins += 5; toast('✅ Câu chuẩn! +5 🪙'); }
    }
    S.save();
  } catch (err) {
    if (ctx !== T) return;
    toast(String(err.message) === 'busy' ? 'Máy sửa lỗi đang bận, chờ 1 phút rồi thử lại nhé' : 'Chưa kết nối được máy sửa lỗi, thử lại sau nhé');
  }
  ctx.loading = false; render();
}
function markedText(text, matches) {
  let out = '', pos = 0;
  [...matches].sort((a, b) => a.offset - b.offset).forEach((m, i) => {
    if (m.offset < pos) return;
    out += esc(text.slice(pos, m.offset)) + `<mark class="err">${esc(text.slice(m.offset, m.offset + m.length) || '␣')}<sup>${i + 1}</sup></mark>`;
    pos = m.offset + m.length;
  });
  return out + esc(text.slice(pos));
}
function applyFix(i, rep) {
  const m = ctx.result.matches[i]; const t = ctx.result.checked;
  ctx.text = t.slice(0, m.offset) + rep + t.slice(m.offset + m.length);
  ctx.result = null; render(); checkWriting();
}
function renderWrite() {
  const T = ctx; const tg = T.target;
  if (!tg) return `${header()}${backbar('✍️ Góc viết', 'home')}<main class="page"><div class="card center"><p>Học vài từ ở <b>Khách sạn</b> trước, rồi quay lại đây tự đặt câu nhé.</p><button class="btn primary" data-go="lesson">Đi học từ mới</button></div></main>`;
  const R = T.result;
  const sorted = R ? [...R.matches].sort((a, b) => a.offset - b.offset) : [];
  const resHtml = !R ? '' : `
    <div class="card fb ${!R.matches.length && R.used ? 'ok' : 'bad'}">
      <div class="fb-title">${!R.matches.length ? (R.used ? '✅ Câu chuẩn rồi!' : '✅ Không lỗi chính tả, ngữ pháp') : `✏️ Có ${R.matches.length} chỗ cần sửa`}</div>
      ${!R.used && !R.usedFixed ? `<p class="note">⚠️ Câu chưa dùng từ <b>${esc(tg.en)}</b>. Thử viết lại có từ này nhé.</p>` : ''}
      ${R.matches.length ? `<div class="wtext">${markedText(R.checked, R.matches)}</div>
        ${R.fixed ? `<div class="fixbox"><div class="q-label">💡 Câu gợi ý sau khi sửa hết lỗi:</div><div class="example"><div class="en">${esc(R.fixed)} ${speakBtn(R.fixed)}</div>${ipaRuby(R.fixed)}</div><button class="btn" data-act="w-usefix">Dùng câu này</button></div>` : ''}
        <ol class="errs">${sorted.map((m) => { const i = R.matches.indexOf(m); return `<li><span class="tag">${esc(LT_CAT[m.cat] || 'Khác')}</span>
          <div class="why">❓ <b>Vì sao sai:</b> ${esc(whyWrong(m, R.checked))}</div>
          <div class="meta">${esc(m.msg)}</div>
          ${m.reps.length ? `<div class="reps">Sửa thành: ${m.reps.map((r) => `<button class="chip sm" data-fix="${i}" data-rep="${esc(r)}">${esc(r) || '(bỏ)'}</button>`).join('')}</div>` : ''}</li>`; }).join('')}</ol>` : `<div class="example"><div class="en">${esc(R.checked)} ${speakBtn(R.checked)}</div>${ipaRuby(R.checked)}</div>`}
      <p class="meta wcredit">Sửa lỗi bởi LanguageTool. Máy chỉ bắt lỗi chính tả, ngữ pháp phổ biến; có thể bỏ sót (vd thiếu a/an/the) và chưa chấm được câu có đúng ý hay không.</p>
    </div>${naturalHtml(R.fixed || R.checked)}`;
  const hist = (st().writings || []).slice(0, 5);
  return `${header()}${backbar('✍️ Góc viết', 'home')}<main class="page">
    <div class="card q">
      <div class="q-label">Đặt một câu tiếng Anh có dùng từ</div>
      <div class="q-word">${esc(tg.en)}</div>
      ${tg.ipa ? `<div class="ipa">${esc(tg.ipa)} ${speakBtn(tg.en)}</div>` : `<div class="ipa">${speakBtn(tg.en)}</div>`}
      <div class="meta">${esc(tg.vi)}</div>
      ${tg.ex ? (T.showEx ? `<div class="example"><div class="en">${esc(tg.ex[0])} ${speakBtn(tg.ex[0])}</div><div class="vi">${esc(tg.ex[1])}</div></div>` : `<button class="link-btn" data-act="w-ex">Xem câu mẫu</button>`) : ''}
    </div>
    <textarea id="wtext" class="code wbox" rows="3" placeholder="Ví dụ: I want to ..." autocapitalize="sentences" spellcheck="false" ${T.loading ? 'readonly' : ''}>${esc(T.text)}</textarea>
    <div class="row gap"><button class="btn" data-act="w-new">Đổi từ khác</button><button class="btn primary" data-act="w-check" ${T.loading ? 'disabled' : ''}>${T.loading ? 'Đang kiểm tra…' : 'Kiểm tra câu'}</button></div>
    ${resHtml}
    ${hist.length ? `<h3 class="sec">Câu đã viết gần đây</h3><div class="card">${hist.map((w) => `<div class="hist">${w.errors === 0 && w.used ? '✅' : '✏️'} ${esc(w.text)}</div>`).join('')}</div>` : ''}
    <p class="note">Mẹo: câu chuẩn (đúng ngữ pháp + có dùng từ) được +5 🪙 (mỗi câu một lần). Câu bạn viết được gửi tới máy chủ LanguageTool để kiểm tra.</p>
  </main>`;
}

// ================= Tập nói (Hải quan) =================
// Mỗi mục: { en, vi, id: thẻ từ vựng (nếu có), recall: chỉ cho nghĩa tiếng Việt, tự nói tiếng Anh }
const SPEAK_BATCH = 6;
const SPEAK_COINS = 3;

function speakPool() { return learnedWordIds().filter((id) => WORDS[id.slice(2)].ex); }
// Lâu chưa nói thì tới trước. Lần đầu nhìn câu đọc to, đạt rồi thì lần sau tự nói từ nghĩa tiếng Việt.
function speakList() {
  const log = st().speak;
  return shuffle(speakPool()).sort((a, b) => (log[a]?.last || 0) - (log[b]?.last || 0)).slice(0, SPEAK_BATCH)
    .map((id) => { const w = WORDS[id.slice(2)]; return { id, en: w.ex[0], vi: w.ex[1], recall: !!log[id]?.ok }; });
}
function startSpeak(list, title, from) {
  stopListen();
  ctx = { sp: true, list, title, from, idx: 0, res: null, live: '', on: false, note: '', silent: 0, coins: 0, results: [] };
  screen = 'speak'; sheet = null;
}

function heardWords(words) {
  return `<div class="ruby said">${words.map((w) => `<span class="rw ${w.name ? 'skip' : w.ok ? 'ok' : 'bad'}"><b>${esc(w.text)}</b><small>${w.name ? 'tên riêng' : w.ok ? '✓' : w.heard ? `nghe ra: ${esc(w.heard)}` : 'thiếu'}</small></span>`).join('')}</div>`;
}
function missTips(words) {
  const miss = words.filter((w) => !w.ok).sort((a, b) => b.target - a.target || b.word.length - a.word.length).filter((w, i, a) => a.findIndex((x) => x.word === w.word) === i).slice(0, 2);
  return miss.map((w) => {
    const ipa = wordIpa(w.word), tips = w.tail ? [`Máy nghe thiếu âm cuối: "${w.heard}" thay vì "${w.word}".`] : [];
    tips.push(...soundTips(ipa));
    return `<div class="tip"><div class="ipa"><b>${esc(w.word)}</b> ${esc(ipa)} ${speakBtn(w.word)}</div>${tips.slice(0, 2).map((t) => `<div>👄 ${esc(t)}</div>`).join('')}</div>`;
  }).join('');
}

function renderSpeak() {
  if (!ctx.sp) {
    if (!speakPool().length) {
      return `${backbar('Hải quan · Tập nói')}<main class="page center"><div class="card big"><div class="logo">🛂</div>
        <h2>Chưa có từ nào để nói</h2><p class="note">Học vài từ ở Khách sạn trước, rồi quay lại đây nói bằng chính các từ đó.</p>
        <button class="btn primary" data-go="lesson">Vào Khách sạn học từ</button></div></main>`;
    }
    startSpeak(speakList(), 'Hải quan · Tập nói', 'home');
  }
  const T = ctx, kb = st().kbMic || T.kb || !canListen();
  if (T.idx >= T.list.length) {
    const good = T.results.filter(Boolean).length, again = T.list.length - good;
    return `${backbar(T.title, T.from)}<main class="page center"><div class="card big">
      <div class="logo">${again ? '💪' : '🛂'}</div><h2>${again ? `Đạt ${good}/${T.list.length} câu` : 'Qua hải quan! Đạt hết các câu'}</h2>
      <p class="meta">+${T.coins} 🪙</p>
      ${again ? '<button class="btn primary" data-act="sp-retry">Nói lại câu chưa đạt</button>' : ''}
      ${T.from === 'home' ? `<button class="btn ${again ? '' : 'primary'}" data-go="speak">Nói lượt mới</button>` : ''}
      <button class="btn" data-go="${T.from}">${T.from === 'home' ? 'Về thành phố' : 'Về Thư viện'}</button>
    </div></main>`;
  }
  const q = T.list[T.idx], R = T.res, word = q.id ? WORDS[q.id.slice(2)].word : null, hide = q.recall && !T.show && !R;
  const card = hide
    ? `<div class="q-label">💬 Nói câu này bằng tiếng Anh</div><div class="q-word vi">${esc(q.vi)}</div>
       <div class="meta">Dùng từ <b>${esc(word)}</b> ${esc(firstIpa(WORDS[q.id.slice(2)].ipa))}</div>
       <button class="link-btn mid" data-act="sp-show">Quên rồi, xem câu mẫu</button>`
    : `<div class="q-label">🗣️ ${R ? 'Câu mẫu' : 'Nghe mẫu rồi đọc to câu này'}</div><div class="q-word vi">${gradeSpeech(q.en, '', word).words.map((w) => (w.target ? `<span class="hl">${esc(w.text)}</span>` : esc(w.text))).join(' ')}</div>
       <div class="listen-big">${speakBtn(q.en)}</div>${R ? '' : ipaRuby(q.en)}<div class="meta">${esc(q.vi)}</div>`;
  let body;
  if (R) {
    body = `<div class="card fb ${R.pass ? 'ok' : 'bad'}"><div class="fb-title">${R.pass ? '✅ Đạt!' : '🔁 Chưa đạt, nói lại nhé.'} Máy nghe đúng ${R.pct}% số từ.</div>
        <div class="meta">Máy nghe ra: "${esc(R.raw)}"</div>
        ${heardWords(R.words)}${missTips(R.words)}
        ${!R.pass && R.pct >= SPEAK_PASS && word ? `<p class="meta">Từ cần tập là <b>${esc(word)}</b>, máy phải nghe ra từ này mới tính đạt.</p>` : ''}</div>
      ${dock(`<div class="row gap"><button class="btn ${R.pass ? '' : 'primary'}" data-act="sp-again">Nói lại</button><button class="btn ${R.pass ? 'primary' : ''}" data-act="sp-next">Tiếp ›</button></div>`)}`;
  } else if (kb) {
    body = `${T.note ? `<div class="card hint">${T.note}</div>` : ''}
      <div class="card"><h3>🎤 Nói bằng micro trên bàn phím</h3>
        <textarea id="sptext" class="code wbox" rows="2" lang="en-US" placeholder="Chữ bạn nói sẽ hiện ở đây" autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
        <ol class="meta"><li>Chạm vào ô trên để hiện bàn phím.</li><li>Bấm 🌐 đổi sang bàn phím <b>English (US)</b>.</li><li>Bấm nút <b>micro</b> ở góc bàn phím rồi nói, đừng gõ.</li></ol>
        <p class="meta">Không thấy nút micro? Vào Cài đặt → Cài đặt chung → Bàn phím, bật <b>Bật Đọc chính tả</b> và thêm bàn phím English (US).</p></div>
      <div class="row">${canListen() ? '<button class="link-btn" data-act="sp-mic">Thử lại micro trong app</button>' : '<span></span>'}<button class="link-btn" data-act="sp-skip">Bỏ qua câu này</button></div>
      ${dock('<button class="btn primary big" data-act="sp-grade">Chấm câu vừa nói</button>')}`;
  } else {
    body = `${T.note ? `<div class="card hint">${T.note}</div>` : ''}
      ${T.on ? `<div class="card q live"><div id="sphead" class="q-label">${T.ready ? '🎤 Nói đi, máy đang nghe…' : '⏳ Đang mở micro, chờ chút…'}</div><div id="splive" class="q-word vi en-s">${esc(T.live) || '…'}</div></div>` : ''}
      <div class="row"><button class="link-btn" data-act="sp-kb">Micro không chạy?</button><button class="link-btn" data-act="sp-skip">Bỏ qua câu này</button></div>
      ${dock(`<button class="btn big ${T.on ? 'rec' : 'primary'}" data-act="${T.on ? 'sp-stop' : 'sp-listen'}">${T.on ? '⏹ Nói xong rồi' : '🎤 Bấm rồi nói'}</button>`)}`;
  }
  return `${backbar(T.title, T.from)}<main class="page">
    <div class="progress"><i style="width:${(T.idx / T.list.length) * 100}%"></i></div>
    <div class="count">${T.idx + 1}/${T.list.length} · ${hide ? 'Tự nói' : 'Đọc to'}</div>
    <div class="card q">${card}</div>${body}
    <p class="meta center">Giọng nói do bộ nhận giọng có sẵn của máy xử lý, app không lưu ghi âm. Máy chỉ cho biết nghe ra chữ gì, không chấm từng âm, nên đôi khi nghe nhầm.</p>
  </main>`;
}

function speakHeard(alts) {
  const T = ctx, q = T.list[T.idx], word = q.id ? WORDS[q.id.slice(2)].word : null;
  // máy đưa ra vài cách nghe: lấy cách khớp nhất
  const all = alts.map((a) => ({ raw: a, ...gradeSpeech(q.en, a, word) })).sort((a, b) => b.pass - a.pass || b.pct - a.pct);
  const R = T.res = all[0];
  T.on = false; T.silent = 0; T.note = '';
  if (R.pass) T.results[T.idx] = true;
  if (q.id) {
    const L = st().speak[q.id] = st().speak[q.id] || { ok: 0, last: 0, paid: null };
    L.last = Date.now();
    if (R.pass) {
      L.ok++;
      if (L.paid !== S.todayStr()) { L.paid = S.todayStr(); T.coins += SPEAK_COINS; st().coins += SPEAK_COINS; }
    }
  }
  S.save(); checkMission(); renderAnswer();
}
function speakListen() {
  const T = ctx;
  if (T.on) return;
  T.on = true; T.ready = false; T.live = ''; T.note = '';
  const mine = (fn) => (x) => { if (ctx === T && screen === 'speak' && T.on) fn(x); };
  render();
  listen({
    onStart: mine(() => { T.ready = true; render(); }),
    onText: mine((t) => { T.live = t; const el = document.getElementById('splive'); if (el) el.textContent = t; }),
    onDone: mine(speakHeard),
    onFail: mine((why) => {
      T.on = false;
      if (why === 'network') T.note = '📶 Cần có mạng để máy nghe giọng nói. Kiểm tra mạng rồi thử lại.';
      else if (why === 'silent' && ++T.silent < 2) T.note = '🙉 Chưa nghe thấy gì. Bấm nút rồi nói ngay, đưa điện thoại gần miệng hơn.';
      else if (why === 'silent') {
        T.kb = true; // chỉ đổi trong lượt này: có khi lát sau micro nghe lại được
        T.note = '🙉 Micro mở mà không nghe thấy gì hai lần liền. Một số bản iOS 27 bị lỗi này, đóng hẳn app rồi mở lại thường sẽ hết. Muốn học tiếp ngay thì nói qua bàn phím nhé.';
      } else {
        st().kbMic = true; S.save();
        T.note = why === 'denied' ? '🔒 App chưa được phép dùng micro. Bạn nói qua bàn phím nhé, cách này vẫn được chấm như thường.'
          : '🎤 Micro trong app không chạy trên máy này. Bạn nói qua bàn phím nhé, cách này vẫn được chấm như thường.';
      }
      render();
    }),
  });
}
function speakStep(n) { ctx.idx += n; ctx.res = null; ctx.show = false; ctx.on = false; ctx.note = ''; ctx.live = ''; stopListen(); renderTop(); }

// ================= Tập đọc (Thư viện) =================
const WORD_ID = Object.fromEntries(CURRICULUM.filter((id) => id.startsWith('w:')).map((id) => [WORDS[id.slice(2)].word, id]));
const READ_WORDS = Object.fromEntries(READINGS.map((r) => [r.id, readingWords(r, wordsUpTo(r.city))]));
const readMissing = (r) => READ_WORDS[r.id].filter((w) => !st().items[WORD_ID[w]]);
const READ_COINS = 10; // mỗi câu hỏi đúng, thưởng một lần

function renderLibrary() {
  const s = st(), open = READINGS.filter((r) => !readMissing(r).length);
  const done = open.filter((r) => s.readings[r.id] != null).length;
  return `${header()}${backbar('Thư viện · Tập đọc')}<main class="page">
    <p class="note">Bài ngắn viết bằng các từ <b>đã học</b>. Đọc hiểu, trả lời câu hỏi, rồi đọc to cả bài. Đã đọc <b>${done}/${READINGS.length}</b> bài.</p>
    ${ROUTE.map((c) => {
      const list = READINGS.filter((r) => r.city === c), city = CITIES.find((x) => x.id === c);
      return `<h3 class="section-title">${city.flag} ${city.name}</h3><div class="list">${list.map((r) => {
        const miss = readMissing(r).length, got = s.readings[r.id];
        return `<button class="game ${miss ? 'locked' : ''}" ${miss ? `data-soon="Học thêm ${miss} từ nữa ở Khách sạn là mở bài này."` : `data-reading="${r.id}"`}>
          <span class="icon">${r.icon}</span><div><b>${esc(r.title)}</b><small>${miss ? `🔒 Còn ${miss} từ chưa học` : `${esc(r.vi)}${got != null ? ` · ✅ Đúng ${got}/${r.q.length}` : ''}`}</small></div><span class="chev">›</span></button>`;
      }).join('')}</div>`;
    }).join('')}
  </main>`;
}

// Tô các từ đã học trong câu, chạm để xem nghĩa
function markLearned(sentence, words) {
  return sentence.split(' ').map((x) => {
    const low = x.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, ''), w = words.find((v) => isForm(low, v));
    return w ? `<button class="lw" data-word="${WORD_ID[w]}">${esc(x)}</button>` : esc(x);
  }).join(' ');
}

function renderReading() {
  const T = ctx, r = READINGS.find((x) => x.id === T.id), words = READ_WORDS[r.id];
  const evidence = T.qi != null && T.answered != null ? r.q[T.qi][2] : -1;
  const passage = `<div class="card big">
      <h2 class="center">${r.icon} ${esc(r.title)}</h2>
      <button class="btn" data-act="rd-play">${T.playing ? '⏹ Dừng đọc' : '🔊 Nghe cả bài'}</button>
      ${r.text.map(([en, vi], i) => `<div class="example ${i === evidence ? 'proof' : ''}">
        <div class="en"><span>${markLearned(en, words)}</span></div>
        ${T.show[i] || i === evidence ? `<div class="vi">${esc(vi)}</div>` : ''}
        <div class="line-tools">${speakBtn(en)}${T.show[i] || i === evidence ? '' : `<button class="link-btn" data-vi="${i}">Xem nghĩa</button>`}</div></div>`).join('')}
    </div>`;
  let body;
  if (T.qi == null) {
    body = `<p class="note">Thử đọc và tự hiểu trước. Chạm vào <b class="hl">từ đã học</b> để nhắc lại nghĩa.</p>${passage}${dock('<button class="btn primary big" data-act="rd-ask">Đọc xong, trả lời câu hỏi ›</button>')}`;
  } else if (T.qi >= r.q.length) {
    body = `<div class="card big center"><div class="logo">📖</div><h2>Đúng ${T.right}/${r.q.length} câu</h2>
        ${T.coins ? `<p class="meta">+${T.coins} 🪙</p>` : ''}
        <p class="note">Giờ đọc to cả bài để luyện miệng nhé. App nghe từng câu và chỉ chỗ máy nghe chưa ra.</p>
        <button class="btn primary" data-act="rd-aloud">🎤 Đọc to cả bài</button>
        <button class="btn" data-reading="${r.id}">Đọc lại bài</button>
        <button class="btn" data-go="library">Về Thư viện</button></div>`;
  } else {
    body = `<div class="count">Câu hỏi ${T.qi + 1}/${r.q.length}</div>
      <div class="card q"><div class="q-label">❓ Đọc hiểu</div><div class="q-word vi en-s">${esc(r.q[T.qi][0])}</div></div>
      <div class="opts">${T.opts.map((o, i) => `<button class="opt ${T.answered == null ? '' : o.ok ? 'ok' : i === T.answered ? 'bad' : 'dim'}" data-readans="${i}" ${T.answered != null ? 'disabled' : ''}>${esc(o.text)}</button>`).join('')}</div>
      ${T.answered != null ? `<div class="card fb ${T.opts[T.answered].ok ? 'ok' : 'bad'}"><div class="fb-title">${T.opts[T.answered].ok ? '✅ Chính xác!' : '❌ Chưa đúng'}</div>
        <div class="q-label">Câu trong bài:</div><div class="example"><div class="en">${esc(r.text[evidence][0])}</div><div class="vi">${esc(r.text[evidence][1])}</div></div></div>`
      : T.peek ? passage : '<button class="link-btn mid" data-act="rd-peek">Xem lại bài đọc</button>'}
      ${T.answered != null ? dock('<button class="btn primary big" data-act="rd-next">Tiếp ›</button>') : ''}`;
  }
  return `${backbar('Thư viện · ' + esc(r.vi), 'library')}<main class="page">${body}</main>
    ${sheet ? `<div class="sheet-bg" data-act="sheet-close"></div><div class="sheet tall">${detailHtml(sheet.id)}<button class="btn" data-act="sheet-close">Đóng</button></div>` : ''}`;
}
function readQuestion(i) {
  const T = ctx, r = READINGS.find((x) => x.id === T.id);
  T.qi = i; T.answered = null; T.peek = false; T.playing = false;
  if (i < r.q.length) T.opts = shuffle(r.q[i][1].map((text, k) => ({ text, ok: k === 0 })));
  else {
    const s = st(), before = s.readings[r.id] || 0;
    T.coins = Math.max(0, T.right - before) * READ_COINS; s.coins += T.coins;
    s.readings[r.id] = Math.max(before, T.right); S.save(); checkMission();
  }
  renderTop();
}

// ================= Tập dịch (Phòng dịch) =================
const TRANS_BATCH = 5; // số câu mỗi lượt ở các level câu
const TRANS_COINS = 3;
const TRANS_DIR = { ve: 'Việt → Anh', ev: 'Anh → Việt' };
const transLog = (id, dir = st().transDir) => st().trans[`${dir}:${id}`];
const transDone = (items) => items.filter((x) => transLog(x.id)?.ok).length;

function renderTranslate() {
  const dir = st().transDir;
  return `${header()}${backbar('Phòng dịch · Tập dịch')}<main class="page">
    <div class="seg">${Object.entries(TRANS_DIR).map(([k, l]) => `<button class="${dir === k ? 'on' : ''}" data-trdir="${k}" aria-pressed="${dir === k}">${l}</button>`).join('')}</div>
    <p class="note">Bắt đầu từ level thấy vừa sức. Dịch trôi chảy khoảng 8/10 câu thì lên level tiếp theo.</p>
    ${LEVELS.map((L) => {
      const all = levelItems(L), n = transDone(all);
      const row = (attr, icon, name, sub, done, total) => `<button class="game" data-trlevel="${L.n}" ${attr}>
        <span class="icon">${icon}</span><div><b>${esc(name)}</b><small>${esc(sub)}</small>
        <span class="bar"><i style="width:${(done / total) * 100}%"></i></span></div><small>${done === total ? '✅' : `${done}/${total}`}</small><span class="chev">›</span></button>`;
      return `<h3 class="section-title">Level ${L.n} · ${L.name} <small>${L.sub}</small></h3><div class="list">${L.items
        ? row('', L.icon, `Dịch ${Math.min(TRANS_BATCH, all.length)} câu`, `${all.length} câu, mỗi lượt ${TRANS_BATCH} câu`, n, all.length)
        : L.passages.map((p) => { const its = passageItems(p); return row(`data-trpass="${p.id}"`, p.icon, p.title, `${its.length} câu`, transDone(its), its.length); }).join('')}</div>`;
    }).join('')}
  </main>`;
}

function openTrans(T) {
  ctx = { ...T, tr: true, idx: 0, ok: [], coins: 0, text: '', res: null, hint: false, lt: null };
  screen = 'trans'; sheet = null;
  if (T.pass) { // đoạn đang dịch dở thì làm tiếp từ câu chưa đạt đầu tiên
    const n = transDone(T.list);
    if (n && n < T.list.length) { ctx.ok = T.list.map((x) => !!transLog(x.id)?.ok); ctx.idx = ctx.ok.indexOf(false); }
  }
  renderTop();
}
function startTrans(n, passId) {
  const L = getLevel(n), dir = st().transDir;
  if (passId) {
    const p = L.passages.find((x) => x.id === passId);
    openTrans({ n, dir, pass: p, list: passageItems(p) }); return;
  }
  // câu chưa đạt trước (câu chưa thử đứng đầu), rồi tới câu đạt đã lâu
  const key = (x) => { const l = transLog(x.id); return [l?.ok ? 1 : 0, l?.last || 0]; };
  const list = levelItems(L).sort((a, b) => { const x = key(a), y = key(b); return x[0] - y[0] || x[1] - y[1]; }).slice(0, TRANS_BATCH);
  openTrans({ n, dir, pass: null, list });
}

function transSave(q, change) {
  const k = `${ctx.dir}:${q.id}`;
  st().trans[k] = { ok: 0, last: 0, paid: null, text: '', ...st().trans[k], last: Date.now(), ...change };
  return st().trans[k];
}
function transPass() {
  const T = ctx, q = T.list[T.idx];
  if (T.ok[T.idx]) return;
  T.ok[T.idx] = true;
  const L = transSave(q, { ok: (transLog(q.id, T.dir)?.ok || 0) + 1 });
  if (L.paid !== S.todayStr()) { L.paid = S.todayStr(); T.coins += TRANS_COINS; st().coins += TRANS_COINS; }
  S.save(); checkMission();
}
function transStep() {
  const T = ctx;
  do T.idx++; while (T.pass && T.ok[T.idx]);
  T.text = ''; T.res = null; T.hint = false; T.lt = null;
  renderTop();
}
async function transCheck() {
  const T = ctx, q = T.list[T.idx], text = T.text.trim();
  if (text.split(/\s+/).length < 2) { toast('Dịch cả câu rồi hãy chấm nhé'); return; }
  document.activeElement?.blur(); // cất bàn phím để thấy kết quả
  const R = T.res = T.dir === 've' ? gradeEn(q, text) : gradeVi(q, text);
  transSave(q, { text });
  if (R.status === 'match') transPass(); else S.save();
  if (T.dir === 've' && R.status === 'diff' && navigator.onLine) T.lt = 'wait';
  renderAnswer();
  if (T.lt !== 'wait') return;
  // khác bản mẫu: nhờ LanguageTool xem có lỗi chính tả, ngữ pháp thật không
  let found = null;
  try { found = (await ltCheck(text)).filter((m) => !['CASING', 'PUNCTUATION', 'TYPOGRAPHY'].includes(m.cat)); } catch { /* không gọi được thì thôi, vẫn còn phần so với bản mẫu */ }
  if (T.res !== R) return;
  T.lt = found;
  if (ctx === T && screen === 'trans') render();
}

// Có lỗi gần như chắc chắn (app thấy hoặc LanguageTool thấy) thì khuyên dịch lại, còn không thì để người học tự nhận
const transSlips = (T) => T.res.status === 'diff' && !T.res.far && (T.res.slips > 0 || (Array.isArray(T.lt) && T.lt.length > 0));
// Câu chấm ra lệch quá xa thì cũng gợi ý dịch lại trước (vẫn cho tự nhận là đúng ý)
const transRedo = (T, q) => transSlips(T) || !!T.res.far || !!T.res.negated || (T.res.missing || []).length > q.keys.length / 2;
const transModel = (q, dir) => (dir === 've' ? q.en : q.vi);
function transResult(T, q) {
  const R = T.res, ve = T.dir === 've', text = T.text.trim();
  const enLine = (en) => `<div class="example"><div class="en">${esc(en)} ${speakBtn(en)}</div>${ipaRuby(en)}</div>`;
  const viLine = `<div class="example"><div class="en">${esc(q.vi)}</div></div>`;
  const mine = `<div class="q-label">Bản dịch của bạn</div><div class="wtext">${R.marks && R.marks.length && !R.far ? R.marks.map((w) => (w.bad ? `<mark class="err">${esc(w.text)}</mark>` : esc(w.text))).join(' ') : esc(text)}</div>`;
  const note = `<div class="tip">💡 ${esc(q.note)}</div>`;
  if (R.status === 'shown') return `<div class="card fb"><div class="fb-title">📖 Bản mẫu</div>${ve ? enLine(q.en) : viLine}${note}<p class="meta">Đọc kỹ rồi bấm "Tự dịch lại" để thử không nhìn mẫu.</p></div>`;
  const others = ve && R.others.length ? `<div class="q-label">🗣️ Cách nói khác cùng nghĩa</div>${R.others.map((en) => `<div class="example"><div class="en">${esc(en)} ${speakBtn(en)}</div></div>`).join('')}` : '';
  if (R.status === 'match') {
    return `<div class="card fb ok"><div class="fb-title">${ve ? '✅ Đúng rồi!' : '✅ Đủ các ý chính!'}</div>${ve ? enLine(R.best) + others
      : `${mine}<div class="q-label">Bản mẫu</div>${viLine}<p class="meta">App chỉ tìm các ý chính, chưa đọc được cả câu. Bạn so lại với bản mẫu xem có lệch ý không nhé.</p>`}${note}</div>`;
  }
  if (!ve) {
    return `<div class="card fb bad"><div class="fb-title">🔎 ${R.missing.length ? 'Có ý app chưa thấy' : 'Kiểm lại ý phủ định'}</div>${mine}
      ${R.missing.length ? `<ul class="errs">${R.missing.map((k) => `<li><b>${esc(k.en)}</b>: ${esc(k.vi[0])}</li>`).join('')}</ul>` : ''}
      ${R.negated ? '<div class="why">❓ Bản dịch có "không / chưa / chẳng" nhưng câu gốc không phủ định, nên nghĩa có thể bị ngược.</div>' : ''}
      <div class="q-label">Bản mẫu</div>${viLine}${note}
      <p class="meta">Bạn dùng từ khác mà cùng nghĩa thì vẫn đúng. So với bản mẫu rồi tự chọn bên dưới.</p></div>`;
  }
  const said = new Set(R.diffs.map((x) => x.got)), lt = Array.isArray(T.lt) ? T.lt.filter((m) => !said.has(text.slice(m.offset, m.offset + m.length).toLowerCase())) : [];
  const fix = transSlips(T);
  return `<div class="card fb ${fix ? 'bad' : ''}"><div class="fb-title">${R.far ? '🔎 Khác bản mẫu khá nhiều' : fix ? '✏️ Có chỗ nên sửa' : `🔎 Khác bản mẫu ${R.diffs.length} chỗ, chưa chắc sai`}</div>${mine}
      ${R.telex ? '<div class="why">⌨️ Câu có dấu tiếng Việt. Bấm 🌐 chuyển bàn phím sang English rồi gõ lại nhé.</div>' : ''}
      ${R.far ? '' : `<ol class="errs">${R.diffs.map((x) => `<li>${esc(x.why)}</li>`).join('')}</ol>`}
      ${T.lt === 'wait' ? '<p class="meta">Đang nhờ LanguageTool kiểm tra ngữ pháp…</p>' : ''}
      ${lt.length ? `<div class="q-label">Lỗi LanguageTool tìm thêm</div><ol class="errs">${lt.map((m) => `<li>❓ ${esc(whyWrong(m, text))}${m.reps[0] ? ` Sửa "${esc(text.slice(m.offset, m.offset + m.length))}" thành <b>${esc(m.reps[0])}</b>.` : ''}</li>`).join('')}</ol>` : ''}
      ${Array.isArray(T.lt) && !fix ? '<p class="meta">LanguageTool không thấy lỗi ngữ pháp nào trong câu của bạn, nên câu này có thể vẫn đúng.</p>' : ''}
      <div class="q-label">Bản mẫu gần câu của bạn nhất</div>${enLine(R.best)}${others}${note}
      <p class="meta">Một câu có nhiều cách dịch, app chỉ biết các cách đã soạn sẵn. Nếu câu của bạn cùng nghĩa và đúng ngữ pháp thì vẫn tính là đúng.</p></div>`;
}

function renderTrans() {
  const T = ctx;
  if (!T.tr) { screen = 'translate'; return renderTranslate(); }
  const ve = T.dir === 've', src = (q) => (ve ? q.vi : q.en);
  const title = `Level ${T.n} · ${T.pass ? esc(T.pass.title) : TRANS_DIR[T.dir]}`;
  if (T.idx >= T.list.length) {
    const good = T.ok.filter(Boolean).length, again = T.list.length - good;
    const rows = T.list.map((q, i) => { const l = transLog(q.id, T.dir); return `<div class="example"><div class="vi">${esc(src(q))}</div><div class="en">${esc(transModel(q, T.dir))}</div>${l && l.text ? `<div class="meta">${T.ok[i] ? '✅' : '✏️'} Bạn: ${esc(l.text)}</div>` : ''}</div>`; }).join('');
    const whole = T.list.map((q) => q.en).join(' ');
    return `${backbar(title, 'translate')}<main class="page"><div class="card big center">
        <div class="logo">${again ? '💪' : '🎉'}</div><h2>Đạt ${good}/${T.list.length} câu</h2><p class="meta">+${T.coins} 🪙</p>
        ${again ? `<button class="btn primary" data-act="tr-retry">Dịch lại ${again} câu chưa đạt</button>` : ''}
        ${T.pass ? '' : `<button class="btn ${again ? '' : 'primary'}" data-trlevel="${T.n}">Dịch ${TRANS_BATCH} câu nữa</button>`}
        <button class="btn ${T.pass && !again ? 'primary' : ''}" data-go="translate">Chọn bài khác</button></div>
      <div class="card big"><div class="row"><h3>${T.pass ? 'Cả đoạn, so với bản mẫu' : 'Xem lại các câu'}</h3>${T.pass ? `<span>${speakBtn(whole)}</span>` : ''}</div>${rows}</div></main>`;
  }
  const q = T.list[T.idx], R = T.res;
  const card = T.pass
    ? `<div class="card"><div class="q-label">${T.pass.icon} Dịch câu đang tô màu</div><p class="passage">${T.list.map((x, i) => (i === T.idx ? `<mark class="cur">${esc(src(x))}</mark>` : esc(src(x)))).join(' ')}</p>${ve ? '' : speakBtn(q.en)}</div>`
    : `<div class="card q"><div class="q-label">Dịch sang tiếng ${ve ? 'Anh' : 'Việt'}</div><div class="q-word vi">${esc(src(q))}</div>${ve ? '' : `<div class="listen-big">${speakBtn(q.en)}</div>`}</div>`;
  const body = R
    ? `${transResult(T, q)}
      ${R.status === 'diff' ? '<button class="link-btn mid" data-act="tr-next">Chưa đúng, để lần sau</button>' : ''}
      ${dock(`<div class="row gap"><button class="btn ${transRedo(T, q) ? 'primary' : ''}" data-act="tr-again">${R.status === 'shown' ? 'Tự dịch lại' : 'Dịch lại'}</button>${R.status === 'diff' ? `<button class="btn ${transRedo(T, q) ? '' : 'primary'}" data-act="tr-mine">Vẫn đúng ý ›</button>` : '<button class="btn primary" data-act="tr-next">Tiếp ›</button>'}</div>`)}`
    : `<textarea id="trtext" class="code wbox" rows="3" aria-label="Bản dịch của bạn" ${ve ? 'lang="en-US" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Gõ câu tiếng Anh"' : 'lang="vi" autocapitalize="sentences" placeholder="Gõ câu tiếng Việt"'}>${esc(T.text)}</textarea>
      ${T.hint ? `<div class="tip">${q.keys.map((k) => `<div><b>${esc(k.en)}</b>: ${esc(k.vi[0])}</div>`).join('')}</div>` : ''}
      <div class="row">${T.hint ? '<span></span>' : '<button class="link-btn" data-act="tr-hint">💡 Gợi ý từ</button>'}<button class="link-btn" data-act="tr-model">Chịu, xem bản mẫu</button></div>
      ${dock('<button class="btn primary big" data-act="tr-check">Chấm bản dịch</button>')}`;
  return `${backbar(title, 'translate')}<main class="page">
    <div class="progress"><i style="width:${(T.idx / T.list.length) * 100}%"></i></div>
    <div class="count">Câu ${T.idx + 1}/${T.list.length} · ${TRANS_DIR[T.dir]}</div>
    ${card}${body}
    ${ve ? '<p class="meta center">Khi câu khác bản mẫu, app gửi câu đó tới LanguageTool để kiểm tra ngữ pháp.</p>' : ''}
  </main>`;
}

// ================= Ngữ pháp (Trường học) =================
const GRAM_COINS = 3;
const gramPassed = (L) => (st().gram.done[L.id]?.best || 0) >= L.q.length * GRAM_PASS;
const nextGram = () => LESSONS.find((L) => !gramPassed(L));

function renderGrammar() {
  const s = st(), next = nextGram(), learned = LESSONS.filter((L) => s.gram.done[L.id]).length, passed = LESSONS.filter(gramPassed).length;
  let no = 0;
  return `${header()}${backbar('Trường học · Ngữ pháp')}<main class="page">
    <div class="card big">
      <div class="row"><h3>${next ? `${next.icon} ${passed ? 'Bài tiếp theo' : 'Bắt đầu từ đây'}: ${esc(next.name)}` : '🎓 Đã qua hết 20 bài!'}</h3><small>${passed}/${LESSONS.length} bài</small></div>
      <div class="bar"><i style="width:${(passed / LESSONS.length) * 100}%"></i></div>
      <p class="note">${next ? 'Mỗi ngày một bài khoảng 5 phút là vừa. Bài nào biết rồi thì cứ nhảy cóc.' : 'Mỗi ngày ôn trộn một lượt để thành phản xạ.'}</p>
      ${next ? `<button class="btn primary" data-gram="${next.id}">Học bài này ›</button>` : ''}
      ${learned ? `<button class="btn ${next ? '' : 'primary'}" data-act="gm-mix">🔀 Ôn trộn 10 câu</button>` : ''}
    </div>
    ${STAGES.map((g, i) => `<h3 class="section-title">Chặng ${i + 1} · ${g.name} <small>${g.sub}</small></h3><div class="list">${g.lessons.map((L) => {
      const d = s.gram.done[L.id]; no++;
      return `<button class="game" data-gram="${L.id}"><span class="icon">${L.icon}</span><div><b>${no}. ${esc(L.name)}</b><small>${esc(L.sub)}</small></div><small>${gramPassed(L) ? '✅' : d ? `${d.best}/${L.q.length}` : ''}</small><span class="chev">›</span></button>`;
    }).join('')}</div>`).join('')}
  </main>`;
}

function startGram(id) {
  const list = id ? lessonQs(getLesson(id)).map((q) => q.id) : mixIds(st().gram);
  screen = 'gram'; sheet = null;
  ctx = { gm: true, lesson: id, phase: id ? 'learn' : 'quiz', list, total: list.length, idx: 0, right: 0, coins: 0, res: null };
  if (!id) gramPrep();
  renderTop();
}
function gramPrep() {
  const T = ctx, q = getQ(T.list[T.idx]);
  T.res = null; T.text = ''; T.chosen = []; T.scored = false;
  if (!q) return;
  if (q.kind === 'pick') T.opts = shuffle(q.opts);
  if (q.kind === 'order') do T.tiles = shuffle(q.text.split(' ')); while (T.tiles.join(' ') === q.text);
}
// Chỉ lần trả lời đầu mới tính điểm; câu sai được hỏi lại một lần ở cuối
function gramScore(ok) {
  const T = ctx, id = T.list[T.idx], s = st(), log = s.gram.q[id] = { paid: null, ...s.gram.q[id], ok, last: Date.now() };
  T.scored = true;
  if (T.idx < T.total) {
    if (ok) T.right++; else T.list.push(id);
    if (ok && log.paid !== S.todayStr()) { log.paid = S.todayStr(); T.coins += GRAM_COINS; s.coins += GRAM_COINS; }
  }
  S.save(); checkMission();
}
function gramAnswer(given) {
  const T = ctx, q = getQ(T.list[T.idx]);
  if (T.res) return;
  T.text = given || ''; T.res = gradeGram(q, given);
  if (!T.res.maybe) gramScore(T.res.ok); // "maybe": chờ người học tự nhận
  renderAnswer();
  if (T.res.ok) speak(T.res.best);
}
function gramNext() {
  const T = ctx;
  if (T.res.maybe && !T.scored) gramScore(false); // không tự nhận thì tính là chưa đúng
  T.idx++;
  if (T.idx >= T.list.length && T.lesson) {
    const g = st().gram, d = g.done[T.lesson];
    g.done[T.lesson] = { best: Math.max(T.right, d?.best || 0), last: Date.now() }; S.save();
  }
  gramPrep(); renderTop();
}

const gramEx = (en, vi) => `<div class="example"><div class="en">${esc(en)} ${speakBtn(en)}</div>${vi ? `<div class="vi">${esc(vi)}</div>` : ''}</div>`;
function gramLesson(L) {
  return `<div class="card big"><h2>${L.icon} ${esc(L.name)}</h2><div class="tip">💡 ${esc(L.idea)}</div></div>
    <div class="card big"><h3>Công thức</h3><div class="forms">${L.forms.map(([k, f, e]) => `<div><small>${esc(k)}</small><b>${esc(f)}</b><span>${esc(e)}</span></div>`).join('')}</div></div>
    <div class="card big"><h3>Ví dụ</h3>${L.ex.map(([en, vi]) => gramEx(en, vi)).join('')}</div>
    <div class="card big"><h3>Người Việt hay sai</h3>${L.slips.map(([bad, good, why]) => `<div class="slip"><div>❌ <s>${esc(bad)}</s></div><div>✅ <b>${esc(good)}</b></div><p class="meta">${esc(why)}</p></div>`).join('')}</div>
    ${dock(`<button class="btn primary big" data-act="gm-go">Luyện ${L.q.length} câu ›</button>`)}`;
}

function gramResult(T, q) {
  const R = T.res, wrote = /type|fix|say/.test(q.kind) && !R.shown;
  const mine = !wrote || R.ok ? '' : `<div class="q-label">Câu của bạn</div><div class="wtext">${R.marks?.length ? R.marks.map((w) => (w.bad ? `<mark class="err">${esc(w.text)}</mark>` : esc(w.text))).join(' ') : esc(typedText(q, T.text))}</div>`;
  const title = R.ok ? '✅ Chính xác!' : R.shown ? '📖 Đáp án' : R.maybe ? '🔎 Khác từ so với bản mẫu, chưa chắc sai' : '❌ Chưa đúng';
  return `<div class="card fb ${R.ok ? 'ok' : R.maybe || R.shown ? '' : 'bad'}"><div class="fb-title">${title}</div>${mine}
    ${R.telex ? '<div class="why">⌨️ Câu có dấu tiếng Việt. Bấm 🌐 chuyển bàn phím sang English rồi gõ lại nhé.</div>' : ''}
    ${R.far ? '<p class="meta">Câu khác bản mẫu khá nhiều, bạn so với câu bên dưới nhé.</p>' : ''}
    ${R.diffs.length ? `<div class="q-label">Vì sao</div><ul class="errs">${R.diffs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${R.ok ? '' : `<div class="q-label">${/fix|say/.test(q.kind) ? 'Bản mẫu' : 'Câu đúng'}</div>`}<div class="example"><div class="en">${esc(R.best)} ${speakBtn(R.best)}</div>${ipaRuby(R.best)}${q.kind === 'say' ? '' : `<div class="vi">${esc(q.vi)}</div>`}</div>
    <div class="tip">💡 ${esc(q.why)}</div></div>`;
}

const GRAM_ASK = { pick: 'Chọn từ đúng cho chỗ trống', type: 'Tự điền vào chỗ trống', order: 'Ghép các từ thành câu', fix: 'Câu này có lỗi. Viết lại cho đúng', say: 'Viết câu này bằng tiếng Anh' };
function renderGram() {
  const T = ctx;
  if (!T.gm) { screen = 'grammar'; return renderGrammar(); }
  const L = T.lesson && getLesson(T.lesson), title = L ? esc(L.name) : 'Ôn trộn ngữ pháp';
  if (T.phase === 'learn') return `${backbar(title, 'grammar')}<main class="page">${gramLesson(L)}</main>`;
  if (T.idx >= T.list.length) {
    const pass = T.right >= T.total * GRAM_PASS, next = nextGram();
    return `${backbar(title, 'grammar')}<main class="page center"><div class="card big center">
      <div class="logo">${pass ? '🎉' : '💪'}</div><h2>Đúng ngay ${T.right}/${T.total} câu</h2><p class="meta">+${T.coins} 🪙</p>
      <p class="note">${pass ? (L ? 'Qua bài! Vài hôm nữa vào Ôn trộn để nhớ lâu.' : 'Tốt lắm! Mai quay lại ôn một lượt nữa nhé.') : L ? 'Đọc lại phần bài học rồi luyện thêm lượt nữa nhé.' : 'Câu sai sẽ được hỏi lại trước ở lượt ôn sau.'}</p>
      ${pass && L ? `${next ? `<button class="btn primary" data-gram="${next.id}">Bài tiếp: ${esc(next.name)} ›</button>` : ''}<button class="btn ${next ? '' : 'primary'}" data-act="gm-mix">🔀 Ôn trộn 10 câu</button>`
        : L ? `<button class="btn primary" data-gram="${L.id}">Học lại bài này</button>` : '<button class="btn primary" data-act="gm-mix">🔀 Ôn lượt mới</button>'}
      <button class="btn" data-go="grammar">Xem danh sách bài</button></div></main>`;
  }
  const q = getQ(T.list[T.idx]), R = T.res, again = T.idx >= T.total;
  const blank = esc(q.text || '').replace(/___/g, '<span class="blank"></span>');
  const card = `<div class="card q"><div class="q-label">${GRAM_ASK[q.kind]}</div>${q.kind === 'order' || q.kind === 'say' ? `<div class="q-word vi">${esc(q.vi)}</div>`
    : `<div class="q-word vi">${q.kind === 'fix' ? esc(q.text) : blank}</div><div class="meta">${esc(q.vi)}</div>`}${q.kind === 'type' && !R ? `<span class="tag">${esc(q.hint)}</span>` : ''}</div>`;
  let body = '';
  if (q.kind === 'pick') body = `<div class="opts">${T.opts.map((o, i) => `<button class="opt ${R ? (o === q.answer ? 'ok' : o === T.text ? 'bad' : 'dim') : ''}" data-gopt="${i}" ${R ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
  else if (q.kind === 'order') {
    const built = T.chosen.map((i) => T.tiles[i]);
    body = `<div class="slot">${built.length ? built.map((p) => `<span class="tile in sm">${esc(p)}</span>`).join('') : '<span class="ph">Chạm các từ bên dưới theo đúng thứ tự</span>'}</div>
      ${R ? '' : `<div class="tiles">${T.tiles.map((p, i) => `<button class="tile sm ${T.chosen.includes(i) ? 'used' : ''}" data-tile="${i}" ${T.chosen.includes(i) ? 'disabled' : ''}>${esc(p)}</button>`).join('')}</div>
      ${dock(`<div class="row gap"><button class="btn" data-act="gm-clear">Xóa</button><button class="btn primary" data-act="gm-check" ${built.length === T.tiles.length ? '' : 'disabled'}>Kiểm tra</button></div>`)}`}`;
  } else if (!R) {
    const attr = 'id="gmtext" lang="en-US" autocorrect="off" spellcheck="false" autocomplete="off"';
    body = `${q.kind === 'type' ? `<input ${attr} class="code gminput" autocapitalize="none" aria-label="Từ cần điền" placeholder="Gõ từ cần điền">`
      : `<textarea ${attr} class="code wbox" rows="3" autocapitalize="sentences" aria-label="Câu của bạn" placeholder="Gõ câu tiếng Anh">${q.kind === 'fix' ? esc(q.text) : ''}</textarea>`}
      <button class="link-btn" data-act="gm-show">Chịu, xem đáp án</button>
      ${dock('<button class="btn primary big" data-act="gm-check">Kiểm tra</button>')}`;
  }
  return `${backbar(title, 'grammar')}<main class="page">
    <div class="progress"><i style="width:${(T.idx / T.list.length) * 100}%"></i></div>
    <div class="count">${again ? `Làm lại câu sai · còn ${T.list.length - T.idx} câu` : `Câu ${T.idx + 1}/${T.total}`}${!L ? ` · ${esc(getLesson(q.id.split('.')[0]).name)}` : ''}</div>
    ${card}${body}
    ${R ? `${gramResult(T, q)}${dock(R.maybe ? '<div class="row gap"><button class="btn" data-act="gm-next">Chưa đúng ý</button><button class="btn primary" data-act="gm-mine">Vẫn đúng ý ›</button></div>' : '<button class="btn primary big" data-act="gm-next">Tiếp ›</button>')}` : ''}
  </main>`;
}

// ================= Vườn từ: họ từ và cặp dễ nhầm =================
const famOf = (root) => FAMILIES.find((f) => f.root === root);
const famIds = (f) => [`r:${f.root}`, ...Object.keys(f.words).map((x) => `w:${x}`)];
const PAIR_COINS = 3; // mỗi câu đúng hơn lần tốt nhất trước đó

function renderGarden() {
  const s = st(), tab = ctx.tab || 'fam';
  const tabs = `<div class="seg"><button class="${tab === 'fam' ? 'on' : ''}" data-tab="fam">🌳 Họ từ</button><button class="${tab === 'pair' ? 'on' : ''}" data-tab="pair">⚖️ Cặp dễ nhầm</button></div>`;
  const body = tab === 'fam'
    ? `<p class="note">Nhớ <b>một gốc</b>, đoán được cả họ. Mỗi ngày một họ là vừa, từ đã học sẽ tự vào Quán cà phê để ôn.</p>
      <div class="list">${FAMILIES.map((f) => {
        const ws = Object.keys(f.words), got = ws.filter((x) => s.items[`w:${x}`]).length;
        return `<button class="game" data-family="${f.root}"><span class="icon">${f.icon}</span><div><b>${esc(f.name)}</b><small>${ws.join(', ')}</small></div><small>${got === ws.length ? '✅' : `${got}/${ws.length}`}</small><span class="chev">›</span></button>`;
      }).join('')}</div>`
    : `<p class="note">Những từ dịch ra tiếng Việt thì giống nhau mà dùng lại khác. Xem cách phân biệt rồi làm vài câu cho nhớ.</p>
      <div class="list">${PAIRS.map((x) => {
        const best = s.pairs[x.id]?.best;
        return `<button class="game" data-pair="${x.id}"><span class="icon">${x.icon}</span><div><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></div><small>${best == null ? '' : best === x.q.length ? '✅' : `${best}/${x.q.length}`}</small><span class="chev">›</span></button>`;
      }).join('')}</div>`;
  return `${header()}${backbar('Vườn từ')}<main class="page">${tabs}${body}</main>`;
}

function renderFamily() {
  const f = famOf(ctx.root), s = st();
  if (!f) { screen = 'garden'; ctx = {}; return renderGarden(); }
  const r = ROOTS[f.root], left = Object.keys(f.words).filter((x) => !s.items[`w:${x}`]);
  return `${backbar('Vườn từ', 'garden')}<main class="page">
    <div class="card big center"><div class="logo">${f.icon}</div><h2>${esc(r.form)} = ${esc(r.meaning)}</h2><p class="note">${esc(f.idea)}</p></div>
    <div class="branches">${Object.entries(f.words).map(([x, pic]) => {
      const w = WORDS[x], known = s.items[`w:${x}`], pre = w.parts[0];
      return `<${known ? `button data-detail="w:${x}"` : 'div'} class="branch"><span class="pic">${pic}</span><span class="b-main"><b><em>${esc(pre[0].replace('-', ''))}</em>${esc(x.slice(pre[0].length - 1))}</b><small>${esc(pre[0])} ${esc(pre[1])}</small></span><span class="b-vi">${known ? esc(w.meaning) : '🤔 đoán thử'}</span></${known ? 'button' : 'div'}>`;
    }).join('')}</div>
    ${left.length ? '' : '<p class="meta center">Chạm vào từng từ để xem lại phân tích.</p>'}
    ${dock(left.length ? `<button class="btn primary big" data-act="fam-learn">Học ${left.length} từ mới của họ này ›</button>` : '<button class="btn primary big" data-act="fam-quiz">Luyện lại họ này ›</button>')}
  </main>
  ${sheet ? `<div class="sheet-bg" data-act="sheet-close"></div><div class="sheet tall">${detailHtml(sheet.id)}<button class="btn" data-act="sheet-close">Đóng</button></div>` : ''}`;
}
// Các đáp án đều cùng họ, nên phải nhìn tiền tố mới chọn được
function famQuiz(root) {
  const words = Object.keys(famOf(root).words), order = shuffle(words);
  const ask = (x, kind) => {
    const w = WORDS[x], opts = shuffle([x, ...pick(words.filter((y) => y !== x), 3)]).map((y) => ({ text: y, ok: y === x }));
    const prompt = kind === 'mean' ? `<div class="q-label">Từ nào nghĩa là</div><div class="q-word vi">${esc(w.meaning)}</div><div class="meta center">Gợi ý nghĩa ghép: "${esc(w.literal)}"</div>`
      : `<div class="q-label">Điền từ vào chỗ trống</div><div class="q-word vi">${esc(clozeOf(w)).replace('___', '<span class="blank"></span>')}</div><div class="meta center">${esc(w.ex[1])}</div>`;
    return { id: `w:${x}`, kind, prompt, opts };
  };
  return { list: [...order.map((x) => ask(x, 'mean')), ...shuffle(words).map((x) => ask(x, 'cloze'))], idx: 0, answered: null, results: [] };
}
function famDone(L, right) {
  const next = FAMILIES.find((f) => famIds(f).some((id) => !st().items[id]));
  return `${backbar('Vườn từ', 'garden')}<main class="page center"><div class="card big">
    <div class="logo">${famOf(L.fam).icon}</div><h2>Xong cả họ! Đúng ${right}/${L.quiz.list.length}</h2>
    <p class="note">${L.queue.length ? 'Từ mới đã vào <b>Quán cà phê</b> để ôn đúng hẹn.' : 'Từ nào sai sẽ được hẹn ôn lại sớm hơn.'}</p>
    ${L.queue.length ? `<p class="meta">+${L.queue.length * 5} 🪙 tiền học</p>` : ''}
    <button class="btn primary" data-family="${L.fam}">Xem lại cả họ</button>
    ${next ? `<button class="btn" data-family="${next.root}">Họ tiếp theo: ${next.icon} ${esc(next.name)}</button>` : ''}
    <button class="btn" data-go="home">Về thành phố</button></div></main>`;
}

function startPair(id) {
  screen = 'pair'; sheet = null;
  ctx = { pair: id, phase: 'learn' }; renderTop();
}
function pairQuiz() {
  const P = getPair(ctx.pair);
  ctx = { pair: P.id, phase: 'quiz', list: shuffle(pairQs(P)).map((q) => ({ ...q, opts: q.opts.length > 2 || q.opts !== P.words ? shuffle(q.opts) : q.opts })), idx: 0, right: 0, picked: null };
  renderTop();
}
function pairAnswer(i) {
  const T = ctx, q = T.list[T.idx];
  if (T.picked != null) return;
  T.picked = q.opts[i]; if (T.picked === q.answer) T.right++;
  if (T.idx === T.list.length - 1) {
    const s = st(), best = s.pairs[T.pair]?.best || 0;
    T.coins = Math.max(0, T.right - best) * PAIR_COINS; s.coins += T.coins;
    s.pairs[T.pair] = { best: Math.max(best, T.right), last: Date.now() }; S.save();
  }
  renderAnswer(); speak(q.full);
}
function renderPair() {
  const T = ctx, P = getPair(T.pair);
  if (!P) { screen = 'garden'; ctx = { tab: 'pair' }; return renderGarden(); }
  const rows = `<div class="card big"><div class="forms">${P.rows.map(([x, pic, when, en, vi]) => `<div><div class="pr"><span class="pic">${pic}</span><b>${esc(x)}</b></div><p>${esc(when)}</p>${gramEx(en, vi)}</div>`).join('')}</div></div>
    <div class="tip">💡 ${esc(P.tip)}</div>`;
  const bar = backbar(esc(P.name), 'pairs');
  if (T.phase === 'learn') return `${bar}<main class="page">${rows}${dock(`<button class="btn primary big" data-act="pair-go">Luyện ${P.q.length} câu ›</button>`)}</main>`;
  if (T.idx >= T.list.length) {
    const all = T.right === T.list.length, next = PAIRS.find((x) => st().pairs[x.id]?.best == null);
    return `${bar}<main class="page center"><div class="card big"><div class="logo">${all ? '🎉' : '💪'}</div><h2>Đúng ${T.right}/${T.list.length} câu</h2><p class="meta">+${T.coins} 🪙</p>
      <p class="note">${all ? 'Phân biệt được hết rồi. Vài hôm nữa quay lại thử lần nữa nhé.' : 'Xem lại bảng phân biệt rồi làm thêm một lượt là chắc.'}</p>
      ${all && next ? `<button class="btn primary" data-pair="${next.id}">Cặp tiếp: ${esc(next.name)} ›</button>` : ''}
      <button class="btn ${all && next ? '' : 'primary'}" data-act="pair-go">Làm lại</button><button class="btn" data-pair="${P.id}">Xem lại cách phân biệt</button></div></main>`;
  }
  const q = T.list[T.idx], done = T.picked != null, ok = T.picked === q.answer;
  return `${bar}<main class="page">
    <div class="progress"><i style="width:${(T.idx / T.list.length) * 100}%"></i></div><div class="count">Câu ${T.idx + 1}/${T.list.length}</div>
    <div class="card q"><div class="q-label">Chọn từ đúng cho chỗ trống</div><div class="q-word vi">${esc(q.text).replace('___', '<span class="blank"></span>')}</div>${done ? '' : `<details class="peek"><summary>Xem nghĩa tiếng Việt</summary><div class="meta">${esc(q.vi)}</div></details>`}</div>
    <div class="opts">${q.opts.map((o, i) => `<button class="opt ${done ? (o === q.answer ? 'ok' : o === T.picked ? 'bad' : 'dim') : ''}" data-popt="${i}" ${done ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
    ${done ? `<div class="card fb ${ok ? 'ok' : 'bad'}"><div class="fb-title">${ok ? '✅ Chính xác!' : '❌ Chưa đúng'}</div><div class="example"><div class="en">${esc(q.full)} ${speakBtn(q.full)}</div>${ipaRuby(q.full)}<div class="vi">${esc(q.vi)}</div></div><div class="tip">💡 ${esc(q.why)}</div></div>${dock('<button class="btn primary big" data-act="pair-next">Tiếp ›</button>')}` : ''}
  </main>`;
}

// ================= Phòng thi (luyện đề IELTS) =================
const EXAM_COINS = 5; // mỗi câu đúng hơn lần tốt nhất trước đó
const EXAM_KIND = {
  head: ['Ghép tiêu đề', 'Chọn tiêu đề hợp nhất cho mỗi đoạn. Có tiêu đề thừa.'],
  tf: ['TRUE / FALSE / NOT GIVEN', 'TRUE: bài nói đúng như vậy. FALSE: bài nói ngược lại. NOT GIVEN: bài không nhắc tới.'],
  gap: ['Điền từ', 'NO MORE THAN ONE WORD AND/OR A NUMBER: chỉ điền một từ và/hoặc một con số.'],
  mc: ['Chọn đáp án', 'Chọn A, B hoặc C.'],
};
const PART_NAME = { r: ['📖', 'Đọc'], l: ['🎧', 'Nghe'] };
const clock = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const partTitle = (P) => `${PART_NAME[P.kind][1]} · ${esc(P.e.vi)}`;

function renderExams() {
  const s = st(), done = s.exam.done, next = nextPart(done), P = next && getPart(next), passed = PARTS.filter((id) => examPassed(done[id])).length;
  const link = (url, text) => `<li><a href="${url}" target="_blank" rel="noopener">${text}</a></li>`;
  return `${header()}${backbar('Phòng thi · Luyện đề IELTS')}<main class="page">
    <div class="card big">
      <div class="row"><h3>${P ? `${P.e.icon} ${passed ? 'Làm tiếp' : 'Bắt đầu từ đây'}: ${partTitle(P)}` : '🎓 Đã đạt tất cả các đề!'}</h3><small>${passed}/${PARTS.length} phần</small></div>
      <div class="bar"><i style="width:${(passed / PARTS.length) * 100}%"></i></div>
      <p class="note">Mỗi topic có một bài Đọc và một bài Nghe. Nộp bài xong được chấm điểm và giải thích từng câu. Đúng từ 70% là đạt.</p>
      ${P ? `<button class="btn primary" data-exam="${next}">${s.exam.draft[next] ? 'Làm nốt bài dở ›' : 'Làm bài này ›'}</button>` : ''}
    </div>
    ${EXAM_LEVELS.map((L) => `<h3 class="section-title">Mức ${L.n} · ${L.name} <small>${L.sub}</small></h3><div class="list">${EXAMS.filter((e) => e.level === L.n).map((e) => `
      <div class="card exam"><div class="gname"><span class="icon">${e.icon}</span><div><b>${esc(e.vi)}</b><small>${esc(e.topic)}</small></div></div>
        <div class="row gap">${['r', 'l'].map((k) => {
          const id = `${e.id}.${k}`, log = done[id];
          return `<button class="btn small" data-exam="${id}">${PART_NAME[k][0]} ${PART_NAME[k][1]}<small>${s.exam.draft[id] ? '✏️ Đang làm dở' : log ? `${examPassed(log) ? '✅ ' : ''}${log.best}/${log.total} câu` : `${getPart(id).qs.length} câu`}</small></button>`;
        }).join('')}</div></div>`).join('')}</div>`).join('')}
    <div class="card"><h3>Khi nào làm được đề thật?</h3>
      <p class="note">Đề thật có 40 câu mỗi phần Nghe và Đọc. Trung bình band 5 cần đúng khoảng 16/40 câu Nghe, và 15/40 câu Đọc Academic hoặc 23/40 câu Đọc General Training. Khi các đề mức 3 ở đây đều đạt, hãy thử đề mẫu miễn phí của đơn vị tổ chức thi:</p>
      <ul class="links">${link('https://takeielts.britishcouncil.org/prepare/free-practice-tests', 'British Council: đề luyện miễn phí, có đáp án')}${link('https://ielts.org/take-a-test/preparation-resources/sample-test-questions/general-training-test', 'IELTS.org: câu hỏi mẫu, có đáp án')}</ul>
      <p class="meta">Số câu theo <a href="https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail" target="_blank" rel="noopener">ielts.org</a>, mỗi đề chênh nhau chút ít. Đề trong app do mình tự soạn theo dạng câu hỏi IELTS, ngắn hơn đề thật nên không quy ra band.</p></div>
  </main>`;
}

function startExam(id) {
  stopSpeak(); stopListen();
  const s = st(), d = s.exam.draft[id];
  screen = 'exam'; sheet = null;
  ctx = { ex: true, id, ans: { ...d?.ans }, secs: d?.secs || 0, plays: d?.plays || 0, seed: d?.seed ?? (s.exam.done[id]?.n || 0), tab: 'text', pos: {}, line: 0, playing: false, res: null };
  renderTop();
}
function examSave() {
  const T = ctx;
  st().exam.draft[T.id] = { ans: T.ans, secs: T.secs, plays: T.plays, seed: T.seed }; S.save();
}
const examCount = (T) => Object.values(T.ans).filter((x) => String(x).trim()).length;
function examSet(n, v) { if (!ctx.ex || ctx.res) return; ctx.ans[n] = v; ctx.warned = false; examSave(); }
function examTick() {
  const T = ctx;
  if (!T.ex || T.res) return;
  T.secs++;
  if (T.secs % 10 === 0 && examCount(T)) examSave();
  const el = document.getElementById('extime'); if (el) el.textContent = clock(T.secs);
}
// Hai thẻ Bài đọc / Câu hỏi: nhớ chỗ đang cuộn của từng thẻ
function examTab(tab) {
  const T = ctx; if (T.tab === tab) return;
  T.pos[T.tab] = window.scrollY; T.tab = tab; render(); window.scrollTo(0, T.pos[tab] || 0);
}
function examPlay(from) {
  const T = ctx, P = getPart(T.id), same = () => ctx === T;
  if (!from && !T.res) { T.plays++; examSave(); }
  T.playing = true; T.line = from;
  speakLines(P.sents, from,
    (i) => { if (!same()) return; T.line = i; const el = document.getElementById('exline'); if (el) el.textContent = `Đang đọc câu ${i + 1}/${P.sents.length}`; },
    () => { if (same()) { T.playing = false; T.line = 0; render(); } });
  render();
}
function examSubmit() {
  const T = ctx, P = getPart(T.id), left = P.qs.length - examCount(T), s = st();
  if (T.res) return;
  if (left && !T.warned) { T.warned = true; toast(`Còn ${left} câu chưa trả lời. Bấm Nộp bài lần nữa nếu vẫn muốn nộp`, 3500); return; }
  T.res = gradeExam(P, T.ans);
  const old = s.exam.done[T.id], best = Math.max(T.res.right, old?.best || 0);
  T.coins = Math.max(0, T.res.right - (old?.best || 0)) * EXAM_COINS; s.coins += T.coins; T.old = old;
  s.exam.done[T.id] = { best, right: T.res.right, total: T.res.total, n: (old?.n || 0) + 1, last: Date.now() };
  delete s.exam.draft[T.id];
  document.getElementById('toasts').replaceChildren(); // lời nhắc câu bỏ trống không che kết quả
  T.playing = false; S.save(); checkMission(); renderTop();
}

const paraHtml = (P, body) => P.p.text.map((para, i) => { const from = P.p.text.slice(0, i).flat().length; return body(para.map((_, k) => P.sents[from + k]), i); }).join('');
function examQuestions(T, P) {
  let last = null;
  return P.qs.map((q) => {
    const top = q.kind !== last ? `<div class="ex-group"><b>${EXAM_KIND[q.kind][0]}</b><small>${EXAM_KIND[q.kind][1]}</small></div>` : '', a = T.ans[q.n] ?? '';
    last = q.kind;
    let body;
    if (q.kind === 'gap') {
      const [x, y] = q.text.split('___');
      body = `<div class="ex-q">${q.n + 1}. ${esc(x)}<span class="blank"></span>${esc(y)}</div><input class="code gminput" data-exin="${q.n}" value="${esc(a)}" lang="en-US" autocorrect="off" autocapitalize="none" spellcheck="false" autocomplete="off" aria-label="Câu ${q.n + 1}" placeholder="Từ cần điền">`;
    } else if (q.kind === 'head') {
      body = `<label class="ex-q" for="exh${q.n}">${q.n + 1}. ${q.text}</label><select id="exh${q.n}" class="gminput" data-exin="${q.n}"><option value="">Chọn tiêu đề</option>${seeded(P.heads, `${P.id}.h.${T.seed}`).map((h) => `<option ${h === a ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select>`;
    } else {
      const opts = q.kind === 'tf' ? Object.entries(TF) : seeded(q.opts, `${P.id}.${q.n}.${T.seed}`).map((o, i) => [o, `${letter(i)}. ${o}`]);
      body = `<div class="ex-q">${q.n + 1}. ${esc(q.text)}</div><div class="${q.kind === 'tf' ? 'ex-tf' : 'opts'}">${opts.map(([v, t]) => `<button class="opt ${a === v ? 'picked' : ''}" aria-pressed="${a === v}" data-exans="${q.n}:${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
    }
    return `${top}<div class="card ex-card">${body}</div>`;
  }).join('');
}

function examReview(T, P) {
  const R = T.res, ok = R.right >= R.total * EXAM_PASS, next = nextPart(st().exam.done), wrong = R.total - R.right;
  const say = (q, v) => (!v ? 'Bỏ trống' : q.kind === 'tf' ? TF[v] : v);
  const items = P.qs.filter((q) => !T.onlyWrong || !R.res[q.n].ok).map((q) => {
    const r = R.res[q.n], [x, y] = q.text.split('___');
    const ask = q.kind === 'gap' ? `${esc(x)}<b class="hl">${esc(q.answer)}</b>${esc(y)}` : esc(q.text);
    const others = q.kind === 'mc' ? q.opts.slice(1).filter((o) => o !== T.ans[q.n]) : [];
    return `<div class="card fb ex-res ${r.ok ? 'ok' : 'bad'}">
      <div class="fb-title">${r.ok ? '✅' : '❌'} Câu ${q.n + 1}</div>
      <div><div class="ex-q">${ask}</div>${q.vi ? `<div class="meta">${esc(q.vi)}</div>` : ''}</div>
      ${r.ok ? '' : `<div>Bạn trả lời: <b class="down">${esc(say(q, String(T.ans[q.n] ?? '').trim()))}</b>${r.note ? `<p class="meta">${esc(r.note)}</p>` : ''}</div>`}
      <div>Đáp án: <b class="up">${esc(say(q, q.answer))}</b></div>
      <div class="why"><small>Vì sao chọn đáp án này?</small><p>${esc(q.why)}</p></div>
      <div><div class="q-label">${q.answer === 'NG' && q.kind === 'tf' ? 'Chỗ gần nhất trong bài' : 'Câu bằng chứng trong bài'}</div>${q.ev.map((i) => `<div class="example"><div class="en">${esc(P.sents[i].en)} ${speakBtn(P.sents[i].en)}</div><div class="vi">${esc(P.sents[i].vi)}</div></div>`).join('')}</div>
      ${others.length ? `<div><div class="q-label">Vì sao không chọn ${others.length > 1 ? 'hai câu kia' : 'câu còn lại'}?</div><ul class="errs">${others.map((o) => `<li><b>${esc(o)}</b>: ${esc(q.wrong[o])}</li>`).join('')}</ul></div>` : ''}
    </div>`;
  }).join('');
  const line = (s) => `<div class="example"><div class="en">${s.who ? `<small>${s.who === 'W' ? '👩' : '👨'}</small>` : ''}${esc(s.en)} ${speakBtn(s.en)}</div><div class="vi">${esc(s.vi)}</div></div>`;
  return `<div class="card big center"><div class="logo">${ok ? '🎉' : '💪'}</div><h2>${R.right}/${R.total} câu đúng · ${Math.round((R.right / R.total) * 100)}%</h2>
      <p class="meta">⏱ ${clock(T.secs)}${P.kind === 'l' ? ` · 🎧 Nghe ${T.plays} lần` : ''}${T.coins ? ` · +${T.coins} 🪙` : ''}${T.old ? ` · Lần tốt nhất trước: ${T.old.best}/${T.old.total}` : ''}</p>
      <div class="ex-kinds">${Object.entries(R.byKind).map(([k, v]) => `<div><span>${EXAM_KIND[k][0]}</span><b class="${v.right === v.total ? 'up' : ''}">${v.right}/${v.total}</b></div>`).join('')}</div>
      <p class="note">${ok ? 'Đạt! Vẫn nên đọc giải thích các câu sai bên dưới.' : 'Đọc giải thích bên dưới rồi làm lại. Lần sau thứ tự đáp án sẽ đổi.'}${P.kind === 'l' && T.plays > 1 ? ' Khi thi thật chỉ được nghe một lần, nên tập giảm dần số lần nghe nhé.' : ''}</p></div>
    ${wrong && R.right ? `<div class="seg"><button class="${T.onlyWrong ? '' : 'on'}" data-exfilter="all">Tất cả (${R.total})</button><button class="${T.onlyWrong ? 'on' : ''}" data-exfilter="wrong">Câu sai (${wrong})</button></div>` : ''}
    ${items}
    <div class="card big"><h3>📌 Từ hay gặp của topic</h3><div class="ex-words">${P.e.words.map(([en, vi]) => `<div><div><b>${esc(en)}</b> <small class="ipa-s">${esc(ipaPlain(en))}</small><span>${esc(vi)}</span></div>${speakBtn(en)}</div>`).join('')}</div></div>
    <button class="btn" data-act="ex-text">${T.showText ? 'Ẩn' : 'Xem'} ${P.kind === 'r' ? 'cả bài đọc kèm bản dịch' : 'lời bài nghe kèm bản dịch'}</button>
    ${T.showText ? `<div class="card big">${P.kind === 'r' ? paraHtml(P, (ss, i) => `<h3>Đoạn ${letter(i)}</h3>${ss.map(line).join('')}`) : P.sents.map(line).join('')}</div>` : ''}
    ${dock(`<div class="row gap"><button class="btn" data-exam="${P.id}">Làm lại</button>${ok && next ? `<button class="btn primary" data-exam="${next}">Bài tiếp ›</button>` : '<button class="btn primary" data-go="exams">Chọn bài khác</button>'}</div>`)}`;
}

function renderExam() {
  const T = ctx;
  if (!T.ex) { screen = 'exams'; return renderExams(); }
  const P = getPart(T.id);
  if (T.res) return `${backbar(partTitle(P), 'exams')}<main class="page">${examReview(T, P)}</main>`;
  const n = examCount(T), questions = examQuestions(T, P), submit = '<button class="btn primary big" data-act="ex-submit">Nộp bài</button>';
  const status = `<span class="ex-time">⏱ <span id="extime">${clock(T.secs)}</span></span>`;
  if (P.kind === 'l') {
    const player = !canSpeak() ? '<p class="note">Máy này không có giọng đọc nên chưa làm được phần Nghe.</p>'
      : T.playing ? `<button class="btn" data-act="ex-stop">⏹ Dừng</button><div class="meta" id="exline">Đang đọc câu ${T.line + 1}/${P.sents.length}</div>`
        : `<div class="row gap">${T.line ? '<button class="btn primary" data-act="ex-resume">▶ Nghe tiếp</button>' : ''}<button class="btn ${T.line || T.plays ? '' : 'primary'}" data-act="ex-play">${T.plays ? '↺ Nghe lại từ đầu' : '▶ Bắt đầu nghe'}</button></div><div class="meta">${T.plays ? `Đã nghe ${T.plays} lần` : 'Đọc lướt câu hỏi trước rồi hãy bấm nghe'}</div>`;
    return `${backbar(partTitle(P) + status, 'exams')}<main class="page">
      <p class="note">${esc(P.p.scene)} Câu hỏi đi theo thứ tự bài nói.</p><div class="ex-player">${player}</div>${questions}${dock(submit)}</main>`;
  }
  return `${backbar(partTitle(P) + status, 'exams')}<main class="page">
    <div class="seg ex-seg"><button class="${T.tab === 'text' ? 'on' : ''}" data-extab="text">Bài đọc</button><button class="${T.tab === 'q' ? 'on' : ''}" data-extab="q">Câu hỏi (${n}/${P.qs.length})</button></div>
    ${T.tab === 'text' ? `<div class="card big ex-passage"><h2>${esc(P.p.title)}</h2>${paraHtml(P, (ss, i) => `<p>${P.p.text.length > 2 ? `<b class="ex-para">${letter(i)}</b>` : ''}${ss.map((s) => esc(s.en)).join(' ')}</p>`)}</div>
      ${dock('<button class="btn primary big" data-extab="q">Sang câu hỏi ›</button>')}`
      : `${questions}${dock(`<div class="row gap"><button class="btn" data-extab="text">‹ Xem bài đọc</button>${submit.replace(' big', '')}</div>`)}`}
  </main>`;
}
// Gõ hoặc chọn tiêu đề: chỉ lưu, không vẽ lại để bàn phím khỏi đóng
document.addEventListener('input', (e) => {
  const n = e.target.dataset?.exin; if (n == null || screen !== 'exam') return;
  examSet(+n, e.target.value);
  const tab = document.querySelector('[data-extab=q].on'); if (tab) tab.textContent = `Câu hỏi (${examCount(ctx)}/${getPart(ctx.id).qs.length})`;
});

// ================= Đầu tư =================
function allBiz() { return Object.values(BUSINESSES).flat(); }
function dailyIncome() { const b = st().biz || {}; return allBiz().filter((x) => b[x.id]).reduce((a, x) => a + x.income, 0); }

function renderInvest() {
  const s = st(), c = cityOf();
  const here = BUSINESSES[c.id] || [];
  const owned = allBiz().filter((x) => s.biz[x.id]);
  return `${header()}${backbar('Đầu tư ở ' + c.name)}
    <main class="page">
      <div class="card hint">💼 Mua cơ sở kinh doanh để nhận <b>lãi mỗi ngày</b>. Lãi chỉ trả vào ngày bạn <b>hoàn thành nhiệm vụ ngày</b>, nên học đều mới giàu!<br>
        Tổng lãi hiện tại: <b>${fmt(dailyIncome())} 🪙/ngày</b></div>
      ${here.map((b) => {
        const has = s.biz[b.id];
        const days = Math.ceil(b.cost / b.income);
        return `<div class="card good">
          <div class="row"><div class="gname"><span class="icon">${b.icon}</span><div><b>${esc(b.name)}</b><small>${esc(b.en)} ${speakBtn(b.en)}</small></div></div>
            <div class="price"><b>+${b.income} 🪙/ngày</b><span class="tag">hoàn vốn ~${days} ngày</span></div></div>
          <div class="example"><div class="en">${esc(b.say[0])} ${speakBtn(b.say[0])}</div><div class="vi">${esc(b.say[1])}</div></div>
          ${has ? '<span class="tag good">✅ Đã sở hữu</span>' : `<button class="btn primary" data-buybiz="${b.id}" ${s.coins >= b.cost ? '' : 'disabled'}>Đầu tư ${fmt(b.cost)} 🪙</button>`}
        </div>`;
      }).join('')}
      ${owned.length ? `<h3 class="section-title">Tài sản của bạn <small>${owned.length} cơ sở</small></h3>
        <div class="list">${owned.map((b) => `<div class="dict"><b>${b.icon}</b><span>${esc(b.name)}</span><i>+${b.income}/ngày</i></div>`).join('')}</div>` : ''}
      <p class="meta center">Từ hay dùng: invest (đầu tư), investment (khoản đầu tư), profit (lợi nhuận), income /ˈɪn.kʌm/ (thu nhập).</p>
    </main>`;
}

// ================= Tiệm quà: quà lưu niệm & vật phẩm =================
function allSouvenirs() { return Object.values(SOUVENIRS).flat(); }

function renderGifts() {
  const s = st(), c = cityOf();
  const tab = ctx.tab || 'souvenir';
  const tabs = `<div class="seg"><button class="${tab === 'souvenir' ? 'on' : ''}" data-tab="souvenir">🎁 Quà & truyện</button><button class="${tab === 'items' ? 'on' : ''}" data-tab="items">🧰 Vật phẩm</button></div>`;
  let body = '';
  if (tab === 'souvenir') {
    const list = SOUVENIRS[c.id] || [];
    body = `<p class="note">Mỗi món quà mở một <b>truyện ngắn tiếng Anh</b> về ${c.name}: đọc, nghe từng câu, trả lời đúng câu hỏi được thưởng +20 🪙.</p>
      ${list.map((g) => {
        const has = s.souvenirs.includes(g.id);
        return `<div class="card good">
          <div class="row"><div class="gname"><span class="icon">${g.icon}</span><div><b>${esc(g.name)}</b><small>📖 ${esc(g.title)}</small></div></div>
            ${has ? (s.read[g.id] ? '<span class="tag good">✅ Đã đọc</span>' : '<span class="tag hot">Chưa đọc</span>') : `<b>${fmt(g.cost)} 🪙</b>`}</div>
          ${has ? `<button class="btn primary" data-story="${c.id}:${g.id}">Đọc truyện</button>` : `<button class="btn" data-buygift="${g.id}" ${s.coins >= g.cost ? '' : 'disabled'}>Mua quà</button>`}
        </div>`;
      }).join('')}
      <p class="meta center">Bộ sưu tập: <b>${s.souvenirs.length}/${allSouvenirs().length}</b> món từ ${ROUTE.length} thành phố</p>`;
  } else {
    body = Object.entries(ITEMS).map(([k, it]) => {
      const have = k === 'freeze' ? s.freezes : s.hints;
      const full = k === 'freeze' && s.freezes >= it.max;
      return `<div class="card good">
        <div class="row"><div class="gname"><span class="icon">${it.icon}</span><div><b>${esc(it.name)}</b><small>Đang có: ${have}</small></div></div><b>${fmt(it.cost)} 🪙</b></div>
        <p class="note">${esc(it.about)}</p>
        <button class="btn" data-buyitem="${k}" ${s.coins >= it.cost && !full ? '' : 'disabled'}>${full ? 'Đã đủ tối đa' : 'Mua'}</button>
      </div>`;
    }).join('');
  }
  return `${header()}${backbar('Tiệm quà ' + c.name)}<main class="page">${tabs}${body}</main>`;
}

function findSouvenir(cityId, id) { return (SOUVENIRS[cityId] || []).find((g) => g.id === id); }

function renderStory() {
  const g = findSouvenir(ctx.city, ctx.id);
  if (!ctx.opts) ctx.opts = shuffle(g.q[1].map((t, i) => ({ text: t, ok: i === g.q[2] })));
  return `${header()}${backbar('📖 ' + g.title, 'gifts')}
    <main class="page">
      <div class="card big">
        <div class="logo">${g.icon}</div>
        <h2 class="center">${esc(g.title)}</h2>
        <button class="btn" data-act="story-play">${ctx.playing ? '⏹ Dừng đọc' : '🔊 Nghe cả truyện'}</button>
        ${g.story.map(([en, vi], i) => `<div class="example">
          <div class="en">${esc(en)} ${speakBtn(en)}</div>
          ${ctx.show && ctx.show[i] ? `<div class="vi">${esc(vi)}</div>` : `<button class="link-btn" data-vi="${i}">Xem nghĩa</button>`}
        </div>`).join('')}
      </div>
      <div class="card q"><div class="q-label">❓ Câu hỏi đọc hiểu</div><div class="q-word vi en-s">${esc(g.q[0])}</div></div>
      <div class="opts">${ctx.opts.map((o, i) => {
        let cls = ''; if (ctx.answered != null) { if (o.ok) cls = 'ok'; else if (i === ctx.answered) cls = 'bad'; else cls = 'dim'; }
        return `<button class="opt ${cls}" data-storyans="${i}" ${ctx.answered != null ? 'disabled' : ''}>${esc(o.text)}</button>`;
      }).join('')}</div>
      ${ctx.answered != null ? dock(`<button class="btn primary big" data-go="gifts">Xong ›</button>`) : ''}
    </main>`;
}

// ================= Vẽ màn hình =================
function render() {
  const s = st();
  if (!s) { $app.innerHTML = renderWelcome(); return; }
  S.rollDay();
  const map = { garden: renderGarden, family: renderFamily, pair: renderPair, exams: renderExams, exam: renderExam, grammar: renderGrammar, gram: renderGram, translate: renderTranslate, trans: renderTrans, speak: renderSpeak, library: renderLibrary, reading: renderReading, write: renderWrite, invest: renderInvest, gifts: renderGifts, story: renderStory, tprac: renderTravelPractice, sights: renderSights, food: renderFood, home: renderHome, lesson: renderLesson, review: renderReview, games: renderGames, game: renderGame, market: renderMarket, airport: renderAirport, dict: renderDict, profile: renderProfile };
  $app.innerHTML = (map[screen] || renderHome)();
  fillPhotos();
}

// ================= Xử lý chạm =================
document.addEventListener('click', (e) => {
  const t = e.target.closest('button, [data-act]');
  if (!t) return;
  const d = t.dataset;

  if (d.say || d.saySlow) {
    // đang nghe mà phát câu mẫu thì micro thu luôn giọng máy rồi chấm nhầm là người học nói
    if (screen === 'speak' && ctx.on) { toast('Máy đang nghe bạn. Nói xong rồi hãy bấm nghe mẫu nhé'); return; }
    speak(d.say || d.saySlow, !d.say);
    if (ctx.playing) { ctx.playing = false; render(); }
    return;
  }
  if (d.go) { go(d.go); return; }
  if (d.soon) { toast(d.soon); return; }
  if (d.game) { startGame(d.game); return; }
  if (d.detail) { sheet = { id: d.detail }; render(); const id = d.detail; if (id.startsWith('w:')) speak(WORDS[id.slice(2)].word); return; }

  // Đoán nghĩa trong bài học
  if (d.guess != null && screen === 'lesson') {
    ctx.guess.answered = +d.guess; render(); return;
  }

  // Trả lời trắc nghiệm
  if (d.ans != null) {
    const i = +d.ans;
    if (screen === 'lesson' && ctx.quiz) {
      const Q = ctx.quiz; if (Q.answered != null) return;
      Q.answered = i; const ok = Q.list[Q.idx].opts[i].ok;
      Q.results.push(ok); (ctx.fam ? S.practice : S.grade)(Q.list[Q.idx].id, ok); S.save();
      renderAnswer(); return;
    }
    if (screen === 'tprac') {
      const T = ctx; if (T.answered != null) return;
      T.answered = i; const q = T.list[T.idx]; const ok = q.opts[i].ok;
      recordTravel(q.id, ok); renderAnswer(); return;
    }
    if (screen === 'review') {
      const R = ctx; if (R.answered != null) return;
      R.answered = i; const ok = R.q.opts[i].ok;
      R.total++; if (ok) { R.right++; addCoins(3); }
      S.grade(R.q.id, ok);
      if (!ok && (R.retry[R.q.id] || 0) < 2) { R.retry[R.q.id] = (R.retry[R.q.id] || 0) + 1; R.queue.splice(Math.min(R.idx + 3, R.queue.length), 0, R.q.id); }
      st().daily.reviewed++; S.save(); checkMission();
      renderAnswer(); return;
    }
    if (screen === 'game') {
      const G = ctx; if (G.answered != null) return;
      G.answered = i; const ok = G.q.opts[i].ok;
      gameReward(ok, G.q.id);
      if (G.game === 'speed') {
        G.total++; if (ok) G.score++;
        render();
        setTimeout(() => { if (screen === 'game' && ctx === G) { G.q = null; G.answered = null; renderTop(); } }, ok ? 450 : 1200);
        return;
      }
      if (G.game === 'listen' && ok) G.score++;
      renderAnswer(); return;
    }
    if (screen === 'market' && sheet) {
      if (sheet.answered != null) return;
      sheet.answered = i; sheet.ok = sheet.q.opts[i].ok;
      if (sheet.ok) { haggleKeys(); st().noHaggle.keys = st().noHaggle.keys.filter((k) => k !== haggleKey(sheet)); } else S.slip(sheet.q.id);
      S.save();
      render(); return;
    }
  }

  if (d.tile != null) { ctx.chosen.push(+d.tile); render(); return; }
  if (d.card != null) { flipCard(+d.card); return; }
  if (d.trade) {
    const [side, good] = d.trade.split(':');
    sheet = { side, good, qty: side === 'sell' ? (st().bag[good]?.qty || 0) : 1, phase: 'qty' };
    render(); return;
  }
  if (d.qty) {
    const s = st(), g = GOODS.find((x) => x.id === sheet.good), p = priceOf(g);
    const max = sheet.side === 'buy' ? Math.floor(s.coins / p) : (s.bag[g.id]?.qty || 0);
    sheet.qty = Math.max(1, Math.min(max, sheet.qty + +d.qty)); render(); return;
  }
  if (d.fly) { fly(d.fly); return; }
  if (d.tab) { ctx = { tab: d.tab }; sheet = null; render(); window.scrollTo(0, 0); return; }
  if (d.buybiz) {
    const b = allBiz().find((x) => x.id === d.buybiz), s = st();
    if (s.coins < b.cost || s.biz[b.id]) return;
    s.coins -= b.cost; s.biz[b.id] = 1; S.save(); toast(`💼 Đã đầu tư ${b.name}! +${b.income} 🪙 mỗi ngày học`); speak(b.say[0]); render(); return;
  }
  if (d.buygift) {
    const g = allSouvenirs().find((x) => x.id === d.buygift), s = st();
    if (s.coins < g.cost || s.souvenirs.includes(g.id)) return;
    s.coins -= g.cost; s.souvenirs.push(g.id); S.save(); toast(`🎁 Đã mua ${g.name}. Mở truyện để đọc nhé!`); render(); return;
  }
  if (d.buyitem) {
    const it = ITEMS[d.buyitem], s = st();
    if (s.coins < it.cost) return;
    if (d.buyitem === 'freeze') { if (s.freezes >= it.max) return; s.freezes++; } else s.hints += it.pack;
    s.coins -= it.cost; S.save(); toast(`Đã mua ${it.name}`); render(); return;
  }
  if (d.story) { const [city, id] = d.story.split(':'); screen = 'story'; ctx = { city, id, show: {} }; sheet = null; window.scrollTo(0, 0); render(); return; }
  if (d.reading) { stopSpeak(); screen = 'reading'; ctx = { id: d.reading, show: {}, qi: null, right: 0 }; sheet = null; renderTop(); return; }
  if (d.trdir) { st().transDir = d.trdir; S.save(); render(); return; }
  if (d.trlevel) { startTrans(+d.trlevel, d.trpass); return; }
  if (d.exam) { startExam(d.exam); return; }
  if (d.exans != null) { const [n, v] = d.exans.split(':'); examSet(+n, v); render(); return; }
  if (d.extab) { examTab(d.extab); return; }
  if (d.exfilter) { ctx.onlyWrong = d.exfilter === 'wrong'; render(); return; }
  if (d.gram) { startGram(d.gram); return; }
  if (d.family) { go('family', { root: d.family }); return; }
  if (d.pair) { startPair(d.pair); return; }
  if (d.popt != null) { pairAnswer(+d.popt); return; }
  if (d.rtile != null) { reflexPick(+d.rtile); return; }
  if (d.rback != null) { if (!ctx.result) { ctx.chosen.splice(+d.rback, 1); render(); } return; }
  if (d.gopt != null) { if (!ctx.res) gramAnswer(ctx.opts[+d.gopt]); return; }
  if (d.word) { sheet = { id: d.word }; render(); speak(WORDS[d.word.slice(2)].word); return; }
  if (d.readans != null) {
    if (ctx.answered != null) return;
    ctx.answered = +d.readans; if (ctx.opts[ctx.answered].ok) ctx.right++;
    renderAnswer(); return;
  }
  if (d.vi != null) { ctx.show[+d.vi] = true; render(); return; }
  if (d.storyans != null) {
    if (ctx.answered != null) return;
    ctx.answered = +d.storyans; const ok = ctx.opts[ctx.answered].ok; const s = st();
    if (ok && !s.read[ctx.id]) { s.read[ctx.id] = true; s.coins += 20; toast('✅ Chính xác! +20 🪙'); }
    else if (ok) toast('✅ Chính xác!'); S.save(); render(); return;
  }
  if (d.dish != null) { sheet = { dish: +d.dish }; render(); return; }
  if (d.fix != null) { applyFix(+d.fix, d.rep); return; }

  switch (d.act) {
    case 'start': {
      const name = (document.getElementById('name').value || '').trim();
      if (!name) { toast('Nhập tên nhà buôn trước nhé'); return; }
      S.set(S.freshState(name));
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
      go('home'); return;
    }
    case 'w-check': checkWriting(); return;
    case 'w-new': {
      // câu chưa kiểm tra thì mang theo sang từ mới, đỡ phải gõ lại
      const text = ctx.result || ctx.loading ? '' : (document.getElementById('wtext') || {}).value || '';
      st().draft = null; startWrite(text); saveDraft(text); return;
    }
    case 'w-usefix': ctx.text = ctx.result.fixed; ctx.result = null; render(); checkWriting(); return;
    case 'w-ex': ctx.text = (document.getElementById('wtext') || {}).value || ''; ctx.showEx = true; render(); return;
    case 'extra': ctx = startLesson(true); renderTop(); autoSayCurrent(); return;
    case 'lesson-next': lessonNext(); return;
    case 'reveal': ctx.phase = 'reveal'; renderTop(); { const id = ctx.queue[ctx.idx]; if (id.startsWith('w:')) speak(WORDS[id.slice(2)].word); } return;
    case 'quiz-next': ctx.quiz.idx++; ctx.quiz.answered = null; checkMission(); renderTop(); return;
    case 'review-next': ctx.idx++; ctx.q = null; ctx.answered = null; renderTop(); return;
    case 'listen-next': ctx.idx++; ctx.q = null; ctx.answered = null; renderTop(); sayListen(); return;
    case 'build-clear': ctx.chosen = []; render(); return;
    case 'build-check': {
      const G = ctx, w = WORDS[G.rounds[G.idx].slice(2)];
      const ok = G.chosen.map((i) => G.tiles[i]).join('|') === w.parts.map((p) => p[0]).join('|');
      G.result = ok ? 'ok' : 'bad'; if (ok) G.score++;
      gameReward(ok, G.rounds[G.idx]); renderAnswer(); speak(w.word); return;
    }
    case 'build-next': ctx.idx++; buildTiles(); renderTop(); return;
    case 'hint': {
      const q = currentQ(); const s = st();
      if (!q || q.hinted || s.hints <= 0) return;
      const wrong = q.opts.map((o, i) => (o.ok ? -1 : i)).filter((i) => i >= 0);
      q.hidden = pick(wrong, 2); q.hinted = true; s.hints--; S.save(); render(); return;
    }
    case 'tprac-food': startTravelPractice('food'); return;
    case 'tprac-sights': startTravelPractice('sights'); return;
    case 'tp-clear': ctx.chosen = []; render(); return;
    case 'tp-check': {
      const T = ctx, q = T.list[T.idx];
      const ok = T.chosen.map((i) => T.tiles[i]).join(' ') === q.arrange.join(' ');
      T.result = ok ? 'ok' : 'bad'; recordTravel(q.id, ok); renderAnswer(); speak(q.arrange.join(' ')); return;
    }
    case 'tp-next': ctx.idx++; ctx.answered = null; prepArrange(); renderTop(); sayCurrentTP(); return;
    case 'sheet-close': sheet = null; render(); return;
    case 'trade-go':
      if (canHaggleNow(sheet)) {
        haggleKeys().push(haggleKey(sheet)); S.save(); // khóa trước, trả lời đúng thì mở lại
        sheet.phase = 'haggle'; sheet.q = makeQuestion(pick(learnedWordIds(), 1)[0]); sheet.answered = null;
        render(); { const t = sheet.q.autoSay; if (t) speakSoon(t, 300); }
      } else doTrade(false);
      return;
    case 'trade-done': doTrade(sheet.ok); return;
    case 'story-play': {
      if (ctx.playing) { ctx.playing = false; stopSpeak(); render(); return; }
      const T = ctx, run = {}; T.playing = run;
      speak(findSouvenir(T.city, T.id).story.map((x) => x[0]).join(' '), false, () => { if (ctx === T && T.playing === run) { T.playing = false; render(); } });
      render(); return;
    }
    case 'sp-listen': speakListen(); return;
    case 'sp-stop': finishListen(); return;
    case 'sp-show': stopListen(); ctx.on = false; ctx.show = true; render(); return;
    case 'sp-kb': stopListen(); ctx.on = false; ctx.note = ''; st().kbMic = true; S.save(); render(); return;
    case 'sp-mic': ctx.note = ''; ctx.silent = 0; ctx.kb = false; st().kbMic = false; S.save(); render(); return;
    case 'sp-grade': {
      const text = document.getElementById('sptext').value.trim();
      if (!text) { toast('Chưa có chữ nào. Bấm micro trên bàn phím rồi nói nhé'); return; }
      speakHeard([text]); return;
    }
    case 'sp-again': speakStep(0); return;
    case 'sp-next': case 'sp-skip': speakStep(1); return;
    case 'sp-retry': startSpeak(ctx.list.filter((_, i) => !ctx.results[i]), ctx.title, ctx.from); renderTop(); return;
    case 'tr-check': transCheck(); return;
    case 'tr-hint': ctx.hint = true; render(); return;
    case 'tr-model': ctx.res = { status: 'shown' }; renderAnswer(); return;
    case 'tr-again': ctx.res = null; ctx.lt = null; renderTop(); return;
    case 'tr-mine': transPass(); transStep(); return;
    case 'tr-next': transStep(); return;
    case 'tr-retry': openTrans({ ...ctx, list: ctx.list.filter((_, i) => !ctx.ok[i]) }); return;
    case 'ex-play': examPlay(0); return;
    case 'ex-resume': examPlay(ctx.line); return;
    case 'ex-stop': stopSpeak(); ctx.playing = false; render(); return;
    case 'ex-submit': examSubmit(); return;
    case 'ex-text': ctx.showText = !ctx.showText; render(); return;
    case 'fam-learn': {
      const f = famOf(ctx.root);
      ctx = { fam: f.root, queue: famIds(f).filter((id) => !st().items[id]), idx: 0, phase: 'show', quiz: null };
      screen = 'lesson'; renderTop(); autoSayCurrent(); return;
    }
    case 'fam-quiz': ctx = { fam: ctx.root, queue: [], idx: 0, quiz: famQuiz(ctx.root) }; screen = 'lesson'; renderTop(); return;
    case 'pair-go': pairQuiz(); return;
    case 'pair-next': ctx.idx++; ctx.picked = null; renderTop(); return;
    case 'reflex-next': reflexNext(); return;
    case 'gm-go': ctx.phase = 'quiz'; gramPrep(); renderTop(); return;
    case 'gm-mix': startGram(null); return;
    case 'gm-clear': ctx.chosen = []; render(); return;
    case 'gm-check': {
      const kind = getQ(ctx.list[ctx.idx]).kind, text = kind === 'order' ? ctx.chosen.map((i) => ctx.tiles[i]).join(' ') : document.getElementById('gmtext').value.trim();
      if (!text || (/fix|say/.test(kind) && text.split(/\s+/).length < 2)) { toast(kind === 'type' ? 'Điền vào chỗ trống trước nhé' : 'Viết cả câu rồi hãy chấm nhé'); return; }
      document.activeElement?.blur(); gramAnswer(text); return;
    }
    case 'gm-show': gramAnswer(null); return;
    case 'gm-mine': gramScore(true); gramNext(); return;
    case 'gm-next': gramNext(); return;
    case 'rd-ask': readQuestion(0); return;
    case 'rd-next': readQuestion(ctx.qi + 1); return;
    case 'rd-peek': ctx.peek = true; render(); return;
    case 'rd-aloud': startSpeak(READINGS.find((x) => x.id === ctx.id).text.map(([en, vi]) => ({ en, vi })), 'Thư viện · Đọc to', 'library'); renderTop(); return;
    case 'rd-play': {
      if (ctx.playing) { ctx.playing = false; stopSpeak(); render(); return; }
      const T = ctx, run = {}; T.playing = run;
      speak(READINGS.find((x) => x.id === T.id).text.map((x) => x[0]).join(' '), false, () => { if (ctx === T && T.playing === run) { T.playing = false; render(); } });
      render(); return;
    }
    case 'backup': saveBackup(); return;
    case 'export': ctx = { code: S.exportCode() }; render();
      if (navigator.clipboard) navigator.clipboard.writeText(ctx.code).then(() => toast('Đã chép mã vào bộ nhớ tạm'), () => {});
      return;
    case 'import': ctx = { importing: true }; render(); return;
    case 'import-go': restoreFrom(document.getElementById('importcode').value); return;
    case 'reset':
      if (confirm('Xóa toàn bộ tiến độ? Không hoàn tác được.')) { S.reset(); screen = 'home'; render(); }
      return;
  }
});

function flipCard(i) {
  const G = ctx;
  if (G.lock || G.open.includes(i) || G.matched.has(G.cards[i].wid)) return;
  G.open.push(i);
  if (G.cards[i].en) speak(G.cards[i].text);
  if (G.open.length === 2) {
    G.moves++;
    const [a, b] = G.open.map((k) => G.cards[k]);
    if (a.wid === b.wid) { G.matched.add(a.wid); G.open = []; addCoins(2); }
    else { G.lock = true; setTimeout(() => { G.open = []; G.lock = false; render(); }, 900); }
  }
  render();
}

function fly(id) {
  const s = st(), c = CITIES.find((x) => x.id === id);
  if (!s.visited.includes(id)) {
    if (!c.ready) { toast('Nội dung thành phố này đang soạn'); return; }
    if (s.coins < c.ticket) { toast('Chưa đủ xu mua vé'); return; }
    if (S.solidCount('w:') < c.needWords) { toast('Chưa đủ từ nhớ chắc'); return; }
    s.coins -= c.ticket; s.visited.push(id);
  }
  s.city = id; S.save();
  toast(`✈️ Đã tới ${c.name}!`); go('home');
}

// Phím Enter ở màn hình chào
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'name') document.querySelector('[data-act="start"]').click(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    S.save(); stopSpeak(); stopListen();
    if (screen === 'speak' && ctx.on) { ctx.on = false; render(); }
    return;
  }
  // mở lại app (thường là sáng hôm sau): tính ngày mới và vẽ lại, trừ khi đang làm dở
  if (!st()) return;
  const newDay = S.rollDay();
  if (['home', 'market'].includes(screen) && !sheet) render();
  else if (newDay && ((screen === 'lesson' && (!ctx.queue || !ctx.queue.length || (ctx.quiz && ctx.quiz.idx >= ctx.quiz.list.length))) || (screen === 'review' && ctx.idx >= ctx.queue.length))) go('home');
});
// Lưu câu đang viết dở
document.addEventListener('input', (e) => { if (e.target.id === 'trtext' && screen === 'trans') ctx.text = e.target.value; });
document.addEventListener('input', (e) => { if (e.target.id === 'wtext' && screen === 'write') saveDraft(e.target.value); });
// Khôi phục từ tệp
document.addEventListener('change', async (e) => {
  if (e.target.id !== 'importfile' || !e.target.files[0]) return;
  restoreFrom(await e.target.files[0].text());
});

// ================= Khởi động =================
S.load();
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
