// Thêm IPA (giọng Mỹ, từ CMU Pronouncing Dictionary) vào js/ipa.js cho các từ còn thiếu trong câu mẫu, bài đọc và bài dịch.
// Dùng: npm i cmu-pronouncing-dictionary ở một thư mục tạm, rồi
//   node tools/make-ipa.mjs /đường/dẫn/node_modules/cmu-pronouncing-dictionary/index.js [--check]
// Từ đã có trong js/ipa.js thì giữ nguyên. --check: chỉ so cách chuyển với các từ đã có.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { WORDS } from '../js/data.js';
import { READINGS } from '../js/readings.js';
import { LEVELS } from '../js/translations.js';
import { levelItems } from '../js/translate.js';
import { LESSONS, lessonQs, answerOf } from '../js/grammar-logic.js';
import { EXAMS } from '../js/ielts.js';
import { IPA } from '../js/ipa.js';

const { dictionary } = await import(pathToFileURL(process.argv[2]));
const V = { AA: 'ɑː', AE: 'æ', AH: 'ʌ', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ', EH: 'e', ER: 'ɝː', EY: 'eɪ', IH: 'ɪ', IY: 'iː', OW: 'oʊ', OY: 'ɔɪ', UH: 'ʊ', UW: 'uː' };
const C = { B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
// Chỗ CMU ghi cách đọc khác thường, hoặc quy tắc chuyển bên dưới cho kết quả lạ
const FIX = { read: 'riːd', arrives: 'əˈraɪvz', restaurant: 'ˈrestərɑːnt', history: 'ˈhɪstɚri', thirty: 'ˈθɝːti', thirteen: 'ˌθɝːˈtiːn', houses: 'ˈhaʊzəz', hers: 'hɝːz', accept: 'əkˈsept',
  overhead: 'ˌoʊvɚˈhed', electronic: 'ɪˌlekˈtrɑːnɪk', imports: 'ɪmˈpɔːrts', included: 'ɪnˈkluːdɪd', investors: 'ɪnˈvestɚz', coworkers: 'ˈkoʊˌwɝːkɚz', vietnam: 'ˌviːetˈnɑːm', "lan's": '',
  include: 'ɪnˈkluːd', increase: 'ɪnˈkriːs', enjoy: 'ɪnˈdʒɔɪ', yours: 'jʊrz', received: 'rɪˈsiːvd', close: 'kloʊz', use: 'juːz', fastest: 'ˈfæstɪst', cheapest: 'ˈtʃiːpɪst', deposit: 'dɪˈpɑːzɪt',
  wind: 'wɪnd', arrive: 'əˈraɪv', arrived: 'əˈraɪvd', engineer: 'ˌendʒɪˈnɪr', increased: 'ɪnˈkriːst', decided: 'dɪˈsaɪdɪd', investing: 'ɪnˈvestɪŋ', invests: 'ɪnˈvests', crowded: 'ˈkraʊdɪd', nobody: 'ˈnoʊbɑːdi',
  resume: 'ˈrezəmeɪ', record: 'ˈrekɚd', ingredient: 'ɪnˈɡriːdiənt', headache: 'ˈhedeɪk', ability: 'əˈbɪləti', celebrate: 'ˈseləbreɪt', improve: 'ɪmˈpruːv', replace: 'rɪˈpleɪs', exercise: 'ˈeksɚsaɪz', reusable: 'ˌriːˈjuːzəbəl', encouraging: 'ɪnˈkɝːɪdʒɪŋ', promise: 'ˈprɑːmɪs', limit: 'ˈlɪmɪt' };
const NAMES = new Set(['mai', 'nam', 'lan', 'huy', 'hoa', 'minh', 'linh', 'phong', 'tuan', 'vy', 'thao', 'duc', 'khoa', 'quynh', 'bao', 'hai']); // tên người Việt: không ghi IPA tiếng Anh
const ONSET = /^(?:[PBTDKGFVSZMNLRWYH]|HH|CH|JH|SH|TH|DH|ZH|[PBKGF] [LR]|[TD] R|TH R|SH R|[TDKG] W|S [PTKMNLW]|S [PTK] R|S P L|S K W|(?:[PBKFVMHG]|HH|S K) Y)$/;
export function toIpa(arpa) {
  const ph = arpa.split(' '), out = [], isV = (p) => /\d$/.test(p);
  const vowels = ph.filter(isV).length;
  let start = 0; // vị trí phụ âm đầu của âm tiết hiện tại
  ph.forEach((p, i) => {
    if (!isV(p)) { out[i] = C[p]; return; }
    const base = p.slice(0, -1), s = p.slice(-1);
    let v = V[base];
    if (base === 'AH' && s === '0') v = 'ə';
    if (base === 'ER' && s === '0') v = 'ɚ';
    if (base === 'AO' && ph[i + 1] !== 'R') v = 'ɑː';
    if (base === 'IY' && s === '0') v = 'i';
    if (base === 'IH' && ph[i + 1] === 'R') v = 'ɪ';
    out[i] = v;
    if (s !== '0' && vowels > 1) {
      let j = i;
      while (j > start && ONSET.test(ph.slice(j - 1, i).join(' '))) j--;
      if (start === 0) j = 0 + (ph.slice(0, i).some(isV) ? j : 0);
      out[j] = (s === '1' ? 'ˈ' : 'ˌ') + out[j];
    }
    start = i + 1;
  });
  return `/${out.join('')}/`;
}
if (process.argv.includes('--check')) {
  const bad = Object.keys(IPA).filter((w) => dictionary[w] && toIpa(dictionary[w]) !== IPA[w]);
  console.log(`khác ${bad.length}/${Object.keys(IPA).length}`, bad.slice(0, 40).map((w) => `${w} ${IPA[w]} ${toIpa(dictionary[w])}`));
} else {
  const texts = [...Object.values(WORDS).map((w) => w.ex[0]), ...READINGS.flatMap((r) => [r.title, ...r.text.map((t) => t[0]), ...r.q.flatMap((q) => [q[0], ...q[1]])]), ...LEVELS.flatMap(levelItems).map((x) => x.en),
    ...EXAMS.flatMap((e) => e.words.map((w) => w[0])),
    ...LESSONS.flatMap((L) => [...L.ex.map((x) => x[0]), ...L.slips.map((x) => x[1]), ...lessonQs(L).map(answerOf)])];
  const vocab = new Set(Object.keys(WORDS));
  const words = [...new Set(texts.join(' ').toLowerCase().replace(/’/g, "'").split(/[^a-z'ō-]+/).flatMap((w) => w.split('-')).map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean))];
  const add = {}, miss = [];
  for (const w of words) { if (IPA[w] || vocab.has(w) || NAMES.has(w)) continue; if (w in FIX) { if (FIX[w]) add[w] = `/${FIX[w]}/`; } else if (dictionary[w]) add[w] = toIpa(dictionary[w]); else miss.push(w); }
  const all = Object.fromEntries(Object.entries({ ...IPA, ...add }).sort(([a], [b]) => (a < b ? -1 : 1)));
  const url = new URL('../js/ipa.js', import.meta.url), src = readFileSync(url, 'utf8');
  writeFileSync(url, src.slice(0, src.indexOf('{')) + JSON.stringify(all).replace(/":"/g, '": "').replace(/","/g, '", "') + ';\n');
  console.log('thêm', Object.keys(add).length, add, 'không có trong CMU:', miss);
}
