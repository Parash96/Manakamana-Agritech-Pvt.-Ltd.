import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { openChat } from '../chat/chatBus.js';
import Img from '../components/Img.jsx';
import { useParallax } from '../motion/useParallax.js';
import { useReveal } from '../motion/useReveal.js';
import { useSplitReveal } from '../motion/useSplitReveal.js';
import GrassEdge from '../components/GrassEdge.jsx';

export default function FinalCta() {
  const { t } = useLang();
  const c = site.finalCta;
  const frame = useParallax(8);
  const reveal = useReveal({ y: 18, delay: 0.35 });
  const words = useSplitReveal({ by: 'words', start: 'top 80%', key: c.heading.en });
  return (
    <section id="cta" aria-labelledby="cta-title" className="relative overflow-hidden py-32 text-ground md:py-44">
      <div ref={frame} data-live className="absolute inset-0 z-0">
        <Img name="paddy" sizes="(orientation: portrait) 230vw, 100vw" className="kb kb-slow h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-dark/80 via-primary-dark/65 to-primary-dark/85" />
      </div>
      <div className="wrap text-center">
        <h2 ref={words} id="cta-title" className="mx-auto max-w-4xl text-[clamp(2.1rem,5vw,4rem)] font-bold">{t(c.heading)}</h2>
        <div ref={reveal}>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-ground/90 md:text-xl">{t(c.text)}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={() => openChat({ intent: 'quote' })}>{t(c.quote)}</button>
          <button type="button" className="btn btn-ghost w-full text-ground sm:w-auto" onClick={() => openChat({ intent: 'team' })}>{t(c.team)}</button>
        </div>
        </div>
      </div>
      <GrassEdge seed={7} dark />
    </section>
  );
}
