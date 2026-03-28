// Main app entry point — hash-based router

import { init as initTiger, setPosition, show as showTiger } from './ui/tiger.js';
import { init as initSpeech } from './ui/speech.js';
import * as homeScreen from './screens/home.js';
import * as gameScreen from './screens/game.js';
import * as resultsScreen from './screens/results.js';
import * as topicsScreen from './screens/mode-select.js';
import * as profileScreen from './screens/profile.js';
import { checkBadges } from './badges.js';

const appContainer = document.getElementById('app');
let currentParams = null;

function navigate(screen, params = null) {
  currentParams = params;
  location.hash = '#' + screen;
}

async function route() {
  const hash = location.hash.slice(1) || 'home';
  appContainer.innerHTML = '';
  showTiger();

  switch (hash) {
    case 'home':
      setPosition('home');
      homeScreen.render(appContainer, navigate);
      break;
    case 'game':
      await gameScreen.render(appContainer, navigate, currentParams || {});
      break;
    case 'results':
      checkBadges(currentParams);
      await resultsScreen.render(appContainer, navigate, currentParams);
      break;
    case 'topics':
      setPosition('home');
      topicsScreen.render(appContainer, navigate);
      break;
    case 'profile':
      setPosition('home');
      profileScreen.render(appContainer, navigate);
      break;
    default:
      setPosition('home');
      homeScreen.render(appContainer, navigate);
  }
}

// Initialize
initSpeech();
initTiger();
window.addEventListener('hashchange', route);
route();
