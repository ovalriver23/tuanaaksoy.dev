import { noise, pointOnLine, randomAngle, spread } from './helpers.js';

const BOARD_Y = 0.2;
const CORNERS = [
  [0.95, BOARD_Y, 0],
  [0, BOARD_Y, 0.95],
  [-0.95, BOARD_Y, 0],
  [0, BOARD_Y, -0.95],
];
const BUTTON = [0, 0.22, 0];
const TASSEL_TOP = [0.62, 0.22, 0.33];
const TASSEL_KNOT = [0.66, -0.24, 0.35];

function skullcapPoint() {
  const angle = randomAngle();
  const t = Math.random();
  const radius = 0.5 + 0.04 * t;
  return [
    Math.cos(angle) * radius,
    0.17 - t * 0.42,
    Math.sin(angle) * radius,
    t > 0.9 ? 1 : 0.55, // bright rim at the bottom
  ];
}

function tasselPoint() {
  const t = Math.random();
  const angle = randomAngle();
  const radius = (0.03 + 0.05 * t) * Math.sqrt(Math.random());
  return [
    TASSEL_KNOT[0] + Math.cos(angle) * radius,
    TASSEL_KNOT[1] - t * 0.26,
    TASSEL_KNOT[2] + Math.sin(angle) * radius,
    0.9,
  ];
}

export function createCap() {
  return (index) => {
    const part = index % 20;
    if (part < 7) {
      const a = spread();
      const b = spread();
      return [(a + b) * 0.475, BOARD_Y + noise() * 0.01, (a - b) * 0.475, 0.38];
    }
    if (part < 11) {
      const corner = index % 4;
      return [...pointOnLine(CORNERS[corner], CORNERS[(corner + 1) % 4], 0.012), 1];
    }
    if (part < 16) return skullcapPoint();
    if (part < 17) return [...pointOnLine(BUTTON, TASSEL_TOP, 0.01), 1];
    if (part < 18) return [...pointOnLine(TASSEL_TOP, TASSEL_KNOT, 0.01), 1];
    return tasselPoint();
  };
}
