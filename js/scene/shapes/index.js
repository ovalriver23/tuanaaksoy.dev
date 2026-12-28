import { WIDE_ASPECT } from '../../config.js';
import { createCap } from './cap.js';
import { createCourt } from './court.js';
import { createEcg } from './ecg.js';
import { createQr } from './qr.js';
import { createRobot } from './robot.js';
import { createText } from './text.js';
import { createWave } from './wave.js';

/**
 * Where shapes go, in scene units: y runs from -1 to 1 and x from -aspect to aspect.
 * Wide screens place the shape on the right, tall screens place it at the top.
 */
export function createLayout(aspect) {
  const wide = aspect >= WIDE_ASPECT;
  const layout = {
    aspect,
    wide,
    centerX: wide ? aspect * 0.47 : 0,
    centerY: wide ? -0.03 : 0.4,
    halfWidth: aspect * (wide ? 0.44 : 0.86),
    halfHeight: wide ? 0.66 : 0.4,
  };
  layout.scale = Math.min(layout.halfWidth, layout.halfHeight) * (wide ? 1 : 1.08);
  return layout;
}

/** Moves a shape modelled around the origin, about 2 units wide, to its place on screen. */
function place(sample, { centerX, centerY, scale }) {
  return (index) => {
    const [x, y, z, brightness] = sample(index);
    return [centerX + x * scale, centerY + y * scale, z * scale, brightness];
  };
}

function createName({ aspect, wide }) {
  const sample = createText(wide ? ['TUANA', 'MELISA AKSOY'] : ['TUANA', 'MELISA', 'AKSOY'], {
    centerX: 0,
    centerY: wide ? 0.15 : 0.2,
    halfWidth: aspect * 0.92,
    halfHeight: wide ? 0.6 : 0.54,
    maxStretch: wide ? 1.35 : 1.8,
  });
  return () => {
    const point = sample();
    point[2] = 0; // no depth, so that the name stays crisp
    return point;
  };
}

function createCode({ wide, centerX, centerY, halfWidth, halfHeight }) {
  return createText(['</>'], {
    centerX,
    centerY: wide ? centerY : 0.58,
    halfWidth: Math.min(halfWidth, halfHeight * 1.35) * (wide ? 1 : 0.55),
    halfHeight: halfHeight * (wide ? 0.75 : 0.5),
    maxStretch: 1.3,
  });
}

const SHAPES = {
  name: createName,
  code: createCode,
  qr: (layout) => place(createQr(), layout),
  court: (layout) => place(createCourt(), layout),
  robot: (layout) => place(createRobot(), layout),
  ecg: createEcg,
  cap: (layout) => place(createCap(), layout),
  wave: createWave,
};

/** Returns the particles of one shape as a flat [x, y, z, brightness, ...] array. */
export function createShape(name, layout, count) {
  const sample = SHAPES[name](layout);
  const points = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) points.set(sample(i), i * 4);
  return points;
}
