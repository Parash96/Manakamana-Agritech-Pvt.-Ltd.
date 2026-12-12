import { Mail, MapPin, Phone } from 'lucide-react';
import site from '../config/site.config.js';
import credits from '../assets/photo-credits.json';
import { useLang } from '../i18n/I18nProvider.jsx';
import Emblem from './Emblem.jsx';
import { FacebookIcon, WhatsAppIcon } from './BrandIcons.jsx';

export default function Footer() {
  const { t } = useLang();
  const f = site.footer;
  const c = site.contact;
  const linkCls = 'inline-flex min-h-11 items-center gap-2 text-ground/80 hover:text-ground';
  return (
    <footer className="bg-primary-dark pt-20 pb-28 text-ground">
      <div className="wrap grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <Emblem className="h-24 w-24 text-ground" />
          <p className="mt-5 max-w-xs font-display text-xl leading-snug font-semibold">{t(f.tagline)}</p>
          <a href={c.facebook} target="_blank" rel="noopener noreferrer" className={`${linkCls} mt-4`}>
            <FacebookIcon className="h-5 w-5" /> {t(f.follow)}
          </a>
        </div>
        <div>
          <h2 className="mb-3 font-body text-sm font-semibold tracking-[0.14em] text-leaf-light uppercase">{t(f.quickLinks)}</h2>
          <ul>
            {site.nav.links.map((l) => (
              <li key={l.id}><a href={`#${l.id}`} className={linkCls}>{t(l.label)}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-body text-sm font-semibold tracking-[0.14em] text-leaf-light uppercase">{t(f.productsTitle)}</h2>
          <ul>
            {site.products.map((p) => (
              <li key={p.id}><a href="#products" className={linkCls}>{t(p.name)}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-body text-sm font-semibold tracking-[0.14em] text-leaf-light uppercase">{t(f.contactTitle)}</h2>
          <ul>
            <li className="flex min-h-11 items-center gap-2 text-ground/80"><MapPin className="h-5 w-5 shrink-0" aria-hidden="true" /> {t(c.address)}</li>
            <li><a href={c.phoneHref} className={linkCls}><Phone className="h-5 w-5" aria-hidden="true" />{c.phone}</a></li>
            <li><a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer" className={linkCls}><WhatsAppIcon className="h-5 w-5" />WhatsApp</a></li>
            <li><a href={`mailto:${c.email}`} className={`${linkCls} break-all`}><Mail className="h-5 w-5 shrink-0" aria-hidden="true" />{c.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap mt-16 flex flex-col gap-3 border-t border-white/15 pt-8 text-sm text-ground/65 md:flex-row md:items-start md:justify-between">
        <p>{t(f.copyright)}</p>
        <p className="max-w-2xl md:text-right">
          {t(f.photoCredits)}{' '}
          {credits.map((cr, i) => (
            <span key={cr.name}>
              <a href={cr.page} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{cr.by}</a>{' '}
              (<a href={cr.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{cr.licence}</a>){i < credits.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
