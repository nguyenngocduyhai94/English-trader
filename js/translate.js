// Luật của phần Tập dịch (không đụng giao diện, kiểm thử bằng `npm test`).
// Không có AI: app chỉ so với các cách dịch đã soạn sẵn. Khớp thì chắc chắn đúng;
// không khớp thì CHƯA CHẮC sai, nên app chỉ ra chỗ khác nhau để người học tự quyết.
import { numWords, SHORT, isForm, VI_MARKS, spellWhy } from './logic.js';
import { LEVELS } from './translations.js';

// ---------- Mẫu câu: (a|b) và [x] ----------
function expand(src) {
  let i = 0;
  const alts = (end) => {
    const out = []; let cur = [''];
    for (;;) {
      const c = src[i];
      if (c === undefined || c === end) { if (c !== end) throw new Error(`Thiếu "${end}": ${src}`); i++; return [...out, ...cur]; }
      i++;
      if (c === '|') { out.push(...cur); cur = ['']; }
      else if (c === '(' || c === '[') { const sub = c === '(' ? alts(')') : [...alts(']'), '']; cur = cur.flatMap((x) => sub.map((y) => x + y)); }
      else cur = cur.map((x) => x + c);
    }
  };
  return [...new Set(alts(undefined).map((s) => s.replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim()).map((s) => s[0].toUpperCase() + s.slice(1)))];
}
const cache = new Map();
export function variants(pattern) {
  if (!cache.has(pattern)) cache.set(pattern, expand(pattern));
  return cache.get(pattern);
}

const parseKeys = (s) => s.split(/;\s*/).map((k) => { const [en, vi] = k.split('='); return { en, vi: vi.split('|') }; });
const toItem = (row, id) => ({ id, pattern: row[0], en: variants(row[0])[0], vi: row[1], keys: parseKeys(row[2]), note: row[3] });

// Bài của một level: level câu là một danh sách, level đoạn là nhiều đoạn
export const levelItems = (L) => (L.items ? L.items.map((r, i) => toItem(r, `${L.n}.${i}`)) : L.passages.flatMap((p) => passageItems(p)));
export const passageItems = (p) => p.items.map((r, i) => toItem(r, `${p.id}.${i}`));
export const getLevel = (n) => LEVELS.find((L) => L.n === n);

// ---------- Việt → Anh ----------
const MORE_SHORT = { "there's": 'there is', "who's": 'who is', "how's": 'how is', "i've": 'i have', "we've": 'we have', "you've": 'you have', "they've": 'they have', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not', "wasn't": 'was not', "weren't": 'were not', "aren't": 'are not', "wouldn't": 'would not', "shouldn't": 'should not', "mustn't": 'must not', "he'll": 'he will', "she'll": 'she will', "it'll": 'it will', "you'll": 'you will', "they'll": 'they will', "we'd": 'we would', "she'd": 'she would', "he'd": 'he would', "you'd": 'you would', "they'd": 'they would' };
const SPELL_US = { colour: 'color', centre: 'center', traveller: 'traveler', travelling: 'traveling', travelled: 'traveled', favourite: 'favorite', cheque: 'check', ok: 'okay', chilli: 'chili', 'viet nam': 'vietnam' };
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

// Giữ chữ người học viết (raw) để đánh dấu, kèm dạng chuẩn (t) để so
function tokens(text) {
  const s = plain(text).replace(/[’‘`´]/g, "'").replace(/\b([ap])\.\s?m\b\.?/gi, '$1m').replace(/(\d)(am|pm)\b/gi, '$1 $2')
    .replace(/(\d+):00\b/g, '$1').replace(/\$\s?(\d+)/g, '$1 dollars').replace(/%/g, ' percent ').replace(/\bviet nam\b/gi, 'Vietnam').replace(/(\d),(\d{3})\b/g, '$1$2');
  const out = [];
  for (const raw of s.split(/[^A-Za-z0-9']+/).map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean)) {
    let w = raw.toLowerCase();
    w = SPELL_US[w] || w;
    // "its" (của nó) khác "it's" (it is): viết thì phải phân biệt
    const full = (w !== 'its' && SHORT[w]) || MORE_SHORT[w] || (w === 'cannot' ? 'can not' : /^\d{1,2}$/.test(w) ? numWords(+w) : w);
    for (const t of full.split(' ')) if (t !== 'please') out.push({ raw, t });
  }
  return out;
}

function align(exp, got) {
  const n = exp.length, m = got.length;
  // thay một từ bằng một dạng khác / viết sai của chính nó thì "rẻ" hơn thay bằng từ lạ
  const cost = (a, b) => (a === b ? 0 : related(a, b) ? 0.6 : 1.1);
  const D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + cost(exp[i - 1].t, got[j - 1].t), D[i - 1][j] + 1, D[i][j - 1] + 1);
  const ops = [];
  for (let i = n, j = m; i || j;) {
    if (i && j && D[i][j] === D[i - 1][j - 1] + cost(exp[i - 1].t, got[j - 1].t)) { i--; j--; ops.unshift({ op: exp[i].t === got[j].t ? 'ok' : 'sub', want: exp[i].t, got: got[j].t, i, j }); }
    else if (i && D[i][j] === D[i - 1][j] + 1) { i--; ops.unshift({ op: 'miss', want: exp[i].t, i, j }); }
    else { j--; ops.unshift({ op: 'extra', got: got[j].t, i, j }); }
  }
  return { dist: D[n][m], ops };
}

const IRREG = ['go went gone goes going', 'have has had having', 'do does did done', 'buy bought', 'sell sold', 'pay paid', 'take took taken taking', 'get got gotten getting', 'leave left leaving', 'send sent', 'say said', 'tell told', 'eat ate eaten', 'ride rode ridden riding', 'see saw seen', 'know knew known', 'think thought', 'lose lost losing', 'give gave given giving', 'make made making', 'speak spoke spoken', 'meet met', 'hear heard', 'rise rose risen rising', 'begin began begun', 'come came coming', 'write wrote written writing', 'keep kept',
  'be is are am was were been being', 'good better best', 'bad worse worst', 'many more most', 'little less least', 'child children', 'this these', 'that those', 'i me my mine', 'he him his', 'she her hers', 'we us our ours', 'they them their theirs'];
const VERBS = IRREG.findIndex((g) => g.startsWith('be ')); // các nhóm đứng trước là động từ thường
const FAMILY = {};
IRREG.forEach((g, k) => g.split(' ').forEach((w) => { FAMILY[w] = k; }));
const PRONOUN = new Set(IRREG.slice(-5).join(' ').split(' '));
const stem = (w) => w.replace(/(ies|ied)$/, 'y').replace(/(ing|ed|es|er|est|ly|s|e)$/, '').replace(/(.)\1$/, '$1');
const sameFamily = (a, b) => (FAMILY[a] !== undefined && FAMILY[a] === FAMILY[b]) || isForm(a, b) || isForm(b, a) || (Math.min(a.length, b.length) >= 3 && stem(a) === stem(b) && stem(a).length >= 3);
function lev(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j - 1] + (a[i - 1] !== b[j - 1]), row[j] + 1, next[j - 1] + 1); row = next; }
  return row[b.length];
}
const typo = (a, b) => b.length >= 4 && a.length >= 3 && a[0] === b[0] && lev(a, b) <= (b.length >= 7 ? 2 : 1);
const related = (a, b) => sameFamily(a, b) || typo(a, b) || typo(b, a) || (ART.has(a) && ART.has(b)) || (PREP.has(a) && PREP.has(b));

const ART = new Set(['a', 'an', 'the']);
const BE = new Set(['is', 'are', 'am', 'was', 'were', 'be', 'been']);
const PREP = new Set(['at', 'in', 'on', 'to', 'for', 'from', 'of', 'with', 'by', 'about', 'since', 'within', 'into', 'before', 'after']);
const ART_WHY = 'danh từ đếm được số ít cần có "a / an" (một cái bất kỳ) hoặc "the" (cái đã rõ là cái nào)';

// Nhóm bất quy tắc xếp theo thứ tự: nguyên mẫu, quá khứ, V3
function irregular(want, got) {
  const g = (IRREG[FAMILY[want]] || '').split(' ');
  if (BE.has(want) || FAMILY[want] === undefined || FAMILY[want] >= VERBS) return '';
  if (want === g[1]) return got === g[2] ? `"${want}" là quá khứ đơn, còn "${got}" là V3 (đi với have / has / had)` : `việc đã qua nên dùng "${want}", quá khứ của "${g[0]}"`;
  if (want === g[2]) return `"${want}" là V3 của "${g[0]}", dùng sau have / has / had hoặc trong câu bị động`;
  return want === g[0] ? `chỗ này động từ để nguyên mẫu "${want}"` : '';
}
function whyForm(want, got) {
  if (PRONOUN.has(want) && PRONOUN.has(got)) return `đại từ đổi dạng theo vị trí trong câu, chỗ này là "${want}"`;
  if (BE.has(want) && BE.has(got)) return /^(was|were)$/.test(want) && !/^(was|were)$/.test(got) ? 'việc đã qua nên dùng was / were' : 'động từ to be phải hợp với chủ ngữ và thời gian của câu (I am, he is, they are; quá khứ: was, were)';
  const irr = irregular(want, got);
  if (irr) return irr;
  if (want.endsWith('ing') && !got.endsWith('ing')) return 'chỗ này cần dạng V-ing';
  if (got.endsWith('ing')) return `chỗ này không dùng V-ing mà dùng "${want}"`;
  if (isForm(want, got) && /s$/.test(want)) return 'thiếu -s: danh từ số nhiều, hoặc động từ đi với he / she / it, phải thêm -s';
  if (isForm(got, want) && /s$/.test(got)) return 'thừa -s: danh từ số ít, hoặc động từ đi với I / you / we / they (hay đứng sau do, did, will, can), không thêm -s';
  if (isForm(want, got)) return 'việc đã xảy ra hoặc dạng V3 nên động từ thêm -ed';
  if (isForm(got, want)) return `chỗ này động từ để nguyên mẫu "${want}"`;
  if (/ly$/.test(want) && !/ly$/.test(got)) return 'bổ nghĩa cho động từ thì dùng trạng từ, thường có đuôi -ly';
  return `cùng một từ nhưng khác dạng; ở đây bản mẫu dùng "${want}"`;
}
const show = (w) => (w === 'i' ? 'I' : w);
function explain(o) {
  const { op } = o, want = o.want && show(o.want), got = o.got && show(o.got);
  if (op === 'move') return `Từ "${want}" nằm khác vị trí so với bản mẫu. Xem lại trật tự từ.`;
  if (op === 'sub') {
    if (ART.has(want) && ART.has(got)) return want === 'the' || got === 'the' ? `Bạn viết "${got}", bản mẫu dùng "${want}": "a / an" là một cái bất kỳ, "the" là cái người nghe đã biết.` : `Bạn viết "${got}", đúng là "${want}": "an" đứng trước âm nguyên âm, "a" đứng trước âm phụ âm.`;
    if (sameFamily(want, got)) return `Bạn viết "${got}", bản mẫu là "${want}": ${whyForm(want, got)}.`;
    if (typo(got, want)) return spellWhy(got, want);
    if (PREP.has(want) && PREP.has(got)) return `Giới từ: bạn dùng "${got}", bản mẫu dùng "${want}". Giới từ đi theo cụm nên học thuộc cả cụm.`;
    return `Bạn dùng "${got}", bản mẫu dùng "${want}". Nếu hai từ cùng nghĩa trong câu này thì vẫn được.`;
  }
  if (op === 'miss') {
    if (want === 'not') return 'Thiếu "not": câu tiếng Việt có ý phủ định, thiếu từ này thì nghĩa bị ngược.';
    if (ART.has(want)) return `Thiếu "${want}": ${ART_WHY}.`;
    if (BE.has(want)) return `Thiếu "${want}": tiếng Việt không có từ này, nhưng tiếng Anh cần động từ to be trước tính từ, danh từ hoặc V-ing.`;
    if (want === 'to') return 'Thiếu "to": cần có để nối hai động từ (want to go) hoặc chỉ nơi đến (go to…).';
    if (/^(do|does|did)$/.test(want)) return `Thiếu trợ động từ "${want}": câu hỏi và câu phủ định với động từ thường cần do / does / did.`;
    if (PREP.has(want)) return `Thiếu giới từ "${want}".`;
    return `So với bản mẫu thì thiếu "${want}".`;
  }
  if (got === 'not') return 'Thừa "not": có từ này thì nghĩa bị ngược so với câu tiếng Việt.';
  if (ART.has(got)) return `Thừa "${got}": bản mẫu không dùng mạo từ ở chỗ này.`;
  return `So với bản mẫu thì có thêm "${got}". Kiểm tra xem câu tiếng Việt có ý này không.`;
}

const FAR = 0.6; // khác quá nhiều thì chỉ ra từng từ không còn ích gì
// Chỗ khác gần như chắc là lỗi: thiếu mạo từ / to be / not, sai dạng từ, sai chính tả
const isSlip = ({ op, want, got }) => (op === 'miss' && (ART.has(want) || BE.has(want))) || want === 'not' || got === 'not' || (op === 'sub' && (sameFamily(want, got) || typo(got, want)));
// status: 'match' = khớp một cách dịch đúng; 'diff' = khác bản mẫu, chưa chắc sai
export function gradeEn(item, text) {
  const got = tokens(text), all = variants(item.pattern);
  let best = null;
  for (const v of all) {
    const exp = tokens(v), a = align(exp, got), score = a.dist / Math.max(exp.length, 1);
    if (!best || score < best.score) best = { v, score, ops: a.ops };
    if (!a.dist) break;
  }
  const telex = VI_MARKS.test(text);
  if (!best.score) return { status: 'match', best: best.v, others: otherWays(all, best.v), diffs: [], marks: [], telex };
  // cùng một từ vừa thiếu chỗ này vừa thừa chỗ kia = sai trật tự
  const ops = best.ops.filter((o) => o.op !== 'ok');
  for (const o of ops) {
    if (o.op !== 'extra') continue;
    const twin = ops.find((x) => x.op === 'miss' && x.want === o.got);
    if (twin) { twin.op = 'skip'; o.op = 'move'; o.want = o.got; }
  }
  const diffs = ops.filter((o) => o.op !== 'skip').map((o) => ({ op: o.op, want: o.want, got: o.got, slip: isSlip(o), why: explain(o) }));
  const bad = new Set(ops.filter((o) => o.op !== 'miss' && o.op !== 'skip').map((o) => o.j));
  const words = []; // chữ người học viết, kèm cờ khác mẫu
  got.forEach((g, j) => { const last = words[words.length - 1]; if (last && last.g === g.raw && got[j - 1].raw === g.raw && g.raw.includes("'")) last.bad = last.bad || bad.has(j); else words.push({ g: g.raw, text: g.raw, bad: bad.has(j) }); });
  return { status: 'diff', best: best.v, others: otherWays(all, best.v), diffs, marks: words.map(({ text: t, bad: b }) => ({ text: t, bad: b })), telex, slips: diffs.filter((d) => d.slip).length, far: best.score > FAR };
}

// Tối đa 2 cách nói tương đương, chọn những câu khác nhau nhiều nhất
function otherWays(all, used) {
  const seen = [used], out = [];
  while (out.length < 2) {
    let top = null, far = 0;
    for (const v of all) {
      const d = Math.min(...seen.map((s) => align(tokens(s), tokens(v)).dist));
      if (d > far) { far = d; top = v; }
    }
    if (!top) break;
    out.push(top); seen.push(top);
  }
  return out;
}

// ---------- Anh → Việt ----------
// Dời dấu thanh về cuối từ để "hoá" = "hóa", "thuỷ" = "thủy"
const TONE = /[\u0300\u0301\u0303\u0309\u0323]/g;
const viNorm = (s) => ' ' + s.toLowerCase().normalize('NFD').replace(/%/g, ' % ').replace(/[^\p{L}\p{M}\d%]+/gu, ' ').trim().split(' ')
  .map((w) => w.replace(TONE, '') + (w.match(TONE) || []).join('')).join(' ') + ' ';
// status: 'match' = thấy đủ ý chính; 'diff' = có ý app không tìm thấy (có thể do dùng từ khác)
export function gradeVi(item, text) {
  const noMarks = !VI_MARKS.test(text); // gõ tiếng Việt không dấu vẫn chấm được
  const norm = (s) => { const x = viNorm(s); return noMarks ? plain(x) : x; };
  const t = norm(text);
  const missing = item.keys.filter((k) => !k.vi.some((v) => t.includes(norm(v))));
  // câu gốc khẳng định mà bản dịch có "không, chưa, chẳng" (trừ chữ hỏi ở cuối câu) thì có thể bị ngược nghĩa
  const denies = (s) => / (không|chưa|chẳng|đừng) /.test(' ' + s.toLowerCase().normalize('NFC').replace(/[^\p{L}\d]+/gu, ' ').trim().replace(/ (không|chưa)$/, '') + ' ');
  // gõ không dấu thì "chùa" cũng thành "chua": bản mẫu có sẵn chữ đó thì không xét
  const plainNo = (s) => / (khong|chua) /.test(plain(viNorm(s)).replace(/ (khong|chua) $/, ' '));
  const negated = !denies(item.vi) && (noMarks ? plainNo(text) && !plainNo(item.vi) : denies(text));
  return { status: missing.length || negated ? 'diff' : 'match', missing, negated };
}
