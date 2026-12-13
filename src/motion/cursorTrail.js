/**
 * Particle trail for the cursor (pure; Cursor.jsx draws it). Pollen dots, seed husks and leaf
 * flecks are emitted only while the pointer moves, more and bigger the faster it goes; each one
 * drifts with the site's breeze, slows, fades and is gone within TRAIL.maxLife. A click sends out
 * a small burst. The number alive is capped.
 */
export const TRAIL = { max: 90, minLife: 620, maxLife: 980, burst: 14, maxPerMove: 6 };

const KINDS = ['pollen', 'pollen', 'seed', 'leaf'];

export function createTrail({ max = TRAIL.max, rand = Math.random } = {}) {
  const particles = [];
  let last = null;
  let id = 0;
  let carry = 0;

  const spawn = (x, y, t, speed, burst = false) => {
    if (particles.length >= max) particles.shift();
    const a = burst ? rand() * Math.PI * 2 : rand() * Math.PI * 2;
    const v = burst ? 60 + rand() * 90 : 8 + rand() * 18 + speed * 0.04;
    const kind = KINDS[Math.floor(rand() * KINDS.length)];
    const k = Math.min(1, speed / 1500);
    particles.push({
      id: id++,
      kind,
      tone: Math.floor(rand() * 3),
      x: x + (rand() - 0.5) * (burst ? 4 : 6),
      y: y + (rand() - 0.5) * (burst ? 4 : 6),
      vx: Math.cos(a) * v + (burst ? 0 : 14), // the breeze blows left to right, as in the hero
      vy: Math.sin(a) * v + (burst ? 0 : 6),
      size: (kind === 'pollen' ? 1.6 : 2.6) * (0.7 + rand() * 0.5) * (burst ? 1.25 : 0.75 + k * 1.1),
      rot: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * 6,
      born: t,
      life: TRAIL.minLife + rand() * (TRAIL.maxLife - TRAIL.minLife),
      alpha: 1,
    });
  };

  return {
    particles,
    /** Pointer moved to (x, y) at time t (ms). */
    move(x, y, t) {
      if (!last) {
        last = { x, y, t };
        return;
      }
      const d = Math.hypot(x - last.x, y - last.y);
      const dt = Math.max(1, t - last.t);
      last = { x, y, t };
      if (d < 0.5) return;
      const speed = (d / dt) * 1000; // px/s
      // one particle every ~9 px of travel, at most maxPerMove per event (no spray on a jump)
      carry += d / 9;
      const n = Math.min(TRAIL.maxPerMove, Math.floor(carry));
      carry = Math.min(carry - n, 1);
      for (let i = 0; i < n; i++) spawn(x, y, t, speed);
    },
    /** Click: a burst round the hotspot. */
    burst(x, y, t) {
      for (let i = 0; i < TRAIL.burst; i++) spawn(x, y, t, 0, true);
    },
    /** Advance to time t (ms): drift, slow down, fade; drop the dead. */
    step(t) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const age = t - p.born;
        if (age >= p.life) {
          particles.splice(i, 1);
          continue;
        }
        const dt = Math.min(0.05, Math.max(0, (t - (p.t ?? p.born)) / 1000));
        p.t = t;
        const drag = Math.pow(0.04, dt); // strong air drag: a puff, then a lazy drift
        p.vx = p.vx * drag + 10 * dt;
        p.vy = p.vy * drag + 14 * dt; // pollen sinks a little
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        const u = age / p.life;
        p.alpha = 1 - u * u;
      }
    },
    reset() {
      particles.length = 0;
      last = null;
      carry = 0;
    },
  };
}
