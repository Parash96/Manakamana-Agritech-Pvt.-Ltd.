import { useEffect, useRef, useState } from 'react';
import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { WhatsAppIcon } from '../components/BrandIcons.jsx';
import { normalizeNepalPhone } from '../chat/phone.js';
import { inquirySummary, submitInquiry, productLabel } from '../chat/handoff.js';

const EMPTY = { name: '', phone: '', location: '', product: '', quantity: '', message: '' };

/**
 * Contact details, a map that loads only when the section approaches, and the
 * inquiry form. With a Formspree ID the form posts there; without one it opens
 * the visitor's email app with the inquiry written out (spec §9 Q3).
 */
export default function Contact({ navigate = (url) => { window.location.href = url; }, fetchImpl }) {
  const { t, lang } = useLang();
  const c = site.contact;
  const s = site.contactSection;
  const F = s.form;
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // null | 'sending' | 'sent' | 'mail' | 'failed'
  const [showMap, setShowMap] = useState(false);
  const sectionRef = useRef(null);
  const fieldRefs = useRef({});

  // Load the Google Map only when the section is close to the viewport.
  useEffect(() => {
    const el = sectionRef.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShowMap(true);
        io.disconnect();
      }
    }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!values.name.trim()) er.name = F.errors.required;
    if (!normalizeNepalPhone(values.phone)) er.phone = values.phone.trim() ? F.errors.phone : F.errors.required;
    if (!values.location.trim()) er.location = F.errors.required;
    return er;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    const firstBad = ['name', 'phone', 'location'].find((k) => er[k]);
    if (firstBad) {
      fieldRefs.current[firstBad]?.focus();
      return;
    }
    const data = {
      name: values.name.trim(),
      phone: normalizeNepalPhone(values.phone),
      location: values.location.trim(),
      product: values.product || null,
      quantity: values.quantity.trim() || null,
      message: values.message.trim() || null,
    };
    if (!c.formspreeId) {
      const subject = `Website inquiry: ${data.name}${data.product ? ` (${productLabel(data.product, 'en')})` : ''}`;
      const body = `${inquirySummary(data, 'en')}${data.message ? `\n\n${data.message}` : ''}`;
      setStatus('mail');
      navigate(`mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      return;
    }
    setStatus('sending');
    const res = await submitInquiry(data, { lang, source: 'contact-form', ...(fetchImpl ? { fetchImpl } : {}) });
    if (res.ok) {
      setStatus('sent');
      setValues(EMPTY);
    } else {
      setStatus('failed');
    }
  };

  const field = (k, label, props = {}, hint) => {
    const id = `cf-${k}`;
    const err = errors[k];
    const Tag = props.as ?? 'input';
    const { as, children, ...rest } = props;
    return (
      <div className={k === 'message' ? 'sm:col-span-2' : ''}>
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-primary">{t(label)}</label>
        <Tag
          id={id}
          ref={(el) => (fieldRefs.current[k] = el)}
          value={values[k]}
          onChange={set(k)}
          aria-invalid={err ? 'true' : undefined}
          aria-describedby={err ? `${id}-err` : hint ? `${id}-hint` : undefined}
          className={`w-full rounded-2xl border bg-white px-4 py-3 text-[1rem] text-ink outline-none transition-colors focus-visible:border-primary ${err ? 'border-red-700' : 'border-line'} ${Tag === 'textarea' ? 'min-h-32' : 'min-h-12'}`}
          {...rest}
        >
          {children}
        </Tag>
        {hint && !err && <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{t(hint)}</p>}
        {err && <p id={`${id}-err`} className="mt-1.5 text-sm font-medium text-red-800">{t(err)}</p>}
      </div>
    );
  };

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapQuery)}`;
  const linkCls = 'inline-flex min-h-11 items-center gap-3 font-medium text-primary underline-offset-4 hover:underline';

  return (
    <section id="contact" ref={sectionRef} data-live aria-labelledby="contact-title" className="field-light field-leaf relative overflow-hidden py-24 md:py-36">
      <div className="wrap">
        <SectionHeading id="contact-title" eyebrow={t(s.eyebrow)} title={t(s.heading)} />
        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <dl className="space-y-5">
              <div>
                <dt className="text-sm font-semibold tracking-wide text-soil uppercase">{t(s.labels.address)}</dt>
                <dd className="mt-1 flex items-start gap-3 text-lg"><MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{t(c.address)}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold tracking-wide text-soil uppercase">{t(s.labels.phone)}</dt>
                <dd><a href={c.phoneHref} className={linkCls}><Phone className="h-5 w-5" aria-hidden="true" />{c.phone}</a></dd>
              </div>
              <div>
                <dt className="text-sm font-semibold tracking-wide text-soil uppercase">{t(s.labels.whatsapp)}</dt>
                <dd><a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer" className={linkCls}><WhatsAppIcon className="h-5 w-5" />WhatsApp {c.phone}</a></dd>
              </div>
              <div>
                <dt className="text-sm font-semibold tracking-wide text-soil uppercase">{t(s.labels.email)}</dt>
                <dd><a href={`mailto:${c.email}`} className={linkCls}><Mail className="h-5 w-5 shrink-0" aria-hidden="true" /><span>{c.email.split("@")[0]}<wbr />@{c.email.split("@")[1]}</span></a></dd>
              </div>
            </dl>
            <div className="mt-8 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line">
              {showMap && (
                <iframe
                  title={t(s.labels.map)}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&z=14&output=embed`}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              )}
            </div>
            <a href={mapsLink} target="_blank" rel="noopener noreferrer" className={`${linkCls} mt-2`}>
              {t(s.labels.openMap)} <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <form onSubmit={onSubmit} noValidate className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line sm:p-10">
            <h3 className="text-2xl font-semibold text-primary">{t(F.heading)}</h3>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {field('name', F.name, { type: 'text', autoComplete: 'name', required: true })}
              {field('phone', F.phone, { type: 'tel', autoComplete: 'tel', inputMode: 'tel', required: true, placeholder: '98XXXXXXXX' })}
              {field('location', F.location, { type: 'text', autoComplete: 'address-level2', required: true })}
              {field('product', F.product, {
                as: 'select',
                children: [
                  <option key="" value="">{t(F.productAny)}</option>,
                  ...site.products.map((p) => <option key={p.id} value={p.id}>{t(p.name)}</option>),
                ],
              })}
              {field('quantity', F.quantity, { type: 'text' }, F.quantityHint)}
              {field('message', F.message, { as: 'textarea', rows: 4 })}
            </div>
            <button type="submit" disabled={status === 'sending'} className="btn btn-primary mt-7 w-full sm:w-auto">
              {t(status === 'sending' ? F.sending : F.submit)}
            </button>
            <div className="mt-4 min-h-6">
              {status === 'sent' && <p role="status" className="font-medium text-primary">{t(F.sent)}</p>}
              {status === 'mail' && <p role="status" className="font-medium text-primary">{t(F.mailFallback)}</p>}
              {status === 'failed' && <p role="alert" className="font-medium text-red-800">{t(F.failed)}</p>}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
