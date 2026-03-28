// Session controller — manages a round of exercises

import { selectWordsForSession, pickExerciseType } from './adaptive.js';
import { calculateAnswerXp, calculateRoundXp, awardXp, updateDailyStreak, getStars } from './scoring.js';
import { updateMastery } from './adaptive.js';
import * as state from '../state.js';
import { shuffle, pickRandom } from '../utils.js';

let currentSession = null;

export function createSession(allWords, options = {}) {
  const count = options.count || 10;
  const topicId = options.topicId || 'mixed';
  const words = selectWordsForSession(allWords, count);

  // Build question queue
  const questions = words.map((word, i) => {
    const exerciseType = pickExerciseType(word.id, options.exerciseTypes || null);
    return buildQuestion(word, exerciseType, allWords);
  });

  currentSession = {
    topicId,
    questions,
    currentIndex: 0,
    answers: [],
    streak: 0,
    totalXp: 0,
    startTime: Date.now()
  };

  updateDailyStreak();
  return currentSession;
}

function buildQuestion(word, exerciseType, allWords) {
  const distractors = allWords
    .filter(w => w.id !== word.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  return {
    word,
    exerciseType,
    distractors,
    options: shuffle([word, ...distractors])
  };
}

export function getCurrentQuestion() {
  if (!currentSession) return null;
  if (currentSession.currentIndex >= currentSession.questions.length) return null;
  return currentSession.questions[currentSession.currentIndex];
}

export function submitAnswer(correct, timeMs = 0) {
  if (!currentSession) return null;

  const question = getCurrentQuestion();
  if (!question) return null;

  // Update mastery
  updateMastery(question.word.id, correct);

  // Calculate XP
  if (correct) {
    currentSession.streak++;
  } else {
    currentSession.streak = 0;
  }

  const xp = calculateAnswerXp(question.exerciseType, correct, currentSession.streak);
  if (xp > 0) {
    awardXp(xp);
    currentSession.totalXp += xp;
  }

  const answer = {
    wordId: question.word.id,
    exerciseType: question.exerciseType,
    correct,
    timeMs,
    xp,
    streak: currentSession.streak
  };

  currentSession.answers.push(answer);
  currentSession.currentIndex++;

  return {
    ...answer,
    isLast: currentSession.currentIndex >= currentSession.questions.length
  };
}

export function getSessionResults() {
  if (!currentSession) return null;

  const correctCount = currentSession.answers.filter(a => a.correct).length;
  const total = currentSession.answers.length;
  const accuracy = total > 0 ? correctCount / total : 0;
  const stars = getStars(accuracy);
  const isPerfect = accuracy === 1;

  // Award round completion bonus
  const roundXp = calculateRoundXp(currentSession.answers);
  const xpResult = awardXp(roundXp);

  return {
    correctCount,
    total,
    accuracy,
    stars,
    isPerfect,
    answerXp: currentSession.totalXp,
    roundXp,
    totalXp: currentSession.totalXp + roundXp,
    leveledUp: xpResult.leveledUp,
    newLevel: xpResult.newLevel,
    maxStreak: Math.max(...currentSession.answers.map(a => a.streak), 0),
    duration: Date.now() - currentSession.startTime
  };
}

export function getSession() {
  return currentSession;
}

export function getProgress() {
  if (!currentSession) return { current: 0, total: 0 };
  return {
    current: currentSession.currentIndex,
    total: currentSession.questions.length
  };
}
