import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Counter from '../components/Counter.jsx';
import Img from '../components/Img.jsx';
import { useParallax } from '../motion/useParallax.js';

/** A seedling that grows from the cell's floor while its number counts up (CSS, .stat-cell.is-in). */
function Sprout() {
  return (
    <svg className="stat-sprout" viewBox="0 0 60 90" aria-hidden="true" focusable="false">
      <path className="sprout-stem" pathLength="1" d="M30 90 C 30 74, 28 62, 31 48 C 33 38, 30 30, 30 22" />
      <path className="sprout-leaf sprout-leaf-l" d="M30 44 C 22 34, 10 34, 4 40 C 12 48, 24 49, 30 44 Z" />
      <path className="sprout-leaf sprout-leaf-r" d="M31 30 C 38 18, 50 16, 57 21 C 50 31, 39 34, 31 30 Z" />
    </svg>
  );
}

export default function Problem() {
  const { t, lang } = useLang();
  const p = site.problem;
  const frame = useParallax(7);
  const stats = p.stats.filter((s) => s.value !== null);
  return (
    <section id="problem" data-live aria-labelledby="problem-title" className="field-light field-warm relative overflow-hidden py-24 md:py-36">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <SectionHeading id="problem-title" eyebrow={t(p.eyebrow)} title={t(p.heading)} />
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">{t(p.body)}</p>
        </div>
        <div ref={frame} data-inview data-live className="img-frame aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] lg:aspect-[4/5]">
          <Img name="dry-terraces" sizes="(min-width: 1024px) 75vw, 188vw" className="kb h-full w-full object-cover" />
        </div>
      </div>
      {stats.length > 0 && (
        <div className="wrap mt-20"><ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line sm:grid-cols-3">
          {stats.map((s, i) => (
            <li key={i} data-testid="stat" data-inview style={{ '--i': i }} className="stat-cell relative flex flex-col overflow-hidden bg-surface p-8 md:p-10">
              <Sprout />
              <p className="font-display text-[clamp(1.9rem,4.4vw,3.5rem)] leading-none font-bold text-primary">
                <Counter value={s.value} suffix={s.suffix} lang={lang} />
              </p>
              <p className="mt-4 text-base text-ink">{t(s.label)}</p>
              <a href={s.source} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm text-soil underline underline-offset-4 hover:text-primary">
                {t(p.sourceLabel)}
              </a>
            </li>
          ))}
        </ul></div>
      )}
    </section>
  );
}
