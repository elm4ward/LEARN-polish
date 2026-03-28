// Listen and pick — hear Polish via TTS, pick correct German translation

import { wait } from '../utils.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export function create(container, question, onAnswer) {
  const { word, options } = question;
  const startTime = Date.now();
  let answered = false;

  const el = document.createElement('div');
  el.className = 'exercise-listen-pick';
  el.innerHTML = `
    <div class="word-display">
      <div style="font-size: 1.1rem; color: var(--text-light); margin-bottom: 8px;">Hör zu und wähle die richtige Übersetzung:</div>
      <button class="audio-btn big-audio" title="Nochmal anhören" style="width: 72px; height: 72px; font-size: 2rem;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>
        </svg>
      </button>
      <div class="phonetic mt-1" style="opacity: 0;" id="phonetic-hint">[${word.phonetic}]</div>
    </div>
    <div class="option-grid">
      ${options.map((opt, i) => `
        <button class="option-tile" data-id="${opt.id}">
          <span class="option-letter">${LETTERS[i]}</span>
          <span>${opt.de}</span>
        </button>
      `).join('')}
    </div>
  `;

  const audioBtn = el.querySelector('.audio-btn');
  const phoneticHint = el.querySelector('#phonetic-hint');
  let playCount = 0;

  function playAudio() {
    if (window.polishTTS) {
      audioBtn.classList.add('speaking');
      window.polishTTS.speak(word.pl, () => {
        audioBtn.classList.remove('speaking');
      });
    }
    playCount++;
    // Show phonetic hint after 2 plays
    if (playCount >= 2) {
      phoneticHint.style.opacity = '1';
    }
  }

  audioBtn.addEventListener('click', playAudio);

  // Auto-play on load
  setTimeout(playAudio, 400);

  const tiles = el.querySelectorAll('.option-tile');
  tiles.forEach(tile => {
    tile.addEventListener('click', async () => {
      if (answered) return;
      answered = true;

      const correct = tile.dataset.id === word.id;
      tiles.forEach(t => t.style.pointerEvents = 'none');

      if (correct) {
        tile.classList.add('correct');
      } else {
        tile.classList.add('wrong');
        tiles.forEach(t => {
          if (t.dataset.id === word.id) t.classList.add('reveal');
        });
      }

      // Show the word after answering
      phoneticHint.style.opacity = '1';
      phoneticHint.insertAdjacentHTML('beforebegin',
        `<div style="font-size:1.5rem; font-weight:800; margin-top:8px;">${word.pl}</div>`);

      await wait(correct ? 1000 : 1800);
      onAnswer({ correct, timeMs: Date.now() - startTime });
    });
  });

  container.appendChild(el);
  return { destroy() { el.remove(); } };
}
