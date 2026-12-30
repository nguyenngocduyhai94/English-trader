// Thêm IPA (giọng Mỹ, từ CMU Pronouncing Dictionary) vào js/ipa.js cho các từ còn thiếu trong câu mẫu, bài đọc và bài dịch.
// Dùng: npm i cmu-pronouncing-dictionary ở một thư mục tạm, rồi
//   node tools/make-ipa.mjs /đường/dẫn/node_modules/cmu-pronouncing-dictionary/index.js [--check]
// Từ đã có trong js/ipa.js thì giữ nguyên. --check: chỉ so cách chuyển với các từ đã có.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { WORDS, ITEM_TOPIC } from '../js/data.js';
import { READINGS } from '../js/readings.js';
import { SIGHTS, DISHES } from '../js/travel.js';
import { BUSINESSES, SOUVENIRS } from '../js/shop.js';
import { LEVELS } from '../js/translations.js';
import { levelItems } from '../js/translate.js';
import { LESSONS, lessonQs, answerOf } from '../js/grammar-logic.js';
import { EXAMS } from '../js/ielts.js';
import { PAIRS, pairQs } from '../js/word-groups.js';
import { REFLEX, askOf, plain } from '../js/reflex.js';
import { IPA } from '../js/ipa.js';

const { dictionary } = await import(pathToFileURL(process.argv[2]));
const V = { AA: 'ɑː', AE: 'æ', AH: 'ʌ', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ', EH: 'e', ER: 'ɝː', EY: 'eɪ', IH: 'ɪ', IY: 'iː', OW: 'oʊ', OY: 'ɔɪ', UH: 'ʊ', UW: 'uː' };
const C = { B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
// Chỗ CMU ghi cách đọc khác thường, hoặc quy tắc chuyển bên dưới cho kết quả lạ
const FIX = { refer: 'rɪˈfɝː', extract: 'ɪkˈstrækt', convert: 'kənˈvɝːt', reform: 'rɪˈfɔːrm', receive: 'rɪˈsiːv', object: 'əbˈdʒekt', exclude: 'ɪkˈskluːd', excludes: 'ɪkˈskluːdz', erupted: 'ɪˈrʌptɪd', uniform: 'ˈjuːnəfɔːrm', advertise: 'ˈædvɚtaɪz', bankrupt: 'ˈbæŋkrʌpt', coconuts: 'ˈkoʊkənʌts', injected: 'ɪnˈdʒektɪd', concluded: 'kənˈkluːdɪd', depresses: 'dɪˈpresɪz', facebook: 'ˈfeɪsbʊk', email: 'ˈiːmeɪl', observe: 'əbˈzɝːv',
  aspect: 'ˈæspekt', remit: 'rɪˈmɪt', football: 'ˈfʊtbɑːl', tv: 'ˌtiːˈviː', anywhere: 'ˈeniwer', myself: 'maɪˈself', hanoi: 'hæˈnɔɪ', poor: 'pʊr', recess: 'ˈriːses', excess: 'ɪkˈses', prospect: 'ˈprɑːspekt', read: 'riːd', arrives: 'əˈraɪvz', restaurant: 'ˈrestərɑːnt', history: 'ˈhɪstɚri', thirty: 'ˈθɝːti', thirteen: 'ˌθɝːˈtiːn', houses: 'ˈhaʊzəz', hers: 'hɝːz', accept: 'əkˈsept',
  overhead: 'ˌoʊvɚˈhed', electronic: 'ɪˌlekˈtrɑːnɪk', imports: 'ɪmˈpɔːrts', included: 'ɪnˈkluːdɪd', investors: 'ɪnˈvestɚz', coworkers: 'ˈkoʊˌwɝːkɚz', vietnam: 'ˌviːetˈnɑːm', "lan's": '',
  include: 'ɪnˈkluːd', increase: 'ɪnˈkriːs', enjoy: 'ɪnˈdʒɔɪ', yours: 'jʊrz', received: 'rɪˈsiːvd', close: 'kloʊz', use: 'juːz', fastest: 'ˈfæstɪst', cheapest: 'ˈtʃiːpɪst', deposit: 'dɪˈpɑːzɪt',
  wind: 'wɪnd', arrive: 'əˈraɪv', arrived: 'əˈraɪvd', engineer: 'ˌendʒɪˈnɪr', increased: 'ɪnˈkriːst', decided: 'dɪˈsaɪdɪd', investing: 'ɪnˈvestɪŋ', invests: 'ɪnˈvests', crowded: 'ˈkraʊdɪd', nobody: 'ˈnoʊbɑːdi',
  resume: 'ˈrezəmeɪ', record: 'ˈrekɚd', ingredient: 'ɪnˈɡriːdiənt', headache: 'ˈhedeɪk', ability: 'əˈbɪləti', celebrate: 'ˈseləbreɪt', improve: 'ɪmˈpruːv', exercise: 'ˈeksɚsaɪz', reusable: 'ˌriːˈjuːzəbəl', encouraging: 'ɪnˈkɝːɪdʒɪŋ', promise: 'ˈprɑːmɪs', limit: 'ˈlɪmɪt',
  // Từ theo chủ đề IELTS, đối chiếu Cambridge (giọng Mỹ)
  adventure: 'ədˈventʃɚ', employ: 'ɪmˈplɔɪ', employer: 'ɪmˈplɔɪɚ', career: 'kəˈrɪr', finance: 'ˈfaɪnæns', reduce: 'rɪˈduːs', reduction: 'rɪˈdʌkʃən', deforestation: 'diːˌfɔːrəˈsteɪʃən',
  graduate: 'ˈɡrædʒueɪt', curriculum: 'kəˈrɪkjələm', encourage: 'ɪnˈkɝːɪdʒ', encourages: 'ɪnˈkɝːɪdʒɪz', research: 'ˈriːsɝːtʃ', tuition: 'tuːˈɪʃən', prevention: 'prɪˈvenʃən', prediction: 'prɪˈdɪkʃən',
  prescribe: 'prɪˈskraɪb', prescription: 'prɪˈskrɪpʃən', automobile: 'ˈɑːtəmoʊbiːl', access: 'ˈækses', process: 'ˈprɑːses', upgrade: 'ʌpˈɡreɪd', replace: 'rɪˈpleɪs', infrastructure: 'ˈɪnfrəˌstrʌktʃɚ',
  vehicle: 'ˈviːəkəl', vehicles: 'ˈviːəkəlz', overcrowded: 'ˌoʊvɚˈkraʊdɪd', gradually: 'ˈɡrædʒuəli', estimate: 'ˈestəmeɪt', underestimate: 'ˌʌndɚˈestəmeɪt', fluctuate: 'ˈflʌktʃueɪt', survey: 'ˈsɝːveɪ', significant: 'sɪɡˈnɪfɪkənt',
  live: 'lɪv', lead: 'liːd', subject: 'ˈsʌbdʒekt', essay: 'ˈeseɪ', uses: 'ˈjuːzɪz', employs: 'ɪmˈplɔɪz', prescribed: 'prɪˈskraɪbd', recovered: 'rɪˈkʌvɚd', engineering: 'ˌendʒɪˈnɪrɪŋ', library: 'ˈlaɪbreri', correct: 'kəˈrekt',
  facility: 'fəˈsɪləti', tourism: 'ˈtʊrɪzəm', erupts: 'ɪˈrʌpts', electronics: 'ɪˌlekˈtrɑːnɪks', potato: 'pəˈteɪtoʊ', robots: 'ˈroʊbɑːts', metro: 'ˈmetroʊ', sometimes: 'ˈsʌmtaɪmz', addresses: 'əˈdresɪz',
  korean: 'kəˈriːən', koreans: 'kəˈriːənz', taipei: 'ˌtaɪˈpeɪ', taiwan: 'ˌtaɪˈwɑːn', moher: 'ˈmʌhɚ', sarong: 'səˈrɑːŋ', claddagh: '', hangul: '', petronas: '', sari: '', tuk: '', kells: '' };
const NAMES = new Set(['mai', 'nam', 'lan', 'huy', 'hoa', 'minh', 'linh', 'phong', 'tuan', 'vy', 'thao', 'duc', 'khoa', 'quynh', 'bao', 'hai']); // tên người Việt: không ghi IPA tiếng Anh
const ONSET = /^(?:[PBTDKGFVSZMNLRWYH]|HH|CH|JH|SH|TH|DH|ZH|[PBKGF] [LR]|[TD] R|TH R|SH R|[TDKG] W|S [PTKMNLW]|S [PTK] R|S P L|S K W|(?:[PBKFVMHG]|HH|S K) Y)$/;
export function toIpa(arpa) {
  // CMU ghi in-/im- đầu từ có trọng âm phụ (IH2) ngay trước trọng âm chính, từ điển thường không ghi
  const ph = arpa.replace(/^IH2 ([NM])(?= [A-Z ]*[A-Z]1)/, 'IH0 $1').split(' '), out = [], isV = (p) => /\d$/.test(p);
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
  const shop = [...Object.values(BUSINESSES).flat().flatMap((b) => [b.en, b.say[0]]), ...Object.values(SOUVENIRS).flat().flatMap((g) => [g.title, ...g.story.map((x) => x[0]), g.q[0], ...g.q[1]])];
  const trip = [...Object.values(SIGHTS).flat().map((x) => x.say[0]), ...Object.values(DISHES).flat().flatMap((d) => [d.desc[0], d.ask[0]])];
  const texts = [...shop, ...trip, ...Object.values(WORDS).flatMap((w) => [w.word, w.ex[0]]), ...READINGS.flatMap((r) => [r.title, ...r.text.map((t) => t[0]), ...r.q.flatMap((q) => [q[0], ...q[1]])]), ...LEVELS.flatMap(levelItems).map((x) => x.en),
    ...PAIRS.flatMap((x) => [...x.rows.map((r) => r[3]), ...pairQs(x).map((q) => q.full)]), ...Object.values(REFLEX).flat().flatMap((r) => [plain(r), askOf(r)]),
    ...EXAMS.flatMap((e) => e.words.map((w) => w[0])),
    ...LESSONS.flatMap((L) => [...L.ex.map((x) => x[0]), ...L.slips.map((x) => x[1]), ...lessonQs(L).map(answerOf)])];
  // Từ của js/ielts-words.js lấy IPA từ chính js/ipa.js nên vẫn phải sinh
  const vocab = new Set(Object.keys(WORDS).filter((w) => !ITEM_TOPIC[`w:${w}`]));
  const words = [...new Set(texts.join(' ').toLowerCase().replace(/’/g, "'").split(/[^a-z'ō-]+/).flatMap((w) => w.split('-')).map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean))];
  const add = {}, miss = [];
  for (const w of words) { if (IPA[w] || vocab.has(w) || NAMES.has(w)) continue; if (w in FIX) { if (FIX[w]) add[w] = `/${FIX[w]}/`; } else if (dictionary[w]) add[w] = toIpa(dictionary[w]); else miss.push(w); }
  const all = Object.fromEntries(Object.entries({ ...IPA, ...add }).sort(([a], [b]) => (a < b ? -1 : 1)));
  const url = new URL('../js/ipa.js', import.meta.url), src = readFileSync(url, 'utf8');
  writeFileSync(url, src.slice(0, src.indexOf('{')) + JSON.stringify(all).replace(/":"/g, '": "').replace(/","/g, '", "') + ';\n');
  console.log('thêm', Object.keys(add).length, add, 'không có trong CMU:', miss);
}
