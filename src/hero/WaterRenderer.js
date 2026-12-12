import fragSrc from './water.frag.glsl?raw';
import { phaseAt } from './phases.js';

const VERT = `attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

/**
 * Minimal WebGL renderer for the hero intro: one full-screen triangle and the
 * water fragment shader. No Three.js (spec §4, approach B).
 */
export class WaterRenderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ mode: 'lite'|'full', emblemSvg: string }} opts
   */
  constructor(canvas, { mode, emblemSvg }) {
    this.canvas = canvas;
    this.mode = mode;
    this.emblemSvg = emblemSvg;
    this.progress = 0;
    this.rect = [0, 0, 1, 1];
    this.running = false;
    this.frame = 0;
    this.lostCallbacks = [];
    this.readyCallbacks = [];
    this.textureReady = false;
    this.start0 = performance.now();

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;

    canvas.addEventListener('webglcontextlost', this.handleLost = (e) => {
      e.preventDefault();
      this.stop();
      this.lostCallbacks.forEach((cb) => cb());
    });

    this.program = this.buildProgram(VERT, fragSrc);
    this.uniforms = {};
    for (const name of ['uRes', 'uTime', 'uEmblem', 'uRect', 'uFall', 'uSplash', 'uSink', 'uDissolve', 'uSoil', 'uLite']) {
      this.uniforms[name] = gl.getUniformLocation(this.program, name);
    }
    // Full-screen triangle
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.program, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.texture = gl.createTexture();
    this.loadEmblem();
    this.tick = this.tick.bind(this);
  }

  buildProgram(vs, fs) {
    const gl = this.gl;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader compile failed');
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link failed');
    gl.useProgram(p);
    return p;
  }

  /** Rasterise the emblem SVG into a power-of-two texture with mipmaps (used for blur). */
  loadEmblem() {
    const size = this.mode === 'lite' ? 512 : 1024;
    const img = new Image();
    const url = URL.createObjectURL(new Blob([this.emblemSvg], { type: 'image/svg+xml' }));
    img.onload = () => {
      if (this.disposed) { URL.revokeObjectURL(url); return; }
      const c = document.createElement('canvas');
      c.width = c.height = size;
      c.getContext('2d').drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.textureReady = true;
      this.render();
      this.readyCallbacks.forEach((cb) => cb());
    };
    img.src = url;
  }

  onContextLost(cb) { this.lostCallbacks.push(cb); }
  onReady(cb) { this.readyCallbacks.push(cb); }

  /** Emblem rect in CSS px relative to the canvas: centre x/y, half w/h. */
  setEmblemRect(cx, cy, hw, hh) { this.rect = [cx, cy, hw, hh]; }

  setProgress(p) {
    this.progress = p;
    if (!this.running) this.render();
  }

  resize() {
    const dprCap = this.mode === 'lite' ? 1 : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    const w = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    this.dpr = dpr;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
    if (!this.running) this.render();
  }

  render() {
    if (this.disposed || !this.textureReady || this.gl.isContextLost()) return;
    const gl = this.gl;
    const u = this.uniforms;
    const d = this.dpr || 1;
    const ph = phaseAt(this.progress);
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.uTime, (performance.now() - this.start0) / 1000);
    gl.uniform4f(u.uRect, this.rect[0] * d, this.rect[1] * d, this.rect[2] * d, this.rect[3] * d);
    gl.uniform1f(u.uFall, ph.fall);
    gl.uniform1f(u.uSplash, ph.splash);
    gl.uniform1f(u.uSink, ph.sink);
    gl.uniform1f(u.uDissolve, ph.dissolve);
    gl.uniform1f(u.uSoil, ph.soil);
    gl.uniform1f(u.uLite, this.mode === 'lite' ? 1 : 0);
    gl.uniform1i(u.uEmblem, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  tick() {
    if (!this.running) return;
    this.frame++;
    // Phones redraw the idle shimmer at ~30 fps; scroll changes still draw immediately.
    if (this.mode !== 'lite' || this.frame % 2 === 0) this.render();
    this.raf = requestAnimationFrame(this.tick);
  }

  start() {
    if (this.running) return;
    this.running = true;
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
    gl.deleteTexture(this.texture);
    gl.deleteProgram(this.program);
  }
}
