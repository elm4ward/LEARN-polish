// Fill-in-the-blank sentence exercise

import { shuffle, wait } from '../utils.js';

export function create(container, question, onAnswer) {
  const { sentence, blankWord, distractorWords } = question;
  const startTime = Date.now();
  let answered = false;

  const displaySentence = sentence.pl.replace(blankWord, '______');
  const options = shuffle([blankWord, ...distractorWords]);

  const el = document.createElement('div');
  el.className = 'exercise-fill';
  el.innerHTML = `
    <p class="text-center text-light mb-2" style="font-size: 1rem;">Fülle die Lücke aus:</p>
    <div class="card mb-3">
      <p style="font-size: 1.3rem; font-weight: 700; text-align: center; line-height: 1.6;">${displaySentence}</p>
      <p class="text-center text-light mt-1" style="font-size: 0.95rem;">${sentence.de}</p>
    </div>
    <div class="option-grid">
      ${options.map((opt, i) => `
        <button class="option-tile" data-word="${opt}">
          <span>${opt}</span>
        </button>
      `).join('')}
    </div>
  `;

  const tiles = el.querySelectorAll('.option-tile');
  tiles.forEach(tile => {
    tile.addEventListener('click', async () => {
      if (answered) return;
      answered = true;

      const selected = tile.dataset.word;
      const correct = selected === blankWord;

      tiles.forEach(t => t.style.pointerEvents = 'none');

      if (correct) {
        tile.classList.add('correct');
      } else {
        tile.classList.add('wrong');
        tiles.forEach(t => {
          if (t.dataset.word === blankWord) t.classList.add('reveal');
        });
      }

      await wait(correct ? 800 : 1500);
      onAnswer({ correct, timeMs: Date.now() - startTime });
    });
  });

  container.appendChild(el);
  return { destroy() { el.remove(); } };
}
