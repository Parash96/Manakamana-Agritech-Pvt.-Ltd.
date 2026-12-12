import { useCallback, useEffect, useRef, useState } from 'react';
import { Leaf, MessageCircle, Minus, Phone, Send, X, RotateCcw } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { initialState, reducer } from './machine.js';
import { whatsappUrl, submitInquiry } from './handoff.js';
import { loadChat, saveChat, clearChat } from './storage.js';
import { onOpenChat } from './chatBus.js';
import { WhatsAppIcon, MessengerIcon } from '../components/BrandIcons.jsx';

const C = site.chat;
const TEXT_STEPS = ['quantity', 'name', 'phone', 'location'];
const INPUT_TYPE = { phone: 'tel', name: 'text', location: 'text', quantity: 'text' };
const INPUT_AUTOCOMPLETE = { phone: 'tel', name: 'name', location: 'address-level2', quantity: 'off' };

function botText(msg, t) {
  if (msg.key === 'greeting') return t(C.greeting);
  if (msg.key === 'confirm') return t(C.confirm, msg.vars);
  if (msg.key === 'person') return t(C.person);
  return t(C.ask[msg.key] ?? '');
}

const ALL_CHOICES = [...C.quickReplies, ...C.productChoices, ...C.buyerTypes, ...Object.values(C.quantityChoices).flat()];
function userText(msg, t, group) {
  if (msg.text) return msg.text;
  const lists = { greet: C.quickReplies, product: C.productChoices, buyerType: C.buyerTypes };
  const found = (lists[group] ?? ALL_CHOICES).find((c) => c.value === msg.choice) ?? ALL_CHOICES.find((c) => c.value === msg.choice);
  return found ? t(found.label) : msg.choice;
}

function choicesFor(state) {
  if (state.step === 'greet') return C.quickReplies;
  if (state.step === 'product') return C.productChoices;
  if (state.step === 'buyerType') return C.buyerTypes;
  if (state.step === 'quantity') return C.quantityChoices[state.data.buyerType] ?? C.quantityChoices.farm;
  return [];
}

/**
 * Krishi Sathi: floating inquiry assistant (spec §6.6).
 * typingDelay: ms of "typing…" before each bot message (0 under reduced motion / tests).
 */
export default function ChatWidget({ typingDelay }) {
  const { t, lang, otherLangHref } = useLang();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState(initialState);
  const [shown, setShown] = useState(1); // messages revealed so far
  const [typing, setTyping] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // Result of the email hand-off: null = pending/unknown, true = reached the team, false = not sent.
  const [sendOk, setSendOk] = useState(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [seen, setSeen] = useState(false);
  const [text, setText] = useState('');
  const [delay, setDelay] = useState(typingDelay ?? 750);

  const launcherRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const restored = useRef(false);

  // Restore the session after hydration (keeps server and client markup identical).
  useEffect(() => {
    if (typingDelay === undefined && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setDelay(0);
    const saved = loadChat();
    if (saved?.state) {
      setState(saved.state);
      setShown(saved.state.messages.length);
      setSubmitted(!!saved.submitted);
      setSeen(true);
      if (saved.open) setOpen(true);
    }
    restored.current = true;
  }, [typingDelay]);

  // Persist on every change.
  useEffect(() => {
    if (restored.current) saveChat({ state, open, submitted });
  }, [state, open, submitted]);

  // Reveal messages one at a time with a typing indicator before bot messages.
  useEffect(() => {
    if (!open || shown >= state.messages.length) {
      setTyping(false);
      return undefined;
    }
    const next = state.messages[shown];
    if (next.from === 'user') {
      setShown((n) => n + 1);
      return undefined;
    }
    setTyping(true);
    const id = setTimeout(() => {
      setTyping(false);
      setShown((n) => n + 1);
    }, delay);
    return () => clearTimeout(id);
  }, [open, shown, state.messages, delay]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown, typing]);

  const caughtUp = shown >= state.messages.length && !typing;

  // Email a copy once the inquiry is complete (fire and forget; WhatsApp stays available).
  useEffect(() => {
    if (state.step === 'confirm' && caughtUp && !submitted) {
      setSubmitted(true);
      setSendOk(null);
      submitInquiry(state.data, { lang, source: 'chat' }).then((r) => setSendOk(!!r?.ok), () => setSendOk(false));
    }
  }, [state.step, state.data, caughtUp, submitted, lang]);

  const dispatch = useCallback((action) => setState((s) => reducer(s, action)), []);

  const openPanel = useCallback(() => {
    setOpen(true);
    setSeen(true);
  }, []);

  // Buttons anywhere on the page: Contact Us, Inquire Now, Request a Quote…
  useEffect(
    () =>
      onOpenChat(({ product }) => {
        if (product) {
          if (stateRef.current.done) {
            // A finished inquiry: start a new one that is sent and revealed afresh.
            setSubmitted(false);
            setSendOk(null);
            setShown(0);
            setState(reducer(initialState(), { type: 'PRESELECT', product }));
          } else {
            setState((s) => reducer(s, { type: 'PRESELECT', product }));
          }
        }
        openPanel();
      }),
    [openPanel],
  );

  // Focus the panel when it opens.
  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  // Focus the text box when a typed answer is expected.
  useEffect(() => {
    if (open && caughtUp && TEXT_STEPS.includes(state.step)) inputRef.current?.focus();
  }, [open, caughtUp, state.step]);

  const minimise = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };
  const close = () => {
    setOpen(false);
    setState(initialState());
    setShown(1);
    setSubmitted(false);
    clearChat();
    launcherRef.current?.focus();
  };
  const restart = () => {
    setState(initialState());
    setShown(0);
    setSubmitted(false);
    setSendOk(null);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      minimise();
    }
  };

  const sendText = (e) => {
    e.preventDefault();
    dispatch({ type: 'TEXT', value: text });
    setText('');
  };

  const visible = state.messages.slice(0, shown);
  const choices = caughtUp && !state.done ? choicesFor(state) : [];
  const showInput = caughtUp && TEXT_STEPS.includes(state.step);
  const showHandoff = caughtUp && (state.step === 'confirm' || state.step === 'person');

  // Track which step each user message answered, for label lookup.
  let lastStep = 'greet';
  const groups = visible.map((m) => {
    if (m.from === 'user') return m.group ?? lastStep;
    lastStep = m.key === 'greeting' ? 'greet' : m.key;
    return null;
  });

  return (
    <div className="fixed right-4 bottom-4 z-[60] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby="ks-title"
          tabIndex={-1}
          onKeyDown={onKeyDown}
          className="chat-panel flex max-h-[min(40rem,calc(100svh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-surface shadow-[0_24px_60px_-20px_rgb(20_40_25/0.45)] outline-none ring-1 ring-line"
        >
          <header className="flex items-center gap-3 bg-primary px-4 py-3 text-ground">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-leaf text-on-leaf" aria-hidden="true">
              <Leaf className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="ks-title" className="font-display text-lg leading-tight font-semibold">{t(C.name)}</h2>
              <p className="truncate text-xs text-ground/75">{t(C.subtitle)}</p>
            </div>
            <a href={`${otherLangHref}#contact`} className="rounded-full px-2.5 py-2 text-sm font-semibold underline-offset-4 hover:underline" aria-label={t(site.nav.langSwitchLabel)} lang={lang === 'en' ? 'ne' : 'en'}>
              {t(site.nav.langSwitch)}
            </a>
            <button type="button" onClick={minimise} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label={t(C.minimize)}>
              <Minus className="h-5 w-5" />
            </button>
            <button type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label={t(C.close)}>
              <X className="h-5 w-5" />
            </button>
          </header>

          <div ref={listRef} data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite" aria-relevant="additions">
            {visible.map((m, i) =>
              m.from === 'bot' ? (
                <p key={i} className="chat-msg max-w-[85%] rounded-2xl rounded-tl-md bg-ground px-4 py-2.5 text-[0.95rem] text-ink">
                  {botText(m, t)}
                </p>
              ) : (
                <p key={i} className="chat-msg ml-auto max-w-[80%] rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-[0.95rem] text-ground">
                  {userText(m, t, groups[i])}
                </p>
              ),
            )}
            {typing && (
              <p className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-ground px-4 py-3" role="status">
                <span className="sr-only">{t(C.typing)}</span>
                <span className="typing-dot" aria-hidden="true" />
                <span className="typing-dot [animation-delay:.15s]" aria-hidden="true" />
                <span className="typing-dot [animation-delay:.3s]" aria-hidden="true" />
              </p>
            )}

            {showHandoff && (
              <div className="space-y-2 pt-1">
                {state.step === 'person' ? (
                  <a href={site.contact.phoneHref} className="handoff-btn bg-primary text-ground">
                    <Phone className="h-5 w-5" aria-hidden="true" /> {t(C.callUs, { phone: site.contact.phone })}
                  </a>
                ) : (
                  sendOk === false ? (
                    <p className="rounded-xl bg-[#FFF4E0] p-3 text-sm font-medium text-ink" role="status">{t(C.handoffNeeded)}</p>
                  ) : (
                    <p className="text-sm text-muted">{t(C.handoffIntro)}</p>
                  )
                )}
                <a href={whatsappUrl(state.data, lang)} target="_blank" rel="noopener noreferrer" className="handoff-btn bg-[#25D366] text-[#0B3D1E]">
                  <WhatsAppIcon className="h-5 w-5" /> {t(C.whatsapp)}
                </a>
                <a href={site.contact.messenger} target="_blank" rel="noopener noreferrer" className="handoff-btn bg-[#E7F0FF] text-[#0A3D91]">
                  <MessengerIcon className="h-5 w-5" /> {t(C.messenger)}
                </a>
                <button type="button" onClick={restart} className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-primary underline-offset-4 hover:underline">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t(C.restart)}
                </button>
              </div>
            )}
          </div>

          {choices.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
              {choices.map((c) => (
                <button key={c.value} type="button" className="chip" onClick={() => dispatch({ type: 'QUICK', value: c.value })}>
                  {t(c.label)}
                </button>
              ))}
            </div>
          )}

          {showInput && (
            <form onSubmit={sendText} className="flex items-center gap-2 border-t border-line px-3 py-3">
              <label htmlFor="ks-input" className="sr-only">{t(C.inputLabel)}</label>
              <input
                id="ks-input"
                ref={inputRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                type={INPUT_TYPE[state.step]}
                autoComplete={INPUT_AUTOCOMPLETE[state.step]}
                inputMode={state.step === 'phone' ? 'tel' : undefined}
                maxLength={200}
                placeholder={state.step === 'phone' ? '98XXXXXXXX' : ''}
                className="min-h-11 flex-1 rounded-full border border-line bg-white px-4 text-[1rem] text-ink outline-none focus-visible:border-primary"
              />
              <button type="submit" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-leaf text-on-leaf hover:bg-leaf-light" aria-label={t(C.send)}>
                <Send className="h-5 w-5" />
              </button>
            </form>
          )}
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? minimise() : openPanel())}
        aria-label={t(C.open)}
        aria-expanded={open}
        className="chat-launcher relative grid h-16 w-16 place-items-center rounded-full bg-leaf text-on-leaf shadow-[0_12px_30px_-10px_rgb(16_48_26/0.6)] transition-transform hover:-translate-y-0.5 hover:bg-leaf-light"
      >
        {!open && <span className="chat-pulse" aria-hidden="true" />}
        {open ? <X className="h-7 w-7" aria-hidden="true" /> : <MessageCircle className="h-7 w-7" aria-hidden="true" />}
        {!open && <Leaf className="absolute h-3.5 w-3.5 translate-y-[-1px]" aria-hidden="true" />}
        {!seen && !open && <span className="absolute top-1 right-1 h-3.5 w-3.5 rounded-full bg-emblem ring-2 ring-ground" aria-hidden="true" />}
      </button>
    </div>
  );
}
