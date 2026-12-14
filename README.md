# Thương nhân vòng quanh thế giới 🧳

Web app (PWA) học tiếng Anh du lịch + kinh tế cho người Việt, cài được lên màn hình chính iPhone.

- Học từ vựng theo **tiền tố → hậu tố → gốc từ**, đoán nghĩa trước rồi xem phân tích.
- IPA giọng Mỹ (theo Cambridge Dictionary US), nguồn gốc từ theo Etymonline.
- Ôn tập ngắt quãng (hộp Leitner), nhiệm vụ ngày 10 phút, chuỗi ngày học.
- Game: buôn bán ở chợ, mặc cả bằng tiếng Anh, mua vé bay sang thành phố mới.
- Mini game: ghép mảnh, đoán nghĩa nhanh, nghe chọn từ, lật thẻ.

## Cấu trúc
- `js/data.js` — toàn bộ nội dung học (thêm thành phố/từ mới ở đây).
- `js/store.js` — lưu tiến độ trên máy (localStorage). Sau này nối Supabase thay ở đây.
- `js/speech.js` — phát âm mẫu (Web Speech API, en-US). Sau này nối Azure chấm phát âm.
- `js/app.js` — giao diện và luật chơi.
- `sw.js` — chạy offline. Tăng `VERSION` mỗi lần cập nhật.

Không cần build: mở `index.html` qua một web server tĩnh bất kỳ (GitHub Pages).
