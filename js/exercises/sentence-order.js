// Word order exercise — arrange tiles into correct Polish sentence

import { shuffle, wait } from '../utils.js';

export function create(container, question, onAnswer) {
  const { sentence } = question;
  const startTime = Date.now();
  let answered = false;

  const correctWords = sentence.words;
  const shuffledWords = shuffle([...correctWords]);
  const placedWords = [];

  const el = document.createElement('div');
  el.className = 'exercise-order';

  function render() {
    el.innerHTML = `
      <p class="text-center text-light mb-2" style="font-size: 1rem;">Ordne die Wörter richtig an:</p>
      <div class="card mb-3">
        <p class="text-center text-light" style="font-size: 0.95rem;">${sentence.de}</p>
      </div>
      <div class="placed-area mb-3" style="min-height: 56px; padding: 12px; background: #f0f0f0; border-radius: var(--radius); display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center;">
        ${placedWords.length === 0 ? '<span class="text-light">Tippe auf die Wörter...</span>' : ''}
        ${placedWords.map((w, i) => `<span class="word-tile placed" data-idx="${i}">${w}</span>`).join('')}
      </div>
      <div class="word-tiles">
        ${shuffledWords.map((w, i) => {
          const used = placedWords.filter(p => p === w).length >= shuffledWords.filter(s => s === w).length
            ? placedWords.includes(w) : false;
          // Count how many times this word appears placed vs available
          const availCount = shuffledWords.slice(0, i + 1).filter(s => s === w).length;
          const usedCount = placedWords.filter(p => p === w).length;
          const isUsed = usedCount >= availCount;
          return `<span class="word-tile ${isUsed ? 'used' : ''}" data-sidx="${i}">${w}</span>`;
        }).join('')}
      </div>
      ${placedWords.length === correctWords.length ? `
        <div class="mt-2 flex-center">
          <button class="btn btn-primary check-btn" style="min-width: 160px;">Prüfen</button>
        </div>
      ` : ''}
      <div class="feedback mt-2 text-center" style="min-height: 30px;"></div>
    `;

    // Click to place
    el.querySelectorAll('.word-tile:not(.used):not(.placed)').forEach(tile => {
      tile.addEventListener('click', () => {
        if (answered) return;
        const word = shuffledWords[parseInt(tile.dataset.sidx)];
        placedWords.push(word);
        render();
      });
    });

    // Click placed to remove
    el.querySelectorAll('.word-tile.placed').forEach(tile => {
      tile.addEventListener('click', () => {
        if (answered) return;
        const idx = parseInt(tile.dataset.idx);
        placedWords.splice(idx, 1);
        render();
      });
    });

    // Check button
    const checkBtn = el.querySelector('.check-btn');
    if (checkBtn) {
      checkBtn.addEventListener('click', async () => {
        if (answered) return;
        answered = true;

        const correct = placedWords.join(' ') === correctWords.join(' ');
        const feedback = el.querySelector('.feedback');
        const placedArea = el.querySelector('.placed-area');

        if (correct) {
          placedArea.style.borderColor = 'var(--success)';
          placedArea.style.background = '#E8F5E9';
          feedback.innerHTML = '<span class="text-success" style="font-weight:700;">Richtig! ✓</span>';
        } else {
          placedArea.style.borderColor = 'var(--error)';
          placedArea.style.background = '#FFEBEE';
          feedback.innerHTML = `
            <span class="text-error" style="font-weight:700;">Die richtige Reihenfolge:</span>
            <div style="font-size:1.1rem; font-weight:700; margin-top:4px;">${correctWords.join(' ')}</div>
          `;
        }

        checkBtn.style.display = 'none';
        await wait(correct ? 1000 : 2000);
        onAnswer({ correct, timeMs: Date.now() - startTime });
      });
    }
  }

  render();
  container.appendChild(el);

  return { destroy() { el.remove(); } };
}
