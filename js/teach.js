// =============================================================
//  CÁCH DẠY TỪ: câu hỏi mở đầu → gốc từ → hình minh họa → nghĩa → chuyện nhỏ → ôn cả họ
//  ROOT_ART: hình + câu gợi nhớ của từng gốc. PIC: hình của từng mảnh gốc trong từ.
//  sceneSvg(w): tự vẽ hình chuyển động từ tiền tố (ra, vào, quay lại…) và hình của gốc.
// =============================================================
import { ROOTS, WORDS } from './data.js';

// gốc: [hình, câu gợi nhớ, cặp từ cho câu hỏi mở đầu (nếu khác từ đầu và từ cuối)]
export const ROOT_ART = {
  view: ['👁️', 'Cứ thấy view là nghĩ tới con mắt đang nhìn.', ['review', 'preview']],
  pay: ['💵', 'Cứ thấy pay là nghĩ tới bàn tay đưa tiền ra.', ['repay', 'prepay']],
  port: ['🧳', 'Cứ thấy port là nghĩ tới người đang xách vali. Mảnh ghép thêm cho biết xách đi đâu.', ['export', 'report']],
  serv: ['🛡️', 'Cứ thấy serv là nghĩ tới chuyện giữ cho khỏi mất.', ['reserve', 'preserve']],
  pens: ['⚖️', 'Ngày xưa trả tiền bằng cách đặt bạc lên cân. Thấy pens là nghĩ tới cái cân đó.'],
  fer: ['📦', 'Cứ thấy fer là nghĩ tới người đang bưng một gói đồ.', ['transfer', 'offer']],
  act: ['🛠️', 'Cứ thấy act là nghĩ tới đôi tay đang làm việc.', ['transaction', 'react']],
  change: ['🔄', 'Cứ thấy change là nghĩ tới hai thứ đổi chỗ cho nhau.'],
  go: ['🚶', 'Mảnh it bé xíu này là bước chân đi.', ['exit', 'transit']],
  turn: ['🌀', 'Cứ thấy turn là nghĩ tới một vòng quay.'],
  fund: ['💧', 'Cứ thấy fund ở đây là nghĩ tới dòng nước rót ra. Tiền cũng rót được.'],
  trade: ['🤝', 'Cứ thấy trade là nghĩ tới cái bắt tay mua bán.'],
  travel: ['🧭', 'Cứ thấy travel là nghĩ tới người lên đường.'],
  duct: ['🦮', 'Cứ thấy duct, duce là nghĩ tới chú chó dẫn đường.', ['produce', 'introduce']],
  tract: ['🧲', 'Cứ thấy tract là nghĩ tới nam châm đang kéo.', ['contract', 'attract']],
  merc: ['🛍️', 'Cứ thấy merc là nghĩ tới túi hàng mua bán.'],
  part: ['🍕', 'Cứ thấy part là nghĩ tới miếng bánh được cắt ra.', ['depart', 'department']],
  phone: ['🔊', 'Cứ thấy phone là nghĩ tới âm thanh.'],
  vis: ['👀', 'Cứ thấy vis, vid là nghĩ tới đôi mắt đang nhìn.', ['television', 'provide']],
  photo: ['💡', 'Cứ thấy photo là nghĩ tới ánh sáng.'],
  graph: ['✏️', 'Cứ thấy graph là nghĩ tới cây bút đang vẽ.'],
  cycl: ['🛞', 'Cứ thấy cycl là nghĩ tới bánh xe lăn tròn.', ['bicycle', 'recycle']],
  lingu: ['👅', 'Cứ thấy lingu là nghĩ tới cái lưỡi đang nói.'],
  flor: ['🌸', 'Cứ thấy flor là nghĩ tới bông hoa.'],
  tour: ['🗺️', 'Cứ thấy tour là nghĩ tới một vòng đi chơi rồi quay về.'],
  nation: ['🚩', 'Cứ thấy nation là nghĩ tới lá cờ của một nước.', ['national', 'international']],
  vest: ['🧥', 'Cứ thấy vest là nghĩ tới chiếc áo khoác.'],
  sign: ['✍️', 'Cứ thấy sign là nghĩ tới nét bút để lại dấu.', ['signature', 'design']],
  vent: ['🛬', 'Cứ thấy vent là nghĩ tới thứ gì đó đang tới.', ['event', 'prevent']],
  spect: ['🔍', 'Cứ thấy spect là nghĩ tới đôi mắt. Tiền tố cho biết mắt nhìn hướng nào.', ['respect', 'inspect']],
  pet: ['🥊', 'Cứ thấy pet ở đây là nghĩ tới hai võ sĩ giành cúp.'],
  sum: ['✊', 'Cứ thấy sum ở đây là nghĩ tới bàn tay lấy đồ.'],
  mot: ['🏃', 'Cứ thấy mot, mob là nghĩ tới thứ đang chạy.', ['promote', 'automobile']],
  tain: ['🤝', 'Cứ thấy tain là nghĩ tới bàn tay nắm chặt không buông.', ['sustain', 'maintain']],
  tect: ['☂️', 'Cứ thấy tect là nghĩ tới cây dù che ở trên.'],
  mit: ['✉️', 'Cứ thấy mit là nghĩ tới bưu điện. Tiền tố cho biết gửi đi hướng nào.', ['admit', 'submit']],
  grad: ['🪜', 'Cứ thấy grad là nghĩ tới từng bậc thang.', ['graduate', 'upgrade']],
  tend: ['🦒', 'Cứ thấy tend là nghĩ tới chú hươu vươn cổ ra.'],
  struct: ['🧱', 'Cứ thấy struct là nghĩ tới từng viên gạch xếp lên.', ['instruct', 'construct']],
  scrib: ['🖊️', 'Cứ thấy scrib là nghĩ tới cây bút đang viết.', ['describe', 'prescribe']],
  fect: ['⚒️', 'Cứ thấy fect là nghĩ tới chuyện làm ra một thứ gì đó.', ['infect', 'effect']],
  nov: ['✨', 'Cứ thấy nov là nghĩ tới đồ mới tinh.', ['innovation', 'renovate']],
  cess: ['🚶', 'Cứ thấy cess là nghĩ tới bước chân. Tiền tố cho biết đi hướng nào.', ['excess', 'success']],
  pos: ['📍', 'Cứ thấy pos hay pose là nghĩ tới bàn tay đặt đồ xuống. Tiền tố cho biết đặt ở đâu.', ['oppose', 'propose']],
  form: ['🔷', 'Cứ thấy form là nghĩ tới cái khuôn, cái hình.', ['inform', 'uniform']],
  urb: ['🏙️', 'Cứ thấy urb là nghĩ tới phố xá đông đúc.'],
  creas: ['🌱', 'Cứ thấy creas là nghĩ tới mầm cây đang lớn.'],
  dict: ['🗣️', 'Cứ thấy dict là nghĩ tới người đang nói.'],
  cept: ['🤲', 'Cứ thấy cept, ceive là nghĩ tới đôi tay đưa ra cầm lấy.', ['accept', 'except']],
  vert: ['🔃', 'Cứ thấy vert, vers là nghĩ tới thứ đang quay.', ['convert', 'advertise']],
  ject: ['⚾', 'Cứ thấy ject là nghĩ tới trái bóng bị ném đi. Tiền tố cho biết ném hướng nào.', ['project', 'reject']],
  press: ['🗜️', 'Cứ thấy press là nghĩ tới cái máy ép.', ['express', 'depress']],
  clud: ['🚪', 'Cứ thấy clud là nghĩ tới cánh cửa đóng lại.', ['include', 'conclude']],
  rupt: ['💥', 'Cứ thấy rupt là nghĩ tới thứ bị gãy, bị vỡ.', ['interrupt', 'bankrupt']],
};

// Mảnh gốc không nằm trong ROOT_ART (hoặc viết khác) thì lấy hình ở đây
const PIC = { serve: '🛡️', it: '🚶', duce: '🦮', duc: '🦮', visit: '🏠', vid: '👀', vide: '👀', vise: '👀', use: '🖐️', care: '👐', wire: '🔌', cash: '💵', pack: '📦', lock: '🔒', usual: '🙂', like: '❤️', agree: '👍',
  appear: '👻', cycle: '🛞', economy: '📈', weight: '⚖️', night: '🌙', book: '🔖', net: '🕸️', market: '🛒', work: '💼', partner: '🧑‍💼', member: '🙋', friend: '😊', culture: '🎭', scene: '🏞️', history: '📜',
  cover: '🧣', tradition: '🏮', industri: '🏭', employ: '👷', pete: '🥊', financ: '💹', afford: '👛', sume: '✊', come: '💰', mote: '🏃', viron: '⭕', pollut: '🛢️', new: '✨', miss: '✉️', forest: '🌲', gradu: '🪜',
  courage: '🦁', creat: '🎨', equal: '🟰', search: '🔎', scribe: '🖊️', centr: '🎯', ill: '🤒', fit: '💪', aware: '🧠', ease: '😌', treat: '💊', danger: '⚠️', script: '🖊️', mat: '🧠', mobile: '🚗', modern: '🆕',
  nect: '🪢', grade: '🪜', place: '📍', equip: '🧰', ground: '🌍', crowd: '👥', main: '✋', pand: '🎈', govern: '🏛️', neighbor: '🏡', crease: '🌱', rapid: '⚡', slight: '🤏', major: '🐘', minor: '🐜', portion: '🍰',
  pare: '⚖️', similar: '👯', estimate: '🧮', fluctu: '🌊', pose: '📍', posit: '📍', ceive: '🤲', verse: '🔃', clude: '🚪', bank: '🪑' };
export const picOf = (form) => PIC[form] || (ROOT_ART[form] || [])[0] || '';

const SUFFIX = [[/^-(er|or|ist)$/, '🧑'], [/^-(able|ible)$/, '✅'], [/^-ful$/, '💯'], [/^-less$/, '🚫'], [/^-(ship|hood)$/, '👥'], [/^-(ize|ise|ate)$/, '🔧'], [/^-ly$/, '👣'], [/./, '🏷️']];
const suffixPic = ([f, m]) => (m === 'vật làm' ? '⚙️' : SUFFIX.find(([re]) => re.test(f))[1]);

// Tiền tố nói về hướng nào thì vẽ hướng đó
const MOVE = { 'ex-': 'out', 'e-': 'out', 'ef-': 'out', 'im-': 'in', 'in-': 'in', 'intro-': 'in', 'en-': 'in', 'a-': 'toward', 'ac-': 'toward', 'ad-': 'toward', 'af-': 'toward', 'at-': 'toward', 'as-': 'toward', 'auto-': 'again',
  'bi-': 'two', 'multi-': 'many', 'uni-': 'many', 'co-': 'together', 'com-': 'together', 'con-': 'together', 'de-': 'down', 'dif-': 'apart', 'dis-': 'apart', 'infra-': 'under', 'sub-': 'under', 'sup-': 'under', 'sus-': 'under', 'suc-': 'forward',
  'under-': 'under', 'inter-': 'between', 'op-': 'face', 'ob-': 'face', 'of-': 'face', 'over-': 'over', 'super-': 'over', 'up-': 'up', 'per-': 'across', 'trans-': 'across', 'pre-': 'before', 'pro-': 'forward', 're-': 'back', 'tele-': 'far', 'un-': 'not' };
export function moveOf([f, m]) {
  if (/hẳn|kỹ/.test(m)) return 'strong';
  if (/^(dis|un)-$/.test(f)) return m === 'không' ? 'not' : /ngược/.test(m) ? 'undo' : 'apart';
  if (f === 're-') return m === 'lại' ? 'again' : 'back';
  if (f === 'de-') return m === 'ra' ? 'out' : /^(tách|rời khỏi)/.test(m) ? 'apart' : 'down';
  if (f === 'en-' && m === 'trong') return 'around';
  if (f === 'over-' && /suốt/.test(m)) return 'across';
  return MOVE[f];
}

const em = (e, x, y, dx = 0, dy = 0, size = 38, delay = .5) => `<text class="${dx || dy ? 'mv' : ''}" style="--x:${dx}px;--y:${dy}px;--d:${delay}s" x="${x}" y="${y}" font-size="${size}">${e}</text>`;
const line = (d, c = '') => `<path class="ink ${c}" d="${d}"/>`;
const arrow = (d) => `<path class="ink go" pathLength="1" d="${d}" marker-end="url(#ah)"/>`;
const DRAW = {
  out: (e) => line('M128 42 V30 H28 V126 H128 V114') + arrow('M136 78 H196') + em(e, 244, 90, -166),
  in: (e) => line('M192 42 V30 H292 V126 H192 V114') + arrow('M92 78 H178') + em(e, 242, 90, -190),
  toward: (e) => line('M20 122 H300') + em('🚩', 276, 108, 0, 0, 40) + arrow('M70 78 H164') + em(e, 208, 90, -160),
  forward: (e) => line('M20 122 H300') + arrow('M176 78 H286') + em(e, 138, 90, -90),
  before: (e) => line('M196 24 V128', 'dash') + line('M20 122 H300') + em('⏰', 250, 90) + arrow('M172 60 H124') + em(e, 86, 90, 100),
  back: (e) => arrow('M118 108 H214 C262 108 262 48 214 48 H116') + em(e, 72, 64, 170, 56),
  again: (e) => arrow('M196 40 A54 50 0 1 1 124 38') + em(e, 160, 92, 0, 6, 44),
  across: (e) => line('M16 112 H98 V128 M222 128 V112 H304') + line('M104 122 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0') + arrow('M66 58 C110 12 210 12 250 52') + em(e, 262, 98, -212),
  down: (e) => line('M60 34 H260', 'dash') + arrow('M226 44 V108') + em(e, 160, 116, 0, -58),
  up: (e) => line('M60 122 H260', 'dash') + arrow('M226 112 V44') + em(e, 160, 62, 0, 50),
  under: (e) => line('M70 46 H250 M88 46 V128 M232 46 V128') + arrow('M204 116 V62') + em(e, 156, 104, -120),
  over: (e) => line('M40 100 H280', 'dash') + arrow('M226 116 V44') + em(e, 160, 76, 0, 46),
  together: (e) => arrow('M44 78 H94') + arrow('M276 78 H226') + em(e, 136, 90, -96) + em(e, 184, 90, 96),
  apart: (e) => line('M160 26 V128', 'dash') + arrow('M146 78 H112') + arrow('M174 78 H208') + em(e, 74, 90, 66) + em(e, 246, 90, -66),
  between: (e) => em('🧍', 44, 94, 0, 0, 46) + em('🧍', 276, 94, 0, 0, 46) + arrow('M120 78 H76') + arrow('M200 78 H244') + em(e, 160, 90, 0, -46),
  face: (e) => em('🧍', 70, 94, 0, 0, 46) + arrow('M206 78 H172') + em(e, 132, 90, 120) + line('M20 122 H300'),
  not: (e) => em(e, 160, 92, 0, 0, 52) + '<path class="ink no" pathLength="1" d="M118 34 L202 118"/>',
  undo: (e) => arrow('M124 40 A54 50 0 1 0 196 38') + em(e, 160, 92, 0, 6, 44),
  around: (e) => '<ellipse class="ink go" pathLength="1" cx="160" cy="78" rx="96" ry="50"/>' + em('🧍', 160, 94, 0, 0, 46) + em(e, 252, 60, 0, 0, 26),
  far: (e) => em('🧍', 44, 94, 0, 0, 46) + '<path class="ink go" pathLength="1" d="M206 54 q-18 24 0 48 M178 44 q-26 34 0 68 M150 34 q-34 44 0 88"/>' + em(e, 254, 92, 0, 0, 44),
  two: (e) => em(e, 116, 94, -90, 0, 50) + em(e, 204, 94, 90, 0, 50),
  many: (e) => [52, 106, 160, 214, 268].map((x, i) => em(e, x, 92, 0, -40, 36, .3 + i * .15)).join(''),
  strong: (e) => arrow('M100 78 H56') + arrow('M220 78 H264') + em(e, 160, 98, 0, 14, 56),
};
const clean = (m) => m.replace(/\s*\(.*\)/, '');
const wrap = (body, label, still) => `<svg class="scene ${still ? 'still' : ''}" viewBox="0 4 320 130" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1 L8 5 L1 9" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/></marker></defs>${label ? `<text class="lab" x="160" y="18">${label}</text>` : ''}${body}</svg>`;

// end: hình kết quả cho từ không có tiền tố (chưa đoán thì để dấu ?)
export function sceneSvg(w, still = false, end = '') {
  const pre = w.parts.find((p) => p[2] === 'prefix'), rs = w.parts.filter((p) => p[2] === 'root'), suf = w.parts.filter((p) => p[2] === 'suffix').pop();
  if (pre) return wrap(DRAW[moveOf(pre)](picOf(rs[0][0])), clean(pre[1]), still);
  const xs = [...rs.map((p) => picOf(p[0])), ...(suf ? [suffixPic(suf)] : [])], step = 260 / (xs.length + 1);
  return wrap(xs.map((e, i) => em(e, 30 + step * (i + .5), 94, 0, -40, 48, .3 + i * .5) + `<text class="op" x="${30 + step * (i + 1)}" y="88">${i < xs.length - 1 ? '+' : '='}</text>`).join('') + (end ? em(end, 30 + step * (xs.length + .5), 94, 0, 0, 40) : `<text class="op q" x="${30 + step * (xs.length + .5)}" y="92">?</text>`), '', still);
}
// Thẻ tiền tố: cùng kiểu hình, vẽ một nhân vật chung
export const prefixScene = (a) => {
  const f = a.form.split(' / ')[0], m = a.senses[0].m;
  return a.kind === 'prefix' && moveOf([f, m]) ? wrap(DRAW[moveOf([f, m])]('📦'), clean(m), false) : '';
};

const short = (m) => m.split(/\s*[;,(]/)[0];
export const rootKeyOf = (id) => Object.keys(ROOTS).find((k) => ROOTS[k].words.includes(id));
export function hookOf(key) {
  const ws = ROOTS[key].words, form = ROOTS[key].form, pair = (ROOT_ART[key][2] || [ws[0], ws[ws.length - 1]]);
  if (ws.length < 2) return { form, one: [ws[0], short(WORDS[ws[0]].meaning)] };
  return { form, pair: pair.map((x) => [x, short(WORDS[x].meaning)]) };
}

// Chữ IN HOA trong lời giải thích là ý chính: đổi thành chữ thường có tô nền
export function keyMarks(text, esc) {
  return text.split(/((?<![\p{L}])\p{Lu}+(?:\s+\p{Lu}+)*(?![\p{L}]))/u).map((x, i, all) => {
    if (i % 2 === 0) return esc(x);
    if (x.length < 2 || x === 'IELTS') return esc(x);
    const start = !all.slice(0, i).join('').trim() || /[.!?:]\s*$/.test(all[i - 1]), low = x.toLowerCase();
    return `<mark class="key">${esc(start ? low[0].toUpperCase() + low.slice(1) : low)}</mark>`;
  }).join('');
}
