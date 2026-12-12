import { useReveal } from '../motion/useReveal.js';

/** Eyebrow + h2 (+ optional lead) with the one reveal per section. */
export default function SectionHeading({ id, eyebrow, title, lead, light = false, center = false, className = '' }) {
  const ref = useReveal();
  return (
    <div ref={ref} className={`${center ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      {eyebrow && (
        <p className={`mb-4 text-sm font-semibold tracking-[0.14em] uppercase ${light ? 'text-leaf-light' : 'text-soil'}`}>{eyebrow}</p>
      )}
      <h2 id={id} className={`text-[clamp(2.1rem,5vw,4rem)] font-bold ${light ? 'text-ground' : 'text-primary'}`}>
        {title}
      </h2>
      {lead && <p className={`mt-6 text-lg leading-relaxed ${light ? 'text-ground/85' : 'text-muted'}`}>{lead}</p>}
    </div>
  );
}
