// Topic/Mode selection screen

import * as state from '../state.js';

const TOPIC_ICONS = {
  basics: '⭐',
  animals: '🐾',
  food: '🍕',
  family: '👨‍👩‍👧‍👦',
  school: '🎒'
};

let topics = null;

async function loadTopics() {
  if (topics) return topics;
  try {
    const res = await fetch('data/manifest.json');
    const manifest = await res.json();

    const loaded = [];
    for (const t of manifest.vocabTopics) {
      try {
        const r = await fetch(`data/${t.file}`);
        const data = await r.json();
        loaded.push({ ...data, unlockLevel: t.unlockLevel });
      } catch { /* skip missing files */ }
    }
    topics = loaded;
    return topics;
  } catch {
    return [];
  }
}

function getTopicProgress(topicWords) {
  let mastered = 0;
  for (const word of topicWords) {
    const m = state.getMastery(word.id);
    if (m.bucket >= 2) mastered++;
  }
  return topicWords.length > 0 ? mastered / topicWords.length : 0;
}

export async function render(container, navigate) {
  container.innerHTML = `
    <div class="screen">
      <div class="flex-between mb-3">
        <h2>Themen</h2>
        <button class="game-close back-btn" title="Zurück">✕</button>
      </div>
      <div id="topics-list" style="display: flex; flex-direction: column; gap: 12px;">
        <p class="text-center text-light">Laden...</p>
      </div>
      <div class="flex-1"></div>
      <nav class="bottom-nav">
        <button class="nav-item" data-screen="home">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
          <span>Home</span>
        </button>
        <button class="nav-item active" data-screen="topics">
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

  container.querySelector('.back-btn').addEventListener('click', () => navigate('home'));

  // Nav
  container.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const screen = item.dataset.screen;
      if (screen === 'topics') return;
      navigate(screen === 'home' ? 'home' : 'profile');
    });
  });

  const list = container.querySelector('#topics-list');
  const topicData = await loadTopics();
  const playerLevel = state.get('player.level') || 1;

  if (topicData.length === 0) {
    list.innerHTML = '<p class="text-center text-light">Keine Themen verfügbar.</p>';
    return;
  }

  list.innerHTML = topicData.map(topic => {
    const locked = playerLevel < topic.unlockLevel;
    const progress = getTopicProgress(topic.words);
    const percent = Math.round(progress * 100);
    const icon = TOPIC_ICONS[topic.topicId] || '📖';
    const circumference = 2 * Math.PI * 18;
    const offset = circumference - (progress * circumference);

    return `
      <div class="topic-card ${locked ? 'locked' : ''}" data-topic="${topic.topicId}" ${locked ? 'aria-disabled="true"' : ''}>
        <div class="topic-icon">${locked ? '🔒' : icon}</div>
        <div class="topic-info">
          <div class="topic-name">${topic.topicName.de}</div>
          <div class="topic-sub">${topic.topicName.pl} · ${topic.words.length} Wörter</div>
        </div>
        <svg class="progress-ring" viewBox="0 0 44 44">
          <circle class="ring-bg" cx="22" cy="22" r="18"/>
          <circle class="ring-fill" cx="22" cy="22" r="18"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${offset}"/>
        </svg>
        <span style="font-size: 0.8rem; font-weight: 700; color: var(--text-light);">${percent}%</span>
      </div>
    `;
  }).join('');

  // Topic click handlers
  list.querySelectorAll('.topic-card:not(.locked)').forEach(card => {
    card.addEventListener('click', () => {
      navigate('game', { topicId: card.dataset.topic });
    });
  });
}
