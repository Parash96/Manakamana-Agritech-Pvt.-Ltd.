// Splash droplets: positions are projected on the CPU (px, y down); this only places them.
attribute vec4 aP;     // x px, y px, size px, alpha
uniform vec2 uRes;
varying float vA;
void main() {
  vec2 clip = vec2(aP.x / uRes.x * 2.0 - 1.0, 1.0 - aP.y / uRes.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = aP.z;
  vA = aP.w;
}
