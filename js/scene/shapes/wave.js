import { spread } from './helpers.js';

/** A flat sheet of particles that runs past both screen edges. The shader makes it move. */
export function createWave({ aspect }) {
  return () => {
    const z = Math.random() * 2.2 - 1.6;
    return [spread() * aspect * 2, 0.3 - z * 0.34, z, 0.4 + 0.25 * (z + 1.6)];
  };
}
