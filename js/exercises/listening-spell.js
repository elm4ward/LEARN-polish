// Listen and spell — hear Polish, type what you hear

import { fuzzyMatch, wait } from '../utils.js';

const POLISH_CHARS = ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'];

export function create(container, question, onAnswer) {
  const { word } = question;
  const startTime = Date.now();
  let answered = false;

  const el = document.createElement('div');
  el.className = 'exercise-listen-spell';
  el.innerHTML = `
    <div class="word-display">
      <div style="font-size: 1.1rem; color: var(--text-light); margin-bottom: 8px;">Schreibe, was du hörst:</div>
      <button class="audio-btn big-audio" title="Nochmal anhören" style="width: 72px; height: 72px; font-size: 2rem;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>
        </svg>
      </button>
      <div class="text-light mt-1" style="font-size: 0.9rem;">${word.de}</div>
    </div>
    <div style="padding: 0 4px;">
      <input type="text" class="text-input" placeholder="Was hörst du?" autocomplete="off" autocapitalize="off" spellcheck="false">
      <div class="diacritic-bar">
        ${POLISH_CHARS.map(c => `<button class="diacritic-key" data-char="${c}">${c}</button>`).join('')}
      </div>
      <div class="mt-2 flex-center">
        <button class="btn btn-primary" style="min-width: 160px;">Prüfen</button>
      </div>
      <div class="feedback mt-2 text-center" style="min-height: 40px;"></div>
    </div>
  `;

  const input = el.querySelector('.text-input');
  const checkBtn = el.querySelector('.btn-primary');
  const feedback = el.querySelector('.feedback');
  const audioBtn = el.querySelector('.audio-btn');

  // Audio
  function playAudio() {
    if (window.polishTTS) {
      audioBtn.classList.add('speaking');
      window.polishTTS.speak(word.pl, () => {
        audioBtn.classList.remove('speaking');
      });
    }
  }
  audioBtn.addEventListener('click', playAudio);
  setTimeout(playAudio, 400);

  // Diacritic keys
  el.querySelectorAll('.diacritic-key').forEach(key => {
    key.addEventListener('click', () => {
      const char = key.dataset.char;
      const pos = input.selectionStart;
      const val = input.value;
      input.value = val.slice(0, pos) + char + val.slice(pos);
      input.focus();
      input.selectionStart = input.selectionEnd = pos + 1;
    });
  });

  async function check() {
    if (answered) return;
    if (!input.value.trim()) { input.focus(); return; }
    answered = true;

    const correct = fuzzyMatch(input.value, word.pl);
    input.classList.add(correct ? 'correct' : 'wrong');
    checkBtn.style.display = 'none';

    if (correct) {
      feedback.innerHTML = `<span class="text-success" style="font-weight:700; font-size:1.1rem;">Richtig! ✓</span>`;
    } else {
      feedback.innerHTML = `
        <span class="text-error" style="font-weight:700;">Richtige Schreibweise:</span>
        <div style="font-size:1.3rem; font-weight:800; margin-top:4px;">${word.pl}</div>
      `;
    }

    await wait(correct ? 1000 : 2000);
    onAnswer({ correct, timeMs: Date.now() - startTime });
  }

  checkBtn.addEventListener('click', check);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
  setTimeout(() => input.focus(), 100);

  container.appendChild(el);
  return { destroy() { el.remove(); } };
}
