import { seeded } from '../motion/ambientMath.js';

const W = 1440;
const H = 90;
const GROUPS = 6;

/** Deterministic blades (same on the server and in the browser): [group][blade] path strings. */
function blades(seed, dark) {
  const rand = seeded(seed);
  const groups = Array.from({ length: GROUPS }, () => []);
  const n = dark ? 120 : 84;
  for (let i = 0; i < n; i++) {
    const x = (i / n) * W + (rand() - 0.5) * 14;
    const h = H * (dark ? 0.45 + rand() * 0.55 : 0.3 + rand() * 0.55);
    const w = 2.2 + rand() * 2.6;
    const lean = (rand() - 0.25) * h * 0.45; // leans downwind (to the right) more often
    const tipX = x + lean;
    const c1 = x + lean * 0.25;
    const d = `M${(x - w).toFixed(1)} ${H} Q${(c1 - w * 0.4).toFixed(1)} ${(H - h * 0.55).toFixed(1)} ${tipX.toFixed(1)} ${(H - h).toFixed(1)} Q${(c1 + w * 0.5).toFixed(1)} ${(H - h * 0.5).toFixed(1)} ${(x + w).toFixed(1)} ${H} Z`;
    groups[Math.floor(rand() * GROUPS)].push(d);
  }
  return groups;
}

/**
 * A strip of grass blades along a section's bottom edge, swaying in the site's wind (CSS:
 * .grass-edge; groups sway out of step; runs only while the section is on screen, never under
 * reduced motion). Decorative: aria-hidden, no pointer events, no layout (absolute).
 */
export default function GrassEdge({ seed = 1, dark = false }) {
  const groups = blades(seed, dark);
  return (
    <svg className={`grass-edge ${dark ? 'grass-dark' : ''}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {groups.map((g, i) => (
        <g key={i} className="grass-group" style={{ '--g': i }}>
          {g.map((d, j) => <path key={j} d={d} />)}
        </g>
      ))}
    </svg>
  );
}
