# Manakamana Agritech Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fast, bilingual (EN / नेपाली) one-page React site for Manakamana Agritech with a scroll-scrubbed "emblem falls into water and dissolves into soil" WebGL intro, product modals and the Krishi Sathi inquiry chatbot.

**Architecture:** Vite + React SPA, prerendered at build into `/index.html` (en) and `/ne/index.html` (ne). All copy, contacts, products and image references live in `src/config/site.config.js`. Pure logic (i18n lookup, chat state machine, WhatsApp/Formspree payloads, hero phase mapping, phone validation) lives in small modules with Vitest tests; UI components consume them. The intro is one hand-written WebGL fragment shader driven by a single GSAP ScrollTrigger `progress`.

**Tech Stack:** Node 26, Vite 6, React 19, Tailwind CSS 4 (`@tailwindcss/vite`), GSAP 3 + ScrollTrigger + `@gsap/react`, Lenis, lucide-react, Vitest + @testing-library/react + jsdom, sharp (image pipeline), git.

**Spec:** `docs/superpowers/specs/2026-12-12-manakamana-website-design.md` (approved 2026-12-12). Read it with this plan; section refs like §6.3 point there.

## Global Constraints

- Node at `~/.local/node/bin` — prefix commands with `export PATH="$HOME/.local/node/bin:$PATH"`.
- Every visible string comes from `site.config.js` as `{ en, ne }`; no hard-coded copy in components.
- Contacts: phone/WhatsApp `+977 9801069699` (wa.me id `9779801069699`), email `manakamanaagritech@gmail.com`, address "Dibyanagar, Chitwan (Bharatpur), Nepal", Messenger `https://m.me/manakamanaagritech`, Facebook `https://www.facebook.com/manakamanaagritech/`, canonical `https://manakamanaagritech.com.np`.
- Palette tokens: ground `#F4EDE6`, surface `#FBF8F4`, ink `#1A2A1E`, primary `#1E4D2B`, soil `#6B4A2F`, leaf `#6DBE45`, on-leaf `#10301A`, emblem orange `#F26A21` (emblem + chat unread dot only).
- Fonts: Clash Display 600/700 (headings), Inter 400/500/600 (body), Mukta 400/600/700 (Nepali) — all self-hosted woff2, `font-display: swap`.
- SEO title verbatim: `Manakamana Agritech | Organic Fertilizer Manufacturer in Chitwan, Nepal`.
- Chat greeting verbatim (en): `Namaste! 🙏 Welcome to Manakamana Agritech. Thank you for your interest in our organic fertilizers. How can we help you today?`; confirm: `Thank you, {name}! Our team will contact you shortly.`
- Quick replies verbatim order: Organic Phosphate · Organic Carbon · Bone Meal · Price / Bulk Order · Become a Dealer · Talk to a Person.
- `prefers-reduced-motion: reduce` ⇒ no pin, no Lenis, no reveals/parallax/pulse/counters animation; content never left hidden.
- Never invent testimonials, statistics, pack sizes or prices: unknowns are `TODO` entries in config, rendered nowhere (or hidden behind a flag).
- Copy follows the taste skill's copy rules (`~/.claude/skills/design-taste-frontend/references/copy.md`): headings name things, buttons are verb + object, no slop words.
- Tap targets ≥ 44 px; text contrast ≥ 4.5:1; visible focus rings.
- Commit after each task (no attribution lines needed beyond the session's standard Co-Authored-By).

## Review Focus

1. Nepali phone input in every real shape (`9801069699`, `+977 980-1069699`, `00977 9801069699`, Devanagari digits `९८०१०६९६९९`) is accepted and normalised to `+9779801069699`; landlines like `056-123456` accepted as-is with ≥ 7 digits. → tests in Task 6.
2. WhatsApp text with Nepali script, `&`, `#`, emoji and newlines arrives intact (properly `encodeURIComponent`-ed). → test in Task 6.
3. Formspree missing ID / network failure / non-2xx: the user still sees the confirmation and the WhatsApp button, the inquiry stays in session, and an error is not shown as "sent". → tests in Task 6.
4. Switching language mid-chat (navigating `/` ↔ `/ne/`) keeps the conversation and step. → test in Task 6.
5. Resizing / rotating the phone or losing the WebGL context during the pinned intro: canvas resizes, ScrollTrigger refreshes, and on context loss the static hero shows. → tests in Task 4 (fallback selection) and manual check in Task 10.

---

### Task 1: Scaffold, design tokens, fonts

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/styles/index.css`, `public/fonts/*.woff2`, `.gitignore`, `vitest.setup.js`
- Test: `src/__tests__/smoke.test.jsx`

**Interfaces:**
- Produces: Tailwind theme tokens `bg-ground bg-surface text-ink text-primary bg-primary text-soil bg-leaf text-on-leaf text-emblem`, font utilities `font-display font-body font-ne`; `npm run dev|build|test|preview`.

- [ ] **Step 1:** `git init`; `npm create vite@latest . -- --template react` (keep existing `docs/`, `source-assets/`); install `gsap @gsap/react lenis lucide-react` and dev `tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event sharp`.
- [ ] **Step 2:** Download Clash Display (fontshare.com), Inter and Mukta (Google Fonts) woff2 into `public/fonts/`; declare `@font-face` + Tailwind v4 `@theme` tokens from Global Constraints in `src/styles/index.css`.
- [ ] **Step 3: Write smoke test** — `renders App without crashing` (`render(<App/>)`; expects `document.querySelector('main')` truthy).
- [ ] **Step 4:** `npm test -- --run` → PASS; `npm run build` → exit 0.
- [ ] **Step 5:** Commit `chore: scaffold vite react tailwind with brand tokens`.

### Task 2: Config + i18n

**Files:**
- Create: `src/config/site.config.js`, `src/i18n/I18nProvider.jsx`, `src/i18n/t.js`
- Test: `src/__tests__/config.test.js`, `src/__tests__/i18n.test.jsx`

**Interfaces:**
- Produces:
  - `site` (default export) with keys `seo, contact, nav, hero, problem{heading,body,stats[]}, solution, features[6], products[3], about{story,site,mission,vision}, whyOrganic{rows[],before,after}, gallery[], testimonials{show:false, items[]}, finalCta, contactSection, footer, chat, images`.
  - `stats[]` items: `{ value:number|null, suffix, label:{en,ne}, source:string|'TODO' }`.
  - `products[]` items: `{ id:'phosphate'|'carbon'|'bonemeal', name, short, description, benefits[], crops[], application, packSizes:string[]|'TODO', image }` (text fields `{en,ne}`).
  - `t(value, lang) -> string` (returns `value[lang]`, falls back to `value.en`, returns plain strings unchanged).
  - `<I18nProvider lang>` and `useLang() -> { lang, t, otherLangHref }`.

- [ ] **Step 1: Write tests** — `every {en,ne} pair in site has non-empty en and ne` (deep walk); `contact.whatsapp === '9779801069699'`; `products ids are phosphate,carbon,bonemeal`; `testimonials.show is false`; `t({en:'A',ne:'आ'},'ne') === 'आ'`; `t({en:'A'},'ne') === 'A'`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Write config. Sources: Appendix A of spec (headings, features, product one-liners, chat copy), Nepali brochure pages in `source-assets/facebook/brochure-page-*.jpg` (read them; transcribe Agri Mal description + usage table into `products[0].application`), slogan `मनकामना एग्री मलको शक्ति, कृषि उत्पादनमा उन्नति`. Stats: research real sourced Nepal figures (web search: soil organic matter decline Nepal NARC / Soil Management Directorate; chemical fertilizer import volumes) — record URL in `source`; no source ⇒ `value:null, source:'TODO'` and the counter is not rendered. Unknown pack sizes ⇒ `'TODO'`. Nepali for all strings.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: site config and i18n`.

### Task 3: Emblem SVG (owner sign-off checkpoint)

**Files:**
- Create: `src/assets/emblem.svg`, `src/components/Emblem.jsx`, `public/favicon.svg`, `public/apple-touch-icon.png`
- Test: `src/__tests__/emblem.test.jsx`

**Interfaces:**
- Produces: `<Emblem className title />` inline SVG with groups `#ring #text #temple #wheat-left #wheat-centre #wheat-right #dots #nepal`; `emblemSvgString` (raw import `?raw`) for the shader texture.

- [ ] **Step 1: Test** — renders `role="img"` with accessible name "Shree Manakamana Agritech Pvt. Ltd."; contains all 8 group ids.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Redraw from `source-assets/facebook/emblem-profile-720.jpg` (viewBox `0 0 720 720`, transparent ground): orange `#F26A21` ellipse ring + temple, green `#6DBE45` wheat, white lettering on a circular `<textPath>` (rounded bold font, outlined to paths with opentype.js or kept as text with a bundled font). Dark variant via `currentColor` for lettering on light ground.
- [ ] **Step 4:** Render side-by-side PNG (headless Chrome screenshot) with the original; Run tests → PASS.
- [ ] **Step 5:** **Checkpoint:** show the owner the comparison PNG; proceed with their approval (fallback per spec §9 if rejected).
- [ ] **Step 6:** Commit `feat: redrawn emblem svg`.

### Task 4: Hero — static shell, phase mapping, fallback selection

**Files:**
- Create: `src/hero/phases.js`, `src/hero/capabilities.js`, `src/components/Hero.jsx`
- Test: `src/__tests__/phases.test.js`, `src/__tests__/capabilities.test.js`

**Interfaces:**
- Produces:
  - `phaseAt(progress:number) -> { fall, splash, sink, dissolve, soil, headline }` each 0..1, using the spec §6.3 table boundaries `[0,.12,.22,.50,.75,1]`; `headline` ramps 0→1 over `.80–1.00`.
  - `heroMode({ reducedMotion, webgl, isMobile }) -> 'static'|'lite'|'full'`.
  - `<Hero />` renders the HTML layer (emblem, small line, Skip intro link to `#problem`, headline/subhead/Explore Products) and mounts `WaterCanvas` (Task 5) lazily when mode ≠ static.
- [ ] **Step 1: Tests** — `phaseAt(0)` all 0; `phaseAt(0.12).fall === 1`; `phaseAt(0.5).sink === 1 && phaseAt(0.5).dissolve === 0`; `phaseAt(1).headline === 1`; monotonic for 100 samples; clamps `-1`→0 and `2`→1. `heroMode({reducedMotion:true,webgl:true,isMobile:false})==='static'`; `{webgl:false}`⇒`'static'`; mobile⇒`'lite'`; desktop⇒`'full'`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Static mode: soil-and-roots background image, headline visible, no pin. Commit `feat: hero shell and phase mapping`.

### Task 5: Water shader (approach B)

**Files:**
- Create: `src/hero/water.frag.glsl`, `src/hero/quad.vert.glsl`, `src/hero/WaterRenderer.js`, `src/hero/WaterCanvas.jsx`, `src/hero/roots.svg`

**Interfaces:**
- Consumes: `phaseAt`, `heroMode`, `emblemSvgString`.
- Produces: `class WaterRenderer { constructor(canvas, {mode}); setProgress(p); resize(); start(); stop(); dispose(); onContextLost(cb) }`; `<WaterCanvas mode onFallback />` which owns the GSAP ScrollTrigger (`pin: heroSection, scrub: 0.6, end: mode==='full' ? '+=300%' : '+=180%'`) calling `renderer.setProgress`.

- [ ] **Step 1:** Rasterise `emblemSvgString` to a 1024² texture (mobile 512²) via `Image` + offscreen canvas.
- [ ] **Step 2:** Fragment shader uniforms: `uTime, uProgress, uRes, uEmblem, uMode`. Implement in order and eyeball each in `npm run dev`: idle ripples + light green-blue tint (`#BFE3D6`→`#7DB8A8`); fall (emblem y from 0.25 above surface to surface); impact ring ripples (radial sin with decay from impact time); splash droplets (32 full / 12 lite point sprites, ballistic); sink (emblem uv distorted by ripple normal, blur via 5-tap (full) / none (lite), darken with depth); bubbles; dissolve (`fbm(uv*4) < dissolve` mask, orange/green plume colour advected outward); soil transition (mix water → soil palette `#3B2A1E/#6B4A2F` with noise texture); roots: `roots.svg` paths overlaid with `stroke-dashoffset` from `soil`.
- [ ] **Step 3:** DPR cap 1.0 lite / 1.5 full; IntersectionObserver + `visibilitychange` call `stop()/start()`; `webglcontextlost` ⇒ `onFallback()` (Hero switches to static).
- [ ] **Step 4:** Verify: DevTools Performance on 4× CPU throttle shows ≥ 55 fps during scrub; scrolling up reverses every phase; resize/rotate keeps canvas sharp.
- [ ] **Step 5:** Commit `feat: webgl water intro`.

### Task 6: Krishi Sathi chat logic (pure)

**Files:**
- Create: `src/chat/machine.js`, `src/chat/phone.js`, `src/chat/handoff.js`, `src/chat/storage.js`
- Test: `src/__tests__/chat-machine.test.js`, `src/__tests__/phone.test.js`, `src/__tests__/handoff.test.js`

**Interfaces:**
- Produces:
  - `initialState(lang) -> ChatState` where `ChatState = { step, messages:[{from:'bot'|'user', key, vars?}], data:{product,buyerType,quantity,name,phone,location}, done:boolean }`.
  - `steps`: `'greet'|'buyerType'|'product'|'quantity'|'name'|'phone'|'location'|'confirm'|'person'`.
  - `reducer(state, action) -> ChatState`; actions `{type:'QUICK',value}` `{type:'TEXT',value}` `{type:'PRESELECT',product}` `{type:'RESTART'}`.
  - Quick reply mapping: product replies ⇒ set product, go `buyerType`; `Price / Bulk Order` ⇒ buyerType `'bulk'`, go `product`; `Become a Dealer` ⇒ buyerType `'dealer'`, go `product`; `Talk to a Person` ⇒ `'person'` (shows contacts, done).
  - `normalizeNepalPhone(input) -> string|null` (Devanagari digits → ASCII; mobile `9[678]\d{8}` → `+977…`; landline ≥ 7 digits kept; else null).
  - `whatsappUrl(data, lang) -> string` (`https://wa.me/9779801069699?text=` + encoded summary lines: name, buyer type, product, quantity, location, phone).
  - `submitInquiry(data, {endpoint, fetchImpl}) -> Promise<{ok:boolean, reason?:'no-endpoint'|'network'|'http'}>` (POST JSON to `https://formspree.io/f/{id}`).
  - `loadChat()/saveChat(state)` on `sessionStorage['krishi-sathi']`.
- [ ] **Step 1: Tests** — full happy path greet→product(QUICK 'phosphate')→buyerType('farm')→quantity('50 kg')→name('Ram')→phone('9801069699')→location('Chitwan') ends `confirm`, `done`, last bot message key `confirm` with `vars.name==='Ram'`; `PRESELECT carbon` starts at `buyerType` with product set; invalid phone keeps step `phone` and adds `phoneInvalid` message; `Talk to a Person` ⇒ step `person`; Review Focus #1 phone cases; #2 `whatsappUrl` round-trips `decodeURIComponent` with `राम & Co #1 🙏\n`; #3 `submitInquiry` returns `{ok:false,reason:'no-endpoint'}` when id empty, `'network'` on rejected fetch, `'http'` on 500; #4 `saveChat` then `loadChat` returns identical state.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: krishi sathi chat logic`.

### Task 7: Chat UI + open-chat bus

**Files:**
- Create: `src/chat/ChatWidget.jsx`, `src/chat/chatBus.js`
- Test: `src/__tests__/chat-widget.test.jsx`

**Interfaces:**
- Consumes: Task 6 modules, `useLang`.
- Produces: `openChat({product?, intent?:'quote'|'contact'|'team'})` (window CustomEvent `krishi:open`); widget = floating button (leaf/chat icon, pulse unless reduced motion, orange unread dot), dialog with header (title, EN/नेपाली toggle link, minimise, close), message list (`aria-live="polite"`), typing indicator (600–900 ms per bot message, 0 ms under reduced motion), quick-reply buttons, text input; on `confirm`: WhatsApp button (`whatsappUrl`), Messenger button, and fire-and-forget `submitInquiry`.
- [ ] **Step 1: Tests** — clicking floating button shows greeting text (en verbatim) after typing; `openChat({product:'bonemeal'})` opens with product preselected (bot asks buyer type); Esc minimises and returns focus to the launcher; close then reopen shows fresh greeting; after completing flow a link with `href` starting `https://wa.me/9779801069699?text=` exists.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: krishi sathi chat widget`.

### Task 8: Page shell, motion layer and content sections

**Files:**
- Create: `src/components/{Header,MenuPanel,Section,Button,Counter,Footer}.jsx`, `src/motion/{useLenis,useReveal,useParallax}.js`, `src/sections/{Problem,Solution,Features,About,WhyOrganic,BeforeAfter,FinalCta,Testimonials}.jsx`
- Test: `src/__tests__/shell.test.jsx`, `src/__tests__/sections.test.jsx`

**Interfaces:**
- Consumes: `site`, `useLang`, `openChat`, `Emblem`, `<Img>` (Task 9).
- Produces: section ids `home products about why-organic gallery contact` (+ `problem`, `solution`, `features`, `testimonials`, `cta`); `<Button variant="primary|ghost" onClick|href>` with hover/press ripple.
- [ ] **Step 1: Tests** — header EN/नेपाली toggle is a link to `/ne/` on the en page and `/` on the ne page; menu button has `aria-expanded` toggling and panel lists Home, Products, About, Why Organic, Gallery, Contact linking to the ids; Esc closes menu; header "Contact Us", FinalCta "Request a Quote" and "Talk to Our Team" each call `openChat` (spy); `Testimonials` renders nothing when `show:false`; Problem renders only stats with non-null `value`; BeforeAfter slider is a range input with label and keyboard arrows change value; under mocked reduced motion `useReveal` leaves elements visible (no `opacity:0` inline style).
- [ ] **Step 2–4:** FAIL → implement → PASS. Lenis + ScrollTrigger share one RAF (`lenis.on('scroll', ScrollTrigger.update)`; `gsap.ticker.add`); reveals = heading block fade/slide 24 px once; parallax images only, ≤10%.
- [ ] **Step 5:** Commit `feat: page shell and story sections`.

### Task 9: Images, products, gallery, contact

**Files:**
- Create: `scripts/images.mjs`, `src/components/Img.jsx`, `src/sections/{Products,ProductModal,Gallery,Lightbox,Contact}.jsx`, `src/assets/img/` (generated), `IMAGES-TO-REPLACE.md`
- Test: `src/__tests__/products.test.jsx`, `src/__tests__/gallery.test.jsx`, `src/__tests__/contact.test.jsx`

**Interfaces:**
- Produces: `npm run images` → WebP 480/960/1600 widths + `src/assets/img/manifest.json` `{ [name]: { w, h, srcset, src, alt, source:'client'|'stand-in', credit? } }`; `<Img name sizes priority?/>` (width/height set, `loading="lazy"` unless priority).
- [ ] **Step 1:** Stand-ins: `node ~/.claude/skills/design-taste-frontend/scripts/photos.mjs search` (and Unsplash/Pexels where needed) for: dark soil with roots, cracked depleted soil, compost, seedlings with roots, hands holding soil, Terai paddy fields, vegetable farm, South Asian farmers in field, compacted vs crumbly soil. View each at full size; reject blurry, branded, or chemical-looking frames. Save originals to `source-assets/stock/` and list each with URL + licence in `IMAGES-TO-REPLACE.md`. Client images from `source-assets/facebook/` (crop aerial site from brochure panel).
- [ ] **Step 2: Tests** — 3 product cards; clicking a card opens `role="dialog"` with the product name as accessible name, benefits list, crops, application, and pack sizes (or "Ask us for pack sizes" when `'TODO'`); Esc closes and restores focus; "Inquire Now" calls `openChat({product:id})`; gallery item click opens lightbox, ArrowRight advances, Esc closes; contact form shows field errors under fields for empty name and invalid phone, on valid submit with no endpoint opens `mailto:manakamanaagritech@gmail.com` with subject+body; map iframe not in DOM until section intersects (mock IO).
- [ ] **Step 3–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: products, gallery, contact and image pipeline`.

### Task 10: SEO, prerender (en + ne), verification

**Files:**
- Create: `scripts/prerender.mjs`, `src/entry-server.jsx`, `public/robots.txt`, `public/og-image.jpg`
- Modify: `index.html`, `package.json` (`build` = `vite build && vite build --ssr src/entry-server.jsx --outDir dist-ssr && node scripts/prerender.mjs`)
- Test: `scripts/__tests__/built-html.test.js` (runs against `dist/`)

**Interfaces:**
- Consumes: everything. `render(lang) -> { html, head }` from `entry-server.jsx`.
- [ ] **Step 1: Tests** — `dist/index.html` has `<html lang="en">`, exact title, meta description, canonical `https://manakamanaagritech.com.np/`, `og:title/og:image`, `hreflang` en/ne/x-default, JSON-LD parsing to `@type` `LocalBusiness` with telephone `+9779801069699` and address locality Bharatpur/Chitwan, and visible text "Nourish the Soil. Naturally."; `dist/ne/index.html` has `lang="ne"` and Nepali title; `dist/sitemap.xml` lists both URLs.
- [ ] **Step 2–4:** FAIL → implement → PASS (hydrate with `hydrateRoot`).
- [ ] **Step 5: Verification** — `npm run build && npm run preview`; Lighthouse mobile (`npx lighthouse http://localhost:4173 --form-factor=mobile`) ≥ 90 all four categories (en and ne); taste checkers per `~/.claude/skills/design-taste-frontend/SKILL.md` §4.6 against the preview URL at 1440/1024/820/768/390 with waivers in `.taste-skill/waivers.json` for the spec §8 overrides only; manual: keyboard-only run through menu, products modal, chat flow, form; reduced-motion run; rotate/resize during intro; screenshots at 390 and 1440 reviewed.
- [ ] **Step 6:** Write `README.md` (edit config, add images + `npm run images`, set Formspree ID, build/deploy `dist/`). Commit `feat: seo, prerender and verification`.
