// Luật của phần Ngữ pháp (không đụng giao diện, kiểm thử bằng `npm test`).
import { STAGES } from './grammar.js';
import { gradeEn, variants } from './translate.js';

export const LESSONS = STAGES.flatMap((s) => s.lessons);
export const GRAM_PASS = 0.75; // đúng ngay lần đầu từ mức này thì coi như qua bài
export const getLesson = (id) => LESSONS.find((L) => L.id === id);

function toQ(row, id) {
  const [kind, ...r] = row;
  if (kind === 'pick') return { id, kind, text: r[0], vi: r[1], answer: r[2], why: r[3], wrong: r[4], opts: [r[2], ...Object.keys(r[4])] };
  if (kind === 'type') return { id, kind, text: r[0], vi: r[1], answers: r[2].split('|'), why: r[3], hint: r[4] };
  if (kind === 'order') return { id, kind, text: r[0], vi: r[1], why: r[2] };
  if (kind === 'fix') return { id, kind, text: r[0], vi: r[1], pattern: r[2], why: r[3] };
  return { id, kind, vi: r[0], pattern: r[1], why: r[2] };
}
export const lessonQs = (L) => L.q.map((row, i) => toQ(row, `${L.id}.${i}`));
export function getQ(id) {
  const [lesson, n] = String(id).split('.'), row = getLesson(lesson)?.q[+n];
  return row && toQ(row, id);
}

// Điền vào chỗ trống; "Are / waiting" là hai chỗ trống. Đầu câu thì viết hoa.
export function fill(text, word) {
  const parts = word.split(' / ');
  return text.replace(/___/g, () => (parts.length > 1 ? parts.shift() : parts[0])).replace(/(^|[.!?] )([a-z])/g, (_, a, b) => a + b.toUpperCase());
}
export function answerOf(q) {
  if (q.kind === 'pick') return fill(q.text, q.answer);
  if (q.kind === 'type') return fill(q.text, q.answers[0]);
  return q.kind === 'order' ? q.text : variants(q.pattern)[0];
}

// Từ ngữ pháp: khác bản mẫu ở những từ này thì tính là sai, vì đó chính là điều đang học
const GRAMMAR_WORDS = new Set('a an the am is are was were be been being do does did have has had will would can could should must may not to than more most as if because so but although for since in on at of by from with much many some any there i me my mine he him his she her hers we us our ours they them their theirs yet ever'.split(' '));

// Câu điền từ: gõ một hai từ thì ghép vào chỗ trống, lỡ gõ cả câu cũng nhận
export const typedText = (q, given) => (q.kind === 'type' && given.split(/\s+/).length < 4 ? fill(q.text, given) : given);

// ok = đúng; maybe = chỉ khác từ vựng so với bản mẫu nên người học được tự nhận là đúng
export function gradeGram(q, given) {
  const best = answerOf(q);
  if (given === null) return { ok: false, best, diffs: [], shown: true };
  if (q.kind === 'pick') return { ok: given === q.answer, best, diffs: given === q.answer ? [] : [q.wrong[given]] };
  if (q.kind === 'order') return { ok: given === q.text, best, diffs: [] };
  const pattern = q.kind === 'type' ? q.answers.map((a) => fill(q.text, a)).join('|') : q.pattern;
  const text = typedText(q, given);
  const g = gradeEn({ pattern }, text);
  if (g.status === 'match') return { ok: true, best: g.best, diffs: [], telex: false };
  const maybe = q.kind !== 'type' && !g.far && !g.telex && g.diffs.every((d) => !d.slip && d.op !== 'move' && !GRAMMAR_WORDS.has(d.want) && !GRAMMAR_WORDS.has(d.got));
  return { ok: false, maybe, best: g.best, diffs: g.far ? [] : g.diffs.map((d) => d.why), marks: g.far ? [] : g.marks, telex: g.telex, far: g.far };
}

// Ôn trộn: lấy câu của các bài đã học, câu lần trước sai đi trước, rồi tới câu lâu chưa gặp.
// Xen kẽ bài để phải tự nhận ra đang cần quy tắc nào.
export function mixIds(gram, n = 10, rand = Math.random) {
  const pool = LESSONS.filter((L) => gram.done[L.id]).flatMap((L) => lessonQs(L).map((q) => ({ id: q.id, lesson: L.id, log: gram.q[q.id], r: rand() })));
  pool.sort((a, b) => (a.log?.ok === false ? 0 : 1) - (b.log?.ok === false ? 0 : 1) || Math.floor((a.log?.last || 0) / 864e5) - Math.floor((b.log?.last || 0) / 864e5) || a.r - b.r);
  const cap = Math.max(2, Math.ceil(n / Math.max(1, new Set(pool.map((x) => x.lesson)).size))), used = {};
  const first = pool.filter((x) => (used[x.lesson] = (used[x.lesson] || 0) + 1) <= cap);
  const list = [...first, ...pool.filter((x) => !first.includes(x))].slice(0, n);
  return list.sort((a, b) => a.r - b.r).map((x) => x.id);
}
