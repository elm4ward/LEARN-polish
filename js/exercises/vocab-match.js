// Match pairs exercise — tap to match Polish↔German pairs

import { shuffle, wait } from '../utils.js';

export function create(container, question, onAnswer) {
  const { word, distractors } = question;
  const startTime = Date.now();
  const pairs = [word, ...distractors.slice(0, 3)];
  let matchedCount = 0;
  let errors = 0;
  let selected = null;

  const plCards = shuffle(pairs.map(w => ({ id: w.id, text: w.pl, lang: 'pl' })));
  const deCards = shuffle(pairs.map(w => ({ id: w.id, text: w.de, lang: 'de' })));

  const el = document.createElement('div');
  el.className = 'exercise-match';
  el.innerHTML = `
    <p class="text-center mb-2" style="font-size: 1.1rem; font-weight: 600;">Verbinde die Paare!</p>
    <div class="match-grid">
      ${plCards.map(c => `
        <div class="match-card" data-id="${c.id}" data-lang="${c.lang}">${c.text}</div>
      `).join('')}
      ${deCards.map(c => `
        <div class="match-card" data-id="${c.id}" data-lang="${c.lang}">${c.text}</div>
      `).join('')}
    </div>
  `;

  const cards = el.querySelectorAll('.match-card');

  cards.forEach(card => {
    card.addEventListener('click', async () => {
      if (card.classList.contains('matched')) return;

      if (!selected) {
        // First selection
        selected = card;
        card.classList.add('selected');
      } else if (selected === card) {
        // Deselect
        card.classList.remove('selected');
        selected = null;
      } else if (selected.dataset.lang === card.dataset.lang) {
        // Same language — switch selection
        selected.classList.remove('selected');
        selected = card;
        card.classList.add('selected');
      } else {
        // Different language — check match
        card.classList.add('selected');
        const isMatch = selected.dataset.id === card.dataset.id;

        if (isMatch) {
          selected.classList.remove('selected');
          card.classList.remove('selected');
          selected.classList.add('matched');
          card.classList.add('matched');
          matchedCount++;
          selected = null;

          if (matchedCount === pairs.length) {
            await wait(500);
            const correct = errors === 0;
            onAnswer({ correct, timeMs: Date.now() - startTime });
          }
        } else {
          errors++;
          selected.classList.add('wrong-match');
          card.classList.add('wrong-match');
          await wait(500);
          selected.classList.remove('selected', 'wrong-match');
          card.classList.remove('selected', 'wrong-match');
          selected = null;
        }
      }
    });
  });

  container.appendChild(el);

  return {
    destroy() { el.remove(); }
  };
}
