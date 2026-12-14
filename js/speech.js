// Phát âm mẫu bằng giọng đọc có sẵn của máy (Web Speech API), giọng Mỹ en-US.
// Giai đoạn sau: chấm phát âm từng âm qua Azure Speech (cần key của Hải).

let voice = null;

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

export function speak(text, slow = false) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  if (voice) u.voice = voice;
  u.rate = slow ? 0.6 : 0.9;
  speechSynthesis.speak(u);
}
