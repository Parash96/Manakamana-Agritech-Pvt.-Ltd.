import { I18nProvider, langFromPath } from './i18n/I18nProvider.jsx';
import Hero from './components/Hero.jsx';

export default function App({ lang = typeof window !== 'undefined' ? langFromPath(window.location.pathname) : 'en' }) {
  return (
    <I18nProvider lang={lang}>
      <main id="main">
        <Hero />
        <section id="problem" style={{ minHeight: '200vh' }} />
      </main>
    </I18nProvider>
  );
}
