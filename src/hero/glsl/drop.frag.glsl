// Adds up to 8 drops (centre uv, radius uv, strength) to the height field.
precision highp float;
uniform sampler2D uState;
uniform vec4 uDrops[8];
uniform int uCount;
varying vec2 vUv;

void main() {
  vec4 s = texture2D(uState, vUv);
  for (int i = 0; i < 8; i++) {
    if (i >= uCount) break;
    vec4 d = uDrops[i];
    float k = max(0.0, 1.0 - length(vUv - d.xy) / d.z);
    k = 0.5 - cos(k * 3.14159265) * 0.5;
    s.r += k * d.w;
  }
  gl_FragColor = s;
}
