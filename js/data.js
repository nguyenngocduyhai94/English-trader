// =============================================================
//  NỘI DUNG HỌC — Thành phố 1: Bangkok
//  Nguồn gốc từ: Etymonline (etymonline.com) — link ở từng mục.
//  IPA giọng Mỹ: theo Cambridge Dictionary (phần US).
//  Muốn thêm nội dung: thêm phần tử vào AFFIXES / ROOTS / WORDS
//  rồi chèn id vào CURRICULUM theo thứ tự học.
// =============================================================

import { AFFIXES2, ROOTS2, WORDS2, CITY_CURRICULUM } from './world.js';
import { AFFIXES3, ROOTS3, WORDS3, TOPICS } from './ielts-words.js';
import { SENSES, WHY, MEMO_TIPS } from './explain.js';

const ETY = (w) => `https://www.etymonline.com/word/${w}`;

// ---------- Tiền tố & hậu tố ----------
export const AFFIXES = {
  // Tiền tố (đứng đầu từ)
  're-':    { kind: 'prefix', form: 're-', meaning: 'lại (lần nữa); trở lại, ngược về',
              note: 'Từ tiếng Latin "re-". Gặp rất nhiều trong du lịch: return, refund, reserve.',
              samples: ['review', 'repay', 'return'] },
  'pre-':   { kind: 'prefix', form: 'pre-', meaning: 'trước',
              note: 'Từ tiếng Latin "prae" (trước). Đọc /priː/ khi có trọng âm phụ, /prɪ/ khi không.',
              samples: ['preview', 'prepay', 'preserve'] },
  'ex-':    { kind: 'prefix', form: 'ex-', meaning: 'ra ngoài',
              note: 'Từ tiếng Latin "ex" (ra khỏi). Biển EXIT ở sân bay = lối ra. Trước nhiều phụ âm, ex- rút thành e- hoặc ef-: emit, event, effect.',
              samples: ['export', 'exit', 'expense'] },
  'im-':    { kind: 'prefix', form: 'in- / im-', meaning: 'vào trong; không (tùy từ)',
              note: 'Đây là HAI tiền tố Latin khác nhau, tình cờ viết giống nhau. Cả hai đều đổi thành im- trước p, b, m (import, impossible), il- trước l (illegal), ir- trước r (irregular).',
              samples: ['import', 'invest'] },
  'trans-': { kind: 'prefix', form: 'trans-', meaning: 'sang phía bên kia; xuyên suốt',
              note: 'Latin "trans" (qua, ngang qua). Transit ở sân bay = quá cảnh.',
              samples: ['transport', 'transfer', 'transaction'] },

  // Hậu tố (đứng cuối từ) — kèm loại từ
  '-er':    { kind: 'suffix', form: '-er', pos: 'danh từ', meaning: 'người (hoặc vật) làm việc gì; hơn (sau tính từ)',
              note: 'Gắn vào động từ để chỉ người làm: trade → trader (người buôn).',
              samples: ['trader', 'traveler', 'viewer'] },
  '-ment':  { kind: 'suffix', form: '-ment', pos: 'danh từ', meaning: 'hành động / kết quả của việc gì',
              note: 'Biến động từ thành danh từ: pay → payment (sự trả tiền, khoản thanh toán).',
              samples: ['payment'] },
  '-able':  { kind: 'suffix', form: '-able', pos: 'tính từ', meaning: 'có thể … được; cần được …',
              note: 'Đọc nhẹ /əbəl/. portable = có thể mang được.',
              samples: ['portable', 'payable', 'changeable'] },
  '-tion':  { kind: 'suffix', form: '-tion / -ation / -ion', pos: 'danh từ', meaning: 'hành động / sự việc',
              note: 'Đọc /ʃən/. Trọng âm thường rơi vào âm tiết NGAY TRƯỚC -tion: reser-VA-tion.',
              samples: ['reservation', 'transaction'] },
  '-ive':   { kind: 'suffix', form: '-ive', pos: 'tính từ', meaning: 'có tính chất …',
              note: 'Đọc /ɪv/. expense (chi phí) → expensive (đắt đỏ, tốn nhiều chi phí).',
              samples: ['expensive'] },
};

// ---------- Gốc từ ----------
export const ROOTS = {
  view:  { form: 'view', meaning: 'nhìn, xem', origin: 'Tiếng Pháp cổ "veue", từ Latin "videre" (nhìn). Cùng nguồn với gốc vis/vid (visit, video).',
           words: ['review', 'preview', 'viewer'] },
  pay:   { form: 'pay', meaning: 'trả (tiền)', origin: 'Tiếng Pháp cổ "paier", từ Latin "pacare" (làm cho yên lòng): trả đủ tiền thì chủ nợ yên lòng.',
           words: ['payment', 'repay', 'prepay', 'payable'] },
  port:  { form: 'port', meaning: 'mang, chở', origin: 'Latin "portare" (mang, chở).',
           trap: 'Bẫy: airport, passport thì "port" lại là CẢNG/CỬA (Latin "portus"), không phải "mang".',
           words: ['import', 'export', 'transport', 'report', 'portable', 'porter'] },
  serv:  { form: 'serve', meaning: 'giữ, giữ gìn', origin: 'Latin "servare" (giữ).',
           trap: 'Bẫy: service, server lại từ Latin "servire" (phục vụ) — gốc khác.',
           words: ['reserve', 'reservation', 'preserve'] },
  pens:  { form: 'pens / pend', meaning: 'cân, trả tiền', origin: 'Latin "pendere" (treo, cân, trả tiền). Ngày xưa trả bằng kim loại nên phải CÂN.',
           words: ['expense', 'expensive'] },
  fer:   { form: 'fer', meaning: 'mang', origin: 'Latin "ferre" (mang).',
           words: ['transfer'] },
  act:   { form: 'act', meaning: 'làm, thúc đẩy', origin: 'Latin "agere / actum" (làm, lái, thúc đẩy).',
           words: ['transaction'] },
  change:{ form: 'change', meaning: 'đổi', origin: 'Tiếng Pháp cổ "changier", Latin muộn "cambiare" (đổi).',
           words: ['exchange', 'changeable'] },
  go:    { form: 'it', meaning: 'đi', origin: 'Latin "ire / itus" (đi).',
           words: ['exit'] },
  turn:  { form: 'turn', meaning: 'quay, xoay', origin: 'Tiếng Pháp cổ "torner" (quay).',
           words: ['return'] },
  fund:  { form: 'fund', meaning: 'rót, đổ', origin: 'Latin "fundere" (rót, đổ).',
           trap: 'Bẫy: "fund" (quỹ tiền) là gốc KHÁC (Latin "fundus" = đáy, nền).',
           words: ['refund'] },
  trade: { form: 'trade', meaning: 'buôn bán', origin: 'Ban đầu nghĩa là "con đường, lối đi" (của tàu buôn), sau thành việc làm ăn, buôn bán.', words: ['trader'] },
  travel:{ form: 'travel', meaning: 'đi du lịch, đi xa', origin: 'Cùng nguồn với "travail" (làm việc vất vả): ngày xưa đi xa rất cực.', words: ['traveler'] },
};

// ---------- Từ vựng ----------
// parts: các mảnh ghép. type: prefix | root | suffix
// literal: nghĩa ghép theo mảnh; meaning: nghĩa thật
export const WORDS = {
  // --- gốc view ---
  review: { word: 'review', pos: 'động từ / danh từ', ipa: '/rɪˈvjuː/', stress: 're-VIEW',
    parts: [['re-', 'lại', 'prefix'], ['view', 'nhìn, xem', 'root']],
    literal: 'nhìn lại, xem lại', meaning: 'xem xét, đánh giá; bài đánh giá (review khách sạn)',
    ex: ['I always read hotel reviews before I book.', 'Mình luôn đọc đánh giá khách sạn trước khi đặt.'],
    family: ['reviewer (người đánh giá)'], tip: '', src: ETY('review') },
  preview: { word: 'preview', pos: 'danh từ / động từ', ipa: '/ˈpriː.vjuː/', stress: 'PRE-view',
    parts: [['pre-', 'trước', 'prefix'], ['view', 'nhìn, xem', 'root']],
    literal: 'xem trước', meaning: 'bản xem trước; xem trước',
    ex: ['Can I see a preview of the room?', 'Tôi xem trước phòng được không?'],
    family: [], tip: '', src: ETY('preview') },
  viewer: { word: 'viewer', pos: 'danh từ', ipa: '/ˈvjuː.ɚ/', stress: 'VIEW-er',
    parts: [['view', 'nhìn, xem', 'root'], ['-er', 'người làm', 'suffix']],
    literal: 'người xem', meaning: 'người xem, khán giả',
    ex: ['The show has millions of viewers.', 'Chương trình có hàng triệu người xem.'],
    family: ['view (cảnh, tầm nhìn): a room with a view = phòng có view đẹp'], tip: '', src: ETY('viewer') },

  // --- gốc pay ---
  payment: { word: 'payment', pos: 'danh từ', ipa: '/ˈpeɪ.mənt/', stress: 'PAY-ment',
    parts: [['pay', 'trả tiền', 'root'], ['-ment', 'sự việc', 'suffix']],
    literal: 'sự trả tiền', meaning: 'khoản thanh toán, sự thanh toán',
    ex: ['We accept payment by card.', 'Chúng tôi nhận thanh toán bằng thẻ.'],
    family: ['pay (trả)', 'payable (phải trả)'], tip: '', src: ETY('payment') },
  repay: { word: 'repay', pos: 'động từ', ipa: '/rɪˈpeɪ/', stress: 're-PAY',
    parts: [['re-', 'lại, trở lại', 'prefix'], ['pay', 'trả tiền', 'root']],
    literal: 'trả lại', meaning: 'hoàn trả (tiền vay)',
    ex: ['I will repay you next week.', 'Tuần sau mình trả lại tiền cho bạn.'],
    family: ['repayment (sự hoàn trả)'], tip: '', src: ETY('repay') },
  prepay: { word: 'prepay', pos: 'động từ', ipa: '/ˌpriːˈpeɪ/', stress: 'pre-PAY',
    parts: [['pre-', 'trước', 'prefix'], ['pay', 'trả tiền', 'root']],
    literal: 'trả trước', meaning: 'trả trước, thanh toán trước',
    ex: ['You need to prepay for the room.', 'Anh cần trả tiền phòng trước.'],
    family: ['prepaid (đã trả trước): prepaid SIM card'], tip: 'Sim "trả trước" = prepaid.', src: ETY('prepay') },
  payable: { word: 'payable', pos: 'tính từ', ipa: '/ˈpeɪ.ə.bəl/', stress: 'PAY-a-ble',
    parts: [['pay', 'trả tiền', 'root'], ['-able', 'cần được …', 'suffix']],
    literal: 'cần được trả', meaning: 'phải trả, cần thanh toán (hóa đơn)',
    ex: ['The bill is payable at the front desk.', 'Hóa đơn thanh toán tại quầy lễ tân.'],
    family: ['payment'], tip: '', src: ETY('payable') },

  // --- gốc port (mang, chở) ---
  import: { word: 'import', pos: 'động từ / danh từ', ipa: '/ɪmˈpɔːrt/ (đt) · /ˈɪm.pɔːrt/ (dt)', stress: 'im-PORT (động từ) · IM-port (danh từ)',
    parts: [['im-', 'vào trong', 'prefix'], ['port', 'mang, chở', 'root']],
    literal: 'mang vào', meaning: 'nhập khẩu; hàng nhập khẩu',
    ex: ['Thailand imports a lot of oil.', 'Thái Lan nhập khẩu rất nhiều dầu.'],
    family: ['importer (nhà nhập khẩu)'], tip: 'Quy luật: động từ nhấn sau, danh từ nhấn trước.', src: ETY('import') },
  export: { word: 'export', pos: 'động từ / danh từ', ipa: '/ɪkˈspɔːrt/ (đt) · /ˈek.spɔːrt/ (dt)', stress: 'ex-PORT (động từ) · EX-port (danh từ)',
    parts: [['ex-', 'ra ngoài', 'prefix'], ['port', 'mang, chở', 'root']],
    literal: 'mang ra ngoài', meaning: 'xuất khẩu; hàng xuất khẩu',
    ex: ['Vietnam exports rice and coffee.', 'Việt Nam xuất khẩu gạo và cà phê.'],
    family: ['exporter (nhà xuất khẩu)'], tip: '', src: ETY('export') },
  transport: { word: 'transport', pos: 'danh từ / động từ', ipa: '/ˈtræn.spɔːrt/ (dt) · /trænˈspɔːrt/ (đt)', stress: 'TRANS-port (danh từ)',
    parts: [['trans-', 'băng qua', 'prefix'], ['port', 'mang, chở', 'root']],
    literal: 'chở băng qua', meaning: 'vận chuyển; phương tiện đi lại',
    ex: ['Public transport in Bangkok is cheap.', 'Phương tiện công cộng ở Bangkok rẻ.'],
    family: ['transportation (giao thông, vận tải)'], tip: '', src: ETY('transport') },
  report: { word: 'report', pos: 'danh từ / động từ', ipa: '/rɪˈpɔːrt/', stress: 're-PORT',
    parts: [['re-', 'trở lại', 'prefix'], ['port', 'mang, chở', 'root']],
    literal: 'mang (tin) trở lại', meaning: 'báo cáo; bản báo cáo',
    ex: ['Please report your lost bag at the counter.', 'Vui lòng báo mất hành lý tại quầy.'],
    family: ['reporter (phóng viên)'], tip: '', src: ETY('report') },
  portable: { word: 'portable', pos: 'tính từ', ipa: '/ˈpɔːr.t̬ə.bəl/', stress: 'POR-ta-ble',
    parts: [['port', 'mang, chở', 'root'], ['-able', 'có thể … được', 'suffix']],
    literal: 'có thể mang được', meaning: 'xách tay, mang theo được',
    ex: ['I bought a portable charger.', 'Mình mua một cục sạc dự phòng (mang theo được).'],
    family: [], tip: '', src: ETY('portable') },
  porter: { word: 'porter', pos: 'danh từ', ipa: '/ˈpɔːr.t̬ɚ/', stress: 'POR-ter',
    parts: [['port', 'mang, chở', 'root'], ['-er', 'người làm', 'suffix']],
    literal: 'người mang', meaning: 'nhân viên khuân hành lý (khách sạn, sân bay)',
    ex: ['The porter will take your bags to the room.', 'Nhân viên hành lý sẽ mang túi lên phòng.'],
    family: [], tip: '', src: ETY('porter') },

  // --- gốc serv (giữ) ---
  reserve: { word: 'reserve', pos: 'động từ', ipa: '/rɪˈzɝːv/', stress: 're-SERVE',
    parts: [['re-', 'lại', 'prefix'], ['serve', 'giữ', 'root']],
    literal: 'giữ lại, cất riêng ra', meaning: 'đặt trước, giữ chỗ',
    ex: ['I would like to reserve a table for two.', 'Tôi muốn đặt bàn cho hai người.'],
    family: ['reserved (đã đặt chỗ)'], tip: 'Chữ s đọc thành /z/: ri-ZƠ(R)V.', src: ETY('reserve') },
  reservation: { word: 'reservation', pos: 'danh từ', ipa: '/ˌrez.ɚˈveɪ.ʃən/', stress: 'res-er-VA-tion',
    parts: [['re-', 'lại', 'prefix'], ['serv', 'giữ', 'root'], ['-ation', 'việc', 'suffix']],
    literal: 'việc giữ lại', meaning: 'sự đặt chỗ (phòng, bàn, vé)',
    ex: ['I have a reservation under the name Hai.', 'Tôi có đặt phòng tên Hải.'],
    family: ['reserve'], tip: '', src: ETY('reservation') },
  preserve: { word: 'preserve', pos: 'động từ', ipa: '/prɪˈzɝːv/', stress: 'pre-SERVE',
    parts: [['pre-', 'trước', 'prefix'], ['serve', 'giữ', 'root']],
    literal: 'giữ từ trước', meaning: 'bảo tồn, giữ gìn',
    ex: ['The old town is well preserved.', 'Khu phố cổ được bảo tồn tốt.'],
    family: ['preservation (sự bảo tồn)'], tip: '', src: ETY('preserve') },

  // --- gốc pens (cân, trả tiền) ---
  expense: { word: 'expense', pos: 'danh từ', ipa: '/ɪkˈspens/', stress: 'ex-PENSE',
    parts: [['ex-', 'ra ngoài', 'prefix'], ['pens', 'cân, trả tiền', 'root']],
    literal: 'cân (tiền) ra ngoài', meaning: 'chi phí, khoản chi',
    ex: ['Hotel expenses are high in this city.', 'Chi phí khách sạn ở thành phố này cao.'],
    family: ['expensive', 'spend (tiêu tiền — cùng nguồn Latin)'], tip: 'Tiền "chảy ra ngoài" ví.', src: ETY('expense') },
  expensive: { word: 'expensive', pos: 'tính từ', ipa: '/ɪkˈspen.sɪv/', stress: 'ex-PEN-sive',
    parts: [['ex-', 'ra ngoài', 'prefix'], ['pens', 'cân, trả tiền', 'root'], ['-ive', 'có tính chất', 'suffix']],
    literal: 'có tính chất chi nhiều tiền ra', meaning: 'đắt',
    ex: ['This bag is too expensive.', 'Cái túi này đắt quá.'],
    family: ['inexpensive (không đắt, rẻ)'], tip: 'Trái nghĩa: cheap.', src: ETY('expensive') },

  // --- trans- ---
  transfer: { word: 'transfer', pos: 'động từ / danh từ', ipa: '/trænsˈfɝː/ (đt) · /ˈtræns.fɝː/ (dt)', stress: 'trans-FER (động từ)',
    parts: [['trans-', 'băng qua', 'prefix'], ['fer', 'mang', 'root']],
    literal: 'mang sang bên kia', meaning: 'chuyển (tiền, chuyến bay); xe đưa đón',
    ex: ['I need to transfer money to my partner.', 'Tôi cần chuyển tiền cho đối tác.'],
    family: [], tip: 'Airport transfer = xe đưa đón sân bay.', src: ETY('transfer') },
  transaction: { word: 'transaction', pos: 'danh từ', ipa: '/trænˈzæk.ʃən/', stress: 'trans-AC-tion',
    parts: [['trans-', 'xuyên suốt', 'prefix'], ['act', 'làm', 'root'], ['-ion', 'việc', 'suffix']],
    literal: 'việc làm xuyên suốt tới khi xong', meaning: 'giao dịch (mua bán, ngân hàng)',
    ex: ['The transaction was completed.', 'Giao dịch đã hoàn tất.'],
    family: ['transact (giao dịch)'], tip: '', src: ETY('transaction') },

  // --- ex- / re- khác ---
  exchange: { word: 'exchange', pos: 'động từ / danh từ', ipa: '/ɪksˈtʃeɪndʒ/', stress: 'ex-CHANGE',
    parts: [['ex-', 'ra ngoài', 'prefix'], ['change', 'đổi', 'root']],
    literal: 'đưa ra để đổi', meaning: 'trao đổi; đổi tiền',
    ex: ['Where can I exchange money?', 'Tôi đổi tiền ở đâu được?'],
    family: ['exchange rate (tỷ giá)'], tip: '', src: ETY('exchange') },
  changeable: { word: 'changeable', pos: 'tính từ', ipa: '/ˈtʃeɪn.dʒə.bəl/', stress: 'CHANGE-a-ble',
    parts: [['change', 'đổi', 'root'], ['-able', 'dễ, hay …', 'suffix']],
    literal: 'dễ đổi, hay đổi', meaning: 'hay thay đổi; đổi được',
    ex: ['The weather here is changeable.', 'Thời tiết ở đây hay thay đổi.'],
    family: ['exchange'], tip: '', src: ETY('changeable') },
  exit: { word: 'exit', pos: 'danh từ', ipa: '/ˈek.sɪt/', stress: 'EX-it',
    parts: [['ex-', 'ra ngoài', 'prefix'], ['it', 'đi', 'root']],
    literal: 'đi ra ngoài', meaning: 'lối ra',
    ex: ['Where is the exit?', 'Lối ra ở đâu?'],
    family: [], tip: 'Cũng hay đọc /ˈeɡ.zɪt/.', src: ETY('exit') },
  return: { word: 'return', pos: 'động từ / danh từ', ipa: '/rɪˈtɝːn/', stress: 're-TURN',
    parts: [['re-', 'trở lại', 'prefix'], ['turn', 'quay', 'root']],
    literal: 'quay trở lại', meaning: 'trở về; trả lại',
    ex: ['When do you return to Vietnam?', 'Khi nào bạn về Việt Nam?'],
    family: [], tip: 'Vé khứ hồi: người Mỹ nói round-trip ticket, người Anh nói return ticket.', src: ETY('return') },
  refund: { word: 'refund', pos: 'danh từ / động từ', ipa: '/ˈriː.fʌnd/ (dt) · /rɪˈfʌnd/ (đt)', stress: 'RE-fund (danh từ)',
    parts: [['re-', 'trở lại', 'prefix'], ['fund', 'rót, đổ', 'root']],
    literal: 'rót trả lại', meaning: 'hoàn tiền; tiền hoàn lại',
    ex: ['Can I get a refund for this ticket?', 'Vé này tôi được hoàn tiền không?'],
    family: [], tip: '', src: ETY('refund') },

  // --- -er ---
  trader: { word: 'trader', pos: 'danh từ', ipa: '/ˈtreɪ.dɚ/', stress: 'TRA-der',
    parts: [['trade', 'buôn bán', 'root'], ['-er', 'người làm', 'suffix']],
    literal: 'người buôn bán', meaning: 'thương nhân, nhà buôn',
    ex: ['He is a rice trader from Vietnam.', 'Anh ấy là một nhà buôn gạo từ Việt Nam.'],
    family: ['trade (buôn bán)'], tip: 'Chính là bạn trong game này!', src: ETY('trader') },
  traveler: { word: 'traveler', pos: 'danh từ', ipa: '/ˈtræv.əl.ɚ/', stress: 'TRAV-el-er',
    parts: [['travel', 'đi xa', 'root'], ['-er', 'người làm', 'suffix']],
    literal: 'người đi xa', meaning: 'du khách, người đi du lịch',
    ex: ['Bangkok is popular with travelers.', 'Bangkok được du khách ưa chuộng.'],
    family: ['travel'], tip: 'Kiểu Mỹ viết 1 chữ l (traveler), kiểu Anh 2 chữ l (traveller).', src: ETY('traveler') },

  // --- TỪ HỌC THUỘC (không tách theo nghĩa được, hoặc tách ra dễ hiểu sai) ---
  ticket:   { word: 'ticket', pos: 'danh từ', ipa: '/ˈtɪk.ɪt/', memorize: true, meaning: 'vé',
    ex: ['One ticket to Tokyo, please.', 'Cho một vé đi Tokyo.'] },
  luggage:  { word: 'luggage', pos: 'danh từ', ipa: '/ˈlʌɡ.ɪdʒ/', memorize: true, meaning: 'hành lý',
    ex: ['How much luggage can I bring?', 'Tôi được mang bao nhiêu hành lý?'] },
  gate:     { word: 'gate', pos: 'danh từ', ipa: '/ɡeɪt/', memorize: true, meaning: 'cổng (ra máy bay)',
    ex: ['Your flight leaves from gate 12.', 'Chuyến bay của bạn đi từ cổng 12.'] },
  flight:   { word: 'flight', pos: 'danh từ', ipa: '/flaɪt/', memorize: true, meaning: 'chuyến bay',
    ex: ['My flight is delayed.', 'Chuyến bay của tôi bị hoãn.'] },
  bill:     { word: 'bill', pos: 'danh từ', ipa: '/bɪl/', memorize: true, meaning: 'hóa đơn',
    ex: ['Can I have the bill, please?', 'Cho tôi xin hóa đơn.'] },
  cash:     { word: 'cash', pos: 'danh từ', ipa: '/kæʃ/', memorize: true, meaning: 'tiền mặt',
    ex: ['Do you take cash?', 'Ở đây nhận tiền mặt không?'] },
  price:    { word: 'price', pos: 'danh từ', ipa: '/praɪs/', memorize: true, meaning: 'giá',
    ex: ['What is the price of this?', 'Cái này giá bao nhiêu?'] },
  cheap:    { word: 'cheap', pos: 'tính từ', ipa: '/tʃiːp/', memorize: true, meaning: 'rẻ',
    ex: ['Street food here is cheap.', 'Đồ ăn đường phố ở đây rẻ.'] },
  market:   { word: 'market', pos: 'danh từ', ipa: '/ˈmɑːr.kɪt/', memorize: true, meaning: 'chợ; thị trường',
    ex: ["Let's go to the floating market.", 'Mình đi chợ nổi đi.'] },
  deal:     { word: 'deal', pos: 'danh từ', ipa: '/diːl/', memorize: true, meaning: 'thỏa thuận, vụ mua bán',
    ex: ['It is a deal!', 'Chốt vậy nhé!'] },
  profit:   { word: 'profit', pos: 'danh từ', ipa: '/ˈprɑː.fɪt/', memorize: true, meaning: 'lợi nhuận, tiền lời',
    ex: ['We made a good profit.', 'Chúng tôi lời khá.'] },
  airport:  { word: 'airport', pos: 'danh từ', ipa: '/ˈer.pɔːrt/', memorize: true, meaning: 'sân bay',
    ex: ['How do I get to the airport?', 'Đi sân bay thế nào?'],
    tip: 'air (không khí) + port (CẢNG) = cảng hàng không. "port" ở đây không phải "mang".' },
  passport: { word: 'passport', pos: 'danh từ', ipa: '/ˈpæs.pɔːrt/', memorize: true, meaning: 'hộ chiếu',
    ex: ['May I see your passport?', 'Cho tôi xem hộ chiếu.'],
    tip: 'Pháp cổ "passeport" = giấy cho phép đi qua cảng.' , src: ETY('passport') },
  customer: { word: 'customer', pos: 'danh từ', ipa: '/ˈkʌs.tə.mɚ/', memorize: true, meaning: 'khách hàng',
    ex: ['The customer wants a discount.', 'Khách hàng muốn giảm giá.'] },
  discount: { word: 'discount', pos: 'danh từ', ipa: '/ˈdɪs.kaʊnt/', memorize: true, meaning: 'sự giảm giá',
    ex: ['Can you give me a discount?', 'Bớt cho tôi chút được không?'] },
};


// ---------- Thứ tự học (xen kẽ) ----------
// a:xxx = tiền tố/hậu tố; r:xxx = giới thiệu gốc từ; w:xxx = từ
// Mỗi ngày mở ~10 mục mới. Gốc từ luôn đứng trước các từ của nó;
// tiền tố/hậu tố luôn được học trước khi xuất hiện trong từ.
const BANGKOK = [
  // Ngày 1
  'a:re-', 'a:pre-', 'r:view', 'w:review', 'w:preview', 'a:-er', 'w:viewer', 'w:ticket', 'w:luggage', 'w:passport',
  // Ngày 2
  'a:-ment', 'r:pay', 'w:payment', 'w:repay', 'w:prepay', 'a:-able', 'w:payable', 'w:bill', 'w:cash', 'w:price',
  // Ngày 3
  'a:ex-', 'a:im-', 'r:port', 'w:import', 'w:export', 'w:report', 'w:portable', 'w:porter', 'w:airport', 'w:cheap',
  // Ngày 4
  'a:trans-', 'w:transport', 'r:serv', 'w:reserve', 'a:-tion', 'w:reservation', 'w:preserve', 'w:gate', 'w:flight', 'w:market',
  // Ngày 5
  'r:pens', 'w:expense', 'a:-ive', 'w:expensive', 'r:change', 'w:exchange', 'w:changeable', 'w:deal', 'w:profit', 'w:customer',
  // Ngày 6
  'r:fer', 'w:transfer', 'r:act', 'w:transaction', 'r:go', 'w:exit', 'r:turn', 'w:return', 'r:fund', 'w:refund',
  // Ngày 7
  'r:trade', 'w:trader', 'r:travel', 'w:traveler', 'w:discount',
];


// ---------- Gộp nội dung các thành phố ----------
Object.assign(AFFIXES, AFFIXES2, AFFIXES3);
Object.assign(ROOTS, ROOTS2, ROOTS3);
Object.assign(WORDS, WORDS2, WORDS3);
// Từ mới thêm sau của các gốc cũ
const MORE = { port: 'support', serv: 'observe', fer: 'offer prefer refer differ', act: 'active react interact', go: 'transit', duct: 'introduce', tract: 'attract attraction extract distract', vis: 'provide revise', sign: 'design assign' };
for (const [k, ws] of Object.entries(MORE)) ROOTS[k].words.push(...ws.split(' '));
for (const [id, a] of Object.entries(AFFIXES)) Object.assign(a, SENSES[id]);
for (const [id, w] of Object.entries(WORDS)) {
  w.id = id;
  if (WHY[id]) w.why = WHY[id];
  if (MEMO_TIPS[id]) w.tip = [MEMO_TIPS[id], w.tip].filter(Boolean).join(' ');
}

// Lộ trình: thứ tự thành phố
export const ROUTE = ['bangkok', 'shanghai', 'tokyo', 'amsterdam', 'newyork', 'dublin', 'reykjavik', 'moscow', 'seoul', 'taipei', 'kualalumpur', 'bali'];
const PER_CITY = { bangkok: BANGKOK, ...CITY_CURRICULUM };
// 7 thành phố mới học từ theo chủ đề IELTS (mỗi chủ đề có city riêng trong js/ielts-words.js)
for (const t of TOPICS) PER_CITY[t.city] = [...(PER_CITY[t.city] || []), ...t.ids];
export const CURRICULUM = ROUTE.flatMap((c) => PER_CITY[c]);
export const ITEM_CITY = {}, ITEM_TOPIC = {};
for (const c of ROUTE) for (const id of PER_CITY[c]) ITEM_CITY[id] = c;
for (const t of TOPICS) for (const id of t.ids) ITEM_TOPIC[id] = t;
export { TOPICS };

// ---------- Từ thêm sau học chen ngay sau anh em cùng gốc ----------
// CURRICULUM không được chèn vào giữa (cursor của người đang học sẽ lệch), nên từ mới nằm cuối và FOLLOW ghi chỗ chen vào.
const FOLLOW = {
  'w:porter': 'w:support', 'w:preserve': 'w:observe', 'w:transfer': 'w:offer w:prefer w:refer', 'w:transaction': 'w:active w:react w:interact', 'w:exit': 'w:transit',
  'w:expensive': 'r:cept w:receive w:reception w:accept w:except', 'w:changeable': 'r:vert w:convert w:reverse w:advertise', 'w:conductor': 'w:introduce', 'w:tractor': 'w:extract w:distract',
  'w:compartment': 'r:ject w:project w:reject w:inject w:object', 'w:visible': 'w:provide w:revise', 'w:photographer': 'r:clud w:include w:exclude w:conclude', 'w:signature': 'w:design w:assign r:press w:express w:impress w:depress w:pressure',
  'w:investment': 'r:rupt w:interrupt w:bankrupt w:disrupt w:erupt', 'w:inspect': 'w:aspect w:perspective w:prospect', 'w:emission': 'w:admit w:transmit w:remit w:submit',
  'w:accessible': 'w:excess w:recess w:success', 'w:process': 'r:pos w:compose w:deposit w:expose w:oppose w:propose', 'w:inform': 'w:uniform w:reform',
};
export const ANCHOR = {}; // từ học chen -> mục đứng ngay trước nó
for (const [at, s] of Object.entries(FOLLOW)) for (const id of s.split(' ')) { ANCHOR[id] = at; ITEM_CITY[id] = ITEM_CITY[at]; }
// Thứ tự học thật sự
export const LEARN_ORDER = CURRICULUM.filter((id) => !ANCHOR[id]).flatMap((id) => [id, ...(FOLLOW[id] ? FOLLOW[id].split(' ') : [])]);

// Các từ học được cho tới hết một thành phố (không tính từ học chen, để bài đọc đang mở không bị khóa lại).
export const wordsUpTo = (city) => CURRICULUM.filter((id) => !ANCHOR[id] && id.startsWith('w:') && ROUTE.indexOf(ITEM_CITY[id]) <= ROUTE.indexOf(city)).map((id) => WORDS[id.slice(2)].word);

// ---------- Game: thành phố & hàng hóa ----------
export const CITIES = [
  { id: 'bangkok', name: 'Bangkok', country: 'Thái Lan', flag: '🇹🇭', ticket: 0, needWords: 0, ready: true,
    blurb: 'Chợ nổi, chùa vàng, đồ ăn đường phố. Điểm khởi đầu của nhà buôn.' },
  { id: 'shanghai', name: 'Thượng Hải', country: 'Trung Quốc', flag: '🇨🇳', ticket: 800, needWords: 30, ready: true,
    blurb: 'Cảng công-te-nơ lớn nhất thế giới, nhà máy và hợp đồng.' },
  { id: 'tokyo', name: 'Tokyo', country: 'Nhật Bản', flag: '🇯🇵', ticket: 1200, needWords: 55, ready: true,
    blurb: 'Tàu điện, đền chùa, công nghệ và mì ramen.' },
  { id: 'amsterdam', name: 'Amsterdam', country: 'Hà Lan', flag: '🇳🇱', ticket: 1800, needWords: 80, ready: true,
    blurb: 'Kênh đào, xe đạp, hoa tulip và ngân hàng.' },
  { id: 'newyork', name: 'New York', country: 'Mỹ', flag: '🇺🇸', ticket: 2500, needWords: 100, ready: true,
    blurb: 'Phố Wall, đầu tư, siêu thị và pizza.' },
  { id: 'dublin', name: 'Dublin', country: 'Ireland', flag: '🇮🇪', ticket: 2800, needWords: 123, ready: true,
    blurb: 'Quán nhạc, vách đá biển và thư viện cổ. Từ vựng du lịch và văn hóa.' },
  { id: 'reykjavik', name: 'Reykjavik', country: 'Iceland', flag: '🇮🇸', ticket: 3100, needWords: 146, ready: true,
    blurb: 'Suối nước nóng, thác nước và núi lửa. Từ vựng môi trường.' },
  { id: 'moscow', name: 'Moskva', country: 'Nga', flag: '🇷🇺', ticket: 3400, needWords: 168, ready: true,
    blurb: 'Quảng trường Đỏ, ga tàu như cung điện. Từ vựng kinh tế và việc làm.' },
  { id: 'seoul', name: 'Seoul', country: 'Hàn Quốc', flag: '🇰🇷', ticket: 3700, needWords: 193, ready: true,
    blurb: 'Cung điện cổ, hanbok và đồ nướng. Từ vựng giáo dục.' },
  { id: 'taipei', name: 'Đài Bắc', country: 'Đài Loan', flag: '🇹🇼', ticket: 4000, needWords: 217, ready: true,
    blurb: 'Chợ đêm, trà sữa và nhà máy linh kiện. Từ vựng công nghệ.' },
  { id: 'kualalumpur', name: 'Kuala Lumpur', country: 'Malaysia', flag: '🇲🇾', ticket: 4300, needWords: 241, ready: true,
    blurb: 'Tháp đôi, động Batu và nasi lemak. Từ vựng đô thị và giao thông.' },
  { id: 'bali', name: 'Bali', country: 'Indonesia', flag: '🇮🇩', ticket: 4600, needWords: 266, ready: true,
    blurb: 'Đền biển, ruộng bậc thang. Từ vựng sức khỏe, số liệu và xu hướng.' },
];

// Hàng hóa: rẻ ở nơi sản xuất (cheap), đắt ở nơi xa (dear). Mua rẻ chỗ này, bay đi bán đắt chỗ khác.
export const GOODS = [
  { id: 'rice',   name: 'Gạo thơm',    en: 'rice',        icon: '🌾', base: 40,  cheap: ['bangkok'],   dear: ['tokyo', 'amsterdam', 'reykjavik'] },
  { id: 'silk',   name: 'Lụa',         en: 'silk',        icon: '🧣', base: 120, cheap: ['shanghai'],  dear: ['newyork', 'amsterdam'] },
  { id: 'spice',  name: 'Gia vị',      en: 'spices',      icon: '🌶️', base: 70,  cheap: ['bangkok'],   dear: ['amsterdam', 'newyork', 'dublin'] },
  { id: 'mango',  name: 'Xoài sấy',    en: 'dried mango', icon: '🥭', base: 55,  cheap: ['bangkok'],   dear: ['tokyo', 'newyork'] },
  { id: 'tea',    name: 'Trà xanh',    en: 'green tea',   icon: '🍵', base: 80,  cheap: ['shanghai', 'tokyo', 'taipei'], dear: ['amsterdam', 'newyork', 'moscow'] },
  { id: 'camera', name: 'Máy ảnh',     en: 'camera',      icon: '📷', base: 300, cheap: ['tokyo'],     dear: ['bangkok', 'amsterdam'] },
  { id: 'cheese', name: 'Phô mai',     en: 'cheese',      icon: '🧀', base: 90,  cheap: ['amsterdam'], dear: ['bangkok', 'shanghai', 'tokyo'] },
  { id: 'tulip',  name: 'Củ hoa tulip', en: 'tulip bulbs', icon: '🌷', base: 60,  cheap: ['amsterdam'], dear: ['tokyo', 'newyork'] },
  { id: 'coffee', name: 'Cà phê hạt',  en: 'coffee beans', icon: '☕', base: 100, cheap: ['newyork'],  dear: ['shanghai', 'tokyo', 'seoul'] },
  // Hàng của các thành phố mới: chỉ bày ở chợ khi đã tới nơi sản xuất
  { id: 'sweater', name: 'Áo len',     en: 'wool sweater', icon: '🧥', base: 160, cheap: ['dublin', 'reykjavik'], dear: ['newyork', 'tokyo', 'moscow'], later: true },
  { id: 'doll',   name: 'Búp bê gỗ',   en: 'wooden doll', icon: '🪆', base: 110, cheap: ['moscow'],    dear: ['newyork', 'tokyo', 'dublin'], later: true },
  { id: 'cosmetics', name: 'Mỹ phẩm',  en: 'cosmetics',   icon: '💄', base: 180, cheap: ['seoul'],     dear: ['bangkok', 'moscow', 'bali'], later: true },
  { id: 'parts',  name: 'Linh kiện máy tính', en: 'computer parts', icon: '🔌', base: 280, cheap: ['taipei'], dear: ['dublin', 'moscow', 'kualalumpur'], later: true },
  { id: 'batik',  name: 'Vải batik',   en: 'batik cloth', icon: '🧵', base: 130, cheap: ['kualalumpur', 'bali'], dear: ['amsterdam', 'dublin', 'reykjavik'], later: true },
];
