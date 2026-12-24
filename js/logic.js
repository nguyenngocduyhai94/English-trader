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
