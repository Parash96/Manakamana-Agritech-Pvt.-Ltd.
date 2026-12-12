// Manakamana hero intro — one full-screen fragment shader (spec §6.3, approach B).
// Camera looks down at a pond. The emblem falls into it, splashes, sinks with
// refraction and blur, dissolves into nutrient plumes, and the water turns to soil.
// Every effect is a function of the scroll-driven phase uniforms, so scrubbing
// backwards reverses it exactly. Only the idle shimmer uses uTime.
precision highp float;

uniform vec2 uRes;        // canvas size in px
uniform float uTime;      // seconds (idle shimmer only)
uniform sampler2D uEmblem;
uniform vec4 uRect;       // emblem centre (x,y) and half size (w,h) in px, y down, at progress 0
uniform float uFall, uSplash, uSink, uDissolve, uSoil;
uniform float uLite;      // 1.0 on phones: fewer taps/particles

// ---------- noise ----------
// Sine-free hash (Dave Hoskins): stable on mobile GPUs and SwiftShader, no streaks.
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}

// ---------- scene geometry ----------
const float SURFACE_SCALE = 0.62;   // emblem scale when it reaches the water
const float SQUASH = 0.62;          // perspective squash of ripple rings

float easeIn(float t) { return t * t; }

// Water surface height: idle shimmer + expanding impact rings.
float surfaceHeight(vec2 p, vec2 c, float maxDim) {
  float idle = (noise(p / 90.0 + uTime * 0.12) - 0.5) * 0.35 + (noise(p / 37.0 - uTime * 0.2) - 0.5) * 0.18;
  float wave = 0.0;
  float t = uSplash * 0.55 + uSink * 0.35 + uDissolve * 0.25;   // ring travel, scroll-driven
  if (uSplash > 0.0) {
    float d = length((p - c) / vec2(1.0, SQUASH)) / maxDim;
    for (int k = 0; k < 4; k++) {
      float R = t * 1.25 - float(k) * 0.075;
      float env = exp(-pow((d - R) * 14.0, 2.0)) * (1.0 - t * 0.7) * step(0.0, R);
      wave += sin((d - R) * 90.0) * env * (1.0 - float(k) * 0.2);
    }
  }
  return idle + wave * 0.75;
}

vec4 emblemAt(vec2 uv, float bias) {
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(uEmblem, uv, bias);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);   // px, y down
  float maxDim = max(uRes.x, uRes.y);
  vec2 c0 = uRect.xy;                                         // emblem centre at rest
  vec2 half0 = uRect.zw;

  // ---- emblem height above water and screen transform ----
  float fall = easeIn(uFall);
  float h = 1.0 - fall;                                       // 1 = high above, 0 = at surface
  vec2 c = c0 + vec2(0.0, fall * uRes.y * 0.07);              // drifts down slightly as it falls
  float scale = mix(SURFACE_SCALE, 1.0, h) * mix(1.0, 0.8, uSink);
  vec2 halfE = half0 * scale;

  // ---- water surface normal (refraction) ----
  float e = 2.0;
  float h0 = surfaceHeight(p, c, maxDim);
  vec2 n = vec2(surfaceHeight(p + vec2(e, 0.0), c, maxDim) - h0, surfaceHeight(p + vec2(0.0, e), c, maxDim) - h0) / e;

  // ---- water colour: lighter far (top), deeper near (bottom), caustics ----
  vec3 shallow = vec3(0.80, 0.91, 0.86);   // #CCE8DB
  vec3 deep = vec3(0.43, 0.68, 0.62);      // #6EAE9E
  vec3 water = mix(shallow, deep, smoothstep(0.0, 1.0, p.y / uRes.y));
  float caust = fbm((p + n * 40.0) / 70.0 + uTime * 0.05);
  water += (smoothstep(0.55, 0.85, caust) * 0.10) - 0.03;
  water += vec3(0.9, 1.0, 0.95) * clamp(n.x * 3.0 + n.y * 1.5, -0.06, 0.12);   // ripple highlights

  // ---- shadow of the emblem while it is above the water ----
  vec2 suv = (p - (c0 + vec2(0.0, uRes.y * 0.07))) / (half0 * SURFACE_SCALE) * 0.5 + 0.5;
  float shadow = emblemAt(suv + n * 0.02, 3.0 + h * 2.0).a * (1.0 - h * 0.6) * (1.0 - step(1.0, uFall)) * 0.35;
  water *= 1.0 - shadow;

  vec3 col = water;

  // ---- dissolve plumes: emblem colours spreading through the water ----
  if (uDissolve > 0.0) {
    float spread = 1.0 + uDissolve * 2.2;
    vec2 q = (p - c) / (halfE * spread);
    float swirl = fbm(q * 1.6 + uDissolve * 1.5) - 0.5;
    q += vec2(swirl, -swirl) * 0.6 * uDissolve;
    vec4 plume = emblemAt(q * 0.5 + 0.5, 3.0 + uDissolve * 3.0);
    // fades in, spreads, then clears completely by the end of the dissolve (the logo is gone
    // before the soil part starts; the intro pauses here after the single-swipe playback)
    float a = plume.a * smoothstep(0.0, 0.35, uDissolve) * (1.0 - smoothstep(0.6, 1.0, uDissolve)) * (1.0 - uSoil) * 0.85;
    col = mix(col, plume.rgb / max(plume.a, 0.001) * 0.85 + water * 0.15, clamp(a, 0.0, 0.8));
  }

  // ---- the emblem itself ----
  vec2 uv = (p - c) / halfE * 0.5 + 0.5;
  float under = step(1.0, uFall);                             // below the surface after impact
  vec2 duv = n * (0.015 + 0.05 * uSink) * under;
  duv += vec2(sin(p.y / 23.0 + uSink * 6.0), cos(p.x / 29.0 + uSink * 5.0)) * 0.006 * uSink;
  uv += duv;
  float bias = under * (uSink * 2.5 + uDissolve * 2.0);
  vec4 em = emblemAt(uv, bias);
  if (uLite < 0.5 && uSink > 0.0) {                           // extra blur taps on desktop
    float r = 0.006 * uSink;
    em = (em * 2.0 + emblemAt(uv + vec2(r, 0.0), bias) + emblemAt(uv - vec2(r, 0.0), bias)
          + emblemAt(uv + vec2(0.0, r), bias) + emblemAt(uv - vec2(0.0, r), bias)) / 6.0;
  }
  // Dissolve mask eats the emblem from its edges inward.
  float nd = fbm(uv * 6.0) * 0.8 + length(uv - 0.5) * 0.6;
  float keep = 1.0 - smoothstep(nd - 0.06, nd + 0.06, uDissolve * 1.7);
  float edge = (1.0 - keep) * smoothstep(nd + 0.2, nd, uDissolve * 1.7) * 0.6;
  vec3 ecol = em.rgb / max(em.a, 0.001);
  ecol = mix(ecol, water * 0.75, under * (0.18 + 0.5 * uSink));   // tinted and darkened by depth
  float ea = em.a * keep * (1.0 - 0.25 * uSink * under);
  col = mix(col, ecol, clamp(ea, 0.0, 1.0));
  col += vec3(1.0, 0.75, 0.4) * edge * em.a * 0.35;             // warm glow where it breaks up

  // ---- splash droplets (scroll-driven ballistic arcs) ----
  if (uSplash > 0.0 && uSplash < 1.0) {
    float t = uSplash;
    for (int i = 0; i < 36; i++) {
      if (uLite > 0.5 && i >= 14) break;
      float fi = float(i);
      float ang = hash(vec2(fi, 1.3)) * 6.2832;
      float spd = 0.25 + hash(vec2(fi, 7.1)) * 0.55;
      float up = 0.6 + hash(vec2(fi, 3.7)) * 0.9;
      vec2 dir = vec2(cos(ang), sin(ang) * SQUASH);
      vec2 pos = c + dir * spd * t * maxDim * 0.32;
      pos.y -= (up * t - 1.6 * t * t) * uRes.y * 0.35;
      float rad = mix(7.0, 2.0, t) * (0.6 + hash(vec2(fi, 9.9)));
      float d = length(p - pos);
      float a = (1.0 - smoothstep(rad - 1.0, rad + 1.0, d)) * (1.0 - t);
      col = mix(col, vec3(0.93, 0.98, 0.96), a * 0.9);
    }
    // White crown at the impact point.
    float dc = length((p - c) / vec2(1.0, SQUASH)) / (halfE.x * 1.3);
    float crown = smoothstep(0.2, 0.0, abs(dc - 0.5 - uSplash * 0.6)) * (1.0 - uSplash);
    col = mix(col, vec3(0.95, 1.0, 0.98), crown * 0.7);
  }

  // ---- bubbles rising from the sinking emblem (pop at the surface) ----
  if (uSink > 0.0 && uDissolve < 1.0) {
    for (int i = 0; i < 18; i++) {
      if (uLite > 0.5 && i >= 8) break;
      float fi = float(i);
      vec2 off = (vec2(hash(vec2(fi, 2.2)), hash(vec2(fi, 5.5))) - 0.5) * 1.6;
      float life = fract(uSink * 2.2 + uDissolve * 1.5 + hash(vec2(fi, 8.8)));
      vec2 pos = c + off * halfE - vec2(0.0, life * 18.0);
      float rad = mix(2.0, 9.0, life);
      float d = length(p - pos);
      float ring = smoothstep(1.6, 0.0, abs(d - rad)) * (1.0 - life) * (1.0 - uDissolve);
      float fill = (1.0 - smoothstep(rad - 1.0, rad, d)) * 0.15 * (1.0 - life);
      col += vec3(0.85, 1.0, 0.95) * (ring * 0.6 + fill) * step(0.02, uSink);
    }
  }

  // ---- water turns to soil, spreading out from where the nutrients went ----
  if (uSoil > 0.0) {
    float g = fbm(p / 14.0) * 0.6 + fbm(p / 3.0) * 0.4;
    vec3 soil = mix(vec3(0.17, 0.12, 0.08), vec3(0.29, 0.20, 0.13), g);  // #2B1E15 → #4A3424
    soil += (hash(floor(p / 2.0)) > 0.985 ? 0.08 : 0.0);                  // grit specks
    soil *= 0.9 + 0.2 * smoothstep(0.0, 1.0, 1.0 - p.y / uRes.y);         // a little lighter on top
    float d = length((p - c) / vec2(1.0, 0.8)) / maxDim + (fbm(p / 60.0) - 0.5) * 0.25;
    // the first few percent of soil grow in gently, so near-zero values draw nothing
    float m = smoothstep(d - 0.12, d, uSoil * 1.5 - 0.1) * smoothstep(0.0, 0.06, uSoil);
    col = mix(col, soil, m);
  }

  // subtle vignette
  vec2 vq = gl_FragCoord.xy / uRes - 0.5;
  col *= 1.0 - dot(vq, vq) * 0.35;

  gl_FragColor = vec4(col, 1.0);
}
