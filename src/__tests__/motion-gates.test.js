import { describe, it, expect } from 'vitest';
import { particleCount, canvasDpr, spawnParticle, levelForSection, ALPHA_CAP, repel, seeded, LIGHT_TONES } from '../motion/ambientMath.js';
import { cursorAllowed, cursorStateFor } from '../motion/cursorGate.js';

const desktop = { width: 1440, height: 900, cores: 8, memory: 8, coarse: false };

describe('background particle count', () => {
  it('text sections get the fewest, the hero more, the ring the most', () => {
    const t = particleCount('text', desktop);
    const p = particleCount('page', desktop);
    const h = particleCount('hero', desktop);
    const r = particleCount('rich', desktop);
    expect(t).toBeLessThan(p);
    expect(p).toBeLessThan(h);
    expect(h).toBeLessThan(r);
  });

  it('scales with the viewport and is capped on huge screens', () => {
    expect(particleCount('page', { ...desktop, width: 800, height: 600 })).toBeLessThan(particleCount('page', desktop));
    expect(particleCount('rich', { ...desktop, width: 7680, height: 4320 })).toBe(particleCount('rich', { ...desktop, width: 9000, height: 9000 }));
  });

  it('cuts back on phones and weak devices but keeps a few', () => {
    const phone = { width: 390, height: 844, cores: 4, memory: 3, coarse: true };
    expect(particleCount('hero', phone)).toBeLessThan(particleCount('hero', desktop));
    expect(particleCount('text', phone)).toBeGreaterThan(0);
  });

  it('caps the canvas pixel ratio at 1.5', () => {
    expect(canvasDpr(3)).toBe(1.5);
    expect(canvasDpr(1)).toBe(1);
    expect(canvasDpr(undefined)).toBe(1);
  });

  it('maps sections to levels', () => {
    expect(levelForSection('home')).toBe('hero');
    expect(levelForSection('products')).toBe('rich');
    expect(levelForSection('contact')).toBe('text');
    expect(levelForSection('problem')).toBe('page');
  });
});

describe('particles keep text readable', () => {
  it('on text sections: no pale tones and alpha capped', () => {
    const rand = seeded(7);
    for (let i = 0; i < 300; i++) {
      const p = spawnParticle(rand, 1440, 900, true, 'text');
      expect(p.alpha).toBeLessThanOrEqual(ALPHA_CAP.text);
      expect(LIGHT_TONES[p.kind]).not.toContain(p.tone);
    }
  });

  it('spawns seeds, pollen, leaves and soil specks inside the screen on first fill', () => {
    const rand = seeded(3);
    const kinds = new Set();
    for (let i = 0; i < 400; i++) {
      const p = spawnParticle(rand, 1000, 800, true, 'hero');
      kinds.add(p.kind);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(800);
    }
    expect([...kinds].sort()).toEqual(['leaf', 'pollen', 'seed', 'speck']);
  });

  it('drifts away from the pointer softly, nothing beyond the radius', () => {
    const near = repel(110, 100, 100, 100);
    expect(near.dx).toBeGreaterThan(0);
    expect(repel(500, 100, 100, 100)).toEqual({ dx: 0, dy: 0 });
  });
});

describe('cursor gating', () => {
  it('only with a fine pointer and motion allowed', () => {
    expect(cursorAllowed({ fine: true, reduced: false })).toBe(true);
    expect(cursorAllowed({ fine: false, reduced: false })).toBe(false);
    expect(cursorAllowed({ fine: true, reduced: true })).toBe(false);
  });

  it('native cursor over fields and iframes, sprout over links and buttons, drag on handles', () => {
    document.body.innerHTML = `
      <input id="i"><textarea id="ta"></textarea><select id="s"></select><iframe id="f"></iframe>
      <a href="#x" id="a"><span id="inner">x</span></a><button id="b">b</button>
      <div data-cursor="drag" id="d"><span id="dd">handle</span></div><p id="p">text</p>`;
    const $ = (id) => document.getElementById(id);
    for (const id of ['i', 'ta', 's', 'f']) expect(cursorStateFor($(id))).toBe('native');
    expect(cursorStateFor($('inner'))).toBe('hover');
    expect(cursorStateFor($('b'))).toBe('hover');
    expect(cursorStateFor($('dd'))).toBe('drag');
    expect(cursorStateFor($('p'))).toBe('idle');
    expect(cursorStateFor(null)).toBe('idle');
  });

  it('a range slider inside a drag area drags; buttons inside a drag area (the ring) still sprout', () => {
    document.body.innerHTML = `
      <div data-cursor="drag"><input type="range" id="r"><button id="btn"><span id="bs">Add</span></button><p id="txt">card</p></div>`;
    const $ = (id) => document.getElementById(id);
    expect(cursorStateFor($('r'))).toBe('drag');
    expect(cursorStateFor($('bs'))).toBe('hover');
    expect(cursorStateFor($('txt'))).toBe('drag');
  });
});
