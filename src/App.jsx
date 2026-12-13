import { lazy, Suspense, useEffect } from 'react';
import site from './config/site.config.js';
import { I18nProvider, langFromPath } from './i18n/I18nProvider.jsx';
import { t } from './i18n/t.js';
import { useLenis } from './motion/useLenis.js';
import { initRipples } from './motion/ripple.js';
import { initInView } from './motion/inView.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Footer from './components/Footer.jsx';
import Problem from './sections/Problem.jsx';
import Solution from './sections/Solution.jsx';
import Features from './sections/Features.jsx';
import About from './sections/About.jsx';
import WhyOrganic from './sections/WhyOrganic.jsx';
import ProductRing from './sections/ProductRing.jsx';
import Gallery from './sections/Gallery.jsx';
import Contact from './sections/Contact.jsx';
import Testimonials from './sections/Testimonials.jsx';
import FinalCta from './sections/FinalCta.jsx';
import ChatWidget from './chat/ChatWidget.jsx';
import { CartProvider } from './cart/CartProvider.jsx';
import { useOptionalCart } from './cart/CartProvider.jsx';
import CartBar from './cart/CartBar.jsx';
import Deferred from './components/Deferred.jsx';

// Not needed for the first paint: loaded when opened, or after hydration when idle.
const CartDrawer = lazy(() => import('./cart/CartDrawer.jsx'));
const Checkout = lazy(() => import('./cart/Checkout.jsx'));
const Ambient = lazy(() => import('./motion/Ambient.jsx'));
const Cursor = lazy(() => import('./motion/Cursor.jsx'));

function CartPanels() {
  const cart = useOptionalCart();
  return (
    <Suspense fallback={null}>
      {cart?.ui.drawer && <CartDrawer />}
      {cart?.ui.checkout && <Checkout />}
    </Suspense>
  );
}

/** The whole one-page site. `lang` comes from the URL (/ = en, /ne/ = ne). */
export default function App({ lang = typeof window !== 'undefined' ? langFromPath(window.location.pathname) : 'en' }) {
  useLenis();
  useEffect(() => initRipples(), []);
  useEffect(() => initInView(), []);
  return (
    <I18nProvider lang={lang}>
      <CartProvider>
      <a href="#products" className="skip-link">{t(site.nav.skipToContent, lang)}</a>
      <Header />
      <main id="main">
        <Hero />
        <ProductRing />
        <Problem />
        <Solution />
        <Features />
        <About />
        <WhyOrganic />
        <Gallery />
        <Testimonials />
        <FinalCta />
        <Contact />
      </main>
      <Footer />
      <Deferred><Ambient /></Deferred>
      <CartBar />
      <CartPanels />
      <ChatWidget />
      <Deferred><Cursor /></Deferred>
      </CartProvider>
    </I18nProvider>
  );
}
