export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const lerp = (from, to, amount) => from + (to - from) * amount;

export const lerpColor = (from, to, amount) => from.map((v, i) => lerp(v, to[i], amount));

export function smoothstep(edge0, edge1, value) {
  const x = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return x * x * (3 - 2 * x);
}

/** '#ff8800' -> [1, 0.53, 0] */
export const hexToRgb = (hex) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);

export const toCssColor = (rgb) => `rgb(${rgb.map((v) => Math.round(v * 255))})`;

/** localStorage can throw, for example when the browser blocks site data. */
export const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* the preference is simply not remembered */
    }
  },
};
