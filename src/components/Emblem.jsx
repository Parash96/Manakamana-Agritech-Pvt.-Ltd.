import emblemSvgString from '../assets/emblem.svg?raw';

/**
 * The round Shree Manakamana Agritech emblem, inlined so its layers
 * (data-layer="ring|text|temple|wheat-*|dots|nepal") can be styled/animated.
 * Lettering uses currentColor: set `color` via className (defaults to deep green).
 */
export default function Emblem({ className = '', title = 'Shree Manakamana Agritech Pvt. Ltd.', decorative = false }) {
  return (
    <span
      className={`inline-block [&>svg]:h-full [&>svg]:w-full ${className}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : title}
      aria-hidden={decorative ? true : undefined}
      // Static, build-time generated SVG (scripts/build-emblem.mjs) — no user input.
      dangerouslySetInnerHTML={{ __html: emblemSvgString }}
    />
  );
}

export { emblemSvgString };
