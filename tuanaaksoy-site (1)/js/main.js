import { initEasterEggs } from './easterEggs.js';
import { initI18n } from './i18n.js';
import { createRouter } from './router.js';
import { ParticleScene } from './scene/ParticleScene.js';
import { applyTheme } from './theme.js';

const RESIZE_DELAY = 120;
/** Mobile browsers change the height when the address bar hides. That needs no rebuild. */
const ADDRESS_BAR_HEIGHT = 90;

function initPointer(scene) {
  window.addEventListener('pointermove', ({ clientX, clientY }) => {
    scene.setPointer(clientX, clientY);
  });
  window.addEventListener('pointerdown', ({ target, clientX, clientY }) => {
    if (!target.closest('a, button')) scene.shockwave(clientX, clientY);
  });
}

function initResize(scene) {
  let width = window.innerWidth;
  let height = window.innerHeight;
  let timer;
  window.addEventListener('resize', () => {
    const heightChange = Math.abs(window.innerHeight - height);
    if (window.innerWidth === width && heightChange < ADDRESS_BAR_HEIGHT) return;
    width = window.innerWidth;
    height = window.innerHeight;
    clearTimeout(timer);
    timer = setTimeout(() => scene.resize(), RESIZE_DELAY);
  });
}

initI18n();
const router = createRouter();
const scene = new ParticleScene(document.getElementById('gl'), {
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  getProgress: () => router.getProgress(),
});

if (scene.isSupported) {
  scene.onFrame(applyTheme);
  initPointer(scene);
  initResize(scene);
  // The name is drawn from the font's pixels, so redo it once the web font has arrived.
  document.fonts.load('800 100px Anybody').then(
    () => scene.resize(),
    () => {},
  );
} else {
  document.getElementById('name').classList.remove('visually-hidden');
}

initEasterEggs({ scene, router });
scene.start();
