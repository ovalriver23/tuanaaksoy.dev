import { noise, pick } from './helpers.js';

const SIZE = 25;

/** One of the three large corner squares: a ring with a solid centre. */
function isFinder(x, y) {
  const distance = Math.max(Math.abs(x - 3), Math.abs(y - 3));
  return distance <= 1 || distance === 3;
}

/** Decorative QR pattern. It has the right anatomy, but it does not encode anything. */
function createModules() {
  const modules = [];
  let seed = 7; // fixed seed: the pattern is the same on every visit

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      seed = (seed * 16807) % 2147483647;
      const alignment = Math.max(Math.abs(x - 18), Math.abs(y - 18));
      let dark;
      if (x < 8 && y < 8) dark = x < 7 && y < 7 && isFinder(x, y);
      else if (x > 16 && y < 8) dark = x > 17 && y < 7 && isFinder(x - 18, y);
      else if (x < 8 && y > 16) dark = x < 7 && y > 17 && isFinder(x, y - 18);
      else if (alignment < 3) dark = alignment !== 1;
      else dark = seed % 100 < 48;
      if (dark) modules.push([x, y]);
    }
  }
  return modules;
}

export function createQr() {
  const modules = createModules();
  const unit = 1.9 / SIZE;
  const inside = () => (Math.random() - 0.5) * 0.86;

  return () => {
    const [x, y] = pick(modules);
    return [(x - 12 + inside()) * unit, (12 - y + inside()) * unit, noise() * 0.03, 0.72];
  };
}
