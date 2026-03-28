// Web Speech API wrapper for Polish text-to-speech

let polishVoice = null;
let ready = false;

function findPolishVoice() {
  const voices = speechSynthesis.getVoices();
  polishVoice = voices.find(v => v.lang.startsWith('pl')) || null;
  ready = true;
}

export function init() {
  if ('speechSynthesis' in window) {
    findPolishVoice();
    // Chrome requires waiting for voiceschanged
    speechSynthesis.addEventListener('voiceschanged', findPolishVoice);
  }

  // Expose globally for exercises
  window.polishTTS = { speak, isAvailable };
}

export function isAvailable() {
  return ready && polishVoice !== null;
}

export function speak(text, onEnd = null, rate = null) {
  if (!('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }

  // Cancel any ongoing speech
  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pl-PL';
  if (polishVoice) {
    utterance.voice = polishVoice;
  }
  utterance.rate = rate || 0.9;
  utterance.pitch = 1.0;

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  speechSynthesis.speak(utterance);
}
