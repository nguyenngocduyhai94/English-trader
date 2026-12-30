// Luật chơi thuần (không đụng giao diện) để kiểm thử được bằng `npm test`.

// ---------- Nghĩa gần trùng: không được xuất hiện chung trong một câu trắc nghiệm ----------
const NEAR = [
  ['a:-ment', 'a:-tion', 'a:-ure'], ['a:-er', 'a:-or', 'a:-ist'], ['a:con-', 'a:co-'], ['a:un-', 'a:dis-', 'a:de-'],
  ['a:pre-', 'a:pro-'], ['a:-al', 'a:-ive'], ['a:over-', 'a:super-', 'a:trans-'],
  ['r:view', 'r:vis'], ['r:port', 'r:fer'], ['r:pay', 'r:pens'], ['r:trade', 'r:merc'], ['r:go', 'r:travel', 'r:tour'],
  ['w:bill', 'w:check', 'w:invoice', 'w:receipt'], ['w:traveler', 'w:tourist', 'w:visitor'], ['w:trader', 'w:merchant'],
  ['w:reserve', 'w:reservation'], ['w:depart', 'w:departure'], ['w:invest', 'w:investment'], ['w:transport', 'w:transfer'],
  ['w:deal', 'w:transaction', 'w:contract'], ['w:temple', 'w:shrine'], ['w:repay', 'w:refund', 'w:return'],
  ['w:pay', 'w:payment'], ['w:profit', 'w:interest'], ['w:customer', 'w:visitor', 'w:tourist', 'w:traveler'], ['w:exchange', 'w:changeable'], ['w:bilingual', 'w:multilingual'],
  // Từ theo chủ đề IELTS
  ['a:-ity', 'a:-ness', 'a:-ment', 'a:-ence', 'a:-tion', 'a:-ure', 'a:-ship'], ['a:-ous', 'a:-ful', 'a:-ive', 'a:-al', 'a:-ic', 'a:-able'], ['a:-ate', 'a:-ize', 'a:en-'],
  ['a:sub-', 'a:under-'], ['a:ad-', 'a:in-', 'a:im-'], ['r:spect', 'r:view', 'r:vis'], ['r:fect', 'r:form', 'r:struct'], ['r:mot', 'r:port', 'r:fer'], ['r:tain', 'r:tect'], ['r:vent', 'r:cess', 'r:go'],
  ['w:effect', 'w:affect', 'w:effective', 'w:efficient'], ['w:increase', 'w:rise', 'w:expand', 'w:extend'], ['w:decrease', 'w:decline', 'w:reduce', 'w:reduction'], ['w:illness', 'w:disease', 'w:infection', 'w:symptom'],
  ['w:custom', 'w:tradition', 'w:heritage', 'w:culture'], ['w:wage', 'w:salary', 'w:income'], ['w:construct', 'w:construction', 'w:structure', 'w:infrastructure'], ['w:compete', 'w:competition', 'w:competitive'],
  ['w:protect', 'w:protection', 'w:conserve', 'w:conservation', 'w:sustain', 'w:maintain'], ['w:steady', 'w:stable', 'w:sustainable'], ['w:prevent', 'w:prevention', 'w:protect'], ['w:attract', 'w:attraction'],
  ['w:culture', 'w:cultural'], ['w:tradition', 'w:traditional'], ['w:economy', 'w:economic', 'w:finance', 'w:financial'], ['w:industry', 'w:industrial'], ['w:employ', 'w:employer', 'w:recruit'], ['w:consume', 'w:consumer', 'w:customer'],
  ['w:promote', 'w:promotion', 'w:encourage'], ['w:environment', 'w:environmental', 'w:habitat'], ['w:pollute', 'w:pollution', 'w:waste', 'w:emission', 'w:emit'], ['w:educate', 'w:education', 'w:academic', 'w:instruct'],
  ['w:creative', 'w:creativity', 'w:innovative', 'w:innovation'], ['w:instruction', 'w:lecture'], ['w:treat', 'w:treatment', 'w:recover'], ['w:infect', 'w:infection', 'w:infectious'], ['w:prescribe', 'w:prescription'],
  ['w:invent', 'w:invention', 'w:innovation', 'w:discover'], ['w:device', 'w:equipment', 'w:facility'], ['w:access', 'w:accessible'], ['w:connect', 'w:connection'], ['w:upgrade', 'w:improve', 'w:modernize', 'w:renovate'],
  ['w:government', 'w:authority'], ['w:differ', 'w:difference', 'w:compare', 'w:similarity'], ['w:predict', 'w:prediction', 'w:estimate'], ['w:percentage', 'w:proportion'], ['w:urban', 'w:suburb', 'w:neighborhood'],
  ['w:traffic', 'w:congestion', 'w:vehicle', 'w:commute'], ['w:journey', 'w:adventure', 'w:destination'], ['w:scenic', 'w:landscape'], ['w:historic', 'w:ancient'], ['w:event', 'w:festival'], ['w:fuel', 'w:energy', 'w:resource'],
  // Họ từ
  ['w:remit', 'w:pay', 'w:payment', 'w:repay', 'w:refund'], ['w:transmit', 'w:transfer', 'w:infect', 'w:infection'], ['w:admit', 'w:access', 'w:accessible'], ['w:compose', 'w:create'], ['w:recess', 'w:holiday'],
];
const NEAR_OF = {};
for (const g of NEAR) for (const id of g) (NEAR_OF[id] = NEAR_OF[id] || new Set()) && g.forEach((x) => NEAR_OF[id].add(x));

const senses = (vi) => vi.toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[;,/·]/).map((x) => x.replace(/…/g, '').trim()).filter(Boolean);

// x, y: { id, vi }
export function tooClose(x, y) {
  if (x.id === y.id || x.vi === y.vi) return true;
  if (NEAR_OF[x.id] && NEAR_OF[x.id].has(y.id)) return true;
  const a = new Set(senses(x.vi));
  return senses(y.vi).some((s) => a.has(s));
}

// ---------- Giá ở chợ ----------
// Mua tối thiểu 90% giá, bán tối đa 88% giá: mua rồi bán ngay cùng chỗ không bao giờ lời.
export const SELL_RATE = 0.8;
export function unitPrice(price, side, bonus = false) {
  return side === 'buy' ? Math.round(price * (bonus ? 0.9 : 1)) : Math.round(price * SELL_RATE * (bonus ? 1.1 : 1));
}

// ---------- Câu hỏi món ăn ----------
// Che các từ trong câu mô tả đã có sẵn trong tên món, để câu hỏi không tự lộ đáp án
export function maskName(desc, name) {
  const stem = (w) => w.toLowerCase().replace(/s$/, '').replace(/e$/, '');
  const names = name.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2).map(stem);
  return desc.replace(/[A-Za-z]+/g, (w) => (names.includes(stem(w)) ? '___' : w));
}

// ---------- IPA ----------
// "/ɪmˈpɔːrt/ (đt) · /ˈɪm.pɔːrt/ (dt)" → "/ɪmˈpɔːrt/"
export function firstIpa(ipa) { const m = /\/[^/]+\//.exec(ipa || ''); return m ? m[0] : ''; }

// ---------- Tập nói: so câu cần nói với chữ mà máy nghe được ----------
// Máy chỉ trả về CHỮ, không chấm được từng âm. Từ nào máy nghe ra từ khác thì báo để nói lại.
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const numWords = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''));
export const SHORT = { its: 'it is', "i'm": 'i am', "it's": 'it is', "he's": 'he is', "she's": 'she is', "that's": 'that is', "what's": 'what is', "where's": 'where is', "here's": 'here is', "let's": 'let us', "i'd": 'i would', "i'll": 'i will', "we'll": 'we will', "you're": 'you are', "we're": 'we are', "they're": 'they are', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "can't": 'can not', cannot: 'can not', "couldn't": 'could not', "won't": 'will not' };
const SAME = [['two', 'to', 'too'], ['four', 'for'], ['by', 'buy', 'bye'], ['check', 'cheque', 'czech'], ['see', 'sea'], ['here', 'hear'], ['our', 'hour'], ['right', 'write'], ['writes', 'rights'], ['there', 'their'], ['one', 'won'], ['eight', 'ate'], ['cash', 'cache'], ['week', 'weak'], ['sees', 'seas', 'seize'], ['no', 'know'], ['gate', 'gait'], ['meet', 'meat'], ['wait', 'weight'], ['buys', 'bys'], ['sale', 'sail'], ['sales', 'sails'], ['traveler', 'traveller'], ['travelers', 'travellers'], ['color', 'colour'], ['center', 'centre'], ['tenth', '10th'], ['ok', 'okay'], ['tax', 'tacks'], ['whole', 'hole'], ['made', 'maid'], ['wood', 'would']];
const CANON = {};
for (const g of SAME) for (const w of g) CANON[w] = g[0];
const canon = (w) => CANON[w] || w;

export function speechTokens(text) {
  return text.toLowerCase().replace(/’/g, "'").replace(/(\d+):00/g, '$1').replace(/%/g, ' percent ')
    .replace(/\$\s?(\d+)/g, '$1 dollars').replace(/\b\d{1,2}\b/g, (n) => numWords(+n))
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9']+/).map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean)
    .flatMap((w) => (SHORT[w] || w).split(' '));
}

// Tên riêng: máy nghe tên Việt / tên địa danh hay ra chữ lạ, nên không chấm
const NAMES = new Set(['mai', 'nam', 'lan', "lan's", 'huy', 'hoa', 'minh', 'linh', 'phong', 'tuan', 'vy', 'kenji', 'thao', 'duc', 'khoa', 'quynh', 'bao', 'thailand', 'vietnam', 'china', 'shanghai', 'tokyo', 'bangkok', 'amsterdam', 'dublin', 'reykjavik', 'iceland', 'moscow', 'seoul', 'taipei', 'kuala', 'lumpur', 'bali', 'meiji', 'sensō', 'sensō-ji', 'jfk', 'rijksmuseum']);

// Các từ hiển thị của câu, kèm cờ có chấm hay không
function displayWords(sentence, target) {
  const tg = target ? target.toLowerCase() : null;
  let start = true;
  return sentence.split(/\s+/).filter(Boolean).map((text) => {
    const bare = text.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''), low = bare.toLowerCase().replace(/’/g, "'");
    const first = start || /^["“]/.test(text);
    start = /[.!?:]["”]?$/.test(text);
    const isTarget = !!tg && isForm(low, tg);
    const name = !isTarget && (NAMES.has(low) || (!first && /^\p{Lu}/u.test(bare) && !/^I(['’]|$)/.test(bare)));
    return { text, word: low, target: isTarget, name, toks: speechTokens(bare) };
  });
}
// "merchants" là một dạng của "merchant", "exchanges" của "exchange"
export function isForm(w, base) {
  return [base, base + 's', base + 'es', base + 'd', base + 'ed', base.replace(/y$/, 'ies')].includes(w);
}

// Trả về { pct, pass, words: [{ text, word, name, target, ok, heard, tail }] }
export const SPEAK_PASS = 80;
export function gradeSpeech(sentence, heard, target = null) {
  const words = displayWords(sentence, target);
  const exp = words.flatMap((w, i) => w.toks.map((t) => ({ t, i })));
  const known = new Set(exp.map((x) => x.t));
  // "air port" → airport, "cash less" → cashless; ngược lại "frontdesk" → front desk
  let got = speechTokens(heard);
  for (let i = 0; i < got.length - 1; i++) if (known.has(got[i] + got[i + 1])) got.splice(i, 2, got[i] + got[i + 1]);
  got = got.flatMap((g) => { if (known.has(g)) return [g]; const k = exp.findIndex((x, i) => exp[i + 1] && x.t + exp[i + 1].t === g); return k < 0 ? [g] : [exp[k].t, exp[k + 1].t]; });

  // Khớp hai chuỗi theo khoảng cách chỉnh sửa
  const n = exp.length, m = got.length, same = (i, j) => canon(exp[i].t) === canon(got[j]);
  const D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (same(i - 1, j - 1) ? 0 : 1), D[i - 1][j] + 1, D[i][j - 1] + 1);
  const res = exp.map(() => ({ ok: false, heard: '' }));
  for (let i = n, j = m; i > 0;) {
    if (j > 0 && D[i][j] === D[i - 1][j - 1] + (same(i - 1, j - 1) ? 0 : 1)) { res[i - 1] = { ok: same(i - 1, j - 1), heard: got[j - 1] }; i--; j--; }
    else if (D[i][j] === D[i - 1][j] + 1) i--;
    else j--;
  }
  const out = words.map(({ text, word, target: tg, name }, i) => {
    const mine = res.filter((_, k) => exp[k].i === i), ok = name || mine.every((r) => r.ok);
    const h = ok ? '' : mine.map((r) => r.heard).filter(Boolean).join(' ');
    return { text, word, name, target: tg, ok, heard: h, tail: !!h && word !== h && word.startsWith(h) && /^(s|es|d|ed|t|k|p)$/.test(word.slice(h.length)) };
  });
  const scored = out.filter((w) => !w.name), pct = scored.length ? Math.round((scored.filter((w) => w.ok).length / scored.length) * 100) : 0;
  return { pct, pass: pct >= SPEAK_PASS && out.every((w) => !w.target || w.ok), words: out };
}

// Mẹo phát âm theo IPA: những chỗ người Việt hay vấp trong từ này
const TIPS = [
  [/[θ]/, 'θ', 'đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi, không đọc thành "th" hay "t"'],
  [/[ð]/, 'ð', 'đặt đầu lưỡi giữa hai hàm răng và rung cổ họng, không đọc thành "d"'],
  [/tʃ/, 'tʃ', 'chặn hơi như "t" rồi bật ra "sh", mạnh hơn "ch" tiếng Việt'],
  [/dʒ/, 'dʒ', 'giống /tʃ/ nhưng rung cổ họng, không đọc thành "d" hay "gi"'],
  [/(?<!t)ʃ/, 'ʃ', 'chu môi, thổi hơi dài như "suỵt", khác với /s/'],
  [/(?<!d)ʒ/, 'ʒ', 'như /ʃ/ nhưng rung cổ họng'],
  [/z/, 'z', 'như /s/ nhưng rung cổ họng'],
  [/æ/, 'æ', 'mở miệng rộng sang hai bên, nằm giữa "a" và "e"'],
  [/[ɝɚ]/, 'ɚ', 'cong lưỡi về sau khi đọc nguyên âm, giọng Mỹ nghe rõ "r"'],
];
export function soundTips(ipa) {
  const s = firstIpa(ipa).replace(/[/ˈˌ.\u032c]/g, ''), out = [];
  const end = /(?:tʃ|dʒ|[ptkbdɡfvszʃʒθðl])+$/.exec(s);
  if (end) out.push(`Bật rõ âm cuối /${end[0]}/, đừng nuốt mất.`);
  for (const [re, sym, how] of TIPS) if (out.length < 2 && re.test(s) && !(end && end[0].includes(sym))) out.push(`Âm /${sym}/: ${how}.`);
  return out;
}

// ---------- Tập đọc ----------
// Các từ giáo trình có trong một bài (vocab: danh sách từ giáo trình)
export function readingWords(r, vocab) {
  const ws = new Set(r.text.map((t) => t[0]).join(' ').toLowerCase().split(/[^a-z]+/));
  return vocab.filter((v) => [...ws].some((w) => isForm(w, v)));
}

// ---------- Lỗi chính tả (Góc viết và Tập dịch) ----------
export const VI_MARKS = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
export function spellWhy(a, b) {
  const x = a.toLowerCase(), y = b.toLowerCase();
  let p = 0; while (p < x.length && p < y.length && x[p] === y[p]) p++;
  let q = 0; while (q < x.length - p && q < y.length - p && x[x.length - 1 - q] === y[y.length - 1 - q]) q++;
  const ma = x.slice(p, x.length - q), mb = y.slice(p, y.length - q);
  let d;
  if (!ma) d = `thiếu chữ "${mb}"`;
  else if (!mb) d = `thừa chữ "${ma}"`;
  else if (ma.length === 2 && ma === [...mb].reverse().join('')) d = `đảo thứ tự hai chữ: "${ma}" phải là "${mb}"`;
  else d = `viết "${ma}" nhưng đúng là "${mb}"`;
  return `Bạn viết "${a}", đúng là "${b}": ${d}.${b.includes("'") && !a.includes("'") ? ' Dạng rút gọn luôn có dấu nháy (\').' : ''}`;
}
