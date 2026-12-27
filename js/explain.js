// =============================================================
//  GIẢI THÍCH NGHĨA — vì sao các mảnh ghép lại ra nghĩa thật
//  Nguồn: Etymonline (etymonline.com). Câu nào chỉ là mẹo tự nghĩ thì ghi "Mẹo".
//  Thêm từ ghép mới trong WORDS thì phải thêm một dòng WHY (npm test kiểm tra).
//  Từ của 8 chủ đề IELTS (js/ielts-words.js) để lời giải thích ngay cạnh từ, không nằm ở WHY.
// =============================================================

// Mỗi mảnh có thể có NHIỀU nghĩa. m: nghĩa; ex: [từ, cách ghép → nghĩa thật]
// tell: cách nhận ra nghĩa nào đang được dùng; warn: từ dễ hiểu nhầm
export const SENSES = {
  // ---------- Tiền tố ----------
  're-': { senses: [
    { m: 'lại, thêm lần nữa', ex: [['review', 'xem lại → đánh giá'], ['recycle', 'đưa vào vòng dùng lại → tái chế']] },
    { m: 'trở lại, ngược về, giữ lại', ex: [['return', 'quay trở lại → trở về'], ['refund', 'rót ngược về → hoàn tiền'], ['reserve', 'giữ lại → đặt chỗ']] }],
    tell: 'Thử thay bằng "làm lần nữa": nghe hợp thì là nghĩa 1, không hợp thì thử "ngược về chỗ cũ".',
    warn: 'Một số từ cổ như receive (nhận), require (yêu cầu) thì re- đã mờ nghĩa, đừng cố dịch.' },
  'pre-': { senses: [{ m: 'trước', ex: [['preview', 'xem trước → bản xem trước'], ['prepay', 'trả trước'], ['preserve', 'giữ gìn từ trước khi hỏng → bảo tồn']] }] },
  'ex-': { senses: [
    { m: 'ra ngoài', ex: [['export', 'mang ra ngoài → xuất khẩu'], ['exit', 'đi ra → lối ra']] },
    { m: 'cũ, trước đây', ex: [['ex-wife', 'vợ cũ'], ['ex-boss', 'sếp cũ']] }],
    tell: 'Có dấu gạch nối và đứng trước một từ chỉ người (ex-wife) thì là "cũ". Viết liền thì thường là "ra ngoài".' },
  'im-': { senses: [
    { m: 'vào trong', ex: [['import', 'mang vào → nhập khẩu'], ['invest', 'khoác vào → đầu tư'], ['income', 'tiền đi vào → thu nhập']] },
    { m: 'không', ex: [['impossible', 'không + có thể → không thể'], ['incorrect', 'không + đúng → sai'], ['inexpensive', 'không + đắt → rẻ']] }],
    tell: 'Che in-/im- đi rồi nhìn phần còn lại. Còn một TÍNH TỪ quen (possible, correct, expensive) thì thường là "không". Còn một gốc chỉ HÀNH ĐỘNG (port = mang, vest = mặc) thì thường là "vào trong".',
    warn: 'Mẹo trên đúng phần lớn, không phải luôn luôn: inflammable nghĩa là DỄ cháy (in- = vào), không phải "không cháy". important (quan trọng) cũng không có nghĩa "không".' },
  'trans-': { senses: [
    { m: 'sang phía bên kia', ex: [['transport', 'chở sang nơi khác → vận chuyển'], ['transfer', 'mang sang bên kia → chuyển']] },
    { m: 'xuyên suốt, tới cùng', ex: [['transaction', 'làm xuyên suốt một việc → giao dịch']] },
    { m: 'đổi hẳn', ex: [['transform', 'đổi hẳn hình dạng → biến đổi']] }] },
  'con-': { senses: [
    { m: 'cùng, với nhau', ex: [['contract', 'kéo lại với nhau → hợp đồng'], ['commerce', 'cùng nhau buôn bán → thương mại']] },
    { m: 'nhấn mạnh: hẳn, trọn', ex: [['compartment', 'chia hẳn ra → khoang, ngăn']] }],
    tell: 'Thử "cùng nhau" trước. Nếu ghép vào thấy vô lý thì con-/com- chỉ làm cho gốc từ mạnh thêm.' },
  'pro-': { senses: [
    { m: 'ra phía trước', ex: [['produce', 'đưa ra phía trước → làm ra, sản xuất'], ['product', 'thứ được đưa ra → sản phẩm']] },
    { m: 'ủng hộ', ex: [['pro-business', 'ủng hộ doanh nghiệp']] }],
    tell: 'Có dấu gạch nối thì thường là "ủng hộ".' },
  'de-': { senses: [
    { m: 'rời khỏi, tách ra', ex: [['depart', 'tách ra, rời đi → khởi hành'], ['department', 'phần được tách ra → phòng ban']] },
    { m: 'xuống', ex: [['descend', 'leo xuống → đi xuống']] },
    { m: 'làm ngược lại', ex: [['defrost', 'làm ngược việc đóng băng → rã đông']] }] },
  'tele-': { senses: [{ m: 'xa, từ xa', ex: [['telephone', 'âm thanh từ xa → điện thoại'], ['television', 'nhìn từ xa → truyền hình']] }] },
  'un-': { senses: [
    { m: 'không', ex: [['unusual', 'không thông thường → lạ'], ['unhappy', 'không vui → buồn']] },
    { m: 'làm ngược lại', ex: [['unpack', 'ngược với đóng gói → dỡ đồ'], ['unlock', 'ngược với khóa → mở khóa']] }],
    tell: 'un- + TÍNH TỪ = "không". un- + ĐỘNG TỪ = "làm ngược lại" (đã khóa rồi thì mở ra).' },
  'dis-': { senses: [
    { m: 'không', ex: [['dislike', 'không thích'], ['disagree', 'không đồng ý']] },
    { m: 'ngược lại', ex: [['disappear', 'ngược với xuất hiện → biến mất']] },
    { m: 'tách ra, bớt đi', ex: [['discount', 'tính bớt ra → giảm giá']] }] },
  'bi-': { senses: [{ m: 'hai', ex: [['bicycle', 'hai bánh xe → xe đạp'], ['bilingual', 'hai ngôn ngữ → song ngữ']] }] },
  'multi-': { senses: [{ m: 'nhiều', ex: [['multilingual', 'nhiều ngôn ngữ → đa ngữ'], ['multinational', 'nhiều quốc gia → đa quốc gia']] }] },
  'over-': { senses: [
    { m: 'quá mức', ex: [['overweight', 'quá cân nặng → quá cân'], ['overbooked', 'nhận đặt quá số chỗ']] },
    { m: 'qua suốt', ex: [['overnight', 'qua suốt đêm → qua đêm']] },
    { m: 'ở phía trên', ex: [['overhead', 'phía trên đầu (overhead compartment = khoang hành lý trên đầu)']] }] },
  'inter-': { senses: [
    { m: 'ở giữa các …', ex: [['international', 'giữa các quốc gia → quốc tế'], ['internet', 'giữa các mạng → mạng của các mạng']] },
    { m: 'lẫn nhau, qua lại', ex: [['interview', 'nhìn nhau, gặp mặt nhau → phỏng vấn']] }] },
  'super-': { senses: [
    { m: 'ở trên', ex: [['supervisor', 'người nhìn từ trên → người giám sát']] },
    { m: 'vượt hơn, cỡ lớn', ex: [['supermarket', 'chợ cỡ lớn → siêu thị']] }] },
  'co-': { senses: [{ m: 'cùng (với)', ex: [['coworker', 'người cùng làm việc → đồng nghiệp'], ['co-owner', 'người cùng sở hữu → đồng sở hữu']] }] },

  // ---------- Hậu tố ----------
  '-er': { senses: [
    { m: 'người làm việc gì', ex: [['trader', 'người buôn bán → thương nhân'], ['viewer', 'người xem → khán giả']] },
    { m: 'vật làm việc gì', ex: [['charger', 'vật để sạc → cục sạc'], ['container', 'vật để chứa → thùng công-te-nơ']] },
    { m: 'hơn (so sánh)', ex: [['cheaper', 'rẻ hơn'], ['bigger', 'to hơn']] }],
    tell: 'Đứng sau ĐỘNG TỪ (trade, view) là người hoặc vật. Đứng sau TÍNH TỪ ngắn (cheap, big) là "hơn".' },
  '-or': { senses: [
    { m: 'người làm việc gì', ex: [['conductor', 'người dẫn đoàn → nhân viên soát vé'], ['investor', 'người đầu tư → nhà đầu tư']] },
    { m: 'vật làm việc gì', ex: [['tractor', 'vật để kéo → máy kéo'], ['elevator', 'vật nâng lên → thang máy']] }],
    warn: 'Không phải từ nào có đuôi -or cũng là người hay vật: error (lỗi), color (màu).' },
  '-ist': { senses: [{ m: 'người làm / người chuyên về …', ex: [['tourist', 'người đi tour → khách du lịch'], ['florist', 'người làm nghề hoa → người bán hoa']] }] },
  '-ment': { senses: [
    { m: 'việc làm gì đó', ex: [['payment', 'việc trả tiền → sự thanh toán']] },
    { m: 'thứ có được sau việc đó', ex: [['investment', 'thứ mình đã bỏ vốn vào → khoản đầu tư'], ['department', 'phần đã được tách ra → phòng ban']] }] },
  '-tion': { senses: [{ m: 'việc / kết quả của việc', ex: [['reservation', 'việc giữ chỗ → sự đặt chỗ'], ['transaction', 'việc được làm trọn → giao dịch'], ['television', 'việc nhìn từ xa → truyền hình']] }] },
  '-ure': { senses: [{ m: 'việc / kết quả của việc', ex: [['departure', 'việc rời đi → sự khởi hành'], ['signature', 'dấu đã ký → chữ ký']] }] },
  '-able': { senses: [
    { m: 'có thể … được', ex: [['portable', 'có thể mang được → xách tay'], ['visible', 'có thể nhìn được → thấy được (-ible là biến thể)']] },
    { m: 'cần được …', ex: [['payable', 'cần được trả → phải thanh toán']] },
    { m: 'dễ, hay …', ex: [['changeable', 'dễ đổi → hay thay đổi']] }],
    tell: 'Thử "có thể … được" trước. Nghĩa "cần được" hay gặp trên giấy tờ, hóa đơn.' },
  '-ive': { senses: [{ m: 'có tính chất, thiên về …', ex: [['expensive', 'thiên về tốn tiền → đắt'], ['active', 'thiên về hành động → năng động']] }] },
  '-ful': { senses: [
    { m: 'đầy, có nhiều …', ex: [['useful', 'đầy công dụng → hữu ích'], ['careful', 'đầy cẩn thận → cẩn thận']] },
    { m: 'lượng chứa đầy một …', ex: [['spoonful', 'đầy một muỗng → một muỗng'], ['handful', 'đầy một bàn tay → một nắm']] }] },
  '-less': { senses: [{ m: 'không có …', ex: [['cashless', 'không có tiền mặt → không dùng tiền mặt'], ['wireless', 'không có dây → không dây']] }],
    warn: '-less ở cuối từ KHÔNG phải "ít hơn". priceless là quý vô giá (không giá nào mua nổi), không phải "rẻ hơn".' },
  '-al': { senses: [
    { m: 'thuộc về … (tính từ)', ex: [['national', 'thuộc về quốc gia'], ['floral', 'thuộc về hoa → có họa tiết hoa']] },
    { m: 'việc … (danh từ)', ex: [['arrival', 'việc đến nơi → khu đến (sân bay)']] }],
    tell: 'Đứng sau DANH TỪ (nation) thì tạo tính từ. Đứng sau ĐỘNG TỪ (arrive) thì tạo danh từ.' },
  '-ship': { senses: [
    { m: 'mối quan hệ', ex: [['friendship', 'quan hệ bạn bè → tình bạn'], ['partnership', 'quan hệ đối tác → sự hợp tác']] },
    { m: 'tư cách', ex: [['membership', 'tư cách thành viên → thẻ hội viên']] }] },

  // ---------- Thêm ở phần chủ đề IELTS ----------
  'ad-': { senses: [{ m: 'tới, về phía', ex: [['attract', 'kéo về phía mình → thu hút'], ['access', 'đi tới được → tiếp cận'], ['affect', 'làm tới ai đó → ảnh hưởng đến']] }],
    tell: 'Thấy đầu từ có at-, ac-, af- rồi lặp lại đúng chữ phụ âm đó (at-t, ac-c, af-f) thì thường là ad- đã đổi dạng.',
    warn: 'Không phải từ nào mở đầu như vậy cũng có ad-: afford (đủ tiền) là từ gốc Anh cổ.' },
  'en-': { senses: [
    { m: 'làm cho', ex: [['enlarge', 'làm cho lớn → phóng to'], ['enrich', 'làm cho giàu → làm phong phú']] },
    { m: 'đưa vào, ở trong', ex: [['encourage', 'đưa can đảm vào → khuyến khích'], ['environment', 'thứ trong vòng quanh mình → môi trường']] }],
    tell: 'en- + TÍNH TỪ (large, rich) thường là "làm cho".' },
  'sub-': { senses: [
    { m: 'ở dưới, từ dưới', ex: [['subway', 'đường bên dưới → tàu điện ngầm'], ['sustain', 'đỡ từ dưới → duy trì'], ['subscribe', 'ký tên ở dưới → đăng ký']] },
    { m: 'gần kề, cấp nhỏ hơn', ex: [['suburb', 'kề bên thành phố → ngoại ô'], ['subcontractor', 'nhà thầu cấp dưới → nhà thầu phụ']] }] },
  'auto-': { senses: [{ m: 'tự, tự mình', ex: [['automatic', 'tự làm → tự động'], ['automobile', 'tự di chuyển → xe hơi']] }] },
  'under-': { senses: [
    { m: 'ở dưới', ex: [['underground', 'dưới mặt đất → ngầm'], ['underline', 'kẻ đường ở dưới → gạch chân']] },
    { m: 'chưa đủ mức', ex: [['underestimate', 'ước tính chưa tới → đánh giá thấp'], ['underpaid', 'được trả chưa đủ → lương quá thấp']] }],
    tell: 'Thử thay bằng over-: nếu ra được một cặp trái nghĩa (overpaid ↔ underpaid) thì là nghĩa "chưa đủ".',
    warn: 'understand (hiểu) không phải "đứng dưới", đừng cố dịch từng mảnh.' },
  '-ic': { senses: [{ m: 'thuộc về …, liên quan đến …', ex: [['economic', 'thuộc về kinh tế'], ['historic', 'gắn với lịch sử → có giá trị lịch sử'], ['scenic', 'thuộc về cảnh → có cảnh đẹp']] }],
    warn: 'Một số từ đuôi -ic lại là danh từ: music, traffic, clinic.' },
  '-ate': { senses: [
    { m: 'làm, khiến cho (động từ)', ex: [['educate', 'dẫn dắt → giáo dục'], ['renovate', 'làm mới lại → cải tạo'], ['concentrate', 'gom về một tâm → tập trung']] },
    { m: 'tính từ / danh từ', ex: [['private', 'riêng tư'], ['climate', 'khí hậu']] }],
    tell: 'Đọc rõ /eɪt/ là động từ. Đọc nhẹ /ət/ là tính từ hoặc danh từ.' },
  '-ity': { senses: [{ m: 'tính chất, tình trạng', ex: [['equality', 'tính bằng nhau → bình đẳng'], ['creativity', 'tính sáng tạo → óc sáng tạo'], ['majority', 'phần lớn hơn → đa số']] }] },
  '-ness': { senses: [{ m: 'tình trạng, tính chất', ex: [['illness', 'tình trạng ốm → bệnh tật'], ['awareness', 'tình trạng nhận biết → nhận thức'], ['kindness', 'tính tử tế → lòng tốt']] }],
    warn: 'business bây giờ là "việc kinh doanh", không ai hiểu là "tình trạng bận" nữa.' },
  '-ous': { senses: [{ m: 'có nhiều …, mang tính …', ex: [['dangerous', 'nhiều mối nguy → nguy hiểm'], ['famous', 'có danh tiếng → nổi tiếng']] }] },
  '-ize': { senses: [{ m: 'làm cho thành …, …hóa', ex: [['modernize', 'làm cho hiện đại → hiện đại hóa'], ['realize', 'thấy thành thật → nhận ra']] }],
    warn: 'Đuôi -ize không phải lúc nào cũng là hậu tố: size (cỡ), prize (giải thưởng).' },
  '-ly': { senses: [
    { m: 'một cách … (trạng từ)', ex: [['rapidly', 'một cách nhanh → nhanh chóng'], ['slightly', 'một cách nhẹ → hơi, một chút']] },
    { m: 'mang tính …; mỗi … (tính từ)', ex: [['friendly', 'như bạn bè → thân thiện'], ['daily', 'mỗi ngày → hằng ngày']] }],
    tell: '-ly sau TÍNH TỪ (rapid, slight) là trạng từ. -ly sau DANH TỪ (friend, day) là tính từ.' },
  '-ence': { senses: [{ m: 'sự, việc, điều', ex: [['difference', 'điều khác nhau → sự khác biệt'], ['evidence', 'điều nhìn ra được → bằng chứng']] }],
    warn: 'fence (hàng rào), sentence (câu) không theo nghĩa này.' },
};

// Cầu nối: từ nghĩa ghép đi tới nghĩa thật như thế nào
export const WHY = {
  // ---------- Bangkok ----------
  review: 'Muốn nói một thứ tốt hay dở thì phải nhìn lại nó lần nữa cho kỹ. Vì vậy "nhìn lại" thành "xem xét, đánh giá", rồi thành cả bài đánh giá bạn viết ra.',
  preview: 'Được xem TRƯỚC khi mua, khi in hay khi phim chiếu thật. Thứ cho bạn xem trước đó gọi là bản xem trước.',
  viewer: 'view là xem, thêm -er thành người đang xem. Người xem một chương trình chính là khán giả.',
  payment: '-ment biến động từ "trả tiền" thành danh từ: việc trả tiền. Dùng nhiều thì chỉ luôn số tiền được trả, tức khoản thanh toán.',
  repay: 're- ở đây là "trở lại": tiền đi từ người ta sang mình, giờ trả NGƯỢC VỀ cho họ. Vì vậy nó là trả nợ, không phải trả thêm lần nữa.',
  prepay: 'Trả tiền trước rồi mới dùng dịch vụ, nghĩa ghép cũng là nghĩa thật.',
  payable: '-able thường là "có thể", nhưng trên hóa đơn nó mang nghĩa "cần được": khoản này cần được trả. Vì vậy payable là phải thanh toán.',
  import: 'Mang hàng từ nước ngoài VÀO nước mình, đó là nhập khẩu. im- ở đây là "vào trong", không phải "không".',
  export: 'Mang hàng từ nước mình RA nước ngoài, đó là xuất khẩu. Ngược hẳn với import.',
  transport: 'Chở người hay hàng từ chỗ này sang chỗ bên kia, đó là vận chuyển. Xe cộ dùng để chở cũng gọi là transport.',
  report: 'Người đi xa về mang tin tức TRỞ LẠI kể cho người ở nhà. Việc mang tin về đó thành "báo cáo".',
  portable: 'Thứ có thể mang theo được là thứ nhỏ gọn, xách tay được, như sạc dự phòng hay loa nhỏ.',
  porter: 'Người chuyên mang đồ. Ở khách sạn và sân bay, đó là nhân viên khuân hành lý.',
  reserve: 'Nhà hàng giữ cái bàn LẠI, cất riêng ra không cho ai khác ngồi. Giữ riêng cho bạn chính là đặt chỗ.',
  reservation: 'reserve là giữ chỗ, thêm -ation thành "việc giữ chỗ". Vì vậy câu "I have a reservation" nghĩa là tôi đã đặt chỗ rồi.',
  preserve: 'Lo giữ gìn TRƯỚC khi thứ đó kịp hỏng hay mất đi. Giữ được nguyên vẹn như vậy là bảo tồn.',
  expense: 'Ngày xưa tiền là kim loại, trả tiền thì phải đặt lên CÂN rồi đưa ra. Phần tiền "cân đưa ra" đó là khoản chi, chi phí.',
  expensive: 'expense là chi phí, thêm -ive thành "thiên về tốn chi phí". Món nào làm mình tốn nhiều tiền thì là đắt.',
  transfer: 'Mang một thứ từ bên này sang bên kia: tiền sang tài khoản khác, khách sang chuyến bay khác. Đó là chuyển.',
  transaction: 'Hai bên làm một việc xuyên suốt từ đầu đến khi xong: thỏa thuận, trả tiền, giao hàng. Một việc làm trọn như vậy là một giao dịch.',
  exchange: 'Mình đưa RA một thứ để đổi lấy thứ khác. Đưa tiền Việt ra lấy tiền Thái là đổi tiền.',
  changeable: 'Một thứ dễ đổi thì nay thế này mai thế khác, nên hiểu là hay thay đổi. Hay dùng cho thời tiết.',
  exit: '"it" ở đây là gốc Latin nghĩa là "đi", không phải "nó". Đi ra ngoài qua chỗ nào thì chỗ đó là lối ra.',
  return: 'Đang đi mà quay đầu ngược lại thì là trở về. Quay món đồ ngược về chủ cũ thì là trả lại.',
  refund: 'Bạn đã "rót" tiền cho cửa hàng, giờ họ rót NGƯỢC VỀ cho bạn. Đó là hoàn tiền.',
  trader: 'trade là buôn bán, thêm -er thành người buôn bán, tức thương nhân.',
  traveler: 'travel là đi xa, thêm -er thành người đi xa, tức du khách.',
  // ---------- Thượng Hải ----------
  product: 'Nhà máy làm xong thì đưa món hàng ra phía trước cho người ta thấy và mua. Thứ được đưa ra đó là sản phẩm.',
  produce: 'Từ nguyên liệu, dẫn ra được một thứ mới trước mắt mọi người. "Đưa ra, làm ra" chính là sản xuất. Đất cũng "làm ra" rau quả nên danh từ produce là nông sản.',
  producer: 'produce là làm ra, thêm -er thành người hay công ty làm ra hàng, tức nhà sản xuất.',
  conductor: 'Người dẫn cả nhóm cùng đi. Trên tàu, người lo cho cả đoàn khách là nhân viên soát vé; trước dàn nhạc, người dẫn cả dàn là nhạc trưởng.',
  contract: 'Hai bên đang ở hai phía, "kéo" lại gần nhau cho tới khi gặp ở một thỏa thuận chung. Tờ giấy ghi thỏa thuận đó là hợp đồng.',
  contractor: 'contract là hợp đồng, thêm -or thành người ký hợp đồng nhận việc. Trong xây dựng, đó là nhà thầu.',
  tractor: 'Chiếc máy sinh ra để KÉO cày, kéo rơ-moóc, nên gọi là máy kéo.',
  commerce: 'Một người thì không buôn bán được, phải có người mua cùng người bán. Việc mọi người cùng nhau trao đổi hàng hóa là thương mại.',
  depart: 'Tàu tách mình ra khỏi sân ga, rời chỗ đang đứng. Tách ra để đi là khởi hành.',
  departure: 'depart là khởi hành, thêm -ure thành "việc khởi hành". Khu làm thủ tục để bay đi ở sân bay cũng gọi là Departures.',
  department: 'Công ty lớn được tách ra thành nhiều phần, mỗi phần lo một việc. Mỗi phần đó là một phòng ban.',
  compartment: 'com- ở đây chỉ nhấn mạnh, không phải "cùng": chia hẳn ra bằng vách ngăn. Mỗi ô được ngăn ra là một khoang.',
  // ---------- Tokyo ----------
  telephone: 'Nghe được giọng nói của người ở XA, đó đúng là việc cái điện thoại làm.',
  television: 'Ngồi nhà mà nhìn được cảnh ở nơi rất XA, nên gọi là truyền hình, tivi.',
  visible: 'Mắt có thể nhìn được thì tức là thứ đó đang hiện ra, thấy được. -ible chỉ là cách viết khác của -able.',
  visitor: 'visit là đến thăm, thêm -or thành người đến thăm. Thăm nhà thì là khách, thăm thành phố thì là du khách.',
  photograph: 'Máy ảnh không dùng bút mà dùng ÁNH SÁNG để vẽ lại cảnh trước mặt. Bức tranh vẽ bằng ánh sáng là bức ảnh.',
  photographer: 'photograph là bức ảnh, thêm -er thành người tạo ra bức ảnh, tức thợ chụp ảnh.',
  useful: 'Thứ đầy công dụng thì giúp được nhiều việc, nên là hữu ích.',
  useless: 'Thứ không có công dụng gì thì để đó cũng như không, nên là vô dụng.',
  careful: 'Trong đầu đầy sự để ý thì làm gì cũng cẩn thận.',
  careless: 'Không có chút để ý nào thì làm ẩu, nên là cẩu thả, bất cẩn.',
  wireless: 'Kết nối mà không có sợi dây nào, nên là không dây, như Wi-Fi hay tai nghe không dây.',
  cashless: 'Cửa hàng không có chuyện cầm tiền mặt, chỉ quẹt thẻ hay quét mã. Nghĩa là không dùng tiền mặt.',
  unpack: 'pack là xếp đồ vào vali. un- đứng trước động từ nên là "làm ngược lại": lấy đồ ra, tức dỡ đồ.',
  unlock: 'lock là khóa lại. un- đứng trước động từ nên là "làm ngược lại": mở khóa, chứ không phải "không khóa".',
  unusual: 'usual là tính từ nên un- là "không": không giống thường ngày thì là khác thường, lạ.',
  dislike: 'Không thích một món gì đó. Trong tiếng Anh dislike khá rõ ràng, gần với "ghét" hơn là "không để ý".',
  disagree: 'agree là đồng ý, thêm dis- thành không đồng ý, tức bất đồng.',
  disappear: 'appear là hiện ra. Ngược lại với hiện ra thì là không còn thấy nữa, tức biến mất.',
  // ---------- Amsterdam ----------
  bicycle: 'Chiếc xe có đúng HAI bánh, nên là xe đạp.',
  cyclist: 'cycl là bánh xe, ở đây chỉ xe đạp. Thêm -ist thành người đi xe đạp.',
  recycle: 'Chai dùng xong không vứt mà đưa nó đi thêm một VÒNG nữa: thu lại, làm mới, dùng tiếp. Đó là tái chế.',
  bilingual: 'lingu nghĩa gốc là cái lưỡi, từ đó thành tiếng nói. Người có "hai lưỡi" theo nghĩa đó là người nói được hai thứ tiếng.',
  multilingual: 'Giống bilingual, chỉ đổi "hai" thành "nhiều": nói được nhiều thứ tiếng.',
  national: 'nation là quốc gia, thêm -al thành tính từ: của cả quốc gia, toàn quốc.',
  multinational: 'Thuộc về nhiều quốc gia cùng lúc. Công ty có mặt ở nhiều nước là công ty đa quốc gia.',
  tourist: 'tour là chuyến đi một vòng rồi về. Người đi chuyến như vậy là khách du lịch.',
  florist: 'Người làm nghề với hoa: cắm hoa, bán hoa. Tiệm của họ cũng gọi là florist.',
  floral: 'Thuộc về hoa. Nói về váy hay vải thì hiểu là có họa tiết hoa.',
  economist: 'economy là nền kinh tế, thêm -ist thành người chuyên về kinh tế, tức nhà kinh tế học.',
  overweight: 'Cân nặng vượt QUÁ mức cho phép. Dùng cho cả vali lẫn người.',
  overnight: 'over- ở đây là "qua suốt", không phải "quá mức": đi từ tối xuyên qua đêm tới sáng, tức qua đêm.',
  overbooked: 'book là đặt chỗ. Hãng bay nhận đặt QUÁ số ghế đang có, nên có khách phải ở lại chờ chuyến sau.',
  // ---------- New York ----------
  international: 'Chuyện diễn ra ở GIỮA các quốc gia với nhau, không của riêng nước nào, nên là quốc tế.',
  internet: 'Nhiều mạng máy tính nhỏ được nối với nhau, thành một mạng nằm GIỮA các mạng. Đó là internet.',
  interview: 'Hai người gặp mặt, nhìn nhau trực tiếp để hỏi và trả lời. Buổi gặp mặt hỏi đáp đó là phỏng vấn.',
  supermarket: 'Một cái chợ nhưng cỡ lớn, vượt hẳn chợ hay tiệm thường, nên là siêu thị ("siêu" chính là super).',
  supervisor: 'Người đứng ở TRÊN nhìn xuống xem mọi người làm việc. Đó là người giám sát.',
  coworker: 'worker là người làm việc, thêm co- thành người CÙNG làm việc với mình, tức đồng nghiệp ("đồng" cũng là cùng).',
  partnership: 'partner là đối tác, thêm -ship thành mối quan hệ giữa hai đối tác, tức sự hợp tác.',
  membership: 'member là thành viên, thêm -ship thành tư cách thành viên. Tấm thẻ chứng minh tư cách đó là thẻ hội viên.',
  friendship: 'friend là bạn, thêm -ship thành quan hệ bạn bè, tức tình bạn.',
  invest: 'Bạn "khoác áo mới" cho đồng tiền: tiền mặt được mặc vào hình dạng khác như căn nhà, cổ phiếu, cửa hàng để sinh lời. Đó là đầu tư. in- ở đây là "vào", không phải "không".',
  investor: 'invest là đầu tư, thêm -or thành người đầu tư, tức nhà đầu tư.',
  investment: 'invest là đầu tư, thêm -ment thành việc đầu tư, hoặc chính khoản tiền đã đem đầu tư.',
  signature: 'Ngày xưa người ta đóng dấu riêng để xác nhận. Ngày nay dấu riêng của mỗi người là tên tự viết tay, tức chữ ký.',
};

// Gợi nhớ cho nhóm "từ học thuộc" (đứng trước mẹo sẵn có nếu có)
export const MEMO_TIPS = {
  ticket: 'Từ tiếng Pháp cổ nghĩa là "mẩu giấy dán lên": tấm vé cũng là một mẩu giấy nhỏ.',
  luggage: 'lug là kéo lê nặng nhọc. Hành lý chính là thứ mình phải lôi đi khắp sân bay.',
  flight: 'Cùng họ với fly (bay): fly → flight (chuyến bay).',
  bill: 'Từ Latin "bulla" là con dấu, rồi thành tờ giấy có đóng dấu, rồi thành tờ hóa đơn.',
  cash: 'Ban đầu nghĩa là HỘP đựng tiền, sau chỉ luôn tiền mặt trong hộp.',
  price: 'Cùng nguồn với prize (giải thưởng): Latin "pretium" = giá trị, phần thưởng.',
  cheap: 'Ngày xưa là "việc mua bán", rồi "món mua hời", rồi thành "rẻ".',
  market: 'Từ Latin "merx" (hàng hóa), cùng họ với merchant (thương nhân) và commerce (thương mại).',
  profit: 'Latin: pro (tới trước) + "làm". Làm ăn tiến lên phía trước thì có lời.',
  customer: 'custom là thói quen. Người có thói quen ghé mua ở tiệm mình là khách hàng.',
  discount: 'dis- (bớt ra) + count (đếm, tính): lúc tính tiền thì bớt ra một phần, tức giảm giá.',
  factory: 'Latin "facere" là làm. Factory là nơi làm ra hàng.',
  invoice: 'Từ tiếng Pháp "envoi" là gửi đi: tờ giấy gửi kèm theo hàng, ghi món và giá. in- ở đây không phải "không".',
  order: 'Gốc Latin là "hàng lối, thứ tự". Mẹo: gọi món thì bếp làm theo thứ tự phiếu gọi.',
  sample: 'Là dạng rút ngắn của example (ví dụ): hàng mẫu là một "ví dụ" của lô hàng.',
  quality: 'Latin "qualis" = LOẠI nào. Hàng loại nào thì là chất lượng.',
  quantity: 'Latin "quantus" = BAO NHIÊU. Hỏi bao nhiêu là hỏi số lượng.',
  container: 'contain (chứa) + -er (vật làm việc gì) = vật để chứa.',
  chopsticks: 'stick là cái que. Một đôi đũa là hai cái que nên luôn có s.',
  station: 'Từ Latin nghĩa là "đứng": nhà ga là chỗ tàu dừng đứng lại.',
  platform: 'Tiếng Pháp cổ "plat" (phẳng) + "forme" (dạng): chỗ nền phẳng để đứng chờ tàu.',
  souvenir: 'Tiếng Pháp nghĩa là "nhớ lại": món đồ để nhớ chuyến đi.',
  canal: 'Cùng họ với channel (kênh).',
  tulip: 'Từ một chữ nghĩa là "khăn xếp" (turban): bông tulip nhìn giống chiếc khăn quấn đầu.',
  bank: 'Từ tiếng Ý "banca" là cái BÀN: ngày xưa người đổi tiền ngồi sau một cái bàn.',
  receipt: 'Cùng họ với receive (nhận): tờ giấy ghi rằng đã NHẬN tiền.',
  elevator: 'elevate (nâng lên) + -or (vật làm việc gì) = vật nâng người lên.',
  budget: 'Ngày xưa là cái túi da đựng tiền. Ngân sách là số tiền có trong "túi".',
  salary: 'Từ Latin "salarium", liên quan tới muối (sal). Tương truyền là tiền phát cho lính mua muối.',
};
