# Thương nhân vòng quanh thế giới 🧳

Web app (PWA) học tiếng Anh du lịch + kinh tế cho người Việt, cài được lên màn hình chính iPhone.

- Học từ vựng theo **tiền tố → hậu tố → gốc từ**, đoán nghĩa trước rồi xem phân tích.
- IPA giọng Mỹ (theo Cambridge Dictionary US), nguồn gốc từ theo Etymonline.
- Ôn tập ngắt quãng (hộp Leitner), nhiệm vụ ngày 10 phút, chuỗi ngày học.
- Game: buôn bán ở chợ, mặc cả bằng tiếng Anh, mua vé bay sang thành phố mới.
- Tập nói: nói câu có từ đã học, app so với chữ máy nghe được (bộ nhận giọng của trình duyệt, hoặc micro trên bàn phím iPhone).
- Tập đọc: bài ngắn chỉ dùng từ đã học, câu hỏi đọc hiểu, đọc to từng câu.
- Tập dịch: câu và đoạn văn theo 5 level, dịch Việt → Anh và Anh → Việt, chỉ chỗ khác bản mẫu kèm giải thích (không dùng AI).
- Ngữ pháp: 20 bài ngắn từ cơ bản lên, mỗi bài 9 câu luyện, sai thì giải thích vì sao bằng tiếng Việt; có ôn trộn.
- Mini game: ghép mảnh, đoán nghĩa nhanh, nghe chọn từ, lật thẻ.

## Cấu trúc
- `js/data.js` — toàn bộ nội dung học (thêm thành phố/từ mới ở đây).
- `js/explain.js` — các nghĩa của từng tiền tố/hậu tố và lời giải thích vì sao các mảnh ghép ra nghĩa thật.
- `js/store.js` — lưu tiến độ trên máy (localStorage). Sau này nối Supabase thay ở đây.
- `js/speech.js` — phát âm mẫu và nghe người học nói (Web Speech API, en-US). Sau này nối Azure chấm phát âm.
- `js/logic.js` — luật chơi thuần: chọn đáp án sai, giá chợ, IPA (có kiểm thử).
- `js/readings.js` — bài tập đọc, tự mở theo từ đã học.
- `js/translations.js` — câu và đoạn văn tập dịch, mỗi câu kèm mọi cách dịch được chấp nhận.
- `js/translate.js` — chấm bản dịch và giải thích chỗ khác nhau.
- `js/grammar.js` — bài học và câu luyện ngữ pháp.
- `js/grammar-logic.js` — chấm câu ngữ pháp, chọn câu ôn trộn.
- `js/ielts.js` — đề Đọc và Nghe theo topic IELTS (tự soạn, không chép đề thật).
- `js/ielts-logic.js` — chấm đề, xáo đáp án, gợi ý đề kế tiếp.
- `js/word-groups.js` — Vườn từ: họ từ cùng gốc và các cặp từ dễ nhầm.
- `js/reflex.js` — câu cho game phản xạ đặt câu hỏi.
- `tools/make-ipa.mjs` — bổ sung IPA vào `js/ipa.js` khi thêm câu mẫu, bài đọc, bài dịch hoặc bài ngữ pháp mới.
- `js/app.js` — giao diện.
- `sw.js` — chạy offline. Tăng `VERSION` mỗi lần cập nhật.

## Kiểm thử
- `npm test` — tiến độ, lịch ôn, sao lưu, giá chợ, nội dung học (chỉ cần Node, không cài gì thêm).
- `npm run test:e2e` — mở app thật bằng trình duyệt, kể cả tiến độ của bản cũ (cần Playwright + Chromium).

Không cần build: mở `index.html` qua một web server tĩnh bất kỳ (GitHub Pages).
