import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { openChat } from '../chat/chatBus.js';
import Img from '../components/Img.jsx';
import { useParallax } from '../motion/useParallax.js';
import { useReveal } from '../motion/useReveal.js';

export default function FinalCta() {
  const { t } = useLang();
  const c = site.finalCta;
  const frame = useParallax(8);
  const reveal = useReveal();
  return (
    <section id="cta" aria-labelledby="cta-title" className="relative isolate overflow-hidden py-32 text-ground md:py-44">
      <div ref={frame} className="absolute inset-0 -z-10">
        <Img name="paddy" sizes="(orientation: portrait) 230vw, 100vw" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-dark/80 via-primary-dark/65 to-primary-dark/85" />
      </div>
      <div ref={reveal} className="wrap text-center">
        <h2 id="cta-title" className="mx-auto max-w-4xl text-[clamp(2.1rem,5vw,4rem)] font-bold">{t(c.heading)}</h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-ground/90 md:text-xl">{t(c.text)}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={() => openChat({ intent: 'quote' })}>{t(c.quote)}</button>
          <button type="button" className="btn btn-ghost w-full text-ground sm:w-auto" onClick={() => openChat({ intent: 'team' })}>{t(c.team)}</button>
        </div>
      </div>
    </section>
  );
}
