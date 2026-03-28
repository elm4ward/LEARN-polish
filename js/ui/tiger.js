// Tiger mascot — comic-style SVG with mood-based animations and color changes

let container = null;
let currentMood = 'idle';
let moodTimeout = null;
let thinkingTimeout = null;

const TIGER_SVG = `
<svg viewBox="0 0 200 200" class="tiger-svg" xmlns="http://www.w3.org/2000/svg">
  <!-- Tiger Body -->
  <g class="tiger-body">
    <!-- Tail -->
    <path class="tiger-tail" d="M40 140 Q20 120 25 100 Q30 80 45 90"
      fill="none" stroke="var(--tiger-body)" stroke-width="8" stroke-linecap="round"/>
    <path d="M28 105 Q32 95 40 98" fill="none" stroke="var(--tiger-stripe)" stroke-width="3" stroke-linecap="round"/>

    <!-- Body -->
    <ellipse cx="100" cy="140" rx="50" ry="40" fill="var(--tiger-body)"/>
    <!-- Belly -->
    <ellipse cx="100" cy="145" rx="32" ry="28" fill="#FFF8E1"/>
    <!-- Body stripes -->
    <path d="M65 125 Q60 130 65 135" fill="none" stroke="var(--tiger-stripe)" stroke-width="3" stroke-linecap="round"/>
    <path d="M135 125 Q140 130 135 135" fill="none" stroke="var(--tiger-stripe)" stroke-width="3" stroke-linecap="round"/>
    <path d="M60 140 Q55 145 60 150" fill="none" stroke="var(--tiger-stripe)" stroke-width="3" stroke-linecap="round"/>
    <path d="M140 140 Q145 145 140 150" fill="none" stroke="var(--tiger-stripe)" stroke-width="3" stroke-linecap="round"/>

    <!-- Left Arm -->
    <g class="tiger-left-arm">
      <path d="M60 135 Q45 155 55 170" fill="var(--tiger-body)" stroke="var(--tiger-body)" stroke-width="2"/>
      <circle cx="55" cy="170" r="8" fill="var(--tiger-body)"/>
      <ellipse cx="55" cy="172" rx="6" ry="4" fill="#FFCC80"/>
    </g>

    <!-- Right Arm -->
    <g class="tiger-right-arm">
      <path d="M140 135 Q155 155 145 170" fill="var(--tiger-body)" stroke="var(--tiger-body)" stroke-width="2"/>
      <circle cx="145" cy="170" r="8" fill="var(--tiger-body)"/>
      <ellipse cx="145" cy="172" rx="6" ry="4" fill="#FFCC80"/>
    </g>

    <!-- Feet -->
    <ellipse cx="80" cy="178" rx="14" ry="8" fill="var(--tiger-body)"/>
    <ellipse cx="120" cy="178" rx="14" ry="8" fill="var(--tiger-body)"/>
    <ellipse cx="80" cy="180" rx="10" ry="5" fill="#FFCC80"/>
    <ellipse cx="120" cy="180" rx="10" ry="5" fill="#FFCC80"/>

    <!-- Head -->
    <g class="tiger-head">
      <!-- Ears -->
      <ellipse cx="68" cy="52" rx="16" ry="18" fill="var(--tiger-body)" transform="rotate(-15 68 52)"/>
      <ellipse cx="68" cy="52" rx="10" ry="12" fill="#FFCC80" transform="rotate(-15 68 52)"/>
      <ellipse cx="132" cy="52" rx="16" ry="18" fill="var(--tiger-body)" transform="rotate(15 132 52)"/>
      <ellipse cx="132" cy="52" rx="10" ry="12" fill="#FFCC80" transform="rotate(15 132 52)"/>

      <!-- Head shape -->
      <ellipse cx="100" cy="80" rx="42" ry="38" fill="var(--tiger-body)"/>

      <!-- Head stripes -->
      <path d="M80 48 L85 58" fill="none" stroke="var(--tiger-stripe)" stroke-width="3" stroke-linecap="round"/>
      <path d="M100 44 L100 55" fill="none" stroke="var(--tiger-stripe)" stroke-width="3" stroke-linecap="round"/>
      <path d="M120 48 L115 58" fill="none" stroke="var(--tiger-stripe)" stroke-width="3" stroke-linecap="round"/>

      <!-- White face patches -->
      <ellipse cx="85" cy="82" rx="18" ry="15" fill="#FFF8E1"/>
      <ellipse cx="115" cy="82" rx="18" ry="15" fill="#FFF8E1"/>

      <!-- Cheeks -->
      <ellipse cx="70" cy="90" rx="8" ry="5" fill="#FFCC80" opacity="0.6"/>
      <ellipse cx="130" cy="90" rx="8" ry="5" fill="#FFCC80" opacity="0.6"/>

      <!-- Eyes -->
      <g class="tiger-eyes">
        <ellipse class="tiger-eye-white" cx="85" cy="78" rx="10" ry="11" fill="white"/>
        <ellipse class="tiger-eye-white" cx="115" cy="78" rx="10" ry="11" fill="white"/>
        <circle class="tiger-pupil-l" cx="87" cy="79" r="6" fill="#3E2723"/>
        <circle class="tiger-pupil-r" cx="117" cy="79" r="6" fill="#3E2723"/>
        <circle class="tiger-glint-l" cx="89" cy="76" r="2.5" fill="white"/>
        <circle class="tiger-glint-r" cx="119" cy="76" r="2.5" fill="white"/>
      </g>

      <!-- Nose -->
      <path d="M95 89 L100 94 L105 89 Z" fill="#E91E63"/>

      <!-- Mouth -->
      <g class="tiger-mouth">
        <path class="tiger-mouth-default" d="M93 97 Q100 103 107 97" fill="none" stroke="#5D4037" stroke-width="2.5" stroke-linecap="round"/>
      </g>

      <!-- Whiskers -->
      <line x1="60" y1="88" x2="78" y2="90" stroke="#5D4037" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="58" y1="94" x2="78" y2="94" stroke="#5D4037" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="122" y1="90" x2="140" y2="88" stroke="#5D4037" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="122" y1="94" x2="142" y2="94" stroke="#5D4037" stroke-width="1.5" stroke-linecap="round"/>
    </g>

    <!-- Accessories (hidden by default, shown per mood) -->
    <g class="tiger-sunglasses" style="display:none">
      <rect x="72" y="72" width="22" height="14" rx="3" fill="#212121" opacity="0.9"/>
      <rect x="106" y="72" width="22" height="14" rx="3" fill="#212121" opacity="0.9"/>
      <line x1="94" y1="79" x2="106" y2="79" stroke="#212121" stroke-width="2.5"/>
      <line x1="72" y1="79" x2="62" y2="75" stroke="#212121" stroke-width="2.5"/>
      <line x1="128" y1="79" x2="138" y2="75" stroke="#212121" stroke-width="2.5"/>
    </g>

    <g class="tiger-crown" style="display:none">
      <path d="M72 48 L78 30 L90 42 L100 25 L110 42 L122 30 L128 48 Z" fill="#FFD700" stroke="#FFA000" stroke-width="2"/>
      <circle cx="78" cy="33" r="3" fill="#E91E63"/>
      <circle cx="100" cy="28" r="3" fill="#2196F3"/>
      <circle cx="122" cy="33" r="3" fill="#4CAF50"/>
    </g>
  </g>

  <!-- Speech bubble (optional) -->
  <g class="tiger-speech" style="display:none">
    <rect x="130" y="30" width="65" height="35" rx="10" fill="white" stroke="#E0E0E0" stroke-width="2"/>
    <polygon points="130,50 120,60 135,55" fill="white" stroke="#E0E0E0" stroke-width="2"/>
    <polygon points="131,50 122,58 135,54" fill="white"/>
    <text x="162" y="52" text-anchor="middle" font-size="14" font-weight="700" fill="#333" class="tiger-speech-text">Super!</text>
  </g>
</svg>
`;

const SPEECH_MESSAGES = {
  correct: ['Super!', 'Świetnie!', 'Brawo!', 'Toll!', 'Dobrze!', 'Klasse!', 'Tak!', 'Genau!'],
  wrong: ['Hmm...', 'Nochmal!', 'Spróbuj!', 'Fast!', 'Schade!', 'Kopf hoch!'],
  streak: ['WOW!', 'FEUER!', 'Mega!', 'Irre!', 'Rakete!'],
  levelup: ['LEVEL UP!', 'Nowy level!'],
  perfect: ['PERFEKT!', 'Idealnie!', '100%!']
};

function pickSpeech(mood) {
  const msgs = SPEECH_MESSAGES[mood];
  if (!msgs) return null;
  return msgs[Math.floor(Math.random() * msgs.length)];
}

export function init() {
  container = document.getElementById('tiger-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'tiger-container';
    document.body.appendChild(container);
  }
  container.innerHTML = TIGER_SVG;
  setMood('idle');
}

export function setMood(mood, duration = null) {
  if (!container) init();

  clearTimeout(moodTimeout);
  clearTimeout(thinkingTimeout);
  currentMood = mood;

  // Remove all mood classes
  container.className = 'tiger-mood-' + mood;

  // Handle accessories
  const sunglasses = container.querySelector('.tiger-sunglasses');
  const crown = container.querySelector('.tiger-crown');
  const speech = container.querySelector('.tiger-speech');
  const speechText = container.querySelector('.tiger-speech-text');
  const mouth = container.querySelector('.tiger-mouth-default');

  if (sunglasses) sunglasses.style.display = 'none';
  if (crown) crown.style.display = 'none';
  if (speech) speech.style.display = 'none';

  // Mouth shape
  if (mouth) {
    switch (mood) {
      case 'correct':
      case 'streak':
      case 'perfect':
      case 'levelup':
        mouth.setAttribute('d', 'M90 96 Q100 108 110 96'); // big smile
        break;
      case 'wrong':
        mouth.setAttribute('d', 'M93 100 Q100 95 107 100'); // slight frown
        break;
      default:
        mouth.setAttribute('d', 'M93 97 Q100 103 107 97'); // default smile
    }
  }

  // Accessories per mood
  if (mood === 'streak' && sunglasses) {
    sunglasses.style.display = 'block';
  }
  if (mood === 'perfect' && crown) {
    crown.style.display = 'block';
  }
  if (mood === 'levelup' && crown) {
    crown.style.display = 'block';
  }

  // Speech bubble
  const msg = pickSpeech(mood);
  if (msg && speech && speechText) {
    speechText.textContent = msg;
    speech.style.display = 'block';
  }

  // Auto-return to idle after duration
  const autoDuration = duration || {
    correct: 1200,
    wrong: 1500,
    streak: 2000,
    levelup: 3000,
    perfect: 3000,
    thinking: null,
    idle: null
  }[mood];

  if (autoDuration) {
    moodTimeout = setTimeout(() => {
      setMood('idle');
    }, autoDuration);
  }

  // If idle for too long, show thinking
  if (mood === 'idle') {
    thinkingTimeout = setTimeout(() => {
      setMood('thinking', 3000);
    }, 8000);
  }
}

export function getMood() {
  return currentMood;
}

export function setPosition(mode) {
  if (!container) return;
  if (mode === 'game') {
    container.classList.add('tiger-game');
  } else {
    container.classList.remove('tiger-game');
  }
}

export function hide() {
  if (container) container.style.display = 'none';
}

export function show() {
  if (container) container.style.display = 'block';
}
