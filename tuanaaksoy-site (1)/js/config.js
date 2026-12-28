/**
 * One entry per section on the home page, in scroll order.
 * The array index is also the effect number used in the vertex shader.
 * palette: [background, light particle, accent particle]
 */
export const SCENES = [
  { id: 'ana', shape: 'name', palette: ['#2b0a14', '#ffe3d3', '#ff7a68'] },
  { id: 'deneyim', shape: 'code', palette: ['#0d1f42', '#e3ebff', '#7da6ff'] },
  { id: 'easyorder', shape: 'qr', palette: ['#4a1d08', '#fff0da', '#ffa04f'] },
  { id: 'tenis', shape: 'court', palette: ['#06332c', '#f4ffd9', '#c3e84a'] },
  { id: 'robot', shape: 'robot', palette: ['#35290a', '#fff5cf', '#ffcb3d'] },
  { id: 'ecg', shape: 'ecg', palette: ['#4a0614', '#ffe9e0', '#ff4a5c'] },
  { id: 'egitim', shape: 'cap', palette: ['#231648', '#ece6ff', '#ab97ff'] },
  { id: 'iletisim', shape: 'wave', palette: ['#2b0a14', '#ffe3d3', '#ff7a68'] },
];

export const LAST_SCENE = SCENES.length - 1;

export const PARTICLE_COUNT = { small: 22000, large: 46000 };

/** Viewports narrower than this ratio put the shape above the text. Matches the CSS breakpoint. */
export const WIDE_ASPECT = 1.05;

export const RESTING_BPM = 72;
