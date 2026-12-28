import en from './locales/en.js';
import tr from './locales/tr.js';
import { storage } from './utils.js';

const STORAGE_KEY = 'lang';
const messages = { en, tr };
let current = 'tr';

export const t = (key) => messages[current][key] ?? key;

function setLanguage(language) {
  current = language;
  document.documentElement.lang = language;
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  }
}

/** First visit: follow the browser language. Later visits: remember the choice. */
export function initI18n() {
  const saved = storage.get(STORAGE_KEY);
  const browserLanguage = navigator.language?.startsWith('tr') ? 'tr' : 'en';
  setLanguage(saved in messages ? saved : browserLanguage);

  for (const button of document.querySelectorAll('[data-lang]')) {
    button.addEventListener('click', () => {
      setLanguage(button.dataset.lang);
      storage.set(STORAGE_KEY, button.dataset.lang);
    });
  }
}
