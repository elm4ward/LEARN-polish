// Multiple choice vocabulary exercise — pick the correct German translation

import { wait } from '../utils.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export function create(container, question, onAnswer) {
  const { word, options } = question;
  const startTime = Date.now();
  let answered = false;

  const el = document.createElement('div');
  el.className = 'exercise-mcq';
  el.innerHTML = `
    <div class="word-display">
      <div class="polish-word">${word.pl}</div>
      <div class="phonetic">[${word.phonetic}]</div>
      <button class="audio-btn" title="Aussprache anhören">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>
        </svg>
      </button>
    </div>
    <p class="text-center text-light mb-3" style="font-size: 1.1rem;">Was bedeutet dieses Wort?</p>
    <div class="option-grid">
      ${options.map((opt, i) => `
        <button class="option-tile" data-id="${opt.id}">
          <span class="option-letter">${LETTERS[i]}</span>
          <span>${opt.de}</span>
        </button>
      `).join('')}
    </div>
  `;

  // Audio button
  const audioBtn = el.querySelector('.audio-btn');
  audioBtn.addEventListener('click', () => {
    if (window.polishTTS) {
      audioBtn.classList.add('speaking');
      window.polishTTS.speak(word.pl, () => {
        audioBtn.classList.remove('speaking');
      });
    }
  });

  // Auto-play pronunciation
  setTimeout(() => {
    if (window.polishTTS) {
      window.polishTTS.speak(word.pl);
    }
  }, 300);

  // Option click handlers
  const tiles = el.querySelectorAll('.option-tile');
  tiles.forEach(tile => {
    tile.addEventListener('click', async () => {
      if (answered) return;
      answered = true;

      const selectedId = tile.dataset.id;
      const correct = selectedId === word.id;

      // Disable all tiles
      tiles.forEach(t => t.style.pointerEvents = 'none');

      if (correct) {
        tile.classList.add('correct');
      } else {
        tile.classList.add('wrong');
        // Reveal correct answer
        tiles.forEach(t => {
          if (t.dataset.id === word.id) t.classList.add('reveal');
        });
      }

      await wait(correct ? 800 : 1500);
      onAnswer({ correct, timeMs: Date.now() - startTime });
    });
  });

  container.appendChild(el);

  return {
    destroy() {
      el.remove();
    }
  };
}
