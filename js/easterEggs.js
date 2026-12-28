// Spoilers ahead.
import { SCENES } from './config.js';
import { t } from './i18n.js';

const TENNIS = SCENES.findIndex(({ id }) => id === 'tenis');
const ECG = SCENES.findIndex(({ id }) => id === 'ecg');
const SCORES = ['egg.score15', 'egg.score30', 'egg.score40', 'egg.match'];
const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];
const MAX_BPM = 190;
const TOAST_DURATION = 2600;

const isInteractive = (target) => target.closest('a, button') !== null;
const isEmptySpot = (target) => target.matches('section, .pane, main, canvas, body, html');

function createToast() {
  const element = document.getElementById('toast');
  let timer;
  return (key) => {
    element.textContent = t(key);
    element.classList.add('visible');
    clearTimeout(timer);
    timer = setTimeout(() => element.classList.remove('visible'), TOAST_DURATION);
  };
}

/** Two claps switch the light, like my clap-controlled lamp. Here a clap is a click. */
function initClapLamp({ toast, getScene }) {
  const darkness = document.getElementById('darkness');
  const isDark = () => darkness.classList.contains('on');
  const toggle = (dark) => {
    darkness.classList.toggle('on', dark);
    toast(dark ? 'egg.lightsOff' : 'egg.lightsOn');
  };
  const moveTorch = ({ clientX, clientY }) => {
    darkness.style.setProperty('--x', `${clientX}px`);
    darkness.style.setProperty('--y', `${clientY}px`);
  };

  window.addEventListener('pointermove', moveTorch);
  window.addEventListener('pointerdown', moveTorch);
  window.addEventListener('dblclick', ({ target }) => {
    const usesClicks = [TENNIS, ECG].includes(getScene());
    if (!isEmptySpot(target) || (usesClicks && !isDark())) return;
    window.getSelection().removeAllRanges();
    toggle(!isDark());
  });
  window.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && isDark()) toggle(false);
  });
}

/** Hit the flying ball four times to win the match. */
function initTennis({ scene, toast, getScene }) {
  let points = 0;
  window.addEventListener('pointerdown', ({ target, clientX, clientY }) => {
    if (getScene() !== TENNIS || isInteractive(target)) return;
    const ball = scene.ballPosition;
    const pointer = scene.toScene(clientX, clientY);
    if (Math.hypot(pointer.x - ball.x, pointer.y - ball.y) > 0.17) return;

    toast(SCORES[points]);
    if (points === SCORES.length - 1) scene.startParty(3000);
    points = (points + 1) % SCORES.length;
  });
}

/** Every click in the ECG scene raises the heart rate. */
function initHeartRate({ scene, toast, getScene }) {
  const display = document.getElementById('bpm');
  let calmUntil = 0;

  window.addEventListener('pointerdown', ({ target }) => {
    if (getScene() !== ECG || isInteractive(target)) return;
    scene.bpm = Math.min(MAX_BPM, scene.bpm + 13);
    const now = performance.now();
    if (scene.bpm > 175 && now > calmUntil) {
      calmUntil = now + 9000;
      toast('egg.tea');
    }
  });
  scene.onFrame(() => {
    display.style.visibility = scene.bpm > 74 ? 'visible' : 'hidden';
    display.textContent = `${Math.round(scene.bpm)} bpm`;
  });
}

/** The Konami code, or five quick taps on the name in the menu. */
function initParty({ scene, toast }) {
  const start = () => {
    scene.startParty(9000);
    toast('egg.party');
  };

  let typed = [];
  window.addEventListener('keydown', ({ key }) => {
    typed = [...typed, key.length === 1 ? key.toLowerCase() : key].slice(-KONAMI.length);
    if (KONAMI.every((expected, i) => typed[i] === expected)) start();
  });

  let taps = [];
  document.querySelector('nav a').addEventListener('click', () => {
    const now = performance.now();
    taps = [...taps.filter((time) => now - time < 2500), now];
    if (taps.length >= 5) {
      taps = [];
      start();
    }
  });
}

function initTabTitle() {
  const title = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? t('egg.tabTitle') : title;
  });
}

function greetConsole() {
  console.log(
    '%cMerhaba meraklı! / Hello, curious one!',
    'font-size: 18px; font-weight: 700; color: #ff7a68',
  );
  console.log(
    'Boş bir yere iki kez alkışla (çift tıkla). / Clap twice (double-click) on an empty spot.',
  );
}

export function initEasterEggs({ scene, router }) {
  const context = {
    scene,
    toast: createToast(),
    getScene: () => (router.isProjectsPage ? -1 : scene.activeScene),
  };
  initClapLamp(context);
  initTabTitle();
  greetConsole();
  if (scene.isSupported) {
    initTennis(context);
    initHeartRate(context);
    initParty(context);
  }
}
