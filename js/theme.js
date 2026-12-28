import { lerpColor, toCssColor } from './utils.js';

const WHITE = [1, 1, 1];

/** Keeps the CSS colour tokens in step with the particle scene. */
export function applyTheme({ background, light, accent }) {
  const tokens = {
    '--bg': background,
    '--ink': lerpColor(light, WHITE, 0.4),
    '--soft': lerpColor(background, light, 0.8),
    '--hot': accent,
    '--line': lerpColor(background, accent, 0.38),
  };
  for (const [name, color] of Object.entries(tokens)) {
    document.documentElement.style.setProperty(name, toCssColor(color));
  }
}
