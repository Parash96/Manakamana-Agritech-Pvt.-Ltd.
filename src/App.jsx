import { useEffect } from 'react';
import site from './config/site.config.js';
import { I18nProvider, langFromPath } from './i18n/I18nProvider.jsx';
import { t } from './i18n/t.js';
import { useLenis } from './motion/useLenis.js';
import { initRipples } from './motion/ripple.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Footer from './components/Footer.jsx';
import Problem from './sections/Problem.jsx';
import Solution from './sections/Solution.jsx';
import Features from './sections/Features.jsx';
import About from './sections/About.jsx';
import WhyOrganic from './sections/WhyOrganic.jsx';
import Products from './sections/Products.jsx';
import Gallery from './sections/Gallery.jsx';
import Contact from './sections/Contact.jsx';
import Testimonials from './sections/Testimonials.jsx';
import FinalCta from './sections/FinalCta.jsx';
import ChatWidget from './chat/ChatWidget.jsx';

/** The whole one-page site. `lang` comes from the URL (/ = en, /ne/ = ne). */
export default function App({ lang = typeof window !== 'undefined' ? langFromPath(window.location.pathname) : 'en' }) {
  useLenis();
  useEffect(() => initRipples(), []);
  return (
    <I18nProvider lang={lang}>
      <a href="#products" className="skip-link">{t(site.nav.skipToContent, lang)}</a>
      <Header />
      <main id="main">
        <Hero />
        <Problem />
        <Solution />
        <Features />
        <Products />
        <About />
        <WhyOrganic />
        <Gallery />
        <Testimonials />
        <FinalCta />
        <Contact />
      </main>
      <Footer />
      <ChatWidget />
    </I18nProvider>
  );
}
