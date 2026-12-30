// =============================================================
//  TÌNH HUỐNG ĐỜI THƯỜNG cho từng từ (tự soạn), học theo nhịp: hình → chuyện nhỏ → cụm từ
//  Mỗi dòng: từ | hình | tình huống | cụm tiếng Anh có từ đó | nghĩa của cụm
//  Từ học thuộc: tình huống hiện TRƯỚC khi đoán, nên không được viết thẳng nghĩa của từ trong đó.
// =============================================================
const RAW = `
review|⭐📝|Ăn xong tô hủ tiếu ngon quá, bạn nhớ lại từng chi tiết rồi lên mạng chấm 5 sao.|write a review|viết bài đánh giá
preview|🎬👀|Chưa mua vé mà rạp đã cho coi thử hai phút đầu của phim.|a preview of the film|đoạn xem trước của phim
viewer|📺🧑|Đúng 8 giờ tối, triệu người cùng ngồi trước tivi coi chung kết.|a million viewers|một triệu người xem
payment|💳🧾|Ra quầy khách sạn, bạn quẹt thẻ cái "tít". Việc vừa làm có tên hẳn hoi.|make a payment|thực hiện thanh toán
repay|💵↩️|Tháng trước quên ví, bạn bè cho mượn 200 ngàn. Nay lãnh lương, bạn đưa lại đủ.|repay a friend|trả lại tiền cho bạn
prepay|📱💰|Sim du lịch phải nạp tiền rồi mới gọi được, hết tiền là hết gọi.|prepay for a SIM card|trả trước tiền sim
payable|🧾⏰|Tờ giấy tiền điện ghi con số và hạn chót. Đọc xong là biết phải móc ví.|payable by Friday|phải trả trước thứ Sáu
import|🚢📥|Táo Mỹ, nho Úc cập cảng rồi lên kệ siêu thị ở Sóc Trăng.|import apples|nhập khẩu táo
export|🚢📤|Gạo ST25 đóng công-te-nơ, rời cảng đi nước ngoài.|export rice|xuất khẩu gạo
transport|🚌🏙️|Không có xe riêng, bạn đi hết xe buýt tới tàu điện để qua đầu kia thành phố.|public transport|phương tiện công cộng
report|📋🗣️|Sếp cử bạn đi xem công trình. Về tới, bạn kể lại từng việc đã thấy.|write a report|viết báo cáo
portable|🔋🎒|Điện thoại còn 2%, may mà trong ba lô có cục sạc nhỏ xíu.|a portable charger|sạc dự phòng xách tay
porter|🛎️🧳|Vừa xuống taxi, một anh mặc đồng phục chạy ra đỡ hai vali nặng lên phòng cho bạn.|call a porter|gọi nhân viên khuân hành lý
reserve|🍽️🔖|Tối thứ Bảy quán đông nghẹt, nhưng bàn cạnh cửa sổ có tấm bảng ghi tên bạn.|reserve a table|đặt bàn trước
reservation|📞🛏️|Nửa đêm tới khách sạn, bạn đọc tên và lễ tân đưa chìa khóa ngay, vì đã gọi từ tuần trước.|have a reservation|có đặt chỗ trước
preserve|🏯🧹|Phố cổ mấy trăm năm mà mái ngói vẫn y nguyên, vì người ta chăm từng viên một.|preserve old buildings|bảo tồn nhà cổ
expense|💸📒|Về tới nhà, bạn ghi sổ: vé máy bay, khách sạn, ăn uống. Dòng nào cũng là tiền đi ra.|travel expenses|chi phí đi lại
expensive|👜😱|Thấy cái túi đẹp, lật bảng giá lên xem rồi nhẹ nhàng đặt xuống lại.|an expensive bag|cái túi đắt tiền
transfer|📲💰|Ăn chung xong, bạn mở app ngân hàng gửi phần mình qua cho người trả tiền.|transfer money|chuyển tiền
transaction|🤝✅|Điện thoại báo "tít": tiền đã đi, hàng đã nhận, hai bên xong việc.|a bank transaction|một giao dịch ngân hàng
exchange|💱🎁|Ở quầy sân bay, bạn đưa tiền Việt vào, người ta đưa tiền Thái ra.|exchange money|đổi tiền
changeable|⛅🌧️|Sáng nắng chang chang, trưa mưa như trút, chiều lại nắng.|changeable weather|thời tiết hay thay đổi
exit|🚪🏃|Phim hết, cả rạp đi theo tấm bảng xanh có hình người chạy.|the nearest exit|lối ra gần nhất
return|🏠↩️|Mua áo về mặc không vừa, bạn mang nó quay lại cửa hàng.|return a shirt|trả lại cái áo
refund|💵🔙|Chuyến bay bị hủy, vài hôm sau tiền vé chạy ngược về tài khoản.|get a refund|được hoàn tiền
trader|⚖️🧑‍💼|Chú Ba mua gạo ở Sóc Trăng, chở lên Sài Gòn bán, cứ vậy mà sống.|a rice trader|nhà buôn gạo
traveler|🎒🌍|Ba lô trên vai, hộ chiếu đầy dấu mộc, tháng nào cũng ở một nước khác.|a world traveler|người đi khắp thế giới
product|📦🏭|Cuối dây chuyền nhà máy, từng hộp mới tinh chạy ra để đem đi bán.|a new product|sản phẩm mới
produce|🏭⚙️|Đưa bông vào đầu này, đầu kia ra hàng ngàn cái áo.|produce shirts|sản xuất áo
producer|👩‍🌾🍵|Uống ly trà ngon, lật bao bì coi ai làm ra nó.|a tea producer|nhà sản xuất trà
conductor|🚃🎫|Tàu vừa chạy, một người mặc đồng phục đi dọc toa xin coi vé từng khách.|the train conductor|nhân viên soát vé tàu
contract|📄✍️|Cò kè cả buổi, cuối cùng hai bên cùng ký vào một tờ giấy.|sign a contract|ký hợp đồng
contractor|👷📐|Muốn xây nhà, bạn gọi anh có đội thợ và máy trộn, ký giấy rồi giao hết cho anh lo.|a building contractor|nhà thầu xây dựng
tractor|🚜🌾|Ngày xưa trâu kéo cày, giờ một cái máy bánh to làm thay cả đàn trâu.|drive a tractor|lái máy kéo
commerce|🏙️🛍️|Cảng nhộn nhịp ngày đêm, người mua kẻ bán từ khắp nơi đổ về.|a center of commerce|trung tâm thương mại, buôn bán
depart|🚆💨|Còi hú, cửa đóng, sân ga lùi dần phía sau.|depart at nine|khởi hành lúc chín giờ
departure|🛫🕘|Trên bảng ở sân bay, bạn dò tên chuyến của mình để biết mấy giờ bay.|departure time|giờ khởi hành
department|🏢🗂️|Hỏi lương thì lên lầu 3, hỏi máy tính hư thì xuống lầu 1. Mỗi nơi lo một việc.|the sales department|phòng kinh doanh
compartment|🧳⬆️|Lên máy bay, bạn mở cái nắp trên đầu, đẩy vali vào rồi đóng lại.|the overhead compartment|khoang hành lý trên đầu
telephone|☎️👵|Bà ở quê, cháu ở Sài Gòn, vậy mà nghe giọng nhau như ngồi kế bên.|answer the telephone|nghe điện thoại
television|📺🛋️|Ngồi ở sofa mà coi được trận bóng bên tận nước Anh.|watch television|xem tivi
visible|🗻👁️|Trời trong, đứng từ xa vẫn thấy rõ đỉnh núi. Mây kéo tới là mất tiêu.|clearly visible|nhìn thấy rõ
visitor|🏠🎁|Có tiếng gõ cửa, mở ra thấy người bạn xách túi trái cây.|have a visitor|có khách tới thăm
photograph|📸🌅|Hoàng hôn đẹp quá, bạn giơ máy lên bấm một cái để giữ lại.|take a photograph|chụp một bức ảnh
photographer|📷🤵|Đám cưới nào cũng có một người chạy tới chạy lui, miệng nói "cười lên nào".|a wedding photographer|thợ chụp ảnh cưới
useful|🗺️👍|Lạc đường mà mở app bản đồ ra là biết ngay lối về.|a useful app|ứng dụng hữu ích
useless|☂️🕳️|Trời mưa to, bung dù ra thấy lủng một lỗ bự.|a useless umbrella|cây dù vô dụng
careful|🍲🤲|Bưng tô canh nóng đầy tới miệng, bạn bước từng bước một.|be careful|cẩn thận nhé
careless|📱💦|Vừa đi vừa bấm điện thoại, thế là nó rớt luôn vô thau nước.|a careless mistake|lỗi do bất cẩn
wireless|🎧📶|Khỏi gỡ mớ dây rối, bỏ vô tai là nghe nhạc.|wireless headphones|tai nghe không dây
cashless|📱🛒|Quên mang ví, bạn vẫn mua được ổ bánh mì nhờ quét mã.|a cashless shop|cửa hàng không dùng tiền mặt
unpack|🧳👕|Nhận phòng xong, bạn mở vali treo từng cái áo lên tủ.|unpack a suitcase|dỡ đồ trong vali
unlock|🔓📱|Đưa mặt vô màn hình, cái "tách", điện thoại cho vào ngay.|unlock the phone|mở khóa điện thoại
unusual|🦄🍜|Thực đơn có món kem vị nước mắm, bạn đọc lại hai lần cho chắc.|an unusual dish|món ăn lạ
dislike|🥦🙅|Cứ thấy khổ qua trong tô là bạn lẳng lặng gắp ra.|dislike vegetables|không thích rau
disagree|🙅💬|Vợ muốn đi biển, chồng đòi lên núi, bàn cả tối chưa xong.|disagree with him|không đồng ý với anh ấy
disappear|🪄💨|Mới để miếng bánh trên bàn, quay đi quay lại đã không còn.|disappear quickly|biến mất nhanh chóng
bicycle|🚲🌷|Sáng ở Amsterdam, cả thành phố đạp leng keng đi làm.|ride a bicycle|đạp xe đạp
cyclist|🚴⛑️|Đội nón bảo hiểm, còng lưng đạp lên dốc, mồ hôi nhễ nhại.|a fast cyclist|người đạp xe nhanh
recycle|♻️🧴|Vỏ chai bạn bỏ vô thùng xanh, vài tháng sau thành cái chai mới.|recycle bottles|tái chế chai lọ
bilingual|🗣️🔤|Bé nói tiếng Việt với mẹ, quay qua nói tiếng Anh với ba.|a bilingual child|đứa trẻ nói hai thứ tiếng
multilingual|🌐💬|Anh lễ tân chào khách này tiếng Anh, khách kia tiếng Đức, rồi quay sang nói tiếng Hà Lan.|multilingual staff|nhân viên nói nhiều thứ tiếng
national|🏛️🚩|Trận bóng này không của riêng tỉnh nào, cả nước cùng coi.|the national team|đội tuyển quốc gia
multinational|🏢🌏|Cùng một biển hiệu, bạn thấy ở Việt Nam, Nhật rồi cả Mỹ.|a multinational company|công ty đa quốc gia
tourist|📸🧢|Nón rộng vành, tay cầm bản đồ, đứng giữa phố chụp hình.|a group of tourists|đoàn khách du lịch
florist|💐🧑‍🌾|Sát ngày 20/10, bạn chạy vội ra tiệm nhờ bó giùm mười bông hồng.|a florist's shop|tiệm hoa
floral|👗🌸|Áo dài Tết của má in đầy hoa mai.|a floral dress|váy họa tiết hoa
economist|📈🧑‍🏫|Trên tivi có người chỉ vào biểu đồ, giải thích vì sao giá vàng lên.|a famous economist|nhà kinh tế nổi tiếng
overweight|🧳⚖️|Đặt vali lên cân sân bay, kim chỉ 32 ký trong khi chỉ được 23.|an overweight bag|hành lý quá cân
overnight|🚌🌙|Lên xe lúc 10 giờ tối, ngủ một giấc, mở mắt ra đã tới Đà Lạt.|an overnight bus|xe buýt chạy qua đêm
overbooked|✈️😤|Máy bay có 180 ghế mà bán tới 185 vé.|an overbooked flight|chuyến bay bán quá chỗ
international|🌐🛬|Sân bay này có máy bay từ Nhật, Pháp, Mỹ cùng đậu một chỗ.|an international airport|sân bay quốc tế
internet|📶💻|Quán cà phê nào cũng dán mật khẩu Wi-Fi trên tường.|surf the internet|lướt mạng
interview|👔🗣️|Áo sơ mi thẳng nếp, bạn ngồi đối diện sếp, trả lời từng câu hỏi.|a job interview|buổi phỏng vấn xin việc
supermarket|🛒🏬|Từ rau, cá tới nồi cơm điện, cái gì cũng có, đẩy xe đi cả buổi chưa hết.|go to the supermarket|đi siêu thị
supervisor|🧑‍💼👀|Đứng trên lầu nhìn xuống xưởng, thấy ai làm sai là xuống nhắc liền.|ask your supervisor|hỏi người giám sát của bạn
coworker|👥💻|Ngồi bàn kế bên, trưa rủ nhau đi ăn, chiều cùng chạy hạn chót.|a friendly coworker|đồng nghiệp thân thiện
partnership|🤝🏪|Một người có mặt bằng, một người có vốn, góp lại mở chung quán.|a long partnership|sự hợp tác lâu dài
membership|💳🏋️|Đóng tiền năm, phòng gym đưa bạn tấm thẻ, quẹt cái là vô tập.|a gym membership|thẻ hội viên phòng gym
friendship|👫🍻|Chơi với nhau từ lớp 1, giờ ba mươi mấy tuổi vẫn cà phê cuối tuần.|a long friendship|tình bạn lâu năm
invest|💰🌱|Thay vì để tiền trong tủ, bạn bỏ vô quán nhỏ và chờ nó đẻ ra tiền.|invest in a shop|đầu tư vào cửa hàng
investor|🧑‍💼💵|Bạn có ý tưởng mà thiếu vốn, có người nghe xong gật đầu bỏ tiền vô.|look for investors|tìm nhà đầu tư
investment|🏠📈|Mua miếng đất năm ngoái, năm nay giá đã khác.|a good investment|khoản đầu tư tốt
signature|✍️📄|Nhận hàng xong, anh giao hàng chìa máy ra, bạn quẹt tay một cái ngoằn ngoèo.|a clear signature|chữ ký rõ ràng
attract|🧲🐝|Mùi cà phê rang bay ra đường, người đi ngang tự nhiên tấp vô.|attract customers|thu hút khách hàng
attraction|🎡🗼|Tới Paris ai cũng chen nhau ra tháp Eiffel.|a tourist attraction|điểm tham quan du lịch
adventure|🏕️🗺️|Không đặt phòng, không lịch trình, xách ba lô lên và đi.|a big adventure|chuyến phiêu lưu lớn
event|🎪📅|Cả tuần phố treo băng rôn, tối thứ Bảy mọi người kéo ra xem.|a big event|sự kiện lớn
cultural|🎎🎭|Người Nhật cúi chào, người Việt bắt tay, mỗi nơi một nếp.|cultural differences|khác biệt văn hóa
scenic|🛣️🏞️|Con đường ven biển đẹp tới nỗi cứ năm phút lại phải dừng xe chụp hình.|a scenic road|con đường có cảnh đẹp
historic|🏰📜|Đứng trước tòa nhà mà cả nước ai cũng học trong sách sử.|a historic building|tòa nhà lịch sử
respect|🙇👴|Vào nhà người lớn tuổi, bạn cúi đầu chào và ngồi thẳng lưng nghe.|respect old people|tôn trọng người lớn tuổi
inspect|🔍🎒|Nhân viên hải quan mở vali, lật từng cái áo lên xem.|inspect the bags|kiểm tra kỹ túi xách
discover|🧭🏝️|Rẽ nhầm vô con hẻm nhỏ, ai ngờ gặp quán bún ngon nhất đời.|discover a new place|khám phá nơi mới
traditional|🏮👘|Tết tới, cả nhà gói bánh tét đúng kiểu ông bà ngày xưa.|traditional food|món ăn truyền thống
economic|📊🌍|Giá xăng, việc làm, tiền lương: ba chuyện mở báo ra là thấy.|economic problems|vấn đề kinh tế
industrial|🏭🚛|Vừa vào khu đó là thấy ống khói, xe tải, nhà xưởng san sát.|an industrial area|khu công nghiệp
employer|👨‍💼💼|Người cuối tháng chuyển lương vô tài khoản cho bạn.|a good employer|người chủ tốt
unemployment|📉🪑|Nhà máy đóng cửa, cả xóm sáng nào cũng ngồi quán cà phê.|high unemployment|tỷ lệ thất nghiệp cao
compete|🏁🏃|Hai quán phở sát vách, quán này giảm giá thì quán kia tặng trà đá.|compete with others|cạnh tranh với người khác
competition|🏆🥇|Mười đội vào sân, chỉ một đội ôm cúp về.|win the competition|thắng cuộc thi
competitive|💪🏷️|Mười shop bán cùng một món, ai cũng phải để giá thật tốt.|a competitive price|giá cạnh tranh
financial|💹🧮|Công ty bán chạy mà cuối tháng vẫn không đủ tiền trả lương.|financial problems|khó khăn tài chính
affordable|🏡👌|Phòng sạch, gần chợ, mà giá vợ chồng trẻ vẫn kham nổi.|affordable homes|nhà vừa túi tiền
consume|🔌💡|Mở máy lạnh cả đêm, sáng ra đồng hồ điện nhảy chóng mặt.|consume energy|tiêu thụ năng lượng
consumer|🛍️🧑|Đứng trước kệ hàng, bạn so giá, đọc nhãn rồi mới bỏ vô giỏ.|protect consumers|bảo vệ người tiêu dùng
income|💰📥|Lương đi làm, cộng tiền bán hàng online, gom hết về một chỗ.|a monthly income|thu nhập hằng tháng
promote|📣⬆️|Dán áp phích, chạy quảng cáo, mời khách ăn thử để ai cũng biết quán mới.|promote a new shop|quảng bá cửa hàng mới
promotion|🎉🏷️|Bảng đỏ treo trước siêu thị: mua một tặng một, chỉ hôm nay.|a special promotion|đợt khuyến mãi đặc biệt
environment|🌳🌏|Nước mình uống, không khí mình thở, hàng cây mình đi ngang mỗi ngày.|protect the environment|bảo vệ môi trường
environmental|🏞️⚠️|Rác đầy kênh, cá chết nổi, cả xóm phải họp bàn cách xử lý.|environmental problems|vấn đề môi trường
pollution|🏭😷|Sáng mở cửa sổ mà không thấy tòa nhà đối diện vì khói bụi.|air pollution|ô nhiễm không khí
conserve|🚰🔒|Mùa khô nước mặn tràn vô, nhà nào cũng khóa vòi khi đánh răng.|conserve water|tiết kiệm nước
conservation|🐘🌲|Cả khu rừng được rào lại, cấm săn bắn để đàn voi sống yên.|wildlife conservation|bảo tồn động vật hoang dã
sustain|🕯️⏳|Tháng đầu chạy bộ hăng lắm, cái khó là giữ được tới cuối năm.|sustain growth|duy trì sự tăng trưởng
sustainable|🌱🔁|Đánh cá vừa đủ, chừa cá con lại, năm nào cũng còn cá để ăn.|sustainable fishing|đánh bắt bền vững
protect|🛡️👶|Trời mưa, ba cởi áo khoác che cho con.|protect the child|bảo vệ đứa trẻ
protection|🧴☂️|Ra biển trưa nắng, bạn thoa kem lên mặt trước đã.|sun protection|sự chống nắng
reduce|📉🛍️|Đi chợ mang theo giỏ, mỗi ngày bớt được năm cái túi ni lông.|reduce waste|giảm rác thải
reduction|✂️💲|Giá phòng từ một triệu xuống còn bảy trăm ngàn.|a price reduction|sự giảm giá
renewable|🌬️☀️|Gió Bạc Liêu hôm nay quay cánh quạt, mai lại có gió khác thổi tới.|renewable energy|năng lượng tái tạo
emit|🏭💨|Xe tải cũ rồ máy, một cụm khói đen phụt ra sau.|emit smoke|thải khói ra
emission|🚗☁️|Thành phố đo xem mỗi ngày xe cộ xả lên trời bao nhiêu khí.|carbon emissions|khí thải carbon
deforestation|🪓🌲|Năm trước còn xanh rì, năm nay chỉ còn gốc cây và đất trống.|stop deforestation|ngăn nạn phá rừng
educate|👩‍🏫🧒|Mẹ dạy con biết cảm ơn từ hồi còn chưa đi học.|educate children|dạy dỗ trẻ em
education|🎓📚|Ba má bán lúa, bán vườn cũng ráng cho con tới trường.|a good education|nền giáo dục tốt
graduate|🎓🎉|Mặc áo thụng, tung nón lên trời, chụp hình với cả nhà.|graduate from university|tốt nghiệp đại học
attend|🪑🙋|Lớp điểm danh, nghe tên mình, bạn giơ tay "có mặt".|attend a class|dự một lớp học
encourage|💪📣|Bạn run trước giờ thi, thầy vỗ vai nói "em làm được mà".|encourage the students|động viên học sinh
creative|🎨💡|Vỏ lon bỏ đi mà nhỏ bạn làm thành cái đèn lồng đẹp mê.|a creative idea|ý tưởng sáng tạo
creativity|🧠🌈|Đưa cây bút cho đứa nhỏ, nó vẽ con cá biết bay.|show creativity|thể hiện óc sáng tạo
equality|⚖️👩‍🤝‍👨|Cùng làm một việc, nam hay nữ cũng lãnh lương như nhau.|gender equality|bình đẳng giới
research|🔬📚|Đọc trăm bài báo, thử đi thử lại mới dám kết luận một câu.|do research|làm nghiên cứu
instruct|👨‍🏫👉|Ngày đầu đi làm, anh trưởng ca chỉ bạn từng nút trên máy.|instruct new workers|hướng dẫn nhân viên mới
instruction|📖🔧|Mua tủ về tự ráp, việc đầu tiên là tìm tờ giấy có hình từng bước.|follow the instructions|làm theo hướng dẫn
describe|🗣️🖼️|Mất vali, nhân viên hỏi: màu gì, to cỡ nào, có dán gì không?|describe your bag|mô tả cái túi của bạn
concentrate|🎯🤫|Tắt điện thoại, đóng cửa phòng, chỉ còn bạn với trang sách.|concentrate on work|tập trung vào công việc
illness|🤒🛏️|Nằm bẹp ba ngày, ăn gì cũng thấy đắng.|a serious illness|căn bệnh nặng
fitness|🏃💪|Leo ba tầng lầu mà không thở dốc, nhờ sáng nào cũng chạy bộ.|a fitness center|trung tâm thể hình
awareness|📢🧠|Coi xong đoạn phim về rác nhựa, cả lớp tự động mang bình nước riêng.|public awareness|nhận thức của cộng đồng
disease|🦠🏥|Người thấy khó chịu cả tháng, đi khám mới biết trong người có chuyện.|heart disease|bệnh tim
treatment|💊📅|Bác sĩ dặn: uống thuốc đủ hai tuần rồi quay lại khám.|medical treatment|sự điều trị y tế
infect|🦠🤧|Một người hắt xì trong phòng, hôm sau ba người khác sổ mũi.|infect other people|lây sang người khác
infection|🩹🔴|Vết đứt tay không rửa, hôm sau sưng đỏ và nhức.|a skin infection|nhiễm trùng da
effect|☕👀|Uống ly cà phê lúc 9 giờ tối, 2 giờ sáng mắt vẫn mở thao láo.|a strong effect|tác động mạnh
affect|🌧️🛵|Mưa lớn quá, cả đoàn phải dời giờ khởi hành.|affect our plan|ảnh hưởng đến kế hoạch của chúng tôi
effective|🎯💊|Uống một viên là hết nhức đầu, đúng thứ mình cần.|effective medicine|thuốc hiệu quả
infectious|😷🧫|Bệnh này phải đeo khẩu trang, vì đứng gần là dính.|an infectious disease|bệnh truyền nhiễm
dangerous|⚠️🐍|Vừa chạy xe vừa nhắn tin, một giây thôi cũng đủ hối hận.|a dangerous road|con đường nguy hiểm
prevent|✋🔥|Trước khi ra khỏi nhà, bạn khóa ga cho chắc.|prevent a fire|ngăn hỏa hoạn
prevention|🧼🛡️|Rửa tay trước khi ăn, khỏi tốn tiền thuốc về sau.|disease prevention|phòng bệnh
prescribe|👨‍⚕️📝|Khám xong, bác sĩ cúi xuống viết tên mấy loại thuốc.|prescribe medicine|kê đơn thuốc
prescription|📄💊|Tới nhà thuốc, chị bán hàng hỏi: "Có giấy của bác sĩ không em?"|a doctor's prescription|đơn thuốc của bác sĩ
automatic|🚪🤖|Tới trước cửa siêu thị, chưa kịp đưa tay ra cửa đã mở.|automatic doors|cửa tự động
automobile|🚗🐎|Hồi đó ai cũng quen xe ngựa, bỗng có chiếc xe chạy mà chẳng thấy con ngựa đâu.|the automobile industry|ngành công nghiệp xe hơi
innovation|💡🆕|Ai cũng bán cà phê, quán đó nghĩ ra cách bán trong túi treo xe máy.|a new innovation|một sáng kiến mới
innovative|📱✨|Cái ghế gấp lại thành vali, ai nhìn cũng "ồ" lên.|an innovative product|sản phẩm mới mẻ
invent|💡🔧|Mò mẫm trong phòng thí nghiệm, rồi một ngày bóng đèn sáng lên.|invent a machine|phát minh ra cái máy
invention|🛞📜|Thử tưởng tượng một ngày không có bánh xe: đi bộ hết.|a great invention|phát minh vĩ đại
access|🔑🌐|Có điện thoại, có mạng, mà quên mật khẩu nên vẫn đứng ngoài tài khoản của mình.|access my account|truy cập tài khoản của tôi
accessible|♿🚌|Xe buýt dừng ngay cửa, có lối thoai thoải cho xe lăn.|easily accessible|dễ dàng tiếp cận
process|👣📋|Muốn có tô phở phải hầm xương, trụng bánh, thái thịt, chan nước, từng bước một.|a long process|quá trình dài
transform|🐛🦋|Con sâu xấu xí chui ra khỏi kén thành con bướm.|transform the city|biến đổi thành phố
inform|📢✉️|Lớp học dời giờ, cô nhắn từng phụ huynh cho biết.|inform the guests|báo cho khách biết
modernize|🏚️🏢|Nhà ga cũ được gắn thang cuốn, máy bán vé và màn hình.|modernize the factory|hiện đại hóa nhà máy
connect|🔌🔗|Cắm dây một cái, hình từ laptop hiện lên tivi.|connect to Wi-Fi|kết nối Wi-Fi
connection|🌉📶|Đang gọi video thì hình đứng, tiếng rè, bạn chạy lại gần cục phát.|a good connection|kết nối tốt
upgrade|⬆️🛏️|Hết phòng thường, lễ tân cười: "Tụi em đổi cho anh chị phòng nhìn ra biển."|a free upgrade|được nâng hạng miễn phí
subscribe|🔔▶️|Coi hết clip hay, bạn bấm nút đỏ để lần sau có là biết liền.|subscribe to a channel|đăng ký một kênh
replace|🔋🔄|Đồng hồ treo tường chết, tháo cục pin cũ ra, bỏ cục mới vô.|replace the battery|thay pin
equipment|🏋️🎛️|Bước vô phòng gym mới, máy chạy, tạ, xe đạp xếp thành hàng.|new equipment|trang thiết bị mới
urban|🏙️🚦|Kẹt xe, nhà cao tầng, đèn sáng suốt đêm.|urban life|cuộc sống đô thị
suburb|🏘️🌳|Sáng chạy xe vô trung tâm làm, chiều về nhà có sân vườn yên tĩnh.|a quiet suburb|khu ngoại ô yên tĩnh
construct|🏗️🧱|Đóng cọc, đổ móng, dựng cột, từng tầng một mọc lên.|construct a bridge|xây một cây cầu
construction|👷🚧|Hàng rào tôn, tiếng máy khoan, bảng ghi "nón bảo hộ bắt buộc".|a construction site|công trường xây dựng
structure|🏛️📐|Tháo hết gạch và sơn ra, thứ còn lại đứng đó là cột, dầm, sàn.|a steel structure|kết cấu thép
infrastructure|🛣️⚡|Đường, cầu, điện, nước: có đủ rồi thì nhà máy mới chịu về.|build infrastructure|xây cơ sở hạ tầng
underground|🚇⬇️|Đi thang cuốn xuống sâu ba tầng, đoàn tàu đang chờ dưới đó.|an underground station|ga tàu ngầm
overcrowded|🚌😖|Xe buýt giờ tan tầm, đứng một chân cũng phải xin lỗi người bên cạnh.|an overcrowded bus|xe buýt chật ních
renovate|🖌️🏠|Tường tróc sơn, mái dột, vợ chồng góp tiền làm lại cho đẹp.|renovate the kitchen|sửa sang nhà bếp
maintain|🔧🛵|Cứ hai ngàn cây số lại đem xe đi thay nhớt, nên mười năm vẫn chạy ngon.|maintain the machine|bảo trì máy móc
extend|📏➡️|Chuyến đi vui quá, bạn xin ở thêm ba ngày.|extend your stay|kéo dài thời gian ở lại
expand|🎈🏪|Từ một quán nhỏ, giờ họ có thêm chi nhánh ở khắp nơi.|expand the business|mở rộng kinh doanh
government|🏛️👥|Nơi ra luật, thu thuế, xây trường học và bệnh viện.|the local government|chính quyền địa phương
neighborhood|🏘️👋|Ra ngõ là chào chú Tư, cô Năm, ai cũng biết tên nhau.|a friendly neighborhood|khu phố thân thiện
increase|📈🍜|Tô hủ tiếu năm ngoái 30 ngàn, năm nay thành 35.|increase the price|tăng giá
decrease|📉🏖️|Hết hè, bãi biển từ ngàn người còn lác đác vài chục.|decrease in number|giảm về số lượng
rapidly|🚀🌆|Mới năm năm mà ruộng lúa đã thành khu phố.|grow rapidly|tăng trưởng nhanh chóng
gradually|🪜🌅|Trời không sáng cái một, mà nhạt dần, hồng dần rồi mới rõ.|improve gradually|tiến bộ dần dần
slightly|🤏📊|Hôm qua 30 độ, hôm nay 31 độ, gần như không nhận ra.|slightly higher|cao hơn một chút
majority|🙋🙋🙋|Mười người chọn món, tám người giơ tay cho lẩu.|the majority of people|đa số mọi người
minority|🙋‍♂️🔹|Mười người thì chỉ hai người đòi ăn chay.|a small minority|một thiểu số nhỏ
proportion|🍰📐|Cắt cái bánh ra tám miếng, nhà mình ăn hết ba.|a large proportion|một tỷ lệ lớn
compare|⚖️🍎|Cầm hai trái xoài trên hai tay, ngó qua ngó lại coi trái nào hơn.|compare prices|so sánh giá
similarity|👯🔍|Nhìn hai anh em, cùng cái mũi, cùng cái cười.|a strong similarity|điểm giống nhau rõ rệt
differ|↔️🎭|Anh em sinh đôi mà một người thích ồn ào, một người thích yên tĩnh.|differ in size|khác nhau về kích cỡ
difference|🔎🧩|Trò chơi hai bức hình y hệt, bạn căng mắt tìm năm chỗ không trùng.|spot the difference|tìm điểm khác biệt
evidence|🔍👣|Cửa sổ bể, dấu chân dưới sàn: khỏi cãi, có người đã vào.|clear evidence|bằng chứng rõ ràng
predict|🔮☁️|Thấy kiến bò lên cao, bà nói "mai mưa đó con".|predict the weather|dự đoán thời tiết
prediction|⚽🔮|Trước trận, ông chú nói 2-1. Cuối trận đúng 2-1.|a correct prediction|lời dự đoán đúng
underestimate|🏔️😅|Tưởng leo chút là tới, ai ngờ ba tiếng sau vẫn chưa thấy đỉnh.|underestimate the cost|đánh giá thấp chi phí
fluctuate|🌊📈|Giá vàng sáng lên, chiều xuống, mai lại lên.|prices fluctuate|giá cả dao động
admit|🚪🎫|Chưa có vé, anh bảo vệ lắc đầu. Đưa vé ra, anh né qua một bên.|admit guests|cho khách vào
transmit|🦟📡|Muỗi chích người bệnh, rồi bay qua chích người khỏe.|transmit a disease|truyền bệnh
remit|💸🏠|Cuối tháng ở Nhật, anh công nhân ra quầy gửi tiền về cho má.|remit money home|gửi tiền về nhà
submit|📄📥|Còn một phút hết hạn, bạn bấm cái nút xanh gửi bài đi.|submit a form|nộp đơn
excess|🥛💦|Ly đầy tới miệng mà vẫn rót, nước tràn ra bàn.|excess water|lượng nước thừa
recess|🔔⚽|Trống trường đánh ba tiếng, cả lớp ùa ra sân.|play at recess|chơi trong giờ ra chơi
success|🏁🏆|Mở quán lỗ hai năm, sửa hoài không bỏ, năm thứ ba khách xếp hàng.|a big success|thành công lớn
aspect|🎲👁️|Mua nhà đừng coi giá không, còn đường đi, hàng xóm, ngập nước.|every aspect|mọi khía cạnh
perspective|🪟🌄|Cùng con số trên sàn, người đứng bên này đọc là 6, người bên kia đọc là 9.|a different perspective|góc nhìn khác
prospect|🔭🌅|Mới vô công ty nhưng sếp giỏi, nghề đang lên, nhìn tới năm năm sau thấy sáng.|good prospects|triển vọng tốt
compose|🎼🎹|Ngồi bên đàn, ghép từng nốt lại cho tới khi thành bài hát.|compose a song|sáng tác bài hát
deposit|💵🔑|Thuê phòng trọ, chủ nhà bảo để trước một tháng tiền rồi mới giao chìa khóa.|pay a deposit|trả tiền đặt cọc
expose|☀️🧴|Đi biển quên bôi kem, tối về lưng đỏ như tôm luộc.|expose your skin|phơi da ra
oppose|🙅📢|Nghe tin chặt hàng cây cổ thụ, cả xóm cầm bảng ra đứng chặn.|oppose the plan|phản đối kế hoạch
propose|💍🧎|Giữa quán đông người, anh quỳ xuống, đưa chiếc nhẫn ra trước mặt cô.|propose a new plan|đề xuất kế hoạch mới
ticket|🎫🚉|Muốn qua cổng nhà ga, bạn phải đưa mẩu giấy nhỏ này vào máy.|buy a ticket|mua vé
luggage|🧳😮‍💨|Đứng bên băng chuyền sân bay, bạn ngóng thứ của mình chạy ra.|carry my luggage|mang hành lý của tôi
gate|🚪✈️|Loa đọc số 12, cả đoàn kéo nhau chạy tới đó để lên máy bay.|go to gate 12|đi tới cổng 12
flight|✈️☁️|Hai tiếng ngồi trên mây, từ Sài Gòn tới Bangkok.|a long flight|chuyến bay dài
bill|🧾🍜|Ăn xong, bạn giơ tay gọi, người ta đem ra tờ giấy ghi tổng số tiền.|pay the bill|trả hóa đơn
cash|💵👛|Quán lề đường không quẹt thẻ, phải móc trong ví ra mấy tờ giấy bạc.|pay in cash|trả bằng tiền mặt
price|🏷️👀|Trước khi mua áo, bạn lật miếng giấy nhỏ gắn ở cổ lên coi.|a good price|giá tốt
cheap|😄🏷️|Tô mì ngon mà có 20 ngàn, bạn ăn liền hai tô.|cheap food|đồ ăn rẻ
market|🧺🐟|Bốn giờ sáng, người bán cá, bán rau đã bày hàng kín hai bên đường.|a night market|chợ đêm
deal|🤝💬|Bạn trả 80, người ta đòi 100, cuối cùng bắt tay ở 90.|make a deal|chốt thỏa thuận
profit|💰📈|Mua vô 10 đồng, bán ra 15 đồng. Phần dôi ra bỏ túi.|make a profit|kiếm lời
airport|🛫🛃|Nơi có người ôm nhau khóc tạm biệt, có người chạy ào ra đón.|drive to the airport|lái xe ra sân bay
passport|📕🛂|Quên cuốn sổ nhỏ này ở nhà là khỏi đi nước ngoài luôn.|show your passport|xuất trình hộ chiếu
customer|🛍️🙋|Người bước vô tiệm, bạn phải cười và hỏi "cần gì ạ?"|a regular customer|khách quen
discount|🏷️✂️|Bảng ghi 200 ngàn bị gạch đi, viết lại 150 ngàn.|a big discount|giảm giá nhiều
factory|🏭👷|Còi hú 7 giờ, hàng trăm công nhân vào đứng bên dây chuyền.|a shoe factory|nhà máy giày
warehouse|📦🏢|Kệ cao tới nóc, xe nâng chạy qua lại giữa hàng ngàn thùng.|a big warehouse|nhà kho lớn
invoice|📄💼|Giao hàng xong, bạn gửi kèm tờ giấy ghi món, số lượng, số tiền để công ty kia trả.|send an invoice|gửi hóa đơn
order|📋🍔|Anh phục vụ cầm cây bút, hỏi "mình dùng gì ạ?"|take an order|nhận gọi món
sample|🧀🥄|Trong siêu thị, có chị đưa miếng xúc xích nhỏ xíu mời ăn thử.|a free sample|hàng mẫu miễn phí
quality|👌🧵|Hai cái áo giống hệt nhau, một cái giặt ba lần đã nhão, một cái mặc năm năm.|good quality|chất lượng tốt
quantity|🔢📦|Người bán hỏi: "Lấy mấy thùng?"|a large quantity|số lượng lớn
merchant|🐫💰|Ngày xưa, họ dắt đoàn lạc đà chở lụa đi bán khắp nơi.|a rich merchant|nhà buôn giàu có
container|🚢🟦|Mấy cái hộp sắt khổng lồ đủ màu xếp chồng trên tàu biển.|a shipping container|thùng công-te-nơ
chopsticks|🥢🍜|Tây ngồi ăn phở, cầm hai cây que gắp hoài mà bánh cứ tuột.|use chopsticks|dùng đũa
visit|🏡🚶|Cuối tuần, cả nhà chở nhau về quê gặp ông bà.|visit my family|thăm gia đình tôi
visa|📄🛂|Có hộ chiếu rồi vẫn chưa vào được, nước đó còn đòi thêm một con dấu cho phép.|apply for a visa|xin thị thực
temple|🛕🙏|Mùi nhang, tiếng chuông, tượng Phật ngồi giữa.|an old temple|ngôi chùa cổ
shrine|⛩️🌲|Đi qua cánh cổng đỏ giữa rừng, người Nhật dừng lại vỗ tay hai cái rồi cầu nguyện.|visit a shrine|thăm đền Thần đạo
station|🚉🕰️|Tàu dừng, người xuống kẻ lên, đồng hồ to treo giữa sảnh.|the train station|ga tàu
platform|🚆🟨|Đứng sau vạch vàng, bạn nhìn về phía tàu sắp tới.|wait on the platform|đợi ở sân ga
noodles|🍜😋|Húp cái rột, sợi dài nóng hổi trôi tuột vô miệng.|a bowl of noodles|một tô mì
souvenir|🎁🗼|Ngày cuối chuyến đi, bạn mua cái móc khóa hình tháp về tặng bạn.|buy a souvenir|mua quà lưu niệm
canal|🚤🏘️|Dòng nước thẳng băng chạy giữa hai dãy nhà, do người đào chứ không tự có.|a canal boat|thuyền trên kênh
tulip|🌷🇳🇱|Tháng Tư ở Hà Lan, cánh đồng sọc đỏ, vàng, tím tới tận chân trời.|a red tulip|bông tulip đỏ
cheese|🧀🍕|Kéo miếng pizza lên, nó dẻo thành sợi dài.|a piece of cheese|một miếng phô mai
windmill|🌬️🌾|Bốn cánh to quay chậm rãi trên đồng, bên trong có cối nghiền bột.|an old windmill|cối xay gió cổ
museum|🖼️🤫|Đi rón rén, nói thì thầm, ngắm đồ mấy trăm năm tuổi sau lớp kính.|an art museum|bảo tàng nghệ thuật
bank|🏦💳|Bốc số, ngồi chờ, tới quầy đưa sổ tiết kiệm.|go to the bank|đi ngân hàng
loan|🏠💸|Mua nhà thiếu 500 triệu, bạn ký giấy nhận tiền rồi trả dần 10 năm.|a home loan|khoản vay mua nhà
interest|💹🐷|Gửi 100 triệu, cuối năm rút ra được 105 triệu. Năm triệu đó ở đâu ra?|the interest rate|lãi suất
credit|💳🤞|Mua trước, cuối tháng mới trả, vì ngân hàng tin bạn.|a credit card|thẻ tín dụng
boat|🚤🌊|Đi chợ nổi Ngã Năm thì không có xe nào chạy được, phải ngồi thứ này.|a boat trip|chuyến đi thuyền
stock|📊💼|Mua một mẩu nhỏ của công ty, công ty lớn thì mẩu đó cũng đắt lên.|the stock market|thị trường chứng khoán
tax|🧾🏛️|Giá ghi 10 đô mà tính tiền thành 10,8 đô. Phần lẻ đó nộp cho nhà nước.|pay tax|nộp thuế
tip|💵😊|Phục vụ dễ thương, bạn để lại thêm vài đồng dưới cái dĩa.|leave a tip|để lại tiền boa
receipt|🧾🛒|Mua xong, máy in ra mẩu giấy dài, giữ lại lỡ cần đổi hàng.|keep the receipt|giữ biên lai
downtown|🌃🚕|Nói tài xế chở tới chỗ đông nhất, nhiều cao ốc và đèn nhất thành phố.|go downtown|vào trung tâm thành phố
sidewalk|🚶🛣️|Đi dưới lòng đường bị bóp còi, bạn bước lên phần cao hơn sát nhà.|walk on the sidewalk|đi trên vỉa hè
elevator|🛗🔢|Phòng ở lầu 20, bạn bấm số rồi đứng nhìn con số nhảy.|take the elevator|đi thang máy
check|🇺🇸🧾|Ở nhà hàng Mỹ, ăn xong bạn vẫy tay xin tờ giấy này để trả tiền.|ask for the check|xin tính tiền
budget|👛🧮|Trước chuyến đi, hai vợ chồng chốt: tối đa 15 triệu, không hơn.|a small budget|ngân sách nhỏ
salary|📅💰|Ngày mùng 5 mỗi tháng, điện thoại báo tin vui nhất.|a monthly salary|lương tháng
culture|🎎🍚|Cách chào, cách ăn, lễ tết, bài hát ru: mỗi nước mỗi kiểu.|Vietnamese culture|văn hóa Việt Nam
ancient|🏺🏛️|Bức tường đá này có từ hai ngàn năm trước.|an ancient city|thành phố cổ
journey|🛤️🌄|Đi tàu từ Sài Gòn ra Hà Nội, hơn 30 tiếng ngắm cả đất nước.|a long journey|hành trình dài
local|🍲📍|Muốn ăn ngon thì đừng vô quán có menu tiếng Anh, hãy hỏi người sống ở đó.|a local market|chợ địa phương
abroad|🛫🌐|Con cô Tám học xong lớp 12 thì bay qua Úc học tiếp.|study abroad|đi du học
destination|📍🏁|Gõ địa chỉ vô bản đồ, chấm đỏ hiện lên ở cuối con đường.|a popular destination|điểm đến nổi tiếng
festival|🎉🏮|Đèn lồng treo khắp phố, trống múa lân, ai cũng mặc đồ đẹp.|a music festival|lễ hội âm nhạc
landscape|🏞️🖼️|Đứng trên đèo nhìn xuống: ruộng bậc thang, sông, núi, mây.|a beautiful landscape|phong cảnh đẹp
tradition|🧧👵|Ông bà lì xì cho ba má, ba má lì xì cho con, đời nào cũng vậy.|a family tradition|truyền thống gia đình
heritage|🏯📜|Tổ tiên xây, con cháu giữ, cả thế giới công nhận.|a world heritage site|di sản thế giới
accommodation|🛏️🔑|Tới nơi lúc nửa đêm mà chưa biết tối nay ngủ đâu.|book accommodation|đặt chỗ ở
custom|🥿🏠|Vô nhà người Nhật, bạn thấy ai cũng cởi giày xếp ngay ngắn.|a local custom|phong tục địa phương
remote|🏔️📵|Chạy xe sáu tiếng, đi bộ thêm một tiếng, không sóng điện thoại.|a remote village|ngôi làng hẻo lánh
crowd|👥🎆|Đêm giao thừa ở phố đi bộ, chen không nhúc nhích nổi.|a big crowd|đám đông lớn
economy|🏦🌾|Lúa trúng mùa, nhà máy chạy, chợ đông: cả nước cùng khấm khá.|a strong economy|nền kinh tế mạnh
industry|🏭✈️|Khách sạn, hãng bay, hướng dẫn viên cùng sống nhờ một lĩnh vực.|the travel industry|ngành du lịch
employ|🧑‍🍳📝|Quán đông quá, cô chủ dán giấy tìm thêm hai người phụ.|employ more people|thuê thêm người
wage|⏱️💵|Làm phụ quán, mỗi giờ được 25 ngàn, làm nhiêu tính nhiêu.|a low wage|tiền công thấp
career|🧗💼|Từ thợ phụ, lên kỹ sư, rồi lên chỉ huy công trình sau 15 năm.|a long career|sự nghiệp lâu dài
skill|🛠️🎯|Thợ già gõ ba nhát là thẳng, thợ mới gõ mười nhát vẫn cong.|a new skill|kỹ năng mới
labor|👷💦|Vác gạch cả ngày, tối về hai vai ê ẩm.|hard labor|lao động nặng nhọc
finance|🧮🏦|Người giữ sổ, lo tiền vô tiền ra cho cả công ty.|work in finance|làm trong ngành tài chính
debt|😓📉|Mượn chỗ này đắp chỗ kia, cuối tháng ai cũng gọi hỏi tiền.|be in debt|đang mắc nợ
afford|🚗🤔|Đứng ngắm chiếc xe hơi, nhìn lại ví rồi thở dài.|afford a car|đủ tiền mua xe hơi
demand|🙋📣|Trời nóng 40 độ, ai cũng đi tìm mua quạt.|high demand|nhu cầu cao
supply|🚚📦|Xe tải sáng nào cũng chở gạo tới cho các tiệm bán.|a supply of rice|nguồn cung gạo
wealth|💎🏰|Biệt thự, du thuyền, đất đai bạt ngàn.|great wealth|sự giàu có lớn
climate|🌡️🌴|Miền Tây quanh năm nóng, chỉ có hai mùa mưa nắng.|a hot climate|khí hậu nóng
pollute|🛢️🐟|Nhà máy lén xả nước đen xuống sông, cá nổi trắng.|pollute the river|làm ô nhiễm con sông
waste|🗑️🍔|Tiệc xong, đồ ăn còn đầy bàn mà phải đổ hết.|food waste|thức ăn bỏ phí
energy|⚡☀️|Tấm pin trên mái nhà hứng nắng, thế là đèn sáng.|solar energy|năng lượng mặt trời
species|🐘🦜|Sở thú có voi, có hổ, có vẹt, mỗi con thuộc một nhóm riêng.|a rare species|loài quý hiếm
habitat|🐼🎋|Gấu trúc không sống được ở sa mạc, nó cần rừng tre.|a natural habitat|môi trường sống tự nhiên
resource|⛏️💧|Dầu mỏ, than, nước ngọt: đất nước có gì để xài thì tính vào đây.|natural resources|tài nguyên thiên nhiên
drought|🏜️🌵|Ba tháng không một giọt mưa, ruộng nứt nẻ.|a long drought|hạn hán kéo dài
flood|🌊🏠|Mưa suốt tuần, nước dâng tới nửa cửa, phải chèo xuồng trong sân.|a big flood|trận lũ lớn
fuel|⛽🛵|Xe đang chạy bỗng khựng lại, kim đồng hồ nằm ở chữ E.|run out of fuel|hết nhiên liệu
academic|🎓📖|Thư viện, luận văn, giáo sư: thế giới của người học hành.|academic results|kết quả học tập
knowledge|🧠📚|Đọc một cuốn sách, trong đầu có thêm thứ không ai lấy mất được.|general knowledge|kiến thức chung
degree|🎓📜|Bốn năm đại học, cuối cùng cầm trên tay tờ giấy có mộc đỏ.|a college degree|bằng đại học
lecture|👨‍🏫🎤|Hai trăm sinh viên ngồi im, thầy cầm micro nói suốt hai tiếng.|give a lecture|giảng bài
curriculum|📋🏫|Đầu năm, trường phát tờ giấy ghi học môn gì, tuần nào, bao nhiêu tiết.|the school curriculum|chương trình học của trường
improve|📈💬|Tháng trước nghe tiếng Anh ù ù, tháng này đã hiểu được nửa bài.|improve my English|cải thiện tiếng Anh
effort|💪😤|Sáng nào cũng dậy 5 giờ học bài, buồn ngủ vẫn ráng.|make an effort|bỏ công sức cố gắng
discipline|⏰🪖|Trong quân đội, 5 giờ kẻng là dậy, mền gối vuông góc.|strong discipline|kỷ luật nghiêm
tuition|🏫💵|Đầu học kỳ, ba má chuyển cho trường một khoản lớn.|tuition fees|học phí
literacy|🔤👴|Ông cụ 70 tuổi lần đầu tự đọc được bảng tên đường.|a literacy class|lớp xóa mù chữ
compulsory|❗📘|Môn này muốn hay không cũng phải học, không có ô chọn.|a compulsory subject|môn học bắt buộc
symptom|🤒🔍|Sốt, ho, nhức mình: bác sĩ nghe xong là đoán ra bệnh.|a common symptom|triệu chứng thường gặp
patient|🛏️🏥|Người nằm trên giường, tay gắn dây truyền nước.|a sick patient|bệnh nhân đang ốm
medical|🩺🚑|Ống nghe, xe cứu thương, áo blouse trắng.|medical help|sự trợ giúp y tế
treat|👩‍⚕️💉|Bác sĩ rửa vết thương, băng lại, cho thuốc uống.|treat a patient|điều trị cho bệnh nhân
obesity|🍔⚖️|Ăn đồ chiên mỗi ngày, ít vận động, cân nặng gấp đôi mức nên có.|child obesity|béo phì ở trẻ em
diet|🥗🚫|Sáng yến mạch, trưa ức gà, tối rau luộc, nói không với trà sữa.|a healthy diet|chế độ ăn lành mạnh
surgery|🏥🔪|Đèn phòng bật sáng, bác sĩ đeo găng, bệnh nhân đã được gây mê.|heart surgery|phẫu thuật tim
injury|⚽🤕|Đang đá banh thì trẹo chân, phải cáng ra sân.|a leg injury|chấn thương ở chân
mental|🧠💭|Người không đau chỗ nào mà cứ lo âu, mất ngủ.|mental health|sức khỏe tinh thần
recover|🛌🌤️|Tuần trước còn nằm bẹp, tuần này đã đi chợ được.|recover quickly|hồi phục nhanh
habit|☕🔁|Sáng nào cũng vậy, chưa có ly cà phê là chưa tỉnh.|a bad habit|thói quen xấu
device|📱⌚|Điện thoại, đồng hồ thông minh, máy tính bảng nằm chung một ổ sạc.|a smart device|thiết bị thông minh
data|💾📊|Hình, tin nhắn, danh bạ: đổi máy là phải chép hết qua.|save the data|lưu dữ liệu
digital|📸🔢|Hồi xưa chụp phim phải đi rửa, giờ bấm cái là thấy trên màn hình.|a digital camera|máy ảnh kỹ thuật số
privacy|🔒🙈|Có người lén đọc tin nhắn của bạn, thật khó chịu.|protect your privacy|bảo vệ sự riêng tư của bạn
artificial|💐🧪|Chậu hoa để cả năm không tưới mà vẫn tươi, sờ vô mới biết bằng nhựa.|artificial flowers|hoa giả, hoa nhân tạo
intelligence|🧩💡|Đứa nhỏ xoay khối rubik mười giây là xong.|human intelligence|trí thông minh của con người
efficient|⚡⏱️|Cùng một bữa tiệc, người này nấu một tiếng là xong, bếp vẫn sạch bong.|an efficient worker|người làm việc hiệu suất cao
rural|🌾🐃|Đường đất, đồng lúa, trâu bò, tối nghe tiếng ếch.|a rural area|vùng nông thôn
population|👨‍👩‍👧‍👦🔢|Đếm hết người trong nước, từ em bé tới cụ già, được hơn trăm triệu.|a large population|dân số đông
resident|🏢🔑|Người có chìa khóa, có tên trong sổ của chung cư này.|local residents|cư dân địa phương
traffic|🚦🛵|Năm giờ chiều, đèn xanh rồi mà vẫn đứng yên giữa hàng ngàn chiếc xe máy.|heavy traffic|xe cộ đông đúc
congestion|🚗🚫|Xe nối đuôi mấy cây số, không ai nhích lên được.|traffic congestion|kẹt xe
commute|🏠🏢|Sáng chạy 20 cây số vào thành phố, chiều chạy 20 cây số về, ngày nào cũng vậy.|commute by bus|đi làm hằng ngày bằng xe buýt
vehicle|🚗🚚|Xe hơi, xe tải, xe máy đều phải có biển số.|park the vehicle|đậu xe
pedestrian|🚶🚸|Xe dừng trước vạch trắng, nhường người không có xe đi qua trước.|a pedestrian street|phố đi bộ
housing|🏘️🧱|Công nhân đổ về đông, thành phố phải xây thêm nhiều căn cho họ ở.|cheap housing|nhà ở giá rẻ
facility|🏊🏀|Chung cư mới có hồ bơi, phòng gym, sân chơi cho trẻ.|sports facilities|cơ sở thể thao
crime|🚓🦹|Còi xe cảnh sát hú, người ta căng dây vàng quanh ngôi nhà.|a serious crime|tội nghiêm trọng
public|🏞️🚻|Công viên này ai vô cũng được, không của riêng ai.|a public park|công viên công cộng
authority|👮📜|Muốn xây nhà phải xin giấy ở chỗ họ, họ gật mới được làm.|the local authority|chính quyền địa phương
policy|📃🏛️|Từ năm sau, nhà nước quyết định miễn học phí cho học sinh cả nước.|a new policy|chính sách mới
trend|📈👟|Năm nay ra đường ai cũng mang đúng một kiểu giày.|a new trend|xu hướng mới
rise|🌅⬆️|Sáng sớm, mặt trời đi từ mặt biển lên trời.|a sharp rise|sự tăng mạnh
decline|📉🎞️|Tiệm rửa hình ngày xưa mỗi góc phố một tiệm, giờ tìm mỏi mắt.|a slow decline|sự suy giảm chậm
peak|🏔️🚩|Leo hết sức, tới chỗ không còn gì cao hơn nữa.|reach a peak|đạt đỉnh
steady|🐢➡️|Rùa đi chậm mà không nghỉ, bước nào cũng như bước nào.|a steady rise|tăng đều đặn
stable|🪨🧘|Cái bàn bốn chân đứng yên, đẩy cũng không lung lay.|a stable price|giá ổn định
average|➗📊|Ba người cao 1m50, 1m60, 1m70, lấy tổng chia ba.|the average price|giá trung bình
percentage|💯🥧|Cứ 100 người thì 60 người chọn cà phê.|a high percentage|tỷ lệ phần trăm cao
estimate|🤔🧮|Nhìn đám đông, bạn nói đại: "Chắc cỡ hai trăm người."|estimate the cost|ước tính chi phí
survey|📋❓|Có bạn sinh viên cầm bảng, xin hỏi bạn năm câu.|do a survey|làm khảo sát
significant|❗📈|Hồi trước bán 10 ly một ngày, giờ 100 ly. Ai nhìn cũng thấy.|a significant change|sự thay đổi đáng kể
approximately|📏〰️|Hỏi đường còn xa không, chú xe ôm nói: "Cỡ hai cây số hà."|approximately two hours|khoảng hai tiếng
support|🏛️💪|Bạn muốn nghỉ việc mở quán, má nói: "Cứ làm đi con, có má đây."|support my family|chu cấp, đỡ đần gia đình
transit|🛫⏳|Bay đi Paris mà phải xuống Dubai ngồi chờ ba tiếng rồi bay tiếp.|a transit hotel|khách sạn quá cảnh
observe|🦅🔭|Ngồi im trong chòi cả buổi sáng, mắt không rời đàn chim trên đầm.|observe the birds|quan sát đàn chim
offer|🍵🤲|Vừa ngồi xuống, chủ nhà đã rót trà đẩy tới trước mặt bạn.|a special offer|ưu đãi đặc biệt
prefer|🍵☕|Trà hay cà phê? Bạn chỉ tay vô ly trà ngay, khỏi nghĩ.|prefer tea to coffee|thích trà hơn cà phê
refer|📖👉|Không nhớ giờ tàu, bạn lật lại cuốn sổ hướng dẫn coi cho chắc.|refer to the map|xem lại bản đồ
active|🏃‍♀️🌞|Bà ngoại 5 giờ sáng tập dưỡng sinh, 7 giờ đi chợ, chiều còn trồng rau.|an active life|cuộc sống năng động
react|😱🕷️|Con nhện rớt xuống bàn, người thì la lên, người thì đứng hình.|react quickly|phản ứng nhanh
interact|💬👥|Hướng dẫn viên hỏi, khách trả lời, khách hỏi lại, cả xe cười rần rần.|interact with customers|tương tác với khách hàng
extract|🦷😬|Răng khôn đau quá, nha sĩ kẹp chặt, xoay nhẹ rồi lấy nó ra.|extract a tooth|nhổ một cái răng
distract|📱📚|Đang học bài, điện thoại "ting" một cái, thế là lướt luôn nửa tiếng.|distract the driver|làm tài xế mất tập trung
introduce|🙋‍♀️👋|Tới bữa tiệc, bạn dắt vợ lại: "Đây là vợ mình, làm cô giáo."|introduce a friend|giới thiệu một người bạn
provide|🧴🛏️|Vô phòng khách sạn đã thấy khăn, dép, bàn chải để sẵn, khỏi mang theo.|provide free Wi-Fi|cung cấp Wi-Fi miễn phí
revise|📝🔁|Gửi báo giá rồi mới thấy sai một con số, bạn mở ra chỉnh rồi gửi lại.|revise the price|điều chỉnh lại giá
uniform|👮👕|Bước vô siêu thị, thấy cả chục người áo xanh y chang nhau, biết ngay là nhân viên.|a school uniform|đồng phục học sinh
reform|🏫🔧|Trường bỏ kiểu học thuộc lòng, đổi sách, đổi cách thi.|reform the system|cải cách hệ thống
design|📐👠|Trước khi có đôi giày, có người ngồi vẽ từng đường cong trên giấy.|design a house|thiết kế một ngôi nhà
assign|📋👉|Đầu giờ, trưởng ca đọc bảng: An lau bàn, Bình rửa ly.|assign a task|giao một nhiệm vụ
receive|📦🙌|Chuông cửa reo, bạn mở ra ôm vô gói hàng đặt từ tuần trước.|receive a gift|nhận một món quà
reception|🛎️👩‍💼|Đẩy vali vô sảnh, bạn thấy cái quầy có chuông và cô nhân viên mỉm cười.|the reception desk|quầy lễ tân
accept|🤝💳|Hỏi quán có cho quẹt thẻ không, chị chủ gật đầu.|accept an offer|chấp nhận lời đề nghị
except|📅🚫|Tiệm mở suốt tuần, chỉ riêng thứ Hai là kéo cửa xuống.|everyone except me|mọi người trừ tôi
convert|💱🏚️|Nhà kho cũ của ông nội, sơn sửa lại thành quán cà phê đông khách.|convert dollars to baht|đổi đô la sang baht
reverse|🚗🔙|Vô nhầm hẻm cụt, bạn gài số R rồi nhích từ từ ra.|reverse the car|lùi xe
advertise|📢🪧|Quán mới mở treo bảng to, chạy bài trên mạng, phát tờ rơi khắp chợ.|advertise a product|quảng cáo sản phẩm
project|🏗️📆|Cây cầu mới có bản vẽ, có ngân sách, có ngày khởi công và ngày xong.|a building project|dự án xây dựng
reject|🙅📄|Nộp hồ sơ vay tiền, ngân hàng trả lại kèm chữ "không duyệt".|reject an offer|từ chối lời đề nghị
inject|💉💪|Xắn tay áo lên, y tá nói "hơi nhói chút nha" rồi mũi kim đi vô.|inject medicine|tiêm thuốc
object|✋😠|Đang họp tổ dân phố, bác Ba đứng dậy: "Tôi không đồng ý!"|object to the plan|phản đối kế hoạch
express|💌🗣️|Thương lắm mà ngại nói, cuối cùng viết hết vô tấm thiệp.|express my thanks|bày tỏ lời cảm ơn
impress|🤩🎤|Cô bé vừa cất giọng, cả phòng im phăng phắc rồi vỗ tay rần rần.|impress the boss|gây ấn tượng với sếp
depress|🌧️😞|Mưa suốt tuần, ở nhà một mình, tin xấu nối nhau tới.|depress the workers|làm công nhân chán nản
pressure|⏰😰|Mai nộp hồ sơ, sếp gọi, khách hối, điện thoại reo liên tục.|work under pressure|làm việc dưới áp lực
include|🍳🏷️|Giá phòng 500 ngàn, sáng xuống ăn buffet khỏi trả thêm đồng nào.|include breakfast|bao gồm bữa sáng
exclude|🧃🚫|Tiệc trọn gói, nhưng tính tiền thấy nước ngọt bị cộng riêng.|exclude tax|chưa gồm thuế
conclude|🔚🎤|Người nói gập cuốn sổ lại: "Tóm lại, năm nay chúng ta có lời."|conclude the meeting|kết thúc cuộc họp
interrupt|🙊✋|Bạn đang kể tới khúc hay thì có người chen vô hỏi "ăn cơm chưa?"|interrupt a meeting|làm gián đoạn cuộc họp
bankrupt|🏚️💸|Nợ chồng nợ, cửa hàng kéo cửa sắt xuống, dán giấy niêm phong.|go bankrupt|bị phá sản
disrupt|🌪️✈️|Một cơn bão tới, cả sân bay hoãn chuyến, khách nằm la liệt.|disrupt the schedule|làm xáo trộn lịch trình
erupt|🌋🔥|Mặt đất rung lên, miệng núi phun cột lửa đỏ rực giữa đêm.|erupt suddenly|phun trào bất ngờ
`;
export const STORIES = Object.fromEntries(RAW.trim().split('\n').map((l) => { const [id, pic, tale, en, vi] = l.split('|'); return [id, { pic, tale, en, vi }]; }));
