/**
 * Every shape is a function that returns a sampler: (index) => [x, y, z, brightness].
 * A brightness above 1.5 marks a "special" particle that the shader animates on its own
 * (the tennis ball, the robot's sensor waves). The shader subtracts 1.5 again.
 */
export const SPECIAL = 1.5;

const { random, PI } = Math;

export const pick = (list) => list[(random() * list.length) | 0];
export const randomSign = () => (random() < 0.5 ? -1 : 1);
export const randomAngle = () => random() * 2 * PI;

/** Random value in [-1, 1]. */
export const spread = () => random() * 2 - 1;

/** Cheap bell-curve noise around 0, for soft edges. */
export const noise = () => (random() + random() + random() - 1.5) * 0.8;

/** Random point on the line between two 3D points. */
export function pointOnLine(from, to, jitter = 0.006) {
  const t = random();
  return from.map((v, axis) => v + (to[axis] - v) * t + noise() * jitter);
}

/** Random point on a box: `faceRatio` of the points fill its faces, the rest trace its edges. */
export function pointOnBox([x, y, z], [halfX, halfY, halfZ], faceRatio) {
  if (random() < faceRatio) {
    const face = (random() * 3) | 0;
    const p = [spread(), spread(), spread()];
    p[face] = randomSign();
    return [x + p[0] * halfX, y + p[1] * halfY, z + p[2] * halfZ, 0.3];
  }
  // Pick an edge direction in proportion to its length, so that all edges look equally dense.
  const r = random() * (halfX + halfY + halfZ);
  const axis = r < halfX ? 0 : r < halfX + halfY ? 1 : 2;
  const p = [randomSign(), randomSign(), randomSign()];
  p[axis] = spread();
  return [
    x + p[0] * halfX + noise() * 0.005,
    y + p[1] * halfY + noise() * 0.005,
    z + p[2] * halfZ + noise() * 0.005,
    0.95,
  ];
}
