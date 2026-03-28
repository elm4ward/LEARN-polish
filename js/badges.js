// Badge / achievement system

import * as state from './state.js';

export function checkBadges(roundResults) {
  const badges = state.get('player.badges') || [];
  const newBadges = [];

  function award(id) {
    if (!badges.includes(id)) {
      badges.push(id);
      newBadges.push(id);
    }
  }

  // First round completed
  const history = state.get('sessionHistory') || [];
  award('erste_schritte');

  // Perfect round
  if (roundResults && roundResults.isPerfect) {
    award('perfektionist');
  }

  // Streak badges
  if (roundResults && roundResults.maxStreak >= 5) {
    award('flamme_5');
  }
  if (roundResults && roundResults.maxStreak >= 10) {
    award('flamme_10');
  }

  // Daily streak
  const dailyStreak = state.get('player.dailyStreak') || 0;
  if (dailyStreak >= 3) award('jeden_tag_3');
  if (dailyStreak >= 7) award('jeden_tag_7');

  // Mastered words
  const mastery = state.get('mastery') || {};
  const masteredCount = Object.values(mastery).filter(m => m.bucket >= 3).length;
  if (masteredCount >= 10) award('wortmeister_10');
  if (masteredCount >= 50) award('wortmeister_50');

  if (newBadges.length > 0) {
    state.set('player.badges', badges);
  }

  // Save session to history
  if (roundResults) {
    const today = new Date().toISOString().split('T')[0];
    const history = state.get('sessionHistory') || [];
    history.push({
      date: today,
      accuracy: roundResults.accuracy,
      xpEarned: roundResults.totalXp
    });
    // Keep last 50 sessions
    if (history.length > 50) history.splice(0, history.length - 50);
    state.set('sessionHistory', history);
  }

  return newBadges;
}
