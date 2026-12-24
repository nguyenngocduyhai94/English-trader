// Phát âm mẫu bằng giọng đọc có sẵn của máy (Web Speech API), giọng Mỹ en-US.
// Giai đoạn sau: chấm phát âm từng âm qua Azure Speech (cần key của Hải).

let voice = null;
let timer = 0;

function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.replace('_', '-').startsWith('en-US'));
  const prefer = ['Samantha', 'Ava', 'Allison', 'Susan', 'Alex', 'Google US English'];
  for (const name of prefer) {
    const v = voices.find((x) => x.name.includes(name));
    if (v) return v;
  }
  return voices[0] || null;
}

if ('speechSynthesis' in window) {
  voice = pickVoice();
  speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };
}

export function canSpeak() { return 'speechSynthesis' in window; }

// Đang đọc thì dừng. Không gọi cancel() thừa, vì Safari có thể nuốt luôn câu đọc kế tiếp.
export function stopSpeak() {
  clearTimeout(timer);
  if (canSpeak() && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
}
// Đọc sau một chút, bỏ nếu người dùng đã chuyển sang chỗ khác
export function speakSoon(text, ms = 300) { clearTimeout(timer); timer = setTimeout(() => speak(text), ms); }

export function speak(text, slow = false, onEnd = null) {
  if (!canSpeak()) return;
  stopSpeak();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  if (voice) u.voice = voice;
  u.rate = slow ? 0.6 : 0.9;
  if (onEnd) { u.onend = onEnd; u.onerror = onEnd; }
  speechSynthesis.speak(u);
}
