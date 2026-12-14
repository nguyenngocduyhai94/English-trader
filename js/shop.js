// =============================================================
//  CHỖ TIÊU XU: đầu tư cơ sở kinh doanh, quà lưu niệm kèm truyện ngắn, vật phẩm
// =============================================================

// Cơ sở kinh doanh: mua ở thành phố đó, nhận lãi mỗi ngày khi XONG nhiệm vụ ngày
export const BUSINESSES = {
  bangkok: [
    { id: 'fruitstall', icon: '🍍', name: 'Quầy trái cây', en: 'fruit stall', cost: 300, income: 20,
      say: ['I invested in a fruit stall at the floating market.', 'Tôi đầu tư một quầy trái cây ở chợ nổi.'] },
    { id: 'boattour', icon: '🛥️', name: 'Công ty thuyền du lịch', en: 'boat tour company', cost: 900, income: 60,
      say: ['Our boat tours run along the river every day.', 'Thuyền du lịch của chúng tôi chạy dọc sông mỗi ngày.'] },
  ],
  shanghai: [
    { id: 'teahouse', icon: '🍵', name: 'Quán trà', en: 'teahouse', cost: 700, income: 45,
      say: ['The teahouse makes a small profit every day.', 'Quán trà có lời một ít mỗi ngày.'] },
    { id: 'silkfactory', icon: '🏭', name: 'Xưởng lụa', en: 'silk factory', cost: 1800, income: 115,
      say: ['The silk factory exports to Europe.', 'Xưởng lụa xuất khẩu sang châu Âu.'] },
  ],
  tokyo: [
    { id: 'ramenshop', icon: '🍜', name: 'Quán mì ramen', en: 'ramen shop', cost: 1200, income: 75,
      say: ['There is always a line outside our ramen shop.', 'Quán ramen của chúng tôi lúc nào cũng có người xếp hàng.'] },
    { id: 'camerastore', icon: '📷', name: 'Cửa hàng máy ảnh', en: 'camera store', cost: 2800, income: 175,
      say: ['Tourists buy cameras at our store.', 'Du khách mua máy ảnh ở cửa hàng chúng tôi.'] },
  ],
  amsterdam: [
    { id: 'flowershop', icon: '💐', name: 'Tiệm hoa', en: 'flower shop', cost: 1500, income: 90,
      say: ['Our flower shop sells tulips all year.', 'Tiệm hoa của chúng tôi bán tulip quanh năm.'] },
    { id: 'bikerental', icon: '🚲', name: 'Cho thuê xe đạp', en: 'bike rental', cost: 3300, income: 205,
      say: ['How much is it to rent a bike for a day?', 'Thuê xe đạp một ngày bao nhiêu tiền?'] },
  ],
  newyork: [
    { id: 'pizzeria', icon: '🍕', name: 'Tiệm pizza', en: 'pizza place', cost: 2200, income: 135,
      say: ['Our pizza place is open until midnight.', 'Tiệm pizza của chúng tôi mở đến nửa đêm.'] },
    { id: 'office', icon: '🏢', name: 'Tầng văn phòng cho thuê', en: 'office space', cost: 5500, income: 330,
      say: ['We rent office space to small companies.', 'Chúng tôi cho các công ty nhỏ thuê văn phòng.'] },
  ],
};

// Quà lưu niệm: mua xong mở một truyện ngắn tiếng Anh (từng câu có nghĩa + nghe) và 1 câu hỏi đọc hiểu
export const SOUVENIRS = {
  bangkok: [
    { id: 'elephant', icon: '🐘', name: 'Tượng voi gỗ', cost: 150, title: 'The Elephant of Thailand',
      story: [
        ['The elephant is a national symbol of Thailand.', 'Con voi là biểu tượng quốc gia của Thái Lan.'],
        ['Long ago, elephants helped people carry heavy wood.', 'Ngày xưa, voi giúp người dân chở gỗ nặng.'],
        ['Thailand celebrates National Elephant Day on March 13.', 'Thái Lan có Ngày Voi Quốc gia vào 13 tháng 3.'],
        ['Many tourists buy small wooden elephants as souvenirs.', 'Nhiều du khách mua tượng voi gỗ nhỏ làm quà lưu niệm.'],
      ],
      q: ['When is National Elephant Day in Thailand?', ['March 13', 'May 1', 'December 25'], 0] },
    { id: 'tuktuk', icon: '🛺', name: 'Mô hình xe tuk-tuk', cost: 200, title: 'Riding a Tuk-tuk',
      story: [
        ['A tuk-tuk is a small taxi with three wheels.', 'Tuk-tuk là một chiếc taxi nhỏ có ba bánh.'],
        ['People say the name comes from the sound of its engine.', 'Người ta nói cái tên này đến từ tiếng động cơ của nó.'],
        ['Before you get in, agree on the price with the driver.', 'Trước khi lên xe, hãy thỏa thuận giá với tài xế.'],
        ['A short ride at night is a lot of fun.', 'Đi một chuyến ngắn vào buổi tối rất vui.'],
      ],
      q: ['What should you do before you get in a tuk-tuk?', ['Agree on the price', 'Pay a tip', 'Show your passport'], 0] },
    { id: 'silkscarf', icon: '🧣', name: 'Khăn lụa Thái', cost: 300, title: 'The Silk King',
      story: [
        ['Jim Thompson was an American businessman in Bangkok.', 'Jim Thompson là một doanh nhân người Mỹ ở Bangkok.'],
        ['After World War II, he helped make Thai silk famous around the world.', 'Sau Thế chiến II, ông giúp lụa Thái nổi tiếng khắp thế giới.'],
        ['In 1967, he disappeared in the jungle of Malaysia.', 'Năm 1967, ông mất tích trong rừng ở Malaysia.'],
        ['Today, his old house in Bangkok is a museum.', 'Ngày nay, ngôi nhà cũ của ông ở Bangkok là một bảo tàng.'],
      ],
      q: ['What is Jim Thompson’s old house today?', ['A museum', 'A hotel', 'A silk factory'], 0] },
  ],
  shanghai: [
    { id: 'lantern', icon: '🏮', name: 'Lồng đèn đỏ', cost: 200, title: 'The Lantern Festival',
      story: [
        ['In China, red is the color of good luck.', 'Ở Trung Quốc, màu đỏ là màu của may mắn.'],
        ['The Lantern Festival is on the fifteenth day of the Chinese New Year.', 'Lễ hội Đèn lồng diễn ra vào ngày rằm tháng Giêng âm lịch.'],
        ['On that night, Yu Garden is full of colorful lanterns.', 'Đêm đó, Dự Viên rực rỡ đèn lồng nhiều màu.'],
        ['People also eat sweet rice balls with their family.', 'Mọi người cũng ăn bánh trôi ngọt cùng gia đình.'],
      ],
      q: ['What color means good luck in China?', ['Red', 'White', 'Blue'], 0] },
    { id: 'teaset', icon: '🫖', name: 'Bộ ấm trà', cost: 350, title: 'Dragon Well Tea',
      story: [
        ['Tea has been part of Chinese life for thousands of years.', 'Trà gắn với đời sống người Trung Quốc hàng nghìn năm.'],
        ['The city of Hangzhou, not far from Shanghai, is famous for Longjing tea.', 'Thành phố Hàng Châu, không xa Thượng Hải, nổi tiếng với trà Long Tỉnh.'],
        ['Longjing means "Dragon Well" in English.', 'Long Tỉnh trong tiếng Anh là "Giếng Rồng".'],
        ['When someone pours tea for you, you can tap the table with two fingers to say thank you.', 'Khi ai đó rót trà cho bạn, bạn có thể gõ nhẹ hai ngón tay lên bàn để cảm ơn.'],
      ],
      q: ['How can you say thank you when someone pours tea?', ['Tap the table with two fingers', 'Clap your hands', 'Stand up'], 0] },
    { id: 'dumpling', icon: '🥟', name: 'Nam châm bánh bao', cost: 250, title: 'Where Soup Dumplings Began',
      story: [
        ['Xiaolongbao are small dumplings with hot soup inside.', 'Tiểu long bao là những chiếc bánh bao nhỏ có súp nóng bên trong.'],
        ['They were first made in Nanxiang, a town near Shanghai.', 'Chúng được làm lần đầu ở Nam Tường, một thị trấn gần Thượng Hải.'],
        ['The soup inside comes from pork jelly that melts when it is steamed.', 'Nước súp bên trong là thạch thịt heo tan ra khi hấp.'],
        ['Be careful: bite a small hole and drink the soup first.', 'Cẩn thận: cắn một lỗ nhỏ và húp súp trước.'],
      ],
      q: ['Where were xiaolongbao first made?', ['In Nanxiang', 'In Beijing', 'In Tokyo'], 0] },
  ],
  tokyo: [
    { id: 'luckycat', icon: '🐱', name: 'Mèo vẫy tay', cost: 250, title: 'The Lucky Cat',
      story: [
        ['The lucky cat is called maneki-neko in Japanese.', 'Mèo may mắn tiếng Nhật gọi là maneki-neko.'],
        ['It sits at the entrance of many shops and restaurants.', 'Nó được đặt ở lối vào nhiều cửa hàng và nhà hàng.'],
        ['Its raised paw invites customers and money into the shop.', 'Cái chân giơ lên mời khách và tiền bạc vào cửa hàng.'],
        ['Many people say a raised left paw invites customers, and a raised right paw invites money.', 'Nhiều người nói chân trái giơ lên mời khách, chân phải giơ lên mời tiền.'],
      ],
      q: ['Why do shops put a lucky cat at the entrance?', ['To invite customers and money', 'To catch mice', 'To tell the time'], 0] },
    { id: 'bullettrain', icon: '🚄', name: 'Mô hình tàu Shinkansen', cost: 400, title: 'The Bullet Train',
      story: [
        ['The Shinkansen is Japan’s high-speed train.', 'Shinkansen là tàu cao tốc của Nhật Bản.'],
        ['The first line opened in 1964, just before the Tokyo Olympics.', 'Tuyến đầu tiên mở năm 1964, ngay trước Thế vận hội Tokyo.'],
        ['It is famous for being clean, safe and on time.', 'Nó nổi tiếng sạch sẽ, an toàn và đúng giờ.'],
        ['Many travelers buy a bento box to eat on the train.', 'Nhiều hành khách mua hộp cơm bento để ăn trên tàu.'],
      ],
      q: ['When did the first Shinkansen line open?', ['1964', '1980', '2000'], 0] },
    { id: 'fan', icon: '🪭', name: 'Quạt giấy Nhật', cost: 200, title: 'Summer in Tokyo',
      story: [
        ['Summer in Tokyo is hot and humid.', 'Mùa hè ở Tokyo nóng và ẩm.'],
        ['Many people carry a folding fan in their bag.', 'Nhiều người mang theo quạt xếp trong túi.'],
        ['At summer festivals, people wear a light cotton robe called a yukata.', 'Ở các lễ hội mùa hè, mọi người mặc áo cotton mỏng gọi là yukata.'],
        ['In the evening, they watch fireworks over the river.', 'Buổi tối, họ ngắm pháo hoa trên sông.'],
      ],
      q: ['What is a yukata?', ['A light cotton robe', 'A kind of noodle', 'A train ticket'], 0] },
  ],
  amsterdam: [
    { id: 'clogs', icon: '👞', name: 'Đôi guốc gỗ', cost: 300, title: 'Wooden Shoes',
      story: [
        ['Dutch wooden shoes are called klompen.', 'Guốc gỗ Hà Lan gọi là klompen.'],
        ['In the past, farmers wore them in wet fields.', 'Ngày xưa, nông dân đi chúng trên những cánh đồng ẩm ướt.'],
        ['Wooden shoes are strong and keep your feet dry.', 'Guốc gỗ chắc chắn và giữ chân bạn khô ráo.'],
        ['Today, most people buy them as souvenirs.', 'Ngày nay, phần lớn mọi người mua chúng làm quà lưu niệm.'],
      ],
      q: ['Why did farmers wear wooden shoes?', ['They are strong and keep feet dry', 'They are cheap and pretty', 'They help you run fast'], 0] },
    { id: 'tulipbulb', icon: '🌷', name: 'Túi củ tulip', cost: 250, title: 'Tulip Mania',
      story: [
        ['Tulips first came to the Netherlands from the Ottoman Empire, in today’s Turkey.', 'Hoa tulip đến Hà Lan lần đầu từ Đế quốc Ottoman, nay là Thổ Nhĩ Kỳ.'],
        ['In the 1630s, the Dutch went crazy for tulips.', 'Vào những năm 1630, người Hà Lan phát cuồng vì hoa tulip.'],
        ['Some rare bulbs were sold for more than the price of a house.', 'Có những củ hiếm được bán đắt hơn cả một căn nhà.'],
        ['Then prices suddenly fell, and many traders lost a lot of money.', 'Rồi giá bất ngờ sụp đổ, nhiều thương nhân mất rất nhiều tiền.'],
      ],
      q: ['What happened after tulip prices went very high?', ['Prices suddenly fell', 'Tulips disappeared', 'The king bought them all'], 0] },
    { id: 'delft', icon: '🫙', name: 'Gạch men Delft xanh', cost: 400, title: 'Delft Blue',
      story: [
        ['Delft Blue is white pottery painted with blue pictures.', 'Gốm Delft xanh là gốm trắng vẽ hình màu xanh lam.'],
        ['It comes from the city of Delft, near The Hague.', 'Nó đến từ thành phố Delft, gần The Hague.'],
        ['In the 1600s, Dutch traders brought porcelain from China.', 'Vào thế kỷ 17, thương nhân Hà Lan mang đồ sứ từ Trung Quốc về.'],
        ['Delft potters copied the Chinese style to make their own.', 'Thợ gốm Delft bắt chước phong cách Trung Quốc để làm gốm của riêng mình.'],
      ],
      q: ['Which country’s porcelain inspired Delft Blue?', ['China', 'France', 'Mexico'], 0] },
  ],
  newyork: [
    { id: 'taxi', icon: '🚕', name: 'Mô hình taxi vàng', cost: 300, title: 'Taking a Yellow Cab',
      story: [
        ['New York’s famous taxis are yellow.', 'Taxi nổi tiếng của New York màu vàng.'],
        ['To stop a taxi, stand on the sidewalk and raise your hand.', 'Muốn gọi taxi, đứng trên vỉa hè và giơ tay lên.'],
        ['If the light on the roof is on, the taxi is free.', 'Nếu đèn trên nóc xe bật sáng, taxi đang trống.'],
        ['Most people give the driver a tip of about fifteen to twenty percent.', 'Phần lớn mọi người boa tài xế khoảng mười lăm đến hai mươi phần trăm.'],
      ],
      q: ['How do you know a taxi is free?', ['The light on the roof is on', 'The door is open', 'The driver waves'], 0] },
    { id: 'ilovenytee', icon: '👕', name: 'Áo thun I ❤ NY', cost: 250, title: 'I Love New York',
      story: [
        ['The "I ❤ NY" logo was designed by Milton Glaser in 1977.', 'Logo "I ❤ NY" do Milton Glaser thiết kế năm 1977.'],
        ['It was made for a campaign to bring more tourists to New York.', 'Nó được làm cho một chiến dịch thu hút thêm du khách đến New York.'],
        ['Glaser said he first drew it in the back of a taxi.', 'Glaser kể ông vẽ nó lần đầu ở ghế sau một chiếc taxi.'],
        ['He did the work for free.', 'Ông làm việc này miễn phí.'],
      ],
      q: ['Who designed the "I ❤ NY" logo?', ['Milton Glaser', 'A taxi driver', 'The mayor'], 0] },
    { id: 'liberty', icon: '🗽', name: 'Tượng Nữ thần mini', cost: 450, title: 'A Gift from France',
      story: [
        ['The Statue of Liberty was a gift from France to the United States.', 'Tượng Nữ thần Tự do là món quà của Pháp tặng Hoa Kỳ.'],
        ['It crossed the ocean by ship in 1885, in hundreds of pieces.', 'Năm 1885, tượng vượt đại dương bằng tàu, chia thành hàng trăm mảnh.'],
        ['The statue was opened in 1886.', 'Tượng được khánh thành năm 1886.'],
        ['Her crown has seven points.', 'Vương miện của tượng có bảy tia nhọn.'],
      ],
      q: ['Which country gave the Statue of Liberty to the United States?', ['France', 'England', 'Spain'], 0] },
  ],
};

export const ITEMS = {
  freeze: { icon: '🧊', name: 'Vé nghỉ phép', cost: 200, max: 3,
    about: 'Lỡ bận không học 1 ngày, vé này tự dùng để GIỮ chuỗi ngày học. Giữ tối đa 3 vé.' },
  hint: { icon: '💡', name: '5 lượt gợi ý', cost: 100, pack: 5,
    about: 'Trong câu hỏi trắc nghiệm, bấm 💡 để loại bớt 2 đáp án sai.' },
};
