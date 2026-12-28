import { SPECIAL, noise, pointOnBox, randomAngle, randomSign } from './helpers.js';

const WHEELS = [
  [-0.42, -0.4],
  [0.42, -0.4],
  [-0.42, 0.4],
  [0.42, 0.4],
];
const WHEEL_RADIUS = 0.24;
const SENSOR_WAVES = [0.95, 1.12, 1.29];

function wheelPoint([x, z]) {
  const angle = randomAngle();
  const part = Math.random();
  let radius;
  let theta = angle;
  if (part < 0.62)
    radius = WHEEL_RADIUS + noise() * 0.02; // tyre
  else if (part < 0.8)
    radius = 0.09; // hub
  else radius = Math.random() * WHEEL_RADIUS; // one of six spokes
  if (part >= 0.8) theta = (((Math.random() * 6) | 0) * Math.PI) / 3;
  return [
    x + Math.cos(theta) * radius,
    -0.3 + Math.sin(theta) * radius,
    z + (Math.random() - 0.5) * 0.13,
    part < 0.62 ? 0.95 : 0.55,
  ];
}

function ultrasonicEyePoint() {
  const angle = randomAngle();
  const side = randomSign();
  return [0.7, -0.04 + Math.sin(angle) * 0.075, side * 0.14 + Math.cos(angle) * 0.075, 1];
}

function sensorWavePoint(radius) {
  const angle = (Math.random() - 0.5) * 1.1;
  return [
    Math.cos(angle) * radius - 0.05,
    -0.04 + noise() * 0.02,
    Math.sin(angle) * radius,
    SPECIAL + 0.9,
  ];
}

export function createRobot() {
  return (index) => {
    const part = index % 30;
    if (part < 9) return pointOnBox([0, -0.06, 0], [0.68, 0.17, 0.32], 0.4); // chassis
    if (part < 18) return wheelPoint(WHEELS[index % 4]);
    if (part < 21) return pointOnBox([-0.12, 0.19, 0], [0.4, 0.08, 0.24], 0.3); // top deck
    if (part < 22) {
      return [0.42 + noise() * 0.012, 0.1 + Math.random() * 0.42, noise() * 0.012, 0.9]; // mast
    }
    if (part < 25) return pointOnBox([0.46, 0.6, 0], [0.1, 0.08, 0.15], 0.35); // camera
    if (part < 27) return ultrasonicEyePoint();
    return sensorWavePoint(SENSOR_WAVES[part - 27]);
  };
}
