// Bộ câu tự nhiên theo chủ đề (dùng ở Góc viết để gợi ý cách nói tự nhiên hơn).
// Mỗi chủ đề: từ khóa nhận diện (tiếng Anh, viết thường) + vài câu người bản xứ hay dùng.
export const TOPICS = [
  { name: 'Dầu mỡ', kw: ['greasy', 'oil', 'oily', 'fat', 'fatty', 'fried'], say: [
    ['Could you make it less oily, please?', 'Làm giúp tôi ít dầu mỡ hơn được không?'],
    ['Not too oily, please.', 'Đừng nhiều dầu quá nhé.'],
    ['Can you go easy on the oil?', 'Bớt dầu giúp tôi nhé?'] ] },
  { name: 'Độ cay', kw: ['spicy', 'chili', 'chilli', 'hot', 'pepper'], say: [
    ['Not too spicy, please.', 'Đừng cay quá nhé.'],
    ['Could you make it mild?', 'Làm vị nhẹ (ít cay) giúp tôi được không?'],
    ['Can you leave out the chili?', 'Bỏ ớt ra giúp tôi được không?'] ] },
  { name: 'Độ mặn', kw: ['salt', 'salty'], say: [
    ['Less salt, please.', 'Ít muối thôi nhé.'],
    ['It\'s a bit too salty for me.', 'Món này hơi mặn với tôi.'] ] },
  { name: 'Độ ngọt', kw: ['sugar', 'sweet'], say: [
    ['Less sugar, please.', 'Ít đường thôi nhé.'],
    ['Could you make it less sweet?', 'Làm bớt ngọt giúp tôi được không?'] ] },
  { name: 'Gọi món', kw: ['order', 'menu', 'dish', 'recommend', 'eat', 'food', 'cook', 'drink'], say: [
    ['Could I see the menu, please?', 'Cho tôi xem thực đơn được không?'],
    ['What would you recommend?', 'Bạn gợi ý món nào?'],
    ['I\'ll have this one, please.', 'Cho tôi món này nhé.'] ] },
  { name: 'Thanh toán', kw: ['bill', 'check', 'pay', 'cash', 'card', 'money'], say: [
    ['Could we get the check, please?', 'Cho chúng tôi tính tiền nhé.'],
    ['Can I pay by card?', 'Tôi trả bằng thẻ được không?'],
    ['Do you take cash?', 'Ở đây nhận tiền mặt không?'] ] },
  { name: 'Hỏi giá & mặc cả', kw: ['price', 'cost', 'much', 'expensive', 'cheap', 'discount', 'buy', 'sell'], say: [
    ['How much is this?', 'Cái này bao nhiêu tiền?'],
    ['That\'s a bit expensive. Can you do a better price?', 'Hơi đắt. Bớt cho tôi chút được không?'],
    ['Is there any discount?', 'Có giảm giá không?'] ] },
  { name: 'Hải quan', kw: ['passport', 'visa', 'customs', 'immigration'], say: [
    ['Here\'s my passport.', 'Đây là hộ chiếu của tôi.'],
    ['I\'m here on vacation.', 'Tôi đến đây để du lịch.'],
    ['I\'m staying for five days.', 'Tôi ở lại năm ngày.'] ] },
  { name: 'Khách sạn', kw: ['hotel', 'room', 'reservation', 'booking', 'book', 'stay', 'key', 'checkout'], say: [
    ['I\'d like to check in, please.', 'Tôi muốn nhận phòng.'],
    ['I have a reservation.', 'Tôi đã đặt phòng trước.'],
    ['Could I have a late checkout?', 'Cho tôi trả phòng muộn được không?'] ] },
  { name: 'Hỏi đường', kw: ['where', 'way', 'station', 'toilet', 'bathroom', 'restroom', 'far', 'near', 'street'], say: [
    ['Excuse me, how do I get to the station?', 'Xin lỗi, đi tới nhà ga thế nào ạ?'],
    ['Where\'s the restroom?', 'Nhà vệ sinh ở đâu?'],
    ['Is it far from here?', 'Chỗ đó có xa đây không?'] ] },
  { name: 'Đi lại', kw: ['ticket', 'flight', 'train', 'bus', 'taxi', 'airport', 'boat'], say: [
    ['One ticket to Tokyo, please.', 'Cho một vé đi Tokyo.'],
    ['What time does the train leave?', 'Mấy giờ tàu chạy?'],
    ['Could you call me a taxi?', 'Gọi giúp tôi một chiếc taxi được không?'] ] },
  { name: 'Nghe không kịp', kw: ['understand', 'repeat', 'slowly', 'slow', 'again', 'english', 'help'], say: [
    ['Sorry, could you say that again?', 'Xin lỗi, bạn nói lại được không?'],
    ['Could you speak more slowly, please?', 'Bạn nói chậm hơn được không?'],
    ['Could you help me, please?', 'Bạn giúp tôi được không?'] ] },
  { name: 'Khen ngợi', kw: ['delicious', 'tasty', 'good', 'love', 'beautiful', 'nice', 'great'], say: [
    ['This is really good!', 'Món này ngon thật!'],
    ['I love it here.', 'Tôi rất thích nơi này.'],
    ['It\'s so beautiful.', 'Đẹp quá.'] ] },
];

// Viết lại câu theo cách tự nhiên / lịch sự hơn (quy tắc cố định, chỉ áp dụng cho mẫu câu quen thuộc)
const ADJ_LESS = { greasy: 'less greasy', oily: 'less oily', spicy: 'less spicy', salty: 'less salty', sweet: 'less sweet', sour: 'less sour', hot: 'less spicy' };
export function naturalRewrites(sentence) {
  const out = [];
  let s = sentence.trim().replace(/\s+/g, ' ');
  const body = s.replace(/[.?!]+$/, '');
  const low = body.toLowerCase();
  // "cook/make (it) not greasy" → "make it less greasy"
  const m0 = low.match(/\b(cook|make)( it)? not (?:too )?(\w+)/);
  if (m0 && ADJ_LESS[m0[3]]) out.push([`Could you make it ${ADJ_LESS[m0[3]]}, please?`, `"không ${m0[3]}" → nói "${ADJ_LESS[m0[3]]}" (bớt ${m0[3]}) mới tự nhiên. Không nói "cook not ${m0[3]}".`]);
  let m;
  if (!m0 && (m = body.match(/^can you (.+)$/i))) out.push([`Could you ${m[1]}, please?`, '"Could you…, please?" lịch sự hơn "Can you…?" khi nhờ người lạ.']);
  if ((m = body.match(/^i want to (.+)$/i))) out.push([`I'd like to ${m[1]}.`, '"I\'d like to…" lịch sự hơn "I want to…" khi nói với nhân viên.']);
  else if ((m = body.match(/^i want (.+)$/i))) out.push([`I'd like ${m[1]}, please.`, '"I\'d like…, please" lịch sự hơn "I want…".']);
  if ((m = body.match(/^give me (.+)$/i))) out.push([`Can I have ${m[1]}, please?`, '"Give me…" nghe như ra lệnh; "Can I have…, please?" lịch sự hơn.']);
  if (/^i don'?t understand/i.test(body)) out.push(['Sorry, could you say that again?', 'Nhờ người ta nói lại thì tự nhiên hơn chỉ nói "I don\'t understand".']);
  if (/\bvery very\b/i.test(body)) out.push([s.replace(/very very/i, 'really, really'), 'Người bản xứ hay nói "really, really" hoặc "so" thay cho "very very".']);
  return out;
}
export function topicMatches(sentence) {
  const ws = new Set(sentence.toLowerCase().match(/[a-z]+/g) || []);
  const has = (k) => ws.has(k) || [...ws].some((w) => w.length > 3 && (w === k + 's' || w === k + 'es' || w === k + 'y'));
  return TOPICS.map((t) => ({ t, score: t.kw.filter(has).length })).filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score).slice(0, 2).map((x) => x.t);
}
