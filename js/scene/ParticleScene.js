import { LAST_SCENE, PARTICLE_COUNT, RESTING_BPM, SCENES } from '../config.js';
import { clamp, hexToRgb, lerp, lerpColor } from '../utils.js';
import { createLayout, createShape } from './shapes/index.js';
import { fragmentShader, vertexShader } from './shaders.js';

const PALETTES = SCENES.map(({ palette }) => palette.map(hexToRgb));

const getPixelRatio = () => Math.min(2, window.devicePixelRatio || 1);

function createProgram(gl) {
  const program = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ];
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`Shader error: ${gl.getShaderInfoLog(shader)}`);
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
}

/** Draws the particles and morphs them between the shapes listed in SCENES. */
export class ParticleScene {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ reducedMotion: boolean, getProgress: () => number }} options
   *   getProgress returns the scroll position in scenes: 2.5 is half-way between scenes 2 and 3.
   */
  constructor(canvas, { reducedMotion, getProgress }) {
    this.canvas = canvas;
    this.reducedMotion = reducedMotion;
    this.getProgress = getProgress;
    this.frameListeners = [];

    this.position = 0; // eased version of getProgress()
    this.pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.easedPointer = { x: 0, y: 0 };
    this.click = { x: 0, y: 0, time: -Infinity };
    this.bpm = RESTING_BPM;
    this.pulse = 0;
    this.party = 0;
    this.partyUntil = 0;
    this.lastTime = 0;

    this.gl = canvas.getContext('webgl', { antialias: false });
    if (this.gl) this.setup();
  }

  get isSupported() {
    return this.gl !== null;
  }

  /** Index of the scene closest to the current scroll position. */
  get activeScene() {
    return Math.round(this.position);
  }

  setup() {
    const { gl } = this;
    this.count = window.innerWidth < 700 ? PARTICLE_COUNT.small : PARTICLE_COUNT.large;
    this.program = createProgram(gl);
    this.uniforms = {};
    gl.useProgram(this.program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    this.buffers = SCENES.map(() => gl.createBuffer());
    const seeds = new Float32Array(this.count * 4).map(() => Math.random());
    const seedBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    this.bindAttribute('aSeed', seedBuffer);
    this.resize();
  }

  /** Recomputes every shape. Call it when the viewport or the font changes. */
  resize() {
    if (!this.isSupported) return;
    const { gl, canvas } = this;
    canvas.width = window.innerWidth * getPixelRatio();
    canvas.height = window.innerHeight * getPixelRatio();
    gl.viewport(0, 0, canvas.width, canvas.height);

    this.layout = createLayout(window.innerWidth / window.innerHeight);
    SCENES.forEach(({ shape }, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[i]);
      gl.bufferData(gl.ARRAY_BUFFER, createShape(shape, this.layout, this.count), gl.STATIC_DRAW);
    });
  }

  start() {
    if (!this.isSupported) return;
    const loop = (now) => {
      this.render(now);
      requestAnimationFrame(loop);
    };
    loop(performance.now());
  }

  /** The listener runs once per frame with the current colours. */
  onFrame(listener) {
    this.frameListeners.push(listener);
  }

  setPointer(x, y) {
    this.pointer = { x, y };
  }

  shockwave(x, y) {
    this.click = { x, y, time: performance.now() };
  }

  startParty(duration) {
    this.partyUntil = performance.now() + duration;
  }

  /** Screen pixels to scene units. */
  toScene(x, y) {
    return {
      x: ((x / window.innerWidth) * 2 - 1) * this.layout.aspect,
      y: 1 - (y / window.innerHeight) * 2,
    };
  }

  getTime(now) {
    return this.reducedMotion ? 1 : now / 1000;
  }

  /** Where the tennis ball is now. Same formula as effect 3 in the vertex shader. */
  get ballPosition() {
    const time = this.getTime(performance.now());
    const { centerX, centerY, scale } = this.layout;
    const side = Math.abs(((time * 0.3) % 1) * 2 - 1) * 2 - 1;
    const height = 0.62 * (1 - side * side) + 0.02;
    const z = scale * side * 0.8;
    const perspective = 1.9 / (1.9 - z);
    return {
      x:
        centerX +
        (scale * 0.38 * Math.sin(time * 0.8) + this.easedPointer.x * z * 0.12) * perspective,
      y: centerY + scale * (height - side * 0.8 * 0.52 - 0.1) * perspective,
    };
  }

  bindAttribute(name, buffer) {
    const { gl } = this;
    const location = gl.getAttribLocation(this.program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 0, 0);
  }

  /** Accepts numbers and arrays of two or three numbers. */
  setUniform(name, value) {
    const { gl, uniforms } = this;
    uniforms[name] ??= gl.getUniformLocation(this.program, name);
    if (typeof value === 'number') gl.uniform1f(uniforms[name], value);
    else if (value.length === 2) gl.uniform2fv(uniforms[name], value);
    else gl.uniform3fv(uniforms[name], value);
  }

  /** Advances everything that changes from frame to frame. */
  update(time, now) {
    const target = this.getProgress();
    const isJump = Math.abs(target - this.position) > 1.4;
    this.position = this.reducedMotion || isJump ? target : lerp(this.position, target, 0.16);

    const { x, y } = this.pointer;
    this.easedPointer.x = lerp(this.easedPointer.x, (x / window.innerWidth) * 2 - 1, 0.1);
    this.easedPointer.y = lerp(this.easedPointer.y, 1 - (y / window.innerHeight) * 2, 0.1);

    const delta = clamp(time - this.lastTime, 0, 0.05);
    this.lastTime = time;
    this.bpm = Math.max(RESTING_BPM, this.bpm - delta * 9);
    this.pulse = (this.pulse + (delta * 0.3 * this.bpm) / RESTING_BPM) % 1;
    this.party = lerp(this.party, now < this.partyUntil ? 1 : 0, 0.08);
  }

  render(now) {
    const { gl, layout } = this;
    const time = this.getTime(now);
    this.update(time, now);

    const from = Math.min(LAST_SCENE - 1, Math.floor(this.position));
    const to = from + 1;
    const progress = this.position - from;
    const [fromBackground, fromLight, fromAccent] = PALETTES[from];
    const [toBackground, toLight, toAccent] = PALETTES[to];
    const colors = {
      background: lerpColor(fromBackground, toBackground, progress),
      light: lerpColor(fromLight, toLight, progress),
      accent: lerpColor(fromAccent, toAccent, progress),
    };

    this.bindAttribute('aFrom', this.buffers[from]);
    this.bindAttribute('aTo', this.buffers[to]);

    const click = this.toScene(this.click.x, this.click.y);
    const uniforms = {
      uProgress: progress,
      uTime: time,
      uAspect: layout.aspect,
      uPixelRatio: getPixelRatio(),
      uFromEffect: from,
      uToEffect: to,
      uScale: layout.scale,
      uCenter: [layout.centerX, layout.centerY],
      uMotion: this.reducedMotion ? 0 : 1,
      uPointer: [this.easedPointer.x, this.easedPointer.y],
      uClick: [click.x, click.y],
      uClickAge: Math.min(20, (now - this.click.time) / 1000),
      uPulse: this.pulse,
      uParty: this.party,
      uFromLight: fromLight,
      uFromAccent: fromAccent,
      uToLight: toLight,
      uToAccent: toAccent,
    };
    for (const [name, value] of Object.entries(uniforms)) this.setUniform(name, value);

    gl.clearColor(...colors.background, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, this.count);

    for (const listener of this.frameListeners) listener(colors);
  }
}
