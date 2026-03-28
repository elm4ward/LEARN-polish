// Home / Dashboard screen

import * as state from '../state.js';
import { xpProgress } from '../engine/scoring.js';
import { setMood } from '../ui/tiger.js';

export function render(container, navigate) {
  const xp = state.get('player.xp') || 0;
  const streak = state.get('player.dailyStreak') || 0;
  const level = state.get('player.level') || 1;
  const badges = state.get('player.badges') || [];
  const progress = xpProgress(xp);

  setMood('idle');

  container.innerHTML = `
    <div class="screen home-screen">
      <div class="text-center mt-2">
        <h1 style="font-size: 2.2rem;">
          <span style="color: var(--error);">P</span><span style="color: var(--accent);">o</span><span style="color: var(--primary);">l</span><span style="color: var(--success);">s</span><span style="color: var(--accent);">k</span><span style="color: var(--primary);">i</span>
          <span style="color: var(--text);">Tygrys</span>
        </h1>
        <p class="text-light mt-1">Lerne Polnisch mit dem Tiger!</p>
      </div>

      <div class="card mt-3" style="text-align: center;">
        <div class="flex-between mb-2">
          <span class="text-light" style="font-weight: 600;">Level ${level}</span>
          ${streak > 0 ? `
            <span class="streak-badge">
              <span class="flame">🔥</span>
              <span>${streak} ${streak === 1 ? 'Tag' : 'Tage'}</span>
            </span>
          ` : ''}
        </div>
        <div class="xp-bar-container">
          <div class="xp-bar-fill" style="width: ${Math.min(progress.percent, 100)}%"></div>
          <span class="xp-bar-text">${progress.progress} / ${progress.needed} XP</span>
        </div>
      </div>

      <div class="mt-4" style="display: flex; flex-direction: column; gap: 12px;">
        <button class="btn btn-accent btn-large quick-start-btn">
          <span style="font-size: 1.4rem;">⚡</span>
          Schnelle Runde
        </button>

        <button class="btn btn-primary btn-large topics-btn">
          <span style="font-size: 1.4rem;">📚</span>
          Themen wählen
        </button>
      </div>

      ${badges.length > 0 ? `
        <div class="mt-3">
          <h3 class="mb-2">Letzte Abzeichen</h3>
          <div class="flex gap-2 flex-wrap">
            ${badges.slice(-3).map(b => `<span class="badge">${b}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="flex-1"></div>

      <nav class="bottom-nav">
        <button class="nav-item active" data-screen="home">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
          <span>Home</span>
        </button>
        <button class="nav-item" data-screen="topics">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"/></svg>
          <span>Themen</span>
        </button>
        <button class="nav-item" data-screen="profile">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          <span>Profil</span>
        </button>
      </nav>
    </div>
  `;

  // Quick start button
  container.querySelector('.quick-start-btn').addEventListener('click', () => {
    navigate('game', { mode: 'quick' });
  });

  // Topics button
  container.querySelector('.topics-btn').addEventListener('click', () => {
    navigate('topics');
  });

  // Nav items
  container.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const screen = item.dataset.screen;
      if (screen === 'home') return;
      if (screen === 'topics') navigate('topics');
      if (screen === 'profile') navigate('profile');
    });
  });
}
