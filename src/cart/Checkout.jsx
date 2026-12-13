import { useState } from 'react';
import { ArrowLeft, Copy, Mail, Phone, X } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { normalizeNepalPhone } from '../chat/phone.js';
import Modal from '../components/Modal.jsx';
import { WhatsAppIcon } from '../components/BrandIcons.jsx';
import CartLines, { CartTotal } from './CartLines.jsx';
import { buildOrderMessage, mailtoOrderUrl, whatsappOrderUrl } from './orderMessage.js';
import { useCart } from './CartProvider.jsx';

const FIELDS = ['name', 'phone', 'address', 'district'];

/**
 * Checkout: name, mobile (validated), delivery address, district, optional note. Builds the
 * order message in the page language and opens WhatsApp; Call, Email and Copy are fallbacks.
 * The cart is cleared only after the visitor confirms the message went through.
 */
export default function Checkout() {
  const { t, lang } = useLang();
  const cart = useCart();
  const k = site.checkout;
  const [form, setForm] = useState({ name: '', phone: '', address: '', district: '', note: '' });
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState('form'); // form | confirm | done
  const [copied, setCopied] = useState(false);
  if (!cart.ui.checkout) return null;

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const er = {};
    for (const f of FIELDS) if (!form[f].trim()) er[f] = t(k.errors.required);
    if (form.phone.trim() && !normalizeNepalPhone(form.phone)) er.phone = t(k.errors.phone);
    setErrors(er);
    const first = FIELDS.find((f) => er[f]);
    if (first) document.getElementById(`co-${first}`)?.focus();
    return !first;
  };

  const message = () =>
    buildOrderMessage({
      lines: cart.lines,
      customer: { ...form, name: form.name.trim(), phone: normalizeNepalPhone(form.phone) ?? form.phone.trim(), address: form.address.trim(), district: form.district.trim() },
      lang,
    });

  const sendWhatsApp = (e) => {
    e.preventDefault();
    if (!validate()) return;
    window.open(whatsappOrderUrl(site.contact.whatsapp, message()), '_blank', 'noopener,noreferrer');
    setStage('confirm');
  };
  const sendEmail = () => {
    if (!validate()) return;
    window.location.href = mailtoOrderUrl(site.contact.email, t(k.message.subject), message());
    setStage('confirm');
  };
  const copy = async () => {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(message());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      setStage('confirm');
    } catch {
      /* clipboard blocked: the WhatsApp and email buttons still work */
    }
  };
  const finish = () => {
    cart.sent();
    setStage('form');
  };
  const close = () => {
    if (stage === 'done') finish();
    else cart.closeCheckout();
  };

  const input = 'mt-1.5 h-12 w-full rounded-2xl bg-surface px-4 text-base ring-1 ring-line focus:ring-2 focus:ring-leaf';
  const err = (f) => errors[f] && <p id={`co-${f}-err`} className="mt-1 text-sm text-[#A3341F]">{errors[f]}</p>;
  const aria = (f) => ({ 'aria-invalid': errors[f] ? true : undefined, 'aria-describedby': errors[f] ? `co-${f}-err` : f === 'phone' ? 'co-phone-hint' : undefined });

  return (
    <Modal onClose={close} labelledBy="checkout-title" className="max-h-[94svh] w-full max-w-3xl overflow-y-auto rounded-t-[var(--radius-card)] bg-ground sm:rounded-[var(--radius-card)]">
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-ground/95 px-5 py-3 backdrop-blur sm:px-8">
        {stage === 'form' && (
          <button type="button" onClick={cart.open} className="flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-primary hover:bg-surface">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t(k.back)}
          </button>
        )}
        <button type="button" onClick={close} data-autofocus className="ml-auto grid h-11 w-11 place-items-center rounded-full text-primary ring-1 ring-line hover:bg-surface" aria-label={t(k.close)}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="px-5 pt-5 pb-8 sm:px-8">
        <h2 id="checkout-title" className="text-[clamp(1.7rem,4vw,2.3rem)] font-bold text-primary">{t(k.title)}</h2>

        {stage === 'done' ? (
          <div role="status" className="mt-6 rounded-3xl bg-surface p-6">
            <p className="text-lg font-semibold text-primary">{t(k.done)}</p>
            <button type="button" onClick={finish} className="btn btn-primary mt-5">{t(site.productsSection.close)}</button>
          </div>
        ) : stage === 'confirm' ? (
          <div className="mt-6 rounded-3xl bg-surface p-6">
            <p className="text-lg font-semibold text-primary">{t(k.confirmQuestion)}</p>
            {copied && <p role="status" className="mt-2 text-sm text-primary">{t(k.copied)}</p>}
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => { cart.clear(); setStage('done'); }} className="btn btn-primary">{t(k.confirmYes)}</button>
              <button type="button" onClick={() => setStage('form')} className="btn btn-ghost text-primary">{t(k.confirmNo)}</button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-2 max-w-[44rem] text-muted">{t(k.intro)}</p>
            <div className="mt-6 grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
              <form noValidate onSubmit={sendWhatsApp} className="space-y-4" aria-labelledby="checkout-title">
                <div>
                  <label htmlFor="co-name" className="text-sm font-semibold text-primary">{t(k.name)}</label>
                  <input id="co-name" autoComplete="name" value={form.name} onChange={set('name')} className={input} {...aria('name')} />
                  {err('name')}
                </div>
                <div>
                  <label htmlFor="co-phone" className="text-sm font-semibold text-primary">{t(k.phone)}</label>
                  <input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} className={input} {...aria('phone')} />
                  <p id="co-phone-hint" className="mt-1 text-xs text-muted">{t(k.phoneHint)}</p>
                  {err('phone')}
                </div>
                <div>
                  <label htmlFor="co-address" className="text-sm font-semibold text-primary">{t(k.address)}</label>
                  <input id="co-address" autoComplete="street-address" placeholder={t(k.addressHint)} value={form.address} onChange={set('address')} className={input} {...aria('address')} />
                  {err('address')}
                </div>
                <div>
                  <label htmlFor="co-district" className="text-sm font-semibold text-primary">{t(k.district)}</label>
                  <input id="co-district" autoComplete="address-level2" value={form.district} onChange={set('district')} className={input} {...aria('district')} />
                  {err('district')}
                </div>
                <div>
                  <label htmlFor="co-note" className="text-sm font-semibold text-primary">{t(k.note)}</label>
                  <textarea id="co-note" rows={3} value={form.note} onChange={set('note')} className="mt-1.5 w-full rounded-2xl bg-surface px-4 py-3 text-base ring-1 ring-line focus:ring-2 focus:ring-leaf" />
                </div>
                <button type="submit" className="btn btn-primary w-full">
                  <WhatsAppIcon className="h-5 w-5" /> {t(k.send)}
                </button>
                <div className="grid gap-2 sm:grid-cols-3">
                  <a href={site.contact.phoneHref} className="btn btn-ghost min-h-11 px-3 py-2 text-sm text-primary">
                    <Phone className="h-4 w-4" aria-hidden="true" /> <span>{t(k.orCall, { phone: site.contact.phone })}</span>
                  </a>
                  <button type="button" onClick={sendEmail} className="btn btn-ghost min-h-11 px-3 py-2 text-sm text-primary">
                    <Mail className="h-4 w-4" aria-hidden="true" /> {t(k.email)}
                  </button>
                  <button type="button" onClick={copy} className="btn btn-ghost min-h-11 px-3 py-2 text-sm text-primary">
                    <Copy className="h-4 w-4" aria-hidden="true" /> {t(k.copy)}
                  </button>
                </div>
              </form>
              <aside aria-labelledby="co-summary" className="h-fit rounded-3xl bg-surface p-5">
                <h3 id="co-summary" className="text-lg font-semibold text-primary">{t(k.summary)}</h3>
                <CartLines editable={false} />
                <div className="border-t border-line pt-4"><CartTotal /></div>
              </aside>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
