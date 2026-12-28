/*
 * All movement happens on the GPU. Each particle knows its place in the current shape (aFrom)
 * and in the next one (aTo), and uProgress blends between the two while the page scrolls.
 */
export const vertexShader = /* glsl */ `
attribute vec4 aFrom;  // xyz: position, w: brightness
attribute vec4 aTo;
attribute vec4 aSeed;  // four random numbers per particle

uniform float uProgress;    // 0: current shape, 1: next shape
uniform float uTime;
uniform float uAspect;
uniform float uPixelRatio;
uniform float uFromEffect;  // scene index, see SCENES in config.js
uniform float uToEffect;
uniform float uScale;       // size of the shape
uniform vec2 uCenter;       // centre of the shape
uniform float uMotion;      // 0 when the visitor prefers reduced motion
uniform vec2 uPointer;      // -1..1
uniform vec2 uClick;
uniform float uClickAge;    // seconds since the last click
uniform float uPulse;       // phase of the heartbeat, 0..1
uniform float uParty;       // 0..1
uniform vec3 uFromLight, uFromAccent, uToLight, uToAccent;

varying vec4 vColor;

vec3 rotate(vec3 v, float yaw, float pitch) {
  float c = cos(yaw), s = sin(yaw);
  v.xz = vec2(v.x * c - v.z * s, v.x * s + v.z * c);
  c = cos(pitch);
  s = sin(pitch);
  v.yz = vec2(v.y * c - v.z * s, v.y * s + v.z * c);
  return v;
}

// Special particles carry a brightness above 1.5, see shapes/helpers.js.
bool takeSpecial(inout float brightness) {
  if (brightness <= 1.5) return false;
  brightness -= 1.5;
  return true;
}

// The movement that belongs to each scene.
vec4 animate(vec4 p, float effect) {
  vec3 v = p.xyz - vec3(uCenter, 0.);

  if (effect == 1.) {                 // code: gentle sway
    v = rotate(v, .35 * sin(uTime * .5) + uPointer.x * .3, 0.);
  } else if (effect == 2.) {          // QR: scan line
    float scan = v.y / uScale - 1.15 * sin(uTime * .9);
    p.w *= .75 + .9 * exp(-pow(scan * 7., 2.));
    v = rotate(v, .42 * sin(uTime * .45) + uPointer.x * .3, -.12);
  } else if (effect == 3.) {          // court: ball flight, mirrored in ParticleScene.ballPosition
    if (takeSpecial(p.w)) {
      float side = abs(fract(uTime * .3) * 2. - 1.) * 2. - 1.;
      float height = .62 * (1. - side * side) + .02;
      v += uScale * vec3(.38 * sin(uTime * .8), height - side * .8 * .52, side * .8);
    }
    v.x += uPointer.x * v.z * .12;
  } else if (effect == 4.) {          // robot: turn, sensor waves travel outwards
    if (takeSpecial(p.w)) {
      p.w *= .1 + pow(.5 + .5 * sin(length(v.xz) / uScale * 12. - uTime * 4.), 2.);
    }
    v = rotate(v, .55 + .55 * sin(uTime * .35) + uPointer.x * .4, .3);
    p.w *= .85 + .35 * v.z / uScale;
  } else if (effect == 5.) {          // ECG: bright pulse runs along the curve
    float behind = fract(uPulse - (v.x / uScale * .4 + .5));
    p.w *= .45 + 1.5 * exp(-behind * 4.5);
  } else if (effect == 6.) {          // graduation cap: slow spin
    v = rotate(v, uTime * .3 + uPointer.x * .4, .42);
    p.w *= .85 + .3 * v.z / uScale;
  } else if (effect == 7.) {          // wave
    v.y += .09 * sin(p.x * 2.6 + uTime) + .07 * sin(p.z * 4. + uTime * 1.3 + p.x);
  }

  if (effect > 0.) p.w *= .75;
  p.xyz = v + vec3(uCenter, 0.);
  return p;
}

// Full-width scenes (name, wave) use the screen centre as vanishing point, others their own.
vec2 project(vec4 p, float effect) {
  vec2 center = (effect == 0. || effect == 7.) ? vec2(0.) : uCenter;
  return center + (p.xy - center) * 1.9 / (1.9 - min(p.z, 1.4));
}

void main() {
  // Particles leave at slightly different times, and fly in a swirl half-way.
  float progress = smoothstep(aSeed.x * .4, .6 + aSeed.x * .4, uProgress);
  float swirl = sin(progress * 3.14159) * uMotion;
  vec3 direction = aSeed.yzw * 2. - 1.;

  vec4 from = animate(aFrom, uFromEffect);
  vec4 to = animate(aTo, uToEffect);
  vec2 pos = mix(project(from, uFromEffect), project(to, uToEffect), progress);
  float depth = mix(from.z, to.z, progress);

  float angle = swirl * .9;
  pos = vec2(pos.x * cos(angle) - pos.y * sin(angle), pos.x * sin(angle) + pos.y * cos(angle));
  pos += direction.xy * swirl * .5;
  pos += uMotion * .006 * sin(uTime * vec2(1.1, 1.4) + aSeed.yz * 40.);

  // The pointer pushes particles away.
  vec2 away = pos - vec2(uPointer.x * uAspect, uPointer.y);
  float distance = length(away);
  pos += away / (distance + .001) * .12 * exp(-distance * distance * 24.) * uMotion;

  // A click sends out a shock wave.
  vec2 fromClick = pos - uClick;
  float clickDistance = length(fromClick);
  float shock = exp(-pow((clickDistance - uClickAge * 1.5) * 6., 2.)) * exp(-uClickAge * 1.4);
  pos += fromClick / (clickDistance + .001) * shock * .16;

  gl_Position = vec4(pos.x / uAspect, pos.y, 0., 1.);
  gl_PointSize = uPixelRatio * 1.9 / (1.9 - min(depth, 1.2)) * (1.1 + aSeed.x * 1.4 + shock * 2.);

  vec3 color = mix(mix(uFromLight, uFromAccent, aSeed.y), mix(uToLight, uToAccent, aSeed.y), progress);
  vec3 rainbow = .62 + .38 * cos(6.283 * (pos.x * .35 + pos.y * .2 - uTime * .35 + vec3(0., .33, .67)));
  float alpha = clamp(mix(from.w, to.w, progress) + shock * .5, 0., 1.);
  vColor = vec4(mix(color, rainbow, uParty), alpha);
}
`;

export const fragmentShader = /* glsl */ `
precision mediump float;
varying vec4 vColor;

void main() {
  float distance = length(gl_PointCoord - .5);
  gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(.5, .2, distance));
}
`;
