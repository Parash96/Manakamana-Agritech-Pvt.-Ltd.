import { useEffect, useRef, useState } from 'react';
import { Menu, X, Phone, ShoppingBasket } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { openChat } from '../chat/chatBus.js';
import Emblem from './Emblem.jsx';
import { useOptionalCart } from '../cart/CartProvider.jsx';
import { formatNumber } from '../i18n/formatNumber.js';
import { FacebookIcon, WhatsAppIcon } from './BrandIcons.jsx';

/** Fixed header: emblem left; language, Contact Us and the slide-out menu right. */
export default function Header() {
  const { t, lang, otherLangHref } = useLang();
  const [open, setOpen] = useState(false);
  const cart = useOptionalCart();
  const count = cart?.totals.count ?? 0;
  const btnRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.querySelector('a')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
      // Keep Tab inside the open panel.
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll('a,button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('menu-open');
    window.__lenis?.stop();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
      window.__lenis?.start();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
      <div className="wrap">
        <div className="flex items-center gap-2 rounded-full bg-surface/85 py-1.5 pr-1.5 pl-2 shadow-[0_8px_30px_-18px_rgb(20_40_25/0.5)] ring-1 ring-line/70 backdrop-blur-md sm:gap-3">
          <a href="#home" className="flex min-h-11 items-center gap-2.5 rounded-full pr-2" aria-label={`${site.contact.companyName} — ${t(site.nav.links[0].label)}`}>
            <Emblem decorative className="h-10 w-10 text-primary sm:h-11 sm:w-11" />
            <span className="hidden font-display text-[1.05rem] leading-none font-semibold text-primary sm:block">
              Manakamana <span className="text-soil">Agritech</span>
            </span>
          </a>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <a
              href={otherLangHref}
              lang={lang === 'en' ? 'ne' : 'en'}
              aria-label={t(site.nav.langSwitchLabel)}
              className="grid min-h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold text-primary hover:bg-ground"
            >
              {t(site.nav.langSwitch)}
            </a>
            {cart && (
              <button
                type="button"
                onClick={cart.open}
                className="relative grid h-11 w-11 place-items-center rounded-full text-primary ring-1 ring-line hover:bg-ground"
                aria-label={t(site.cart.headerLabel, { n: formatNumber(count, lang) })}
              >
                <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
                {count > 0 && (
                  <span key={count} className="cart-count absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#C2410C] px-1 text-[0.7rem] font-bold text-white tabular-nums" aria-hidden="true">
                    {formatNumber(Math.min(count, 99), lang)}
                  </span>
                )}
              </button>
            )}
            <button type="button" onClick={() => openChat({ intent: 'contact' })} className="btn btn-primary min-h-11 px-4 py-2 text-sm sm:px-5">
              {t(site.nav.contactButton)}
            </button>
            <button
              ref={btnRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={t(open ? site.nav.menuClose : site.nav.menuOpen)}
              className="grid h-11 w-11 place-items-center rounded-full bg-primary text-ground hover:bg-primary-dark"
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <>
          <div className="menu-backdrop fixed inset-0 -z-10 bg-ink/40" onClick={close} aria-hidden="true" />
          <div
            id="site-menu"
            ref={panelRef}
            className="menu-panel fixed inset-y-0 right-0 -z-[5] flex w-[min(28rem,100vw)] flex-col bg-primary px-8 pt-28 pb-10 text-ground sm:px-12"
          >
            <nav aria-label={t(site.nav.menuLabel)}>
            <ul className="space-y-1">
              {site.nav.links.map((l, i) => (
                <li key={l.id} style={{ '--i': i }} className="menu-item">
                  <a href={`#${l.id}`} onClick={close} className="block py-2 font-display text-[clamp(2rem,6vw,2.75rem)] leading-tight font-semibold hover:text-leaf-light">
                    {t(l.label)}
                  </a>
                </li>
              ))}
            </ul>
            </nav>
            <div className="mt-auto space-y-3 text-ground/85">
              <a href={site.contact.phoneHref} className="flex min-h-11 items-center gap-3 hover:text-ground">
                <Phone className="h-5 w-5" aria-hidden="true" /> {site.contact.phone}
              </a>
              <a href={`https://wa.me/${site.contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 hover:text-ground">
                <WhatsAppIcon className="h-5 w-5" /> WhatsApp
              </a>
              <a href={site.contact.facebook} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 hover:text-ground">
                <FacebookIcon className="h-5 w-5" /> Facebook
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
