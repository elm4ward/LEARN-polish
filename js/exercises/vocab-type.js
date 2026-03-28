// Type-the-translation exercise — show German word, type Polish translation

import { fuzzyMatch, wait } from '../utils.js';

const POLISH_CHARS = ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'];

export function create(container, question, onAnswer) {
  const { word } = question;
  const startTime = Date.now();
  let answered = false;

  const el = document.createElement('div');
  el.className = 'exercise-type';
  el.innerHTML = `
    <div class="word-display">
      <div class="text-light" style="font-size: 1rem; margin-bottom: 4px;">Übersetze ins Polnische:</div>
      <div class="polish-word" style="color: var(--primary);">${word.de}</div>
    </div>
    <div style="padding: 0 4px;">
      <input type="text" class="text-input" placeholder="Polnische Übersetzung..." autocomplete="off" autocapitalize="off" spellcheck="false">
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
    const value = input.value.trim();
    if (!value) {
      input.focus();
      return;
    }

    answered = true;
    const correct = fuzzyMatch(value, word.pl);

    input.classList.add(correct ? 'correct' : 'wrong');
    checkBtn.style.display = 'none';

    if (correct) {
      feedback.innerHTML = `<span class="text-success" style="font-weight:700; font-size:1.1rem;">Richtig! ✓</span>`;
    } else {
      feedback.innerHTML = `
        <span class="text-error" style="font-weight:700;">Die richtige Antwort:</span>
        <div style="font-size:1.3rem; font-weight:800; margin-top:4px;">${word.pl}</div>
      `;
    }

    await wait(correct ? 1000 : 2000);
    onAnswer({ correct, timeMs: Date.now() - startTime });
  }

  checkBtn.addEventListener('click', check);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') check();
  });

  // Auto-focus input
  setTimeout(() => input.focus(), 100);

  container.appendChild(el);

  return {
    destroy() { el.remove(); }
  };
}
