import quadVert from './glsl/quad.vert.glsl?raw';
import simFrag from './glsl/sim.frag.glsl?raw';
import dropFrag from './glsl/drop.frag.glsl?raw';
import waterFrag from './glsl/water.frag.glsl?raw';
import particleVert from './glsl/particle.vert.glsl?raw';
import particleFrag from './glsl/particle.frag.glsl?raw';
import { phaseAt, PHASE_BOUNDS } from './phases.js';
import { sceneLayout } from './scene.js';
import { createSplash, splashState, landings, splashCount } from './splash.js';
import { windState } from './wind.js';

const SUN_COL = [1.0, 0.84, 0.6];
const MAX_DROPS = 8;

/**
 * The hero's WebGL water (no Three.js). Each frame:
 *   1. drops (impact, landing droplets, popping bubbles) are added to a height field,
 *   2. the height field steps the wave equation twice (ping-pong half-float targets),
 *   3. one full-screen pass draws the water, the emblem, foam, bubbles and soil,
 *   4. the splash droplets are drawn as lit point sprites.
 * Quality adapts: DPR cap, sim resolution and droplet count drop on slow GPUs; the loop pauses
 * when the hero is off screen or the tab is hidden (WaterCanvas calls start/stop).
 */
export class WaterRenderer {
  constructor(canvas, { mode, emblemSvg, photoUrl, soilUrl, duration, timeScale = 1 }) {
    this.canvas = canvas;
    this.mode = mode;
    this.lite = mode === 'lite';
    this.duration = duration;
    this.progress = 0;
    this.rect = [0, 0, 1, 1];
    this.running = false;
    this.lostCallbacks = [];
    this.readyCallbacks = [];
    this.pending = 4; // shaders, emblem, photo, soil
    this.t0 = performance.now();
    this.quality = 1;
    this.frameTimes = [];
    this.drops = [];
    this.impactAt = null; // performance.now() of the impact
    this.splash = [];
    this.lastSplashT = 0;
    this.simActive = false;
    this.lastBubble = 0;
    // dev only (?heroslow=0.1): everything runs slower for frame-by-frame review
    this.timeScale = timeScale;
    this.simAcc = 0;

    // default power: high-performance would wake a discrete GPU on dual-GPU laptops (about a
    // second of blocked main thread while it switches, and battery) for a shader the integrated
    // GPU draws comfortably; quality still adapts to the frame time.
    const opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'default' };
    let gl = canvas.getContext('webgl2', opts);
    this.gl2 = !!gl;
    if (!gl) gl = canvas.getContext('webgl', opts);
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.setupFloat();

    canvas.addEventListener('webglcontextlost', (this.handleLost = (e) => {
      e.preventDefault();
      this.stop();
      this.lostCallbacks.forEach((cb) => cb());
    }));

    // Shaders compile without blocking the page: with KHR_parallel_shader_compile the driver
    // works on its own thread and we poll; without it each program is finished in its own task,
    // so no single long task holds up input (the water starts while the page is still idle).
    this.parallel = gl.getExtension('KHR_parallel_shader_compile');
    this.compiling = [
      ['progSim', this.startProgram(quadVert, simFrag)],
      ['progDrop', this.startProgram(quadVert, dropFrag)],
      ['progWater', this.startProgram(quadVert, waterFrag)],
      ['progPart', this.startProgram(particleVert, particleFrag)],
    ];
    this.finishPrograms();

    this.quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.partBuf = gl.createBuffer();

    this.simSize = this.lite ? 128 : 256;
    this.makeTargets();

    this.texEmblem = gl.createTexture();
    this.texPhoto = gl.createTexture();
    this.texSoil = gl.createTexture();
    this.loadEmblem(emblemSvg);
    this.loadImage(this.texPhoto, photoUrl);
    this.loadImage(this.texSoil, soilUrl);
    this.tick = this.tick.bind(this);
  }

  // ---------- setup ----------
  setupFloat() {
    const gl = this.gl;
    if (this.gl2) {
      if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float render targets');
      this.fmt = { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, filter: gl.LINEAR };
    } else {
      const hf = gl.getExtension('OES_texture_half_float');
      gl.getExtension('EXT_color_buffer_half_float');
      if (!hf) throw new Error('no half-float textures');
      const linear = !!gl.getExtension('OES_texture_half_float_linear');
      this.fmt = { internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES, filter: linear ? gl.LINEAR : gl.NEAREST };
    }
  }

  startProgram(vs, fs) {
    const gl = this.gl;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const p = gl.createProgram();
    const v = compile(gl.VERTEX_SHADER, vs);
    const f = compile(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.linkProgram(p);
    return { p, v, f };
  }

  finishPrograms() {
    if (this.disposed) return;
    const gl = this.gl;
    const next = () => setTimeout(() => this.finishPrograms(), this.parallel ? 16 : 0);
    if (this.parallel && !this.compiling.every(([, c]) => gl.getProgramParameter(c.p, this.parallel.COMPLETION_STATUS_KHR))) {
      next();
      return;
    }
    // one program per task when the driver compiles on this thread
    const [name, c] = this.compiling.shift();
    try {
      this[name] = this.program(c);
    } catch (err) {
      this.fail(err.message);
      return;
    }
    if (this.compiling.length) next();
    else this.loaded();
  }

  program({ p, v, f }) {
    const gl = this.gl;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getShaderInfoLog(f) || gl.getShaderInfoLog(v) || gl.getProgramInfoLog(p);
      throw new Error(log || 'shader link failed');
    }
    gl.deleteShader(v);
    gl.deleteShader(f);
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      const name = info.name.replace(/\[0\]$/, '');
      u[name] = gl.getUniformLocation(p, info.name);
    }
    return { p, u, aPos: gl.getAttribLocation(p, 'aPos'), aP: gl.getAttribLocation(p, 'aP') };
  }

  makeTargets() {
    const gl = this.gl;
    const N = this.simSize;
    this.targets?.forEach((t) => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); });
    this.targets = [0, 1].map(() => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, this.fmt.internal, N, N, 0, this.fmt.format, this.fmt.type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, this.fmt.filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, this.fmt.filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('float framebuffer incomplete');
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb };
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.cur = 0;
  }

  loaded() {
    this.pending -= 1;
    if (this.pending > 0 || this.disposed) return;
    this.ready = true;
    this.render();
    this.readyCallbacks.forEach((cb) => cb());
  }

  upload(tex, source, { mipmap = false, premultiply = false } = {}) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  loadEmblem(svg) {
    const size = this.lite ? 512 : 1024;
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (this.disposed) return;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      c.getContext('2d').drawImage(img, 0, 0, size, size);
      this.upload(this.texEmblem, c, { mipmap: true, premultiply: true });
      this.loaded();
    };
    img.onerror = () => this.fail('emblem');
    img.src = url;
  }

  loadImage(tex, url) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (this.disposed) return;
      this.upload(tex, img);
      this.loaded();
    };
    img.onerror = () => this.fail(url);
    img.src = url;
  }

  fail(what) {
    if (this.disposed) return;
    console.warn('[hero] could not load', what);
    this.lostCallbacks.forEach((cb) => cb());
  }

  onContextLost(cb) { this.lostCallbacks.push(cb); }
  onReady(cb) { this.readyCallbacks.push(cb); }

  /** Emblem at rest, CSS px relative to the canvas: centre x/y, half w/h. */
  setEmblemRect(cx, cy, hw, hh) {
    this.rect = [cx, cy, hw, hh];
    this.layout();
  }

  setDuration(ms) { this.duration = ms; }

  setProgress(p) {
    const prev = this.progress;
    this.progress = p;
    const b1 = PHASE_BOUNDS[1];
    if (p < b1) {
      // back at the start (never in practice, but keep the state honest)
      if (this.impactAt !== null && p === 0) this.resetImpact();
    } else if (this.impactAt === null) {
      const late = (p - b1) * this.duration;
      if (prev < b1 && late < 400) this.impact(late);
      else this.impactAt = this.now() - 1e6; // skipped straight past the splash: no splash
    }
    if (!this.running) this.render();
  }

  resetImpact() {
    this.impactAt = null;
    this.splash = [];
    this.makeTargets();
    this.simActive = false;
  }

  now() {
    return this.t0 + (performance.now() - this.t0) * this.timeScale;
  }

  impact(lateMs) {
    this.impactAt = this.now() - lateMs;
    this.lastSplashT = 0;
    this.splash = createSplash(splashCount(this.mode, this.quality), 7);
    this.simActive = true;
    const L = this.L;
    if (!L) return;
    // a deep crater, then a ring of raised water round it
    this.drops.push({ x: 0, z: 0, r: 1.15, s: -2.3 });
    this.drops.push({ x: 0, z: 0, r: 0.5, s: 0.9 });
  }

  // ---------- layout ----------
  resize() {
    const cap = (this.lite ? 1 : 1.5) * (this.quality < 1 ? 0.75 : 1);
    const dpr = Math.min(window.devicePixelRatio || 1, cap);
    const w = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    this.dpr = dpr;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.layout();
    if (!this.running) this.render();
  }

  layout() {
    const d = this.dpr || 1;
    const W = this.canvas.width;
    const H = this.canvas.height;
    if (!W || !H) return;
    const s = sceneLayout(W, H, this.rect[0] * d);
    const { ox, oy, dw, dh } = s.cover;
    const camX = ox + dw / 2;
    const yh = s.horizonY;
    const Zi = dh / Math.max(1, s.impact.y - yh);
    const Xi = (s.impact.x - camX) / Math.max(1, s.impact.y - yh);
    const Zb = dh / Math.max(1, H - yh);
    const Rw = (0.8 * this.rect[2] * d * Zi) / dh;
    const S = Math.max(1.4 * (Zi - Zb), 3 * Rw, 0.5);
    this.L = { ...s, camX, yh, Zi, Xi, Rw, S, dh, W, H };
  }

  /** World (R units round the impact, height in R) → screen px. */
  project(x, y, z) {
    const L = this.L;
    const X = L.Xi + x * L.Rw;
    const Z = Math.max(0.2, L.Zi + z * L.Rw);
    const Y = y * L.Rw;
    return [L.camX + (X * L.dh) / Z, L.yh + ((1 - Y) * L.dh) / Z, L.dh / Z];
  }

  // ---------- frame ----------
  simStep() {
    const gl = this.gl;
    const N = this.simSize;
    gl.viewport(0, 0, N, N);
    gl.disable(gl.BLEND);
    const L = this.L;
    // drops, up to MAX_DROPS per pass
    while (this.drops.length && L) {
      const batch = this.drops.splice(0, MAX_DROPS);
      const arr = new Float32Array(MAX_DROPS * 4);
      batch.forEach((d, i) => {
        // R units → sim uv
        arr[i * 4] = 0.5 + (d.x * L.Rw) / L.S / 2;
        arr[i * 4 + 1] = 0.5 + (d.z * L.Rw) / L.S / 2;
        arr[i * 4 + 2] = Math.max((d.r * L.Rw) / L.S / 2, 2.2 / N);
        arr[i * 4 + 3] = d.s;
      });
      this.pass(this.progDrop, (u) => {
        gl.uniform4fv(u.uDrops, arr);
        gl.uniform1i(u.uCount, batch.length);
      });
    }
    this.simAcc += 2 * this.timeScale;
    const steps = Math.floor(this.simAcc);
    this.simAcc -= steps;
    for (let i = 0; i < steps; i++) {
      this.pass(this.progSim, (u) => {
        gl.uniform2f(u.uTexel, 1 / N, 1 / N);
        gl.uniform1f(u.uDamp, 0.9965);
      });
    }
  }

  pass(prog, setUniforms) {
    const gl = this.gl;
    const src = this.targets[this.cur];
    const dst = this.targets[1 - this.cur];
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
    gl.useProgram(prog.p);
    this.bindQuad(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform1i(prog.u.uState, 0);
    setUniforms(prog.u);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.cur = 1 - this.cur;
  }

  bindQuad(prog) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.enableVertexAttribArray(prog.aPos);
    gl.vertexAttribPointer(prog.aPos, 2, gl.FLOAT, false, 0, 0);
  }

  splashTime() {
    return this.impactAt === null ? -1 : (this.now() - this.impactAt) / 1000;
  }

  feedSplash(t) {
    if (!this.splash.length || t < 0) return;
    for (const l of landings(this.splash, this.lastSplashT, t)) this.drops.push({ x: l.x, z: l.z, r: Math.max(0.14, l.r * 3.4), s: -0.28 });
    this.lastSplashT = t;
    if (t > 3) this.splash = [];
  }

  feedBubbles(ph) {
    if (ph.sink <= 0 || ph.dissolve >= 1) return;
    const now = this.now();
    if (now - this.lastBubble < (this.lite ? 260 : 140)) return;
    this.lastBubble = now;
    this.drops.push({ x: (Math.random() - 0.5) * 1.3, z: (Math.random() - 0.5) * 0.8, r: 0.12, s: 0.08 });
  }

  render() {
    if (this.disposed || !this.ready || !this.L || this.gl.isContextLost()) return;
    const gl = this.gl;
    const L = this.L;
    const ph = phaseAt(this.progress);
    const tImp = this.splashTime();

    if (this.simActive) {
      this.feedSplash(tImp);
      this.feedBubbles(ph);
      this.simStep();
      // the sim rests once the soil has covered the water
      if (ph.soil >= 1) this.simActive = false;
    }

    // ---- water pass ----
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, L.W, L.H);
    gl.disable(gl.BLEND);
    const P = this.progWater;
    const u = P.u;
    gl.useProgram(P.p);
    this.bindQuad(P);
    const d = this.dpr || 1;
    gl.uniform2f(u.uRes, L.W, L.H);
    gl.uniform1f(u.uTime, (this.now() - this.t0) / 1000);
    gl.uniform4f(u.uCover, L.cover.ox, L.cover.oy, L.cover.dw, L.cover.dh);
    gl.uniform1f(u.uWaterY, L.waterY);
    gl.uniform1f(u.uHorizonY, L.yh);
    gl.uniform2f(u.uSun, L.sun.x, L.sun.y);
    gl.uniform2f(u.uImpact, L.impact.x, L.impact.y);
    gl.uniform4f(u.uRect, this.rect[0] * d, this.rect[1] * d, this.rect[2] * d, this.rect[3] * d);
    gl.uniform3f(u.uDomain, L.Xi, L.Zi, L.S);
    gl.uniform2f(u.uSimTexel, 1 / this.simSize, 1 / this.simSize);
    gl.uniform1f(u.uRw, L.Rw);
    gl.uniform1f(u.uTimp, tImp > 1e4 ? 99 : tImp);
    gl.uniform1f(u.uFall, ph.fall);
    gl.uniform1f(u.uSplash, ph.splash);
    gl.uniform1f(u.uSink, ph.sink);
    gl.uniform1f(u.uDissolve, ph.dissolve);
    gl.uniform1f(u.uSoil, ph.soil);
    gl.uniform1f(u.uLite, this.lite ? 1 : 0);
    const wind = windState((this.now() - this.t0) / 1000);
    gl.uniform2f(u.uWindDir, wind.dir[0], wind.dir[1]);
    gl.uniform1f(u.uGust, wind.gust);
    gl.uniform1f(u.uWind, wind.strength);
    gl.uniform1f(u.uDpr, d);
    const bind = (unit, tex, name) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(u[name], unit);
    };
    bind(0, this.texPhoto, 'uPhoto');
    bind(1, this.texEmblem, 'uEmblem');
    bind(2, this.texSoil, 'uSoilTex');
    bind(3, this.targets[this.cur].tex, 'uSim');
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // ---- splash droplets ----
    if (this.splash.length && tImp >= 0 && tImp < 3) this.drawSplash(tImp);
  }

  drawSplash(t) {
    const gl = this.gl;
    const L = this.L;
    const data = [];
    for (const p of this.splash) {
      const s = splashState(p, t);
      if (!s.active) continue;
      const [x, y, scale] = this.project(s.x, s.y, s.z);
      // Droplet size follows the emblem's size, which is small on phones: keep a floor in CSS px
      // (and a little extra on small emblems) so the crown still reads there.
      const d = this.dpr || 1;
      const boost = Math.max(1, Math.min(2, (80 * d) / Math.max(1, this.rect[2] * d)));
      const size = Math.min(48 * d, Math.max(2.4 * d, 2 * p.r * L.Rw * scale * boost));
      const a = 0.92;
      data.push(x, y, size, a);
      // a short streak behind fast droplets (motion blur)
      const s2 = splashState(p, t - 0.022);
      if (s2.active) {
        const [x2, y2] = this.project(s2.x, s2.y, s2.z);
        data.push((x + x2) / 2, (y + y2) / 2, size * 0.85, a * 0.45);
      }
    }
    if (!data.length) return;
    const P = this.progPart;
    gl.useProgram(P.p);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.partBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(P.aP);
    gl.vertexAttribPointer(P.aP, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(P.u.uRes, L.W, L.H);
    gl.uniform3f(P.u.uSunCol, ...SUN_COL);
    gl.drawArrays(gl.POINTS, 0, data.length / 4);
    gl.disableVertexAttribArray(P.aP);
    gl.disable(gl.BLEND);
  }

  /** Slow GPU (frames over ~26 ms on average): fewer pixels, a smaller sim, fewer droplets. */
  adapt(dt) {
    if (this.quality < 1) return;
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 50) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes = [];
    if (avg > 26) {
      this.quality = 0.6;
      if (!this.simActive) {
        this.simSize = Math.max(96, this.simSize / 2);
        this.makeTargets();
      }
      this.resize();
    }
  }

  tick(now) {
    if (!this.running) return;
    const dt = now - (this.last ?? now);
    this.last = now;
    if (dt > 0 && dt < 200) this.adapt(dt);
    this.frame = (this.frame ?? 0) + 1;
    // phones redraw the idle water at ~30 fps; the intro itself runs at full rate
    if (!this.lite || this.simActive || this.frame % 2 === 0) this.render();
    this.raf = requestAnimationFrame(this.tick);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = undefined;
    this.raf = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.canvas.removeEventListener('webglcontextlost', this.handleLost);
    const gl = this.gl;
    [this.texEmblem, this.texPhoto, this.texSoil].forEach((t) => gl.deleteTexture(t));
    this.targets?.forEach((t) => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); });
    [this.progSim, this.progDrop, this.progWater, this.progPart].forEach((p) => p && gl.deleteProgram(p.p));
    this.compiling?.forEach(([, c]) => gl.deleteProgram(c.p));
  }
}
