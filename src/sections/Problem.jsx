import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Counter from '../components/Counter.jsx';
import Img from '../components/Img.jsx';
import { useParallax } from '../motion/useParallax.js';

export default function Problem() {
  const { t, lang } = useLang();
  const p = site.problem;
  const frame = useParallax(7);
  const stats = p.stats.filter((s) => s.value !== null);
  return (
    <section id="problem" aria-labelledby="problem-title" className="py-24 md:py-36">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <SectionHeading id="problem-title" eyebrow={t(p.eyebrow)} title={t(p.heading)} />
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">{t(p.body)}</p>
        </div>
        <div ref={frame} className="aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] lg:aspect-[4/5]">
          <Img name="dry-terraces" sizes="(min-width: 1024px) 40vw, 100vw" className="h-full w-full object-cover" />
        </div>
      </div>
      {stats.length > 0 && (
        <dl className="wrap mt-20 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line sm:grid-cols-3">
          {stats.map((s, i) => (
            <div key={i} data-testid="stat" className="flex flex-col bg-surface p-8 md:p-10">
              <dd className="order-1 font-display text-[clamp(2.75rem,6vw,4.5rem)] leading-none font-bold text-primary">
                <Counter value={s.value} suffix={s.suffix} lang={lang} />
              </dd>
              <dt className="order-2 mt-4 text-base text-ink">{t(s.label)}</dt>
              <a href={s.source} target="_blank" rel="noopener noreferrer" className="order-3 mt-2 inline-flex min-h-11 items-center text-sm text-soil underline underline-offset-4 hover:text-primary">
                {t(p.sourceLabel)}
              </a>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
