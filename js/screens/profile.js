// Profile / Stats screen

import * as state from '../state.js';
import { xpProgress } from '../engine/scoring.js';
import { formatNumber } from '../utils.js';

const ALL_BADGES = [
  { id: 'erste_schritte', name: 'Erste Schritte', desc: 'Erste Runde abgeschlossen', icon: '🎯' },
  { id: 'flamme_5', name: 'Flamme x5', desc: '5er Serie geschafft', icon: '🔥' },
  { id: 'flamme_10', name: 'Flamme x10', desc: '10er Serie geschafft', icon: '💥' },
  { id: 'perfektionist', name: 'Perfektionist', desc: 'Perfekte Runde', icon: '💎' },
  { id: 'wortmeister_10', name: 'Wortkenner', desc: '10 Wörter gemeistert', icon: '📚' },
  { id: 'wortmeister_50', name: 'Wortmeister', desc: '50 Wörter gemeistert', icon: '🏆' },
  { id: 'jeden_tag_3', name: '3 Tage Serie', desc: '3 Tage hintereinander geübt', icon: '📅' },
  { id: 'jeden_tag_7', name: 'Woche geschafft', desc: '7 Tage hintereinander geübt', icon: '🗓️' },
];

export function render(container, navigate) {
  const xp = state.get('player.xp') || 0;
  const level = state.get('player.level') || 1;
  const streak = state.get('player.dailyStreak') || 0;
  const badges = state.get('player.badges') || [];
  const progress = xpProgress(xp);
  const mastery = state.get('mastery') || {};

  const totalWords = Object.keys(mastery).length;
  const masteredWords = Object.values(mastery).filter(m => m.bucket >= 3).length;
  const learningWords = Object.values(mastery).filter(m => m.bucket >= 1 && m.bucket < 3).length;

  container.innerHTML = `
    <div class="screen">
      <div class="flex-between mb-3">
        <h2>Profil</h2>
        <button class="game-close back-btn" title="Zurück">✕</button>
      </div>

      <div class="card mb-3 text-center">
        <div style="font-size: 3rem; margin-bottom: 8px;">🐯</div>
        <h2>Level ${level}</h2>
        <div class="xp-bar-container mt-2">
          <div class="xp-bar-fill" style="width: ${Math.min(progress.percent, 100)}%"></div>
          <span class="xp-bar-text">${formatNumber(progress.progress)} / ${formatNumber(progress.needed)} XP</span>
        </div>
        <p class="text-light mt-1">${formatNumber(xp)} XP insgesamt</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 20px;">
        <div class="card text-center" style="padding: 12px;">
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent);">${streak}</div>
          <div class="text-light" style="font-size: 0.8rem;">Tage Serie</div>
        </div>
        <div class="card text-center" style="padding: 12px;">
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--success);">${masteredWords}</div>
          <div class="text-light" style="font-size: 0.8rem;">Gemeistert</div>
        </div>
        <div class="card text-center" style="padding: 12px;">
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--primary);">${learningWords}</div>
          <div class="text-light" style="font-size: 0.8rem;">Am Lernen</div>
        </div>
      </div>

      <h3 class="mb-2">Abzeichen</h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
        ${ALL_BADGES.map(b => {
          const earned = badges.includes(b.id);
          return `
            <div class="card" style="padding: 12px; ${earned ? '' : 'opacity: 0.4;'}">
              <div style="font-size: 1.5rem;">${earned ? b.icon : '❓'}</div>
              <div style="font-weight: 700; font-size: 0.9rem; margin-top: 4px;">${earned ? b.name : '???'}</div>
              <div class="text-light" style="font-size: 0.75rem;">${earned ? b.desc : 'Noch nicht freigeschaltet'}</div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="mt-2 mb-3">
        <button class="btn btn-ghost text-light reset-btn" style="font-size: 0.85rem; width: 100%;">
          Fortschritt zurücksetzen
        </button>
      </div>

      <nav class="bottom-nav">
        <button class="nav-item" data-screen="home">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
          <span>Home</span>
        </button>
        <button class="nav-item" data-screen="topics">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"/></svg>
          <span>Themen</span>
        </button>
        <button class="nav-item active" data-screen="profile">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          <span>Profil</span>
        </button>
      </nav>
    </div>
  `;

  container.querySelector('.back-btn').addEventListener('click', () => navigate('home'));

  container.querySelector('.reset-btn').addEventListener('click', () => {
    if (confirm('Wirklich den gesamten Fortschritt zurücksetzen?')) {
      state.reset();
      navigate('home');
    }
  });

  container.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const screen = item.dataset.screen;
      if (screen === 'profile') return;
      if (screen === 'home') navigate('home');
      if (screen === 'topics') navigate('topics');
    });
  });
}
