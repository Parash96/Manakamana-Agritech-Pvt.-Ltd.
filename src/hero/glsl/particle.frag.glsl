// A water droplet lit by the low sun. A real drop reads by contrast: a dark refracted rim (it
// bends the darker scene behind it), a warm bright core and a hot specular point, so it shows on
// the bright glint path as well as on dark water.
precision mediump float;
uniform vec3 uSunCol;
varying float vA;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float d = length(q) * 2.0;
  if (d > 1.0) discard;
  float body = smoothstep(1.0, 0.8, d);
  float core = smoothstep(0.75, 0.0, length(q - vec2(0.06, 0.12)) * 2.0);
  float spec = smoothstep(0.24, 0.0, length(q - vec2(-0.14, -0.16)));
  vec3 rim = vec3(0.16, 0.11, 0.06);
  vec3 c = mix(rim, uSunCol * (0.85 + 0.4 * core), smoothstep(0.92, 0.35, d));
  c = mix(c, vec3(1.0, 0.98, 0.93), spec);
  float a = vA * clamp(body * 0.78 + spec * 0.4, 0.0, 1.0);
  gl_FragColor = vec4(c * a, a);
}
