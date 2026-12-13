// A water droplet lit by the low sun: mostly clear (it shows the warm sky behind it), a bright
// refracted core low in the drop and a hot specular point; no hard outline.
precision mediump float;
uniform vec3 uSunCol;
varying float vA;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float d = length(q) * 2.0;
  if (d > 1.0) discard;
  float body = smoothstep(1.0, 0.55, d);
  float core = smoothstep(0.7, 0.0, length(q - vec2(0.08, 0.14)) * 2.0);
  float spec = smoothstep(0.22, 0.0, length(q - vec2(-0.14, -0.16)));
  vec3 c = uSunCol * (0.75 + 0.35 * core);
  c = mix(c, vec3(1.0, 0.98, 0.92), spec);
  float a = vA * (body * 0.42 + core * 0.25 + spec * 0.6);
  gl_FragColor = vec4(c * a, a);
}
