// Game screen — hosts exercises, manages round flow

import { createSession, getCurrentQuestion, submitAnswer, getProgress, getSessionResults } from '../engine/session.js';
import { setMood, setPosition } from '../ui/tiger.js';
import * as toast from '../ui/toast.js';

// Exercise modules
import * as vocabMcq from '../exercises/vocab-mcq.js';
import * as vocabType from '../exercises/vocab-type.js';
import * as vocabMatch from '../exercises/vocab-match.js';
import * as sentenceFill from '../exercises/sentence-fill.js';
import * as sentenceOrder from '../exercises/sentence-order.js';
import * as listenPick from '../exercises/listening-pick.js';
import * as listenSpell from '../exercises/listening-spell.js';

const EXERCISE_MODULES = {
  mcq: vocabMcq,
  type: vocabType,
  match: vocabMatch,
  fill: sentenceFill,
  order: sentenceOrder,
  listenPick: listenPick,
  listenSpell: listenSpell
};

let currentExercise = null;
let allLoadedWords = [];
let loadedSentences = [];

async function loadContent() {
  try {
    const res = await fetch('data/manifest.json');
    const manifest = await res.json();

    // Load all unlocked vocab topics
    const wordPromises = manifest.vocabTopics.map(async t => {
      try {
        const r = await fetch(`data/${t.file}`);
        return await r.json();
      } catch { return null; }
    });

    const topics = (await Promise.all(wordPromises)).filter(Boolean);
    allLoadedWords = topics.flatMap(t => t.words);

    // Load sentences
    const sentPromises = manifest.sentenceSets.map(async s => {
      try {
        const r = await fetch(`data/${s.file}`);
        return await r.json();
      } catch { return null; }
    });

    const sentSets = (await Promise.all(sentPromises)).filter(Boolean);
    loadedSentences = sentSets.flatMap(s => s.sentences || []);
  } catch (e) {
    console.warn('Content load error:', e);
  }
}

export async function render(container, navigate, params = {}) {
  setPosition('game');
  setMood('idle');

  container.innerHTML = `
    <div class="screen game-screen" style="padding-top: 10px;">
      <div class="game-header">
        <button class="game-close" title="Beenden">✕</button>
        <div class="progress-dots" id="progress-dots"></div>
        <div class="streak-display" id="streak-display"></div>
      </div>
      <div id="tiger-area" style="height: 110px; position: relative; display: flex; justify-content: center;"></div>
      <div id="exercise-area" style="flex: 1;"></div>
    </div>
  `;

  // Close button
  container.querySelector('.game-close').addEventListener('click', () => {
    navigate('home');
  });

  // Load content if needed
  if (allLoadedWords.length === 0) {
    await loadContent();
  }

  if (allLoadedWords.length === 0) {
    container.querySelector('#exercise-area').innerHTML = `
      <div class="flex-center flex-col" style="padding: 40px;">
        <p style="font-size: 1.2rem; text-align: center;">Keine Wörter geladen. Bitte prüfe die Daten-Dateien.</p>
        <button class="btn btn-primary mt-3" onclick="location.hash='#home'">Zurück</button>
      </div>
    `;
    return;
  }

  // Filter words for topic if specified
  let sessionWords = allLoadedWords;
  if (params.topicId && params.topicId !== 'mixed') {
    const topicWords = allLoadedWords.filter(w => w.id.includes(params.topicId));
    if (topicWords.length >= 4) sessionWords = topicWords;
  }

  // Create session
  const session = createSession(sessionWords, {
    count: 10,
    topicId: params.topicId || 'mixed'
  });

  updateProgressDots(container, session);
  showNextExercise(container, navigate, session);
}

function updateProgressDots(container, session) {
  const dotsContainer = container.querySelector('#progress-dots');
  if (!dotsContainer) return;

  const { current, total } = getProgress();
  const answers = session.answers || [];

  let dots = '';
  for (let i = 0; i < total; i++) {
    let cls = 'progress-dot';
    if (i < answers.length) {
      cls += answers[i].correct ? ' done' : ' wrong';
    } else if (i === current) {
      cls += ' current';
    }
    dots += `<div class="${cls}"></div>`;
  }
  dotsContainer.innerHTML = dots;

  // Streak display
  const streakEl = container.querySelector('#streak-display');
  if (streakEl && session.streak >= 2) {
    streakEl.innerHTML = `<span class="streak-badge" style="font-size: 0.85rem; padding: 4px 10px;">
      <span class="flame">🔥</span>${session.streak}
    </span>`;
  } else if (streakEl) {
    streakEl.innerHTML = '';
  }
}

function showNextExercise(container, navigate, session) {
  const question = getCurrentQuestion();
  if (!question) {
    // Round complete
    const results = getSessionResults();
    navigate('results', results);
    return;
  }

  const area = container.querySelector('#exercise-area');
  if (!area) return;
  area.innerHTML = '';

  if (currentExercise) {
    currentExercise.destroy();
    currentExercise = null;
  }

  setMood('idle');

  // Determine which exercise to show
  let exerciseType = question.exerciseType;

  // For sentence exercises, check if we have sentences
  if ((exerciseType === 'fill' || exerciseType === 'order') && loadedSentences.length > 0) {
    const sentence = loadedSentences[Math.floor(Math.random() * loadedSentences.length)];
    if (exerciseType === 'fill') {
      const blankWord = sentence.blanks?.[0] || sentence.words[sentence.words.length - 1];
      const distractorWords = allLoadedWords
        .filter(w => w.pl !== blankWord)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(w => w.pl);
      currentExercise = sentenceFill.create(area, { sentence, blankWord, distractorWords }, (result) => handleAnswer(result, container, navigate, session));
      return;
    } else {
      currentExercise = sentenceOrder.create(area, { sentence }, (result) => handleAnswer(result, container, navigate, session));
      return;
    }
  }

  // Fallback: if sentence exercise requested but no sentences, use MCQ
  if (exerciseType === 'fill' || exerciseType === 'order') {
    exerciseType = 'mcq';
  }

  const mod = EXERCISE_MODULES[exerciseType];
  if (!mod) {
    // Fallback to MCQ
    currentExercise = vocabMcq.create(area, question, (result) => handleAnswer(result, container, navigate, session));
    return;
  }

  currentExercise = mod.create(area, question, (result) => handleAnswer(result, container, navigate, session));
}

function handleAnswer(result, container, navigate, session) {
  const answerResult = submitAnswer(result.correct, result.timeMs);
  if (!answerResult) return;

  // Tiger reaction
  if (result.correct) {
    if (answerResult.streak >= 5) {
      setMood('streak');
      toast.success('🔥 SUPER SERIE!');
    } else if (answerResult.streak >= 3) {
      setMood('streak');
    } else {
      setMood('correct');
    }
    if (answerResult.xp > 0) {
      toast.xp(answerResult.xp);
    }
  } else {
    setMood('wrong');
  }

  updateProgressDots(container, session);

  // Short delay before next question
  setTimeout(() => {
    if (answerResult.isLast) {
      const results = getSessionResults();
      navigate('results', results);
    } else {
      showNextExercise(container, navigate, session);
    }
  }, 200);
}
