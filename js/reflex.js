// =============================================================
//  GAME PHẢN XẠ: nghe câu kể, xếp ngay thành câu hỏi (câu tự soạn)
//  Mỗi dòng: [câu kể, nghĩa câu hỏi, các mảnh đúng thứ tự, mảnh gài, vì sao]
//  Câu kể có [..] là phần cần hỏi (câu hỏi Wh-). Mảnh gài không được tạo ra một câu hỏi đúng khác.
// =============================================================
export const REFLEX = {
  yesno: [
    ['She is a doctor.', 'Cô ấy là bác sĩ phải không?', ['Is', 'she', 'a doctor'], ['Does', 'Are'], 'Có is thì chỉ cần đưa is lên đầu.'],
    ['The market is open.', 'Chợ có mở cửa không?', ['Is', 'the market', 'open'], ['Do', 'Are'], 'Có is thì chỉ cần đưa is lên đầu.'],
    ['They are ready.', 'Họ sẵn sàng chưa?', ['Are', 'they', 'ready'], ['Do', 'Is'], 'Có are thì chỉ cần đưa are lên đầu.'],
    ['I am hungry.', 'Bạn có đói không?', ['Are', 'you', 'hungry'], ['Do', 'I'], 'Hỏi lại người nói thì I đổi thành you, am đổi thành are.'],
    ['The shoes are expensive.', 'Đôi giày có đắt không?', ['Are', 'the shoes', 'expensive'], ['Do', 'Is'], 'Shoes là số nhiều nên dùng are.'],
    ['He was at home.', 'Anh ấy có ở nhà không? (lúc đó)', ['Was', 'he', 'at home'], ['Did', 'Were'], 'Có was thì đưa was lên đầu, không mượn did.'],
    ['They were late.', 'Họ có đến trễ không?', ['Were', 'they', 'late'], ['Did', 'Was'], 'Có were thì đưa were lên đầu.'],
    ['I like coffee.', 'Bạn có thích cà phê không?', ['Do', 'you', 'like', 'coffee'], ['Are', 'Does'], 'Động từ thường thì mượn do. I đổi thành you.'],
    ['They live here.', 'Họ có sống ở đây không?', ['Do', 'they', 'live', 'here'], ['Are', 'Does'], 'They đi với do.'],
    ['She speaks English.', 'Cô ấy có nói tiếng Anh không?', ['Does', 'she', 'speak', 'English'], ['Do', 'speaks'], 'She mượn does. Does đã lấy chữ s nên speaks trở về speak.'],
    ['He works at a bank.', 'Anh ấy có làm ở ngân hàng không?', ['Does', 'he', 'work', 'at a bank'], ['Is', 'works'], 'He mượn does, works trở về work.'],
    ['The train stops here.', 'Tàu có dừng ở đây không?', ['Does', 'the train', 'stop', 'here'], ['Is', 'stops'], 'The train là it nên mượn does, stops trở về stop.'],
    ['The hotel has a pool.', 'Khách sạn có hồ bơi không?', ['Does', 'the hotel', 'have', 'a pool'], ['Is', 'has'], 'Mượn does rồi thì has trở về have.'],
    ['You need a taxi.', 'Bạn có cần taxi không?', ['Do', 'you', 'need', 'a taxi'], ['Are', 'Does'], 'You đi với do.'],
    ['She bought the ticket.', 'Cô ấy mua vé chưa?', ['Did', 'she', 'buy', 'the ticket'], ['Was', 'bought'], 'Việc đã qua mượn did. Did lo phần quá khứ nên bought trở về buy.'],
    ['They went home.', 'Họ về nhà rồi à?', ['Did', 'they', 'go', 'home'], ['Were', 'went'], 'Mượn did rồi thì went trở về go.'],
    ['He called you.', 'Anh ấy có gọi cho bạn không?', ['Did', 'he', 'call', 'you'], ['Was', 'called'], 'Mượn did rồi thì called trở về call.'],
    ['I slept well.', 'Bạn ngủ ngon không?', ['Did', 'you', 'sleep', 'well'], ['Were', 'slept'], 'I đổi thành you, mượn did, slept trở về sleep.'],
    ['He can swim.', 'Anh ấy biết bơi không?', ['Can', 'he', 'swim'], ['Is', 'swims'], 'Có can thì đưa can lên đầu, không mượn does.'],
    ['We can pay by card.', 'Chúng ta trả bằng thẻ được không?', ['Can', 'we', 'pay', 'by card'], ['Does', 'paid'], 'Có can thì đưa can lên đầu.'],
    ['It will rain tomorrow.', 'Mai trời có mưa không?', ['Will', 'it', 'rain', 'tomorrow'], ['Is', 'rains'], 'Có will thì đưa will lên đầu, động từ giữ nguyên.'],
    ['She will come.', 'Cô ấy sẽ đến chứ?', ['Will', 'she', 'come'], ['Is', 'comes'], 'Có will thì đưa will lên đầu.'],
    ['They are eating.', 'Họ đang ăn phải không?', ['Are', 'they', 'eating'], ['Do', 'eaten'], 'Đang làm gì thì đã có are, đưa are lên đầu.'],
    ['It is raining.', 'Trời đang mưa à?', ['Is', 'it', 'raining'], ['Does', 'rained'], 'Đang mưa thì đã có is, đưa is lên đầu.'],
    ['He has finished.', 'Anh ấy xong chưa?', ['Has', 'he', 'finished'], ['Does', 'finishing'], 'has + V3 thì đưa has lên đầu.'],
    ['There is a bus.', 'Có xe buýt không?', ['Is', 'there', 'a bus'], ['Does', 'has'], 'There is thì đảo thành Is there.'],
  ],
  wh: [
    ['She lives [in Hanoi].', 'Cô ấy sống ở đâu?', ['Where', 'does', 'she', 'live'], ['is', 'lives'], 'Hỏi nơi chốn: Where + does + she + live (bỏ s).'],
    ['He is [at work].', 'Anh ấy đang ở đâu?', ['Where', 'is', 'he'], ['does', 'are'], 'Có is thì đưa is lên ngay sau Where.'],
    ['They arrived [at six].', 'Họ đến lúc nào?', ['When', 'did', 'they', 'arrive'], ['were', 'arrived'], 'Việc đã qua: When + did + they + arrive.'],
    ['The bus leaves [at nine].', 'Mấy giờ xe buýt chạy?', ['When', 'does', 'the bus', 'leave'], ['is', 'leaves'], 'The bus là it: When + does + the bus + leave.'],
    ['I want [a coffee].', 'Bạn muốn gì?', ['What', 'do', 'you', 'want'], ['are', 'does'], 'Hỏi vật: What. I đổi thành you nên mượn do.'],
    ['He bought [a shirt].', 'Anh ấy đã mua gì?', ['What', 'did', 'he', 'buy'], ['was', 'bought'], 'What + did + he + buy, bought trở về buy.'],
    ['They are cooking [soup].', 'Họ đang nấu món gì?', ['What', 'are', 'they', 'cooking'], ['do', 'cooked'], 'Đang làm thì giữ are: What + are + they + cooking.'],
    ['It costs [ten dollars].', 'Cái này giá bao nhiêu?', ['How much', 'does', 'it', 'cost'], ['is', 'How many'], 'Hỏi giá: How much + does + it + cost.'],
    ['She has [two bags].', 'Cô ấy có mấy cái túi?', ['How many', 'bags', 'does', 'she', 'have'], ['How much', 'has'], 'Túi đếm được: How many bags, rồi does she have.'],
    ['He goes to work [by bus].', 'Anh ấy đi làm bằng gì?', ['How', 'does', 'he', 'go', 'to work'], ['is', 'goes'], 'Hỏi cách đi: How + does + he + go.'],
    ['She is late [because of traffic].', 'Sao cô ấy trễ vậy?', ['Why', 'is', 'she', 'late'], ['does', 'What'], 'Hỏi lý do: Why. Có is thì đưa is lên sau Why.'],
    ['They will meet [on Monday].', 'Khi nào họ sẽ gặp nhau?', ['When', 'will', 'they', 'meet'], ['are', 'met'], 'Có will thì đưa will lên sau When.'],
    ['We can park [here].', 'Chúng ta đậu xe ở đâu được?', ['Where', 'can', 'we', 'park'], ['does', 'parks'], 'Có can thì đưa can lên sau Where.'],
    ['[Lan] called you.', 'Ai đã gọi cho bạn?', ['Who', 'called', 'you'], ['did', 'call'], 'Hỏi đúng người làm việc đó thì Who thế chỗ luôn, không mượn did.'],
  ],
};
export const REFLEX_SECONDS = 90;
export const askOf = (row) => `${row[2].join(' ')}?`;
export const plain = (row) => row[0].replace(/[[\]]/g, '');

// Khởi động bằng câu hỏi có/không, từ câu thứ 6 trở đi xen kẽ câu hỏi Wh-
export function reflexDeck(rand = Math.random) {
  const mix = (a) => a.map((x) => [rand(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  const easy = mix(REFLEX.yesno), wh = mix(REFLEX.wh), deck = easy.splice(0, 5);
  while (easy.length || wh.length) { if (wh.length) deck.push(wh.pop()); if (easy.length) deck.push(easy.pop()); }
  return deck;
}
