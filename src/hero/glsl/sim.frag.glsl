// Height-field water: one step of the discrete wave equation (ping-pong).
// r = height, g = vertical velocity. Edges absorb so rings never bounce back.
precision highp float;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform float uDamp;
varying vec2 vUv;

void main() {
  vec4 s = texture2D(uState, vUv);
  float l = texture2D(uState, vUv - vec2(uTexel.x, 0.0)).r;
  float r = texture2D(uState, vUv + vec2(uTexel.x, 0.0)).r;
  float d = texture2D(uState, vUv - vec2(0.0, uTexel.y)).r;
  float u = texture2D(uState, vUv + vec2(0.0, uTexel.y)).r;
  float avg = (l + r + d + u) * 0.25;
  s.g += (avg - s.r) * 2.0;
  s.g *= uDamp;
  s.r += s.g;
  s.r *= 0.9995;
  // absorbing border (8% of the domain)
  vec2 e = min(vUv, 1.0 - vUv);
  float edge = smoothstep(0.0, 0.08, min(e.x, e.y));
  s.rg *= mix(0.9, 1.0, edge);
  gl_FragColor = s;
}
