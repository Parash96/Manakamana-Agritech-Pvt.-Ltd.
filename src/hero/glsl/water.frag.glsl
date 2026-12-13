// Manakamana hero, v2: a flooded Terai paddy at sunset. The photograph shows above the shoreline;
// below it this shader draws the water: a GPU height-field (uSim) for the impact ripples plus
// idle wind ripples, refraction of the photograph's own water and mud, Fresnel reflection of the
// sky, sun glints, subtle caustics, a foam ring, rising bubbles, the emblem (falling with motion
// blur, its shadow and reflection, then sinking, darkened and refracted) and finally the soil.
// Pixels are in canvas px with y down. Above the shoreline the canvas stays transparent except
// for the falling emblem, so the HTML photograph (and its slow drift) shows through.
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec4 uCover;      // photo rect: ox, oy, dw, dh
uniform float uWaterY;    // shoreline
uniform float uHorizonY;  // perspective horizon (slightly above the shoreline)
uniform vec2 uSun;        // sun on screen
uniform vec2 uImpact;     // where the emblem meets the water
uniform vec4 uRect;       // emblem at rest: centre x, y, half w, half h
uniform vec3 uDomain;     // sim domain in world units: centre X, centre Z, half size
uniform vec2 uSimTexel;
uniform float uRw;        // emblem radius in world units (at the surface)
uniform float uTimp;      // seconds since impact (< 0 before)
uniform float uFall, uSplash, uSink, uDissolve, uSoil;
uniform float uLite;
uniform vec2 uWindDir;    // wind on the water plane (x right, z away), unit
uniform float uGust;      // gust strength 0..1 (wind.js)
uniform float uWind;      // 0 = no wind (reduced motion), 1 = wind
uniform float uDpr;
uniform sampler2D uPhoto;
uniform sampler2D uEmblem;
uniform sampler2D uSoilTex;
uniform sampler2D uSim;

const vec3 SUN = vec3(1.0, 0.82, 0.55);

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

vec3 photo(vec2 px) {
  vec2 uv = (px - uCover.xy) / uCover.zw;
  return texture2D(uPhoto, clamp(uv, 0.001, 0.999)).rgb;
}
vec4 emblemAt(vec2 uv, float bias) {
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(uEmblem, uv, bias);
}
float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

// ---- the ground plane ----
float camX() { return uCover.x + uCover.z * 0.5; }
vec2 toWorld(vec2 p) {
  float dy = max(p.y - uHorizonY, 0.5);
  return vec2((p.x - camX()) / dy, uCover.w / dy);   // X, Z (camera height 1)
}

// ---- wind ----
// Gust patches ("cat's paws"): streaky noise, long across the wind and short along it, drifting
// downwind. Where a patch passes the surface roughens; between patches it lies nearly flat.
float catsPaw(vec2 w, float t) {
  vec2 wd = uWindDir, wp = vec2(-wd.y, wd.x);
  vec2 q = vec2(dot(w, wd), dot(w, wp));
  q.x -= t * 0.55;                                   // patches travel with the wind
  float n = fbm(vec2(q.x * 0.9, q.y * 0.32) + vec2(0.0, t * 0.03));
  float n2 = noise(vec2(q.x * 2.3, q.y * 0.8) - vec2(t * 0.35, 0.0));
  float cover = mix(0.6, 0.38, uGust);               // gusts spread the patches
  return smoothstep(cover, cover + 0.22, n * 0.8 + n2 * 0.3);
}

// Slope (dH/dX, dH/dZ) of the wind-driven surface: ripple trains close to the wind direction,
// their height set by the gust patch they are in, plus fine chop for glitter.
vec2 windSlope(vec2 w, float t, float paw) {
  vec2 wd = uWindDir, wp = vec2(-wd.y, wd.x);
  float rough = (0.18 + 0.82 * paw) * (0.45 + 0.55 * uGust);
  vec2 s = vec2(0.0);
  vec2 d1 = wd;
  vec2 d2 = normalize(wd + wp * 0.35);
  vec2 d3 = normalize(wd - wp * 0.45);
  vec2 d4 = normalize(wd + wp * 0.8);
  // crests are never straight: a slow noise bends each train's phase
  float bend = (noise(w * 1.7 + vec2(t * 0.05, 0.0)) - 0.5) * 5.0;
  float bend2 = (noise(w * 3.1 - vec2(0.0, t * 0.07) + 9.0) - 0.5) * 4.0;
  // deep-water dispersion: shorter waves travel slower (omega ~ sqrt(k))
  s += d1 * cos(dot(w, d1) * 6.0 - t * 2.45 + bend) * 0.026;
  s += d2 * cos(dot(w, d2) * 10.5 - t * 3.25 + 1.3 + bend2) * 0.018;
  s += d3 * cos(dot(w, d3) * 15.0 - t * 3.9 + 4.1 + bend * 1.3) * 0.013;
  s += d4 * cos(dot(w, d4) * 23.0 - t * 4.8 + 2.2 + bend2 * 1.6) * 0.007;
  s *= rough;
  // a faint long swell everywhere, so the calm water never freezes
  s += d1 * cos(dot(w, d1) * 2.6 - t * 1.6) * 0.008;
  // fine chop inside the patches (glitter), drifting downwind
  vec2 q = w * 26.0 - wd * t * 2.2;
  float n0 = noise(q);
  s += (vec2(noise(q + vec2(0.7, 0.0)), noise(q + vec2(0.0, 0.7))) - n0) * 0.07 * rough;
  return s * uWind;
}

// Above the shoreline: the photograph, with the tree line swaying a little in the same wind and
// the clouds slowly drifting and reshaping (a few pixels at most).
vec3 skyAt(vec2 p) {
  vec3 base = photo(p);
  if (uWind < 0.5) return base;
  float above = uWaterY - p.y;                        // px above the shoreline
  // trees: the crowns move, their bases do not
  float treeBand = smoothstep(0.0, uCover.w * 0.06, above) * (1.0 - smoothstep(uCover.w * 0.16, uCover.w * 0.26, above));
  float sway = sin(uTime * 1.25 + p.x * 0.012 + noise(vec2(p.x * 0.004, uTime * 0.2)) * 3.0) * (0.55 + 0.45 * uGust)
             + 0.5 * sin(uTime * 2.7 + p.x * 0.031);
  float lean = (0.4 + 0.6 * uGust) * 0.6;            // the gust leans everything downwind
  float dxTree = (sway * 0.9 + lean) * treeBand * min(above / (uCover.w * 0.12), 1.0) * uDpr;
  // clouds: a slow warp drifting with the wind
  float cloud = smoothstep(uCover.w * 0.14, uCover.w * 0.3, above);
  vec2 cq = p / uCover.w * vec2(3.0, 5.0) - vec2(uTime * 0.012, 0.0);
  vec2 warp = vec2(fbm(cq + vec2(0.0, uTime * 0.02)) - 0.5, fbm(cq + 7.3 - vec2(uTime * 0.015, 0.0)) - 0.5);
  vec2 dCloud = (warp * vec2(9.0, 4.0) - vec2(uTime * 0.0, 0.0)) * cloud * uDpr;
  vec2 sp = p - vec2(dxTree, 0.0) + dCloud;
  sp.y = min(sp.y, uWaterY - 1.0);
  return photo(sp);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec4 outc = vec4(0.0);

  // ---------- emblem pose ----------
  float fall = uFall * uFall;                       // gravity: distance grows with t²
  float depth = clamp(uSplash * 0.25 + uSink * 0.75, 0.0, 1.0);
  // hovering at rest (the HTML emblem's bob, continued in WebGL), fading out as it falls
  float hover = 1.0 - clamp(uFall * 3.0, 0.0, 1.0);
  float bob = sin(uTime * 6.2831 / 4.2) * 5.0 * uDpr * hover;
  vec2 c = vec2(uRect.x, mix(uRect.y - bob, uImpact.y, fall) + depth * uRect.w * 1.15);
  float scale = mix(1.0, 0.8, fall) * mix(1.0, 0.86, depth);
  vec2 halfE = uRect.zw * scale;
  float ang = 0.16 * fall + 0.05 * depth + 0.0175 * cos(uTime * 6.2831 / 4.2) * hover;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  float under = step(1.0, uFall);
  float speed = uFall < 1.0 ? uFall * 2.0 : 0.0;    // d(fall)/dt, for motion blur

  bool water = p.y > uWaterY - 1.5;

  // ---------- emblem above the water (and the part above the contact line) ----------
  float contact = uImpact.y - uRect.w * 0.02;
  if (!water || p.y < contact) {
    vec2 q = rot * (p - c);
    vec2 uv = q / halfE * 0.5 + 0.5;
    vec4 e = vec4(0.0);
    if (uFall < 1.0 && speed > 0.05 && uLite < 0.5) {
      float blur = speed * 0.035;
      for (int i = 0; i < 7; i++) e += emblemAt(uv + vec2(0.0, (float(i) / 6.0 - 0.5) * blur), 0.5);
      e /= 7.0;
    } else {
      e = emblemAt(uv, 0.0);
    }
    if (e.a > 0.001 && (under < 0.5 || p.y < contact)) {
      vec3 ec = e.rgb / max(e.a, 0.001);
      ec *= mix(vec3(1.0), SUN * 1.05, 0.25);       // warm evening light
      float rimLight = smoothstep(0.25, 0.5, length(uv - 0.5)) * 0.25;
      ec += SUN * rimLight * e.a;
      // once in the water, what still sticks out is wet and darker
      ec *= mix(1.0, 0.72, under * depth);
      float fade = (1.0 - uDissolve) * (1.0 - under * smoothstep(0.4, 0.9, depth));
      outc = vec4(ec, 1.0) * e.a * fade;
    }
    if (!water) {
      // the sky and trees (drawn here only when the wind moves them; else the HTML photo shows)
      vec4 skyc = uWind > 0.5 ? vec4(skyAt(p), 1.0) : vec4(0.0);
      gl_FragColor = outc + skyc * (1.0 - outc.a);
      return;
    }
  }

  // ---------- water ----------
  vec2 w = toWorld(p);
  float dyPx = max(p.y - uHorizonY, 0.5);
  float base0 = lum(photo(p));
  float wet = smoothstep(0.05, 0.2, base0);          // bright = open water reflecting the sky; dark = mud

  float paw = catsPaw(w, uTime);
  // stronger near the viewer, calmer far away (and no aliasing at the horizon)
  float nearK = 1.0 - smoothstep(4.0, 26.0, w.y) * 0.8;
  vec2 slope = windSlope(w, uTime, paw) * (0.5 + 0.5 * wet) * 1.45 * nearK;
  // impact ripples from the height field
  vec2 suv = (w - uDomain.xy) / uDomain.z * 0.5 + 0.5;
  float hgt = 0.0;
  if (suv.x > 0.0 && suv.y > 0.0 && suv.x < 1.0 && suv.y < 1.0) {
    float hl = texture2D(uSim, suv - vec2(uSimTexel.x, 0.0)).r;
    float hr = texture2D(uSim, suv + vec2(uSimTexel.x, 0.0)).r;
    float hd = texture2D(uSim, suv - vec2(0.0, uSimTexel.y)).r;
    float hu = texture2D(uSim, suv + vec2(0.0, uSimTexel.y)).r;
    hgt = texture2D(uSim, suv).r;
    vec2 e2 = min(suv, 1.0 - suv);
    float fadeEdge = smoothstep(0.0, 0.12, min(e2.x, e2.y));
    slope += vec2(hr - hl, hu - hd) * 1.35 * fadeEdge;
  }
  vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));

  // refraction / reflection shift of the photograph's own water (nearer = bigger shift)
  // the mud clumps are solid: only the open water moves
  vec2 off = vec2(n.x, -n.z) * dyPx * 0.55 * mix(0.12, 1.0, wet);
  vec2 sp = p + off;
  sp.y = max(sp.y, uWaterY + 1.0);
  vec3 col = photo(sp);

  // Fresnel: tilted wavelets catch more of the sky (mirrored about the shoreline)
  vec2 rp = vec2(p.x + off.x * 1.4, 2.0 * uWaterY - p.y - off.y * 2.0);
  rp.y = clamp(rp.y, uCover.y + 2.0, uWaterY - 2.0);
  vec3 sky = photo(rp);
  // inside a gust patch the wavelets face up and mirror the darker sky above the horizon glow
  vec2 rpHigh = vec2(rp.x, max(uCover.y + 2.0, rp.y - uCover.w * 0.12));
  vec3 skyHigh = photo(rpHigh);
  float pawK = paw * (0.4 + 0.6 * uGust) * wet * uWind * nearK;
  sky = mix(sky, skyHigh, pawK * 0.55);
  float tilt = length(slope);
  float fres = clamp(smoothstep(0.02, 0.3, tilt) * 0.7, 0.0, 0.7) * wet;
  col = mix(col, sky * 1.05, fres);
  col *= 1.0 - pawK * 0.16;                           // the cat's paw darkens its streak

  // sun glints
  vec3 V = normalize(vec3(w.x, -1.0, w.y));
  vec3 R = reflect(V, n);
  vec3 L = normalize(vec3((uSun.x - camX()) / uCover.w, (uHorizonY - uSun.y) / uCover.w, 1.0));
  float rl = max(dot(R, L), 0.0);
  float glint = pow(rl, 900.0) * 3.5 + pow(rl, 120.0) * 0.25;
  col += SUN * glint * mix(0.35, 1.0, wet);

  // subtle caustics on the shallow mud near the impact
  float near = exp(-length(w - uDomain.xy) / (uRw * 6.0));
  float caus = smoothstep(0.55, 0.9, fbm(w * 7.0 / max(uRw, 0.01) + n.xz * 3.0 + uTime * 0.15));
  col += SUN * caus * 0.05 * (1.0 - wet) * near;

  // ---------- shadow and reflection of the falling emblem ----------
  float wr = uRw / uDomain.z;                         // emblem radius in sim-uv
  if (uFall < 1.0) {
    float hAbove = 1.0 - fall;
    float squash = clamp(dyPx / uCover.w * 1.6, 0.12, 0.6);
    vec2 sc = vec2(c.x, uImpact.y + hAbove * uRect.w * 0.25);
    vec2 sq = (p - sc) / (halfE * vec2(1.0, squash));
    float sh = emblemAt(sq * 0.5 + 0.5, 1.5 + hAbove * 5.0).a;
    float shadowA = (0.12 + 0.45 * fall * fall) * sh;
    col *= 1.0 - shadowA * mix(0.45, 0.8, 1.0 - wet);
    // mirror image about the water plane under the emblem
    vec2 mp = vec2(p.x, 2.0 * uImpact.y - p.y) + vec2(n.x, n.z) * dyPx * 0.6;
    vec4 me = emblemAt((rot * (mp - c)) / halfE * 0.5 + 0.5, 1.0);
    float mirrorA = me.a * wet * 0.42 * smoothstep(0.0, 0.5, fall + 0.2);
    col = mix(col, me.rgb / max(me.a, 0.001) * 0.7 * SUN, mirrorA);
  }

  // ---------- the emblem under the surface ----------
  if (under > 0.5 && uDissolve < 1.0) {
    vec2 rp2 = p;
    rp2.y = contact + (p.y - contact) * 1.25;          // refraction lifts and squashes what is below
    rp2 += vec2(n.x, n.z) * dyPx * (0.25 + 0.6 * depth);
    vec2 uv = (rot * (rp2 - c)) / halfE * 0.5 + 0.5;
    vec4 e = emblemAt(uv, 0.8 + depth * 3.0 + uDissolve * 2.0);
    float nd = fbm(uv * 6.0) * 0.8 + length(uv - 0.5) * 0.6;
    float keep = 1.0 - smoothstep(nd - 0.06, nd + 0.06, uDissolve * 1.7);
    vec3 waterTint = vec3(0.16, 0.14, 0.10);
    vec3 ec = mix(e.rgb / max(e.a, 0.001) * SUN * 0.8, waterTint, 0.45 + 0.45 * depth);
    float a = e.a * keep * 0.7 * (1.0 - depth * 0.6) * (1.0 - fres);
    col = mix(col, ec, clamp(a, 0.0, 1.0));
    // the dissolving emblem stains the water with its colours, then clears
    if (uDissolve > 0.0) {
      float spread = 1.0 + uDissolve * 2.0;
      vec2 q2 = (p - c) / (halfE * spread);
      float sw = fbm(q2 * 1.6 + uDissolve * 1.5) - 0.5;
      q2 += vec2(sw, -sw) * 0.6 * uDissolve;
      vec4 plume = emblemAt(q2 * 0.5 + 0.5, 4.0 + uDissolve * 2.0);
      float pa = plume.a * smoothstep(0.0, 0.35, uDissolve) * (1.0 - smoothstep(0.55, 1.0, uDissolve)) * 0.45;
      col = mix(col, mix(col, plume.rgb / max(plume.a, 0.001) * SUN * 0.6, 0.6), pa);
    }
  }

  // ---------- foam ring and churn after the impact ----------
  if (uTimp >= 0.0 && uTimp < 2.2) {
    float d = length((w - uDomain.xy) / vec2(1.0, 1.0)) / max(uRw, 0.001);
    float rf = 0.9 + uTimp * 2.1;
    float br = 0.55 + 0.45 * noise(w * 14.0 / max(uRw, 0.001) + uTimp * 2.0);
    float ring = exp(-pow((d - rf) / 0.22, 2.0)) * smoothstep(0.0, 0.06, uTimp) * (1.0 - smoothstep(0.25, 1.6, uTimp)) * br;
    float churn = smoothstep(1.1, 0.0, d) * (1.0 - smoothstep(0.1, 0.9, uTimp)) * (0.5 + 0.5 * noise(w * 22.0 / max(uRw, 0.001)));
    float foam = clamp(ring * 0.8 + churn * 0.7, 0.0, 0.9);
    col = mix(col, vec3(0.96, 0.9, 0.8) * mix(0.75, 1.0, wet), foam);
  }

  // ---------- bubbles rising from the sinking emblem, popping at the surface ----------
  if (uSink > 0.0 && uDissolve < 1.0) {
    for (int i = 0; i < 12; i++) {
      if (uLite > 0.5 && i >= 6) break;
      float fi = float(i);
      vec2 bo = (vec2(hash(vec2(fi, 2.2)), hash(vec2(fi, 5.5))) - 0.5) * vec2(1.4, 0.9) * uRw;
      float life = fract(uSink * 1.8 + uDissolve * 1.2 + hash(vec2(fi, 8.8)));
      vec2 bw = uDomain.xy + bo;
      // project the bubble back to the screen
      vec2 bp = vec2(camX() + bw.x * uCover.w / bw.y, uHorizonY + uCover.w / bw.y);
      float rad = mix(1.5, 4.5, life) * clamp(uCover.w / bw.y / 120.0, 0.6, 2.0);
      vec2 dq = (p - bp) / vec2(1.0, 0.45);
      float dd = length(dq);
      float ringB = smoothstep(1.2, 0.0, abs(dd - rad)) * smoothstep(1.0, 0.6, life) * (1.0 - uDissolve);
      col += vec3(1.0, 0.93, 0.8) * ringB * 0.55;
    }
  }

  // ---------- the water drains into rich soil, spreading from the impact ----------
  if (uSoil > 0.0) {
    vec2 tw = w * vec2(0.55, 0.55);
    vec2 tuv = abs(fract(tw * 0.5) * 2.0 - 1.0);       // mirrored tiling, no seams
    vec3 soil = texture2D(uSoilTex, tuv).rgb;
    soil = pow(soil, vec3(1.15)) * vec3(1.0, 0.86, 0.72) * 0.95;
    float far = smoothstep(4.0, 26.0, w.y);
    vec3 haze = photo(vec2(p.x, uWaterY - 3.0));
    soil = mix(soil, haze * 0.8, far * 0.7);
    soil += SUN * pow(max(dot(normalize(vec3(-0.0, 1.0, 0.0)), L), 0.0), 8.0) * 0.04;
    float dist = length(w - uDomain.xy) / (uDomain.z * 3.0) + (fbm(w * 1.3) - 0.5) * 0.18;
    float front = uSoil * 1.35 - 0.05;
    float m = smoothstep(dist - 0.08, dist, front) * smoothstep(0.0, 0.05, uSoil);
    float wetEdge = smoothstep(0.1, 0.0, abs(front - dist)) * (1.0 - uSoil) * 0.6;
    col = mix(col, soil, m);
    col *= 1.0 - wetEdge * 0.35;
  }

  // the shoreline: blend into the photograph over a couple of pixels
  float shore = smoothstep(uWaterY - 1.5, uWaterY + 2.0, p.y);
  vec4 waterc = vec4(col, 1.0) * shore;
  // emblem part above the contact line stays on top
  gl_FragColor = outc + waterc * (1.0 - outc.a);
}
