// Scoring, XP, levels, streaks

import * as state from '../state.js';

const XP_TABLE = {
  mcq: 10,
  match: 10,
  type: 20,
  fill: 15,
  order: 15,
  listenPick: 10,
  listenSpell: 20,
  firstTry: 5,
  roundComplete: 25,
  perfectRound: 50
};

export function xpForLevel(level) {
  if (level <= 1) return 0;
  let total = 0;
  for (let l = 2; l <= level; l++) {
    total += l * 100 + (l - 1) * 50;
  }
  return total;
}

export function levelFromXp(xp) {
  let level = 1;
  let needed = 0;
  while (true) {
    const next = (level + 1) * 100 + level * 50;
    if (needed + next > xp) break;
    needed += next;
    level++;
  }
  return level;
}

export function xpProgress(xp) {
  const level = levelFromXp(xp);
  const currentLevelXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const range = nextLevelXp - currentLevelXp;
  const progress = xp - currentLevelXp;
  return { level, progress, needed: range, percent: range > 0 ? (progress / range) * 100 : 0 };
}

export function calculateAnswerXp(exerciseType, correct, sessionStreak) {
  if (!correct) return 0;
  let xp = XP_TABLE[exerciseType] || 10;
  if (sessionStreak > 0 && sessionStreak >= 3) {
    xp += sessionStreak * 2;
  }
  return xp;
}

export function calculateRoundXp(answers) {
  let total = 0;
  const allCorrect = answers.every(a => a.correct);
  total += XP_TABLE.roundComplete;
  if (allCorrect) {
    total += XP_TABLE.perfectRound;
  }
  return total;
}

export function awardXp(amount) {
  const oldXp = state.get('player.xp') || 0;
  const newXp = oldXp + amount;
  const oldLevel = levelFromXp(oldXp);
  const newLevel = levelFromXp(newXp);

  state.set('player.xp', newXp);
  state.set('player.level', newLevel);

  return {
    oldXp,
    newXp,
    amount,
    leveledUp: newLevel > oldLevel,
    oldLevel,
    newLevel
  };
}

export function updateDailyStreak() {
  const today = new Date().toISOString().split('T')[0];
  const lastPlayed = state.get('player.lastPlayedDate');
  const currentStreak = state.get('player.dailyStreak') || 0;

  if (lastPlayed === today) {
    return currentStreak; // already played today
  }

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  let newStreak;
  if (lastPlayed === yesterday) {
    newStreak = currentStreak + 1;
  } else {
    newStreak = 1; // streak broken or first time
  }

  state.set('player.dailyStreak', newStreak);
  state.set('player.lastPlayedDate', today);
  return newStreak;
}

export function getStars(accuracy) {
  if (accuracy >= 0.9) return 3;
  if (accuracy >= 0.7) return 2;
  return 1;
}
