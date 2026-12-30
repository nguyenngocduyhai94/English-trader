// =============================================================
//  VƯỜN TỪ: họ từ cùng gốc và các cặp từ dễ nhầm (ví dụ tự soạn)
//  FAMILIES chỉ gom nhóm, nội dung từng từ nằm ở WORDS.
//  PAIRS: q = [câu có ___, dịch cả câu, đáp án, vì sao, lựa chọn riêng (nếu khác words)].
//  Mỗi câu phải có ngữ cảnh đủ rõ để chỉ một đáp án đúng.
// =============================================================
export const FAMILIES = [
  { root: 'mit', icon: '📮', name: 'Họ MIT: gửi đi', idea: 'Cứ thấy mit là nghĩ tới bưu điện. Tiền tố cho biết gửi đi hướng nào.',
    words: { emit: '🏭💨', admit: '🚪🙋', transmit: '📡📺', remit: '💸🏠', submit: '📄👩‍💼' } },
  { root: 'cess', icon: '🚶', name: 'Họ CESS: bước đi', idea: 'Cứ thấy cess là nghĩ tới bước chân. Tiền tố cho biết đi hướng nào.',
    words: { access: '🔑🚪', process: '👣➡️', excess: '🧳⚖️', recess: '🏫⚽', success: '🏁🏆' } },
  { root: 'spect', icon: '👀', name: 'Họ SPECT: nhìn', idea: 'Cứ thấy spect là nghĩ tới đôi mắt. Tiền tố cho biết mắt nhìn hướng nào.',
    words: { inspect: '🔍🎒', respect: '🙇👴', aspect: '🎲👁️', perspective: '🪟🌄', prospect: '🔭🌅' } },
  { root: 'pos', icon: '📦', name: 'Họ POS: đặt xuống', idea: 'Cứ thấy pos hay pose là nghĩ tới bàn tay đặt đồ. Tiền tố cho biết đặt ở đâu.',
    words: { compose: '🎼🎹', deposit: '💵🏦', expose: '☀️🧴', oppose: '🙅📢', propose: '💍🧎' } },
];

export const PAIRS = [
  { id: 'look', icon: '👀', name: 'see · look · watch · view', sub: 'Đều là nhìn, khác ở chủ ý', words: ['see', 'look', 'watch', 'view'],
    rows: [
      ['see', '😮', 'Hình tự lọt vào mắt, không cần cố.', 'I can see the sea from here.', 'Từ đây tôi thấy được biển.'],
      ['look', '👉', 'Cố ý hướng mắt vào. Có đối tượng thì phải thêm at.', 'Look at this map.', 'Nhìn bản đồ này đi.'],
      ['watch', '📺', 'Nhìn một lúc, theo dõi thứ đang chuyển động hoặc thay đổi.', 'We watch the boats every evening.', 'Chiều nào chúng tôi cũng ngắm thuyền qua lại.'],
      ['view', '🏞️', 'Danh từ: cảnh nhìn thấy, tầm nhìn. Động từ: xem kỹ, nghe trang trọng.', 'The room has a view of the lake.', 'Phòng có tầm nhìn ra hồ.'],
    ],
    tip: 'Mắt mở là see, quay đầu qua là look, ngồi theo dõi là watch, cảnh trước mắt là view.',
    q: [
      ['It is too dark. I cannot ___ anything.', 'Tối quá. Tôi không thấy gì cả.', 'see', 'Mắt không nhận được hình, không phải không cố nhìn, nên dùng see.'],
      ['Please ___ at the camera and smile.', 'Hãy nhìn vào máy ảnh và cười nào.', 'look', 'Có at đi sau và là hướng mắt có chủ ý: look at.'],
      ['They ___ football on TV every weekend.', 'Cuối tuần nào họ cũng xem bóng đá trên tivi.', 'watch', 'Trận bóng diễn ra liên tục, phải theo dõi một lúc: watch.'],
      ['Our hotel room has a beautiful ___ of the river.', 'Phòng khách sạn của chúng tôi có tầm nhìn đẹp ra sông.', 'view', 'Sau "a beautiful" cần danh từ chỉ cảnh nhìn thấy: view.'],
      ['Did you ___ my keys anywhere?', 'Bạn có thấy chìa khóa của tôi ở đâu không?', 'see', 'Hỏi chùm chìa khóa có lọt vào mắt không: see.'],
      ['Could you ___ my bags while I buy a ticket?', 'Bạn trông hộ hành lý trong lúc tôi mua vé được không?', 'watch', 'Để mắt theo dõi một lúc cũng là watch: watch my bags = trông hộ đồ.'],
      ['Do not ___ at your phone when you cross the street.', 'Đừng nhìn điện thoại khi băng qua đường.', 'look', 'Có at đi sau: look at your phone.'],
      ['We paid more for a table with a sea ___.', 'Chúng tôi trả thêm tiền cho bàn có tầm nhìn ra biển.', 'view', 'a sea view = tầm nhìn ra biển, là danh từ.'],
    ] },
  { id: 'effect', icon: '🎯', name: 'effective · efficient · productive', sub: 'Đều hay bị dịch là "hiệu quả"', words: ['effective', 'efficient', 'productive'],
    rows: [
      ['effective', '🎯', 'Đạt được kết quả mong muốn. Hỏi: có tác dụng không?', 'This medicine is effective.', 'Thuốc này có tác dụng.'],
      ['efficient', '⏱️', 'Ít tốn thời gian, tiền, sức. Hỏi: có lãng phí không?', 'The new machine is efficient and saves power.', 'Máy mới chạy hiệu suất cao và tiết kiệm điện.'],
      ['productive', '📦', 'Làm ra được nhiều. Hỏi: xong được bao nhiêu?', 'I had a productive day and finished six tasks.', 'Hôm nay tôi làm được nhiều việc, xong sáu đầu việc.'],
    ],
    tip: 'Bắn trúng đích là effective, trúng mà tốn ít đạn là efficient, bắn trúng được nhiều đích là productive.',
    q: [
      ['The cough medicine was ___. My cough is gone.', 'Thuốc ho có tác dụng. Tôi hết ho rồi.', 'effective', 'Hết ho nghĩa là đạt đúng kết quả mong muốn: effective.'],
      ['This small car is very ___. It uses little fuel.', 'Chiếc xe nhỏ này rất tiết kiệm. Nó tốn ít xăng.', 'efficient', 'Cùng quãng đường mà tốn ít xăng, không lãng phí: efficient.'],
      ['We had a ___ morning. We packed 300 boxes.', 'Sáng nay chúng tôi làm được nhiều. Đóng xong 300 thùng.', 'productive', 'Nói về số lượng làm ra được: productive.'],
      ['The advert was ___. Many new customers came.', 'Quảng cáo có tác dụng. Nhiều khách mới đã đến.', 'effective', 'Quảng cáo để kéo khách, khách đến là đạt mục tiêu: effective.'],
      ['Driving back and forth ten times is not ___. Use one big truck.', 'Chạy tới chạy lui mười chuyến là lãng phí. Dùng một xe tải lớn đi.', 'efficient', 'Hàng vẫn tới nơi, nhưng tốn công tốn xăng: not efficient.'],
      ['The land here is very ___. Farmers grow three crops a year.', 'Đất ở đây cho năng suất cao. Nông dân trồng ba vụ một năm.', 'productive', 'Đất cho ra nhiều nông sản: productive.'],
      ['Is this spray ___ against mosquitoes?', 'Bình xịt này có diệt được muỗi không?', 'effective', 'effective against = có tác dụng chống lại thứ gì đó.'],
    ] },
  { id: 'little', icon: '🥛', name: 'little · a little', sub: 'Đi với thứ không đếm được', words: ['little', 'a little'],
    rows: [
      ['little', '😟', 'Gần như không có, không đủ. Ý buồn.', 'We have little water left.', 'Chúng tôi gần như hết nước rồi.'],
      ['a little', '🙂', 'Có một ít, vẫn đủ dùng. Ý vui.', 'We have a little water left.', 'Chúng tôi vẫn còn một ít nước.'],
    ],
    tip: 'Có chữ a là CÓ một ít. Mất chữ a là coi như mất luôn. Dùng với water, money, time, sugar…',
    q: [
      ['Hurry up! We have ___ time left.', 'Nhanh lên! Chúng ta gần như hết giờ rồi.', 'little', 'Phải vội vì gần hết giờ, ý thiếu: little, không có a.'],
      ['We still have ___ time. Let us get a coffee.', 'Mình vẫn còn một ít thời gian. Đi uống cà phê đi.', 'a little', 'Vẫn đủ giờ để uống cà phê, ý có: a little.'],
      ['He is very poor. He has ___ money.', 'Anh ấy rất nghèo. Anh ấy hầu như không có tiền.', 'little', 'Rất nghèo nên gần như không có tiền: little.'],
      ['Could I have ___ sugar in my tea, please?', 'Cho tôi xin một ít đường vào trà được không?', 'a little', 'Xin một ít, là muốn CÓ đường: a little.'],
      ['I speak ___ English, so I can order food by myself.', 'Tôi nói được một ít tiếng Anh nên tự gọi món được.', 'a little', 'Đủ để gọi món, ý có: a little.'],
      ['I know ___ about this city, so I need a guide.', 'Tôi hầu như không biết gì về thành phố này nên cần người dẫn đường.', 'little', 'Biết quá ít, không đủ nên mới cần người dẫn: little.'],
      ['There was ___ traffic, so we arrived early.', 'Đường gần như vắng xe nên chúng tôi đến sớm.', 'little', 'Hầu như không có xe thì mới đến sớm: little.'],
      ['Add ___ salt and the soup will taste better.', 'Thêm một ít muối là canh sẽ ngon hơn.', 'a little', 'Thêm vào tức là CÓ một ít: a little.'],
    ] },
  { id: 'few', icon: '🪙', name: 'few · a few', sub: 'Đi với thứ đếm được, số nhiều', words: ['few', 'a few'],
    rows: [
      ['few', '😟', 'Hầu như không có ai, không có cái nào. Ý buồn.', 'Few people know this place.', 'Hầu như không ai biết chỗ này.'],
      ['a few', '🙂', 'Có vài người, vài cái, vẫn đủ. Ý vui.', 'A few people know this place.', 'Có vài người biết chỗ này.'],
    ],
    tip: 'Giống little và a little: có a là CÓ vài cái. Few đi với thứ đếm được nên danh từ phải thêm -s: a few days.',
    q: [
      ['Please wait ___ minutes. Your food is almost ready.', 'Vui lòng đợi vài phút. Món của bạn gần xong rồi.', 'a few', 'Đợi vài phút, là CÓ vài phút: a few.'],
      ['The exam was very hard, so ___ students passed.', 'Bài thi rất khó nên hầu như không ai đậu.', 'few', 'Khó quá nên gần như không ai đậu: few.'],
      ['I have ___ friends here, so I never feel lonely.', 'Tôi có vài người bạn ở đây nên không bao giờ thấy cô đơn.', 'a few', 'Có bạn nên không cô đơn, ý có: a few.'],
      ['The food is bad, so ___ guests come back.', 'Đồ ăn dở nên hầu như không khách nào quay lại.', 'few', 'Đồ ăn dở nên gần như không ai quay lại: few.'],
      ['I bought ___ gifts for my family. Look, here they are!', 'Tôi mua vài món quà cho gia đình. Xem này, chúng đây!', 'a few', 'Quà có thật, đem ra khoe được: a few.'],
      ['This road is dangerous at night because ___ lights work.', 'Đường này ban đêm nguy hiểm vì hầu như không đèn nào sáng.', 'few', 'Nguy hiểm vì gần như không có đèn sáng: few.'],
      ['We will stay for ___ days and then fly home.', 'Chúng tôi sẽ ở lại vài ngày rồi bay về.', 'a few', 'Ở lại vài ngày, là CÓ vài ngày: a few.'],
    ] },
  { id: 'mind', icon: '🙏', name: 'Would you mind…?', sub: 'Đang nhờ hay đang xin phép?', words: ['mind + V-ing', 'mind if I + quá khứ'],
    rows: [
      ['mind + V-ing', '🫵', 'NHỜ người kia làm.', 'Would you mind closing the door?', 'Bạn đóng cửa giúp tôi được không?'],
      ['mind if I + quá khứ', '🙋', 'XIN PHÉP để mình làm.', 'Would you mind if I closed the door?', 'Tôi đóng cửa có phiền bạn không?'],
    ],
    tip: 'mind = thấy phiền, nên đồng ý thì phải trả lời KHÔNG phiền: "Not at all" hoặc "No, go ahead". Trả lời "Yes" là từ chối đó.',
    q: [
      ['My hands are full. Would you mind ___ the door for me?', 'Tay tôi đang bận. Bạn mở cửa giúp tôi được không?', 'opening', 'Nhờ người kia mở, vì mình bận tay: mind + V-ing.', ['opening', 'if I opened']],
      ['I feel hot. Would you mind ___ the window next to me?', 'Tôi thấy nóng. Tôi mở cửa sổ cạnh tôi có phiền bạn không?', 'if I opened', 'Mình tự mở, chỉ xin phép: mind if I + quá khứ.', ['opening', 'if I opened']],
      ['Here is my phone. Would you mind ___ a photo of us?', 'Điện thoại của tôi đây. Bạn chụp giúp chúng tôi một tấm được không?', 'taking', 'Đưa điện thoại nhờ người ta chụp: mind + V-ing.', ['taking', 'if I took']],
      ['I am very tired. Would you mind ___ on this chair?', 'Tôi mệt quá. Tôi ngồi ghế này có phiền bạn không?', 'if I sat', 'Mình là người ngồi, đang xin phép: mind if I + quá khứ.', ['sitting', 'if I sat']],
      ['I cannot hear you. Would you mind ___ more slowly?', 'Tôi nghe không kịp. Bạn nói chậm hơn được không?', 'speaking', 'Người kia là người nói, mình nhờ: mind + V-ing.', ['speaking', 'if I spoke']],
      ['My phone is dead. Would you mind ___ yours for a minute?', 'Điện thoại tôi hết pin. Cho tôi mượn máy bạn một phút được không?', 'if I used', 'Mình là người dùng, xin phép: mind if I + quá khứ.', ['using', 'if I used']],
    ] },
];
export const getPair = (id) => PAIRS.find((x) => x.id === id);
export const pairQs = (P) => P.q.map(([text, vi, answer, why, opts]) => ({ text, vi, answer, why, opts: opts || P.words, full: text.replace(/(^|[.!?] )___/, (_, a) => a + answer[0].toUpperCase() + answer.slice(1)).replace('___', answer) }));

// Câu mẫu của một từ, bỏ trống đúng từ đó
export const clozeOf = (w) => w.ex[0].replace(new RegExp(`\\b${w.word}\\b`, 'i'), '___');
