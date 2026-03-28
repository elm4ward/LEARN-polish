// Adaptive difficulty engine — bucket-based spaced repetition

import * as state from '../state.js';
import { shuffle } from '../utils.js';

export function updateMastery(wordId, correct) {
  const m = state.getMastery(wordId);
  const now = Date.now();

  if (correct) {
    m.correct++;
    m.streak++;
    // Promote bucket
    if (m.bucket === 0) {
      m.bucket = 1;
    } else if (m.bucket === 1 && m.correct >= 3 && m.streak >= 2) {
      m.bucket = 2;
    } else if (m.bucket === 2 && m.correct >= 8 && m.streak >= 4) {
      m.bucket = 3;
    }
  } else {
    m.incorrect++;
    m.streak = 0;
    // Demote bucket (min 1 if ever seen)
    if (m.bucket > 1) {
      m.bucket--;
    } else if (m.bucket === 0) {
      m.bucket = 1; // now seen
    }
  }

  m.lastSeen = now;
  state.setMastery(wordId, m);
  return m;
}

export function selectWordsForSession(allWords, count = 10) {
  const now = Date.now();
  const buckets = { 0: [], 1: [], 2: [], 3: [] };

  for (const word of allWords) {
    const m = state.getMastery(word.id);
    buckets[m.bucket].push({ word, mastery: m });
  }

  // Sort within each bucket: least recently seen first
  for (const b of Object.values(buckets)) {
    b.sort((a, bm) => a.mastery.lastSeen - bm.mastery.lastSeen);
  }

  const selected = [];
  const target = { 1: 0.4, 2: 0.3, 0: 0.2, 3: 0.1 };
  const maxNew = 3;
  let newCount = 0;

  // Fill by priority
  for (const [bucket, ratio] of Object.entries(target)) {
    const b = parseInt(bucket);
    const want = Math.ceil(count * ratio);
    const available = buckets[b];

    for (let i = 0; i < available.length && selected.length < count; i++) {
      if (selected.length >= count) break;
      if (b === 0 && newCount >= maxNew) continue;
      if (selected.find(s => s.word.id === available[i].word.id)) continue;

      selected.push(available[i]);
      if (b === 0) newCount++;
      if (selected.filter(s => state.getMastery(s.word.id).bucket === b).length >= want) break;
    }
  }

  // Fill remaining slots from any bucket
  if (selected.length < count) {
    for (const word of allWords) {
      if (selected.length >= count) break;
      if (!selected.find(s => s.word.id === word.id)) {
        selected.push({ word, mastery: state.getMastery(word.id) });
      }
    }
  }

  return shuffle(selected.map(s => s.word)).slice(0, count);
}

export function exerciseTypeForBucket(bucket) {
  if (bucket <= 1) {
    // Easy recognition tasks
    return ['mcq', 'match', 'listenPick'];
  } else if (bucket === 2) {
    // Medium tasks
    return ['mcq', 'fill', 'order', 'listenPick', 'match'];
  } else {
    // Hard recall tasks
    return ['type', 'listenSpell', 'fill', 'order'];
  }
}

export function pickExerciseType(wordId, available = null) {
  const m = state.getMastery(wordId);
  const types = available || exerciseTypeForBucket(m.bucket);
  return types[Math.floor(Math.random() * types.length)];
}
