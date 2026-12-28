import { SPECIAL, pointOnLine, randomAngle, spread } from './helpers.js';

const HALF_WIDTH = 0.86;
const SINGLES = 0.64;
const SERVICE = 0.5;
const NET_HEIGHT = 0.24;
const BALL_RADIUS = 0.075;

/** The court is tilted towards the viewer: points further away (negative z) sit higher. */
const groundY = (z) => -0.12 - z * 0.52;

function createLines() {
  const lines = [];
  const add = (x1, z1, x2, z2) =>
    lines.push({
      from: [x1, groundY(z1), z1],
      to: [x2, groundY(z2), z2],
      length: Math.hypot(x2 - x1, z2 - z1),
    });

  add(-HALF_WIDTH, -1, HALF_WIDTH, -1);
  add(-HALF_WIDTH, 1, HALF_WIDTH, 1);
  for (const x of [-HALF_WIDTH, -SINGLES, SINGLES, HALF_WIDTH]) add(x, -1, x, 1);
  add(-SINGLES, -SERVICE, SINGLES, -SERVICE);
  add(-SINGLES, SERVICE, SINGLES, SERVICE);
  add(0, -SERVICE, 0, SERVICE);
  return lines;
}

/** The ball starts at the centre. The shader moves it along its flight path. */
function ballPoint() {
  const a = randomAngle();
  const b = Math.acos(2 * Math.random() - 1);
  return [
    Math.sin(b) * Math.cos(a) * BALL_RADIUS,
    Math.cos(b) * BALL_RADIUS - 0.1,
    Math.sin(b) * Math.sin(a) * BALL_RADIUS,
    SPECIAL + 1,
  ];
}

function netPoint(isTape) {
  const vertical = Math.random() < 0.5;
  let x = spread() * 0.96;
  let y = Math.random() * NET_HEIGHT;
  if (isTape) y = NET_HEIGHT;
  else if (vertical) x = Math.round(x / 0.06) * 0.06;
  else y = Math.round(y / 0.04) * 0.04;
  return [x, groundY(0) + y, 0, isTape ? 1 : 0.4];
}

export function createCourt() {
  const lines = createLines();
  const totalLength = lines.reduce((sum, line) => sum + line.length, 0);

  return (index) => {
    const part = index % 20;
    if (part < 2) return ballPoint();
    if (part < 7) return netPoint(part === 2);
    if (part < 9) {
      const z = spread();
      return [spread() * HALF_WIDTH, groundY(z), z, 0.16];
    }
    let distance = Math.random() * totalLength;
    const line = lines.find((l) => (distance -= l.length) < 0) ?? lines.at(-1);
    return [...pointOnLine(line.from, line.to, 0.012), 0.95];
  };
}
