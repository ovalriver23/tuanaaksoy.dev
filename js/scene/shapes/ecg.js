import { noise, spread } from './helpers.js';

const SAMPLES = 1500;
const GRID = 0.1;

/** The waves of one heartbeat: [position in the beat, width, height]. */
const WAVES = [
  [0.22, 0.035, 0.13], // P
  [0.37, 0.011, -0.16], // Q
  [0.4, 0.013, 1], // R
  [0.43, 0.012, -0.3], // S
  [0.64, 0.05, 0.25], // T
];

function heartbeat(x) {
  const phase = ((x % 1) + 1) % 1;
  return WAVES.reduce(
    (sum, [center, width, height]) => sum + height * Math.exp(-(((phase - center) / width) ** 2)),
    0,
  );
}

/** Samples the curve by arc length, so that the steep R wave is as dense as the flat parts. */
function createCurve(beats, halfWidth, amplitude) {
  const samples = [];
  let length = 0;
  let previous = heartbeat(0);
  for (let i = 1; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    const y = heartbeat(u * beats);
    length += Math.hypot((2 * halfWidth) / SAMPLES, (y - previous) * amplitude);
    samples.push({ length, u, y });
    previous = y;
  }
  return { samples, length };
}

/** First sample whose cumulative length reaches `target` (binary search). */
function findSample(samples, target) {
  let low = 0;
  let high = samples.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (samples[middle].length < target) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function createEcg({ wide, centerX, centerY, halfWidth, halfHeight }) {
  const amplitude = halfHeight * 1.05;
  const curve = createCurve(wide ? 2 : 1.6, halfWidth, amplitude);

  const gridPoint = () => {
    const vertical = Math.random() < 0.5;
    let x = spread() * halfWidth;
    let y = spread() * halfHeight;
    if (vertical) x = Math.round(x / GRID) * GRID;
    else y = Math.round(y / GRID) * GRID;
    return [centerX + x, centerY + y, -0.1, 0.18];
  };

  return (index) => {
    if (index % 5 === 0) return gridPoint();

    const i = findSample(curve.samples, Math.random() * curve.length);
    const to = curve.samples[i];
    const from = curve.samples[Math.max(0, i - 1)];
    const t = Math.random();
    const u = from.u + (to.u - from.u) * t;
    const y = from.y + (to.y - from.y) * t;
    return [
      centerX + (u * 2 - 1) * halfWidth + noise() * 0.012,
      centerY - amplitude * 0.35 + y * amplitude + noise() * 0.014,
      noise() * 0.04,
      1,
    ];
  };
}
