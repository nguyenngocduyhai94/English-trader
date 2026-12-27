// Luật của Phòng thi (không đụng giao diện, kiểm thử bằng `npm test`).
import { EXAMS } from './ielts.js';
import { spellWhy } from './logic.js';

export const EXAM_PASS = 0.7; // từ mức này thì gợi ý làm đề kế tiếp
export const TF = { T: 'TRUE', F: 'FALSE', NG: 'NOT GIVEN' };
export const letter = (i) => 'ABCDEFGH'[i];
export const PARTS = EXAMS.flatMap((e) => ['r', 'l'].map((kind) => `${e.id}.${kind}`));

function toQ(row, n) {
  const [kind, ...r] = row;
  if (kind === 'head') return { n, kind, para: r[0], text: `Paragraph ${letter(r[0])}`, answer: r[1], ev: r[2], why: r[3] };
  const q = { n, kind, text: r[0], vi: r[1], ev: r[3], why: r[4] };
  if (kind === 'mc') return { ...q, answer: r[2][0], opts: r[2], wrong: { [r[2][1]]: r[5][0], [r[2][2]]: r[5][1] } };
  if (kind === 'gap') return { ...q, answer: r[2].split('|')[0], answers: r[2].split('|') };
  return { ...q, answer: r[2] };
}
export function getPart(id) {
  const [exam, kind] = String(id).split('.'), e = EXAMS.find((x) => x.id === exam), p = e?.[kind];
  if (!p) return null;
  // sents: mọi câu trong bài theo thứ tự, để câu hỏi trỏ tới làm bằng chứng
  const sents = kind === 'r' ? p.text.flatMap((para, i) => para.map(([en, vi]) => ({ en, vi, para: i }))) : p.lines.map(([who, en, vi]) => ({ who, en, vi }));
  const qs = p.q.map((row, i) => toQ(row, i));
  return { id, e, kind, p, sents, qs, heads: [...qs.filter((q) => q.kind === 'head').map((q) => q.answer), ...(p.heads || [])] };
}

// Xáo theo hạt giống: thoát ra vào lại thì thứ tự đáp án giữ nguyên, làm lại đề lần sau mới đổi
export function seeded(list, seed) {
  const h = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); x ^= x >>> 15; x = Math.imul(x, 2246822519); return (x ^ (x >>> 13)) >>> 0; };
  return list.map((v) => [h(`${seed}:${v}`), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

// "8.30", "8:30 am", "$60" và "60" đều được; hoa thường không tính
const norm = (s) => String(s).toLowerCase().replace(/([0-9])\s*[ap]\.?m\.?$/, '$1').replace(/[^\p{L}\p{N}]+/gu, '');
function near(a, b) { // sai không quá 1 chữ (từ dài thì 2)
  if (/\d/.test(a + b) || Math.abs(a.length - b.length) > 2) return false;
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const nx = [i]; for (let j = 1; j <= b.length; j++) nx[j] = Math.min(row[j] + 1, nx[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = nx; }
  return row[b.length] <= (b.length > 6 ? 2 : 1);
}

// Trả về { ok, blank, note }: note = vì sao câu trả lời CỦA NGƯỜI HỌC bị sai
export function gradeQ(q, given) {
  const g = String(given ?? '').trim();
  if (!g) return { ok: false, blank: true, note: '' };
  if (q.kind === 'mc') return { ok: g === q.answer, note: q.wrong[g] || '' };
  if (q.kind === 'tf') {
    if (g === q.answer) return { ok: true, note: '' };
    const note = q.answer === 'NG' ? `Bạn chọn ${TF[g]}, nhưng bài không có thông tin để xác nhận hay bác bỏ câu này.`
      : g === 'NG' ? 'Bài CÓ nói tới ý này, chỉ là dùng từ khác. Xem câu bằng chứng bên dưới.' : `Bạn chọn ${TF[g]}, nhưng bài nói theo hướng ngược lại.`;
    return { ok: false, note };
  }
  if (q.kind === 'head') return { ok: g === q.answer, note: g === q.answer ? '' : 'Tiêu đề bạn chọn không nói đúng ý chính của cả đoạn này.' };
  if (q.answers.some((a) => norm(a) === norm(g))) return { ok: true, note: '' };
  const a = q.answer, ng = norm(g), na = norm(a);
  let note = '';
  if (ng + 's' === na) note = `Thiếu s: phải viết "${a}". Khi thi, thiếu s số nhiều cũng tính sai.`;
  else if (ng === na + 's') note = `Thừa s: phải viết "${a}".`;
  else if (g.split(/\s+/).length > 1 && g.split(/\s+/).some((w) => q.answers.some((x) => norm(x) === norm(w)))) note = `Có từ đúng nhưng viết thừa chữ. Đề chỉ cho một từ và/hoặc một con số, viết quá là mất điểm.`;
  else if (near(ng, na)) note = `Sai chính tả. ${spellWhy(g, a)} Khi thi, sai chính tả cũng mất điểm.`;
  return { ok: false, note };
}

export function gradeExam(part, ans) {
  const res = part.qs.map((q) => gradeQ(q, ans[q.n])), byKind = {};
  part.qs.forEach((q, i) => { const k = byKind[q.kind] ||= { right: 0, total: 0 }; k.total++; if (res[i].ok) k.right++; });
  return { res, right: res.filter((x) => x.ok).length, total: res.length, byKind };
}

export const examPassed = (log) => !!log && log.best >= log.total * EXAM_PASS;
export const nextPart = (done) => PARTS.find((id) => !examPassed(done[id]));
