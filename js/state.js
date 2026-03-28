// State manager with localStorage persistence and pub/sub

const STORAGE_KEY = 'learnPolish_v1';

const defaultState = {
  version: 1,
  player: {
    xp: 0,
    level: 1,
    dailyStreak: 0,
    lastPlayedDate: null,
    badges: [],
    settings: { soundOn: true, ttsRate: 1.0 }
  },
  mastery: {},
  sessionHistory: []
};

let state = null;
const subscribers = new Map();

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
}

function setNestedValue(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  const target = keys.reduce((o, k) => {
    if (o[k] === undefined) o[k] = {};
    return o[k];
  }, obj);
  target[last] = value;
}

function load() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...deepClone(defaultState), ...parsed };
      // Ensure nested defaults exist
      state.player = { ...deepClone(defaultState.player), ...parsed.player };
      state.player.settings = { ...deepClone(defaultState.player.settings), ...(parsed.player?.settings || {}) };
    } else {
      state = deepClone(defaultState);
    }
  } catch {
    state = deepClone(defaultState);
  }
}

let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Failed to save state:', e);
    }
  }, 100);
}

function notifySubscribers(path) {
  subscribers.forEach((callback, pattern) => {
    if (path.startsWith(pattern) || pattern.startsWith(path) || pattern === '*') {
      callback(get(pattern === '*' ? '' : pattern));
    }
  });
}

export function get(path) {
  if (!state) load();
  if (!path) return deepClone(state);
  return deepClone(getNestedValue(state, path));
}

export function set(path, value) {
  if (!state) load();
  setNestedValue(state, path, value);
  scheduleSave();
  notifySubscribers(path);
}

export function update(path, fn) {
  const current = get(path);
  set(path, fn(current));
}

export function subscribe(pattern, callback) {
  subscribers.set(pattern, callback);
  return () => subscribers.delete(pattern);
}

export function getMastery(wordId) {
  if (!state) load();
  return state.mastery[wordId] || {
    wordId,
    correct: 0,
    incorrect: 0,
    streak: 0,
    bucket: 0,
    lastSeen: 0
  };
}

export function setMastery(wordId, data) {
  if (!state) load();
  state.mastery[wordId] = data;
  scheduleSave();
  notifySubscribers('mastery');
}

export function reset() {
  state = deepClone(defaultState);
  localStorage.removeItem(STORAGE_KEY);
  notifySubscribers('*');
}

// Initialize
load();
