// Results screen — shown after completing a round

import { setMood, setPosition } from '../ui/tiger.js';
import { burst, bigBurst } from '../ui/confetti.js';
import * as state from '../state.js';
import { xpProgress } from '../engine/scoring.js';
import { wait } from '../utils.js';

export async function render(container, navigate, results) {
  setPosition('home');

  if (!results) {
    navigate('home');
    return;
  }

  const { correctCount, total, accuracy, stars, isPerfect, totalXp, leveledUp, newLevel, maxStreak } = results;
  const percent = Math.round(accuracy * 100);

  container.innerHTML = `
    <div class="screen results-screen" style="justify-content: center; align-items: center; text-align: center;">
      <div id="level-up-overlay" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,0.6); z-index:200; display:none; align-items:center; justify-content:center;">
        <div style="background: white; border-radius: 24px; padding: 40px; text-align: center; animation: slideUp 0.5s ease;">
          <div style="font-size: 3rem;">🎉</div>
          <h1 style="color: var(--accent); margin: 16px 0;">Level ${newLevel}!</h1>
          <p style="font-size: 1.1rem; color: var(--text-light);">Weiter so, Tygrys!</p>
          <button class="btn btn-accent mt-3 close-levelup" style="min-width: 140px;">Super!</button>
        </div>
      </div>

      <h2 style="color: var(--text-light); font-size: 1.1rem;">Runde beendet!</h2>

      <div class="stars mt-2" id="stars-container">
        <span class="star" data-n="1">⭐</span>
        <span class="star" data-n="2">⭐</span>
        <span class="star" data-n="3">⭐</span>
      </div>

      <div class="card mt-3" style="width: 100%; max-width: 320px;">
        <div class="flex-between mb-2">
          <span class="text-light">Richtig</span>
          <span style="font-weight: 700; font-size: 1.2rem;">${correctCount} / ${total}</span>
        </div>
        <div class="flex-between mb-2">
          <span class="text-light">Genauigkeit</span>
          <span style="font-weight: 700; font-size: 1.2rem; color: ${percent >= 70 ? 'var(--success)' : 'var(--error)'};">${percent}%</span>
        </div>
        ${maxStreak >= 3 ? `
          <div class="flex-between mb-2">
            <span class="text-light">Beste Serie</span>
            <span style="font-weight: 700; font-size: 1.2rem;">🔥 ${maxStreak}</span>
          </div>
        ` : ''}
        <div class="flex-between" style="border-top: 1px solid #eee; padding-top: 12px; margin-top: 4px;">
          <span style="font-weight: 700; color: var(--accent);">XP verdient</span>
          <span style="font-weight: 800; font-size: 1.3rem; color: var(--accent);">+${totalXp}</span>
        </div>
      </div>

      <div style="display: flex; gap: 12px; margin-top: 24px; width: 100%; max-width: 320px;">
        <button class="btn btn-accent flex-1 again-btn">
          Nochmal! ⚡
        </button>
        <button class="btn btn-primary flex-1 home-btn">
          Zurück 🏠
        </button>
      </div>
    </div>
  `;

  // Animate stars
  const starEls = container.querySelectorAll('.star');
  for (let i = 0; i < stars; i++) {
    await wait(400 * (i + 1));
    starEls[i].classList.add('earned');
  }

  // Tiger mood + confetti
  if (isPerfect) {
    setMood('perfect');
    bigBurst();
  } else if (stars >= 2) {
    setMood('correct');
    burst(25);
  } else {
    setMood('idle');
  }

  // Level up overlay
  if (leveledUp) {
    await wait(1500);
    const overlay = container.querySelector('#level-up-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
      setMood('levelup');
      bigBurst();
      overlay.querySelector('.close-levelup').addEventListener('click', () => {
        overlay.style.display = 'none';
      });
    }
  }

  // Navigation
  container.querySelector('.again-btn').addEventListener('click', () => {
    navigate('game', { mode: 'quick' });
  });

  container.querySelector('.home-btn').addEventListener('click', () => {
    navigate('home');
  });
}
