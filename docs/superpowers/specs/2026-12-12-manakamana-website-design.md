# Manakamana Agritech website — design

Date: 2026-12-12 · Status: APPROVED by owner 2026-12-12

## 1. Intent and the why

Manakamana Agritech Pvt. Ltd. makes organic fertilizers in Dibyanagar, Chitwan (Bharatpur), Nepal. Today its only
web presence is a Facebook page (463 followers, 11 photos). The company wants a website that makes it look like a
**premium agri-tech brand rather than a local workshop**, and that **turns visitors into inquiries**.

Four audiences, all equal priority (owner's words): **farmers** buying for their own fields, **dealers**,
**distributors**, and **bulk / institutional buyers**. Each must find "their" path within one tap, and every path ends
in a human conversation (WhatsApp first).

Success looks like:
- A visitor understands what is sold, by whom and where within the first screen after the intro animation.
- Every visitor type can send a complete inquiry (who, what, how much, where, phone) in under a minute, in English or
  Nepali, and no inquiry is lost (WhatsApp hand-off + email copy).
- The signature intro (emblem falls into water and dissolves into soil) makes the brand memorable.
- Lighthouse 90+ (performance, accessibility, best practices, SEO) on mobile for the built page.

## 2. Goals, non-goals, anti-goals

**Goals:** everything in the original brief (sections 1–13, chatbot, EN/नेपाली, SEO, single config file), built as a
React single-page site that is fast, accessible and easy for a non-developer to edit (text, contacts, products,
images in one place).

**Non-goals (this round):** e-commerce / online payment; a CMS or admin panel; a blog; multi-page routing (it is one
long page with anchor links; product detail is a modal, not a route); hosting/deployment setup (we deliver a `dist/`
folder that any static host or cPanel can serve).

**Anti-goals — it fails even if it "works" when:**
- The intro animation stutters on a mid-range Android phone, or blocks the content for people who just want the
  phone number.
- It reads like an AI template (generic stock copy, "revolutionize", fake 5-star reviews, invented statistics).
- Stock photos are passed off as Manakamana's own factory, team or customers.
- A farmer who only reads Nepali can't get through the chatbot.

## 3. Constraints and facts

- **Brand:** the round emblem (orange temple, green wheat, ring lettering "Shree Manakamana Agritech Pvt. Ltd.",
  "Nepal") — chosen by the owner for the header and the water intro. Source is a 720×720 raster on black from the
  Facebook profile; it will be **redrawn as a clean SVG** (paths for ring, temple, wheat, text on a circular path),
  which also lets its parts dissolve separately. The "md" leaf monogram on packaging is not used as the site logo.
- **Emblem colours (sampled):** orange ≈ `#F26A21`, leaf green ≈ `#6DBE45`, white lettering, black ground.
- **Contacts (owner-supplied, these win over the brochure/FB):** phone & WhatsApp **+977 9801069699**, email
  **manakamanaagritech@gmail.com**, address **Dibyanagar, Chitwan (Bharatpur), Nepal**, Facebook
  `facebook.com/manakamanaagritech`, Messenger `m.me/manakamanaagritech`.
  (The brochure lists 9851018449 / 9751018449 / 9802018449 and personal emails; the FB page has a typo
  "makamanaagritech@gmail.com". Not used; owner informed.)
- **Domain:** `manakamanaagritech.com.np` is listed on Facebook but does not resolve yet. Used as the canonical URL in
  meta tags and the sitemap, kept in config so it can change.
- **Real material available from Facebook (downloaded, full size):**
  - Agri Mal (organic phosphate) 1 kg pack, product shot, 1206×1096 — with NARC mark.
  - Aerial photo of the Dibyanagar site — only as a photo of a brochure panel (~550 px usable after crop).
  - Two close-ups of crushed bone raw material (960×1280).
  - Brochure pages in Nepali, incl. a usage table (प्रयोग गर्ने विधि) and the slogan
    "मनकामना एग्री मलको शक्ति, कृषि उत्पादनमा उन्नति".
  - Cover photo (generic stock "Precision Agriculture" graphic) — not used.
  No photos exist of farmers, the team, the factory interior, or the Organic Carbon and Bone Meal packs.
- **Machine:** Intel Mac, Node 26.15 in `~/.local/node`, Chrome installed (for checks).

## 4. Approaches considered (for the signature intro)

The stack (React + Vite + Tailwind + GSAP/ScrollTrigger + Lenis) was fixed by the owner. The open choice was how to
render the water/dissolve:

| | Approach | Trade-off |
|---|---|---|
| A | Three.js 3D scene (water plane, emblem as 3D object, particles) | Most flexible, but ~150 KB extra and hardest to hold 60 fps on budget Android; endangers Lighthouse 90+. |
| **B** | **One hand-written WebGL fragment shader on a full-screen quad, no Three.js — chosen** | Same look for a front-on 2D shot, ~10 KB, quality scales down on phones. Cost: more custom graphics code, harder for others to modify. |
| C | SVG filters + Canvas 2D | Easiest, but SVG displacement filters stutter on mobile and the water looks flat. |

**Owner picked B.** Fallback for all: static hero when `prefers-reduced-motion` or no WebGL.

## 5. What the owner decided (the how, as decided)

1. Stack: React + Vite + Tailwind CSS + GSAP/ScrollTrigger + Lenis. Water effect = custom WebGL shader (approach B).
2. Style reference: farmminerals.com — large bold headlines, warm off-white `#F4EDE6` ground, lots of space,
   full-bleed photography, rounded image cards, minimal header + slide-out menu, one-column storytelling
   (problem → solution → proof → products → CTA). Take the *feel*, never its code, copy, pictures or signature effect.
3. Colours: deep earthy green (primary), warm beige/off-white (ground), soil brown (accent), fresh leaf green for
   buttons/highlights. Fonts: bold modern sans for headings, clean sans (Inter-like) for body.
4. Logo = round emblem; it is what falls into the water.
5. Images: Facebook photos first; otherwise high-quality, relevant, royalty-free photos from the web. WebP, lazy-loaded.
6. Speed/animation trade-off accepted as recommended: the shader loads after first paint, lighter on phones.
7. All four audiences; contacts as in §3.
8. Section order 1–13 exactly as in the brief (header, hero, problem, solution, features, products, about, why
   organic, gallery, testimonials, final CTA, contact, footer).
9. Chatbot "Krishi Sathi" with the greeting, quick replies, flow, WhatsApp/Messenger/email hand-off, EN/नेपाली,
   session storage, minimise/close — as in the brief.
10. Use the ui-ux-pro-max and taste skills wherever useful (see §8).

## 6. The design

### 6.1 Visual system (my proposal — correct me)

- **Palette** (from the brief, tuned to the emblem; all text pairs ≥ 4.5:1):
  - Ground `#F4EDE6` (warm off-white), surface `#FBF8F4`, ink `#1A2A1E`.
  - Primary deep green `#1E4D2B` (headings, dark bands, footer).
  - Soil brown `#6B4A2F` (accents, soil visuals, eyebrow labels).
  - Leaf green `#6DBE45` (buttons/highlights; button text in deep green `#10301A`, not white, for contrast).
  - Emblem orange `#F26A21` used **only** inside the emblem and as a tiny accent (e.g. chat unread dot), so the logo
    stays the one warm spark.
- **Type:** headings **Clash Display** (Fontshare, free commercial licence, self-hosted, 600/700); body **Inter**
  (self-hosted, 400/500/600); Nepali **Mukta** (Devanagari, self-hosted, 400/600/700) — loaded only when नेपाली is on.
  ui-ux-pro-max suggested DM Sans / Outfit; I keep the brief's Clash + Inter because Clash gives the farmminerals-style
  display weight. Fluid sizes with `clamp()`; body 16–18 px, line-height 1.6.
- **Shape:** radius 20–28 px on image cards, pill buttons, 1 px warm borders, soft shadows only on modals/chat.
- **Icons:** Lucide line icons (feature grid, UI); real brand icons for WhatsApp/Facebook/Messenger.
- **Layout:** one `.wrap` container (max ~1240 px, equal left/right edges), mobile-first, one column on phones.
  Most sections fill roughly one screen; no section half-empty.

### 6.2 Page structure (top to bottom)

```
[Header] emblem (small) ............ EN|नेपाली  [Contact Us]  [≡]
[Hero — pinned ~300% scroll] water → splash → sink → dissolve → soil & roots
    "Nourish the Soil. Naturally."  /  100% organic fertilizers made in Chitwan, Nepal.  [Explore Products]
[Problem]   big headline + paragraph + 2–3 counters (soil organic matter, import dependence, …)
[Solution]  "We found a better way: back to nature." + site/raw-material photo
[Features]  6 tiles with icons (2×3 desktop, 1 col phone)
[Products]  3 large cards → modal (description, benefits, crops, application, pack sizes) + Inquire Now
[About]     story · Dibyanagar site (aerial) · mission · vision
[Why Organic] Organic vs Chemical table + before/after soil slider
[Gallery]   masonry + lightbox
[Testimonials] slider (see §9 Q1)
[Final CTA] "Grow healthier crops, naturally."  [Request a Quote] [Talk to Our Team]
[Contact]   address · phone · WhatsApp · email · Google Map · inquiry form
[Footer]    emblem · quick links · products · contacts · social · © 2026
[Krishi Sathi chat button — bottom right, every screen]
```

### 6.3 Signature intro (approach B) — behaviour

One `<canvas>` behind the hero text, one WebGL context. The emblem SVG is rasterised once into a texture. A single
`progress` value (0→1) comes from a GSAP ScrollTrigger timeline (`pin: true`, `scrub`, ~300% of viewport on desktop,
~180% on phones), so everything reverses on scroll-up. Phases:

| progress | what you see |
|---|---|
| 0.00–0.12 | Emblem large and centred above a calm, light green-blue water surface (gentle idle ripples; idle animation runs even before scroll). |
| 0.12–0.22 | Emblem falls and hits the surface: splash droplets fly up (GPU point sprites), expanding circular ripples with refraction. |
| 0.22–0.50 | Emblem sinks; blur, wavy refraction and darkening increase with depth; bubbles rise. |
| 0.50–0.75 | Emblem dissolves from its edges via a noise threshold; orange/green "nutrient" plumes spread into the water. |
| 0.75–1.00 | Water darkens into rich soil; root lines grow downward (SVG paths drawn on top, `stroke-dashoffset`); headline, subhead and "Explore Products" fade/slide in. |

- **Performance:** render at reduced resolution (≤ 1.0 DPR on phones, ≤ 1.5 desktop), pause the render loop when the
  hero is off-screen or the tab is hidden, shader + glue code lazy-loaded after first paint. Phones: fewer
  particles, no refraction blur pass, shorter pin.
- **Fallbacks:** `prefers-reduced-motion: reduce` or no WebGL → no pin; static hero = soil/roots photo with the emblem
  and the headline already visible.
- **First paint vs. the reveal (builder's call):** the first screen is real HTML, not canvas: the emblem (inline SVG,
  the LCP element), the line "Organic fertilizers · Made in Chitwan, Nepal" (small, under the emblem), a
  **Skip intro ↓** link and a scroll cue. These stay in the DOM throughout (the emblem's *visual* is handed to the
  canvas when the fall starts; the HTML emblem fades as the canvas one takes over, so the LCP element was painted at
  t≈0). The big headline "Nourish the Soil. Naturally." is also in the HTML from the start (crawlers and screen
  readers get it) but visually revealed only at progress 0.75–1.00, as the brief asks. Header with "Contact Us",
  chat button and phone are visible from the first frame, so nobody has to scroll through the intro to reach us.
- **Accessibility:** canvas is `aria-hidden`; a "Skip intro" link jumps past the pinned hero.

### 6.4 Other motion

- Lenis smooth scroll, synced with ScrollTrigger (one RAF loop).
- Section reveals: short fade/slide-up of a section's heading block (once, not every card staggered).
- Parallax: images only (≤ 10% travel), never text.
- Counters count up once when visible.
- Buttons: ripple on hover/press, 2 px lift on linked cards, 1.03 zoom on photos inside their frame.
- Everything above is disabled under reduced motion; content is never left hidden.

### 6.5 Products (content source)

Three products, each in config with EN + NE text: name, one-line promise, description, benefits (3–5), suitable crops,
application method/rate, pack sizes, image.
- **Organic Phosphate Fertilizer** ("मनकामना एग्री मल — अर्गानिक फस्फेट") — the real 1 kg pack photo.
- **Organic Carbon Fertilizer** — stand-in photo of rich compost/soil (no pack photo exists).
- **Bone Meal** — the real crushed-bone raw material photo.
Description/benefits/crops come from the brief + the Nepali brochure text and usage table (transcribed). Anything
not in those sources (e.g. exact pack sizes for Carbon/Bone Meal) is left as a clearly marked `TODO` in config, never
invented. Each card: hover lift + image zoom; click → accessible modal (focus trap, Esc closes); "Inquire Now" opens
the chat with that product preselected.

### 6.6 Krishi Sathi chatbot

- Floating green button bottom-right, leaf/chat icon, gentle pulse (stops under reduced motion), unread dot.
- Opens on: the button, any "Contact Us", "Inquire Now", "Request a Quote", "Talk to Our Team".
- Greeting with typing animation (EN or NE per current language), then quick replies:
  Organic Phosphate · Organic Carbon · Bone Meal · Price / Bulk Order · Become a Dealer · Talk to a Person.
- Scripted state machine (no AI model, no server): product → buyer type (if not implied: "For my farm" /
  "Bulk / institutional" / "Dealer or distributor") → quantity (quick picks + free text) → name → phone (Nepal number
  validation, +977 prefix) → district/location → confirm "Thank you, [Name]! Our team will contact you shortly."
- Hand-off: **Continue on WhatsApp** (`wa.me/9779801069699?text=` with a summary: name, buyer type, product, quantity,
  location, phone), **Message us on Facebook** (`m.me/manakamanaagritech`), and an **email copy** of every completed
  inquiry via Formspree (endpoint in config). The contact-page form posts to the same endpoint.
- "Talk to a Person" skips the questions and shows phone (tel:), WhatsApp and Messenger directly.
- Conversation + language stored in `sessionStorage`; minimise (keeps state) and close (ends, offers restart).
- Language toggle EN / नेपाली in the chat header, shared with the site header toggle.
- Accessible: dialog role, focus management, `aria-live` for new messages, all quick replies are buttons.

### 6.7 Internationalisation

All visible text lives in `src/config/site.config.js` as `{ en, ne }` pairs (plus contacts, products, stats, image
list, social links, SEO). Each language is prerendered as its own page (`/` English, `/ne/` Nepali, see §9); a small React
context provides the strings, and the EN / नेपाली toggle (header and chat) moves between the two pages, carrying the
open chat conversation across via sessionStorage. Default: English. Nepali text: I translate; owner should have a native speaker proofread
before launch.

### 6.8 SEO and performance

- `index.html` carries the title "Manakamana Agritech | Organic Fertilizer Manufacturer in Chitwan, Nepal", meta
  description, canonical, Open Graph/Twitter tags with a share image, theme colour, favicon set from the emblem.
- JSON-LD `LocalBusiness` (+ `Organization`, `Product` ×3) from config.
- Static **prerender at build** (render the React tree to HTML so crawlers and first paint get real content).
- `sitemap.xml`, `robots.txt`.
- Images: build script converts every source to WebP (and AVIF where smaller) at 3 widths, `srcset/sizes`,
  `loading="lazy"` except the hero, explicit width/height to avoid layout shift. Fonts self-hosted, subset, `swap`.
- Map: Google Maps embed (no API key, `maps?q=…&output=embed`), loaded only when the contact section approaches.

## 7. Images plan

| Slot | Source |
|---|---|
| Emblem (header, intro, favicon, OG) | Redrawn SVG from FB profile emblem |
| Organic Phosphate card/modal | FB: Agri Mal 1 kg pack (real) |
| Bone Meal card/modal | FB: crushed bone raw material (real) |
| Organic Carbon card/modal | Stand-in: compost / dark organic matter |
| About — the site | FB: aerial of Dibyanagar site (cropped from brochure); flagged for a better original |
| Hero static fallback / soil visuals | Stand-in: rich dark soil with roots |
| Problem section | Stand-in: cracked, depleted field soil |
| Solution / features | Stand-ins: compost, seedlings with roots, hands holding soil |
| Why Organic before/after | Stand-ins: compacted pale soil vs dark crumbly soil |
| Gallery | FB real photos (pack, raw material, site, brochure) + stand-ins: paddy fields in the Terai, vegetable farms, farmers in South Asian fields |

Stand-ins come from licensed sources (Unsplash / Pexels / Wikimedia Commons via the taste skill's `photos.mjs`),
each checked full size, credited in one footer line where the licence requires it, and listed in a
`IMAGES-TO-REPLACE.md` for the owner. Stand-ins never show another company's branding or chemical fertilizer, and
are never captioned as Manakamana's own people or factory.

## 8. How the two design skills are used

- **ui-ux-pro-max:** checklists for accessibility (contrast, focus, keyboard, labels, 44 px targets), GSAP/scroll
  patterns (one pinned section, scrub, `ScrollTrigger.refresh()` after fonts/images, reduced-motion), React
  performance, form UX. Its palette/font suggestions were reviewed and the brief's choices kept.
- **taste skill:** copy rules (plain, specific, no slop words; headings name things; buttons are verb + object),
  photo sourcing and vetting, equal edges / one idea per screen, the hover micro-interaction layer, head/meta and
  keyboard checks, and its checker scripts (`copy-lint`, `consistency`, `check`, `shoot`, `perf`) run against the
  built page at 1440/1024/820/768/390.
- **Where the brief overrides the taste skill** (owner instructions win; each becomes a documented waiver):
  WebGL shader on a non-tech site; scroll-scrubbed pinned intro; section reveal animations and image parallax;
  real phone number and email printed; testimonials section (see §9); stats counters.

## 9. Left to the builder / open items

**Source material locations:**
- The owner's full original brief is reproduced verbatim in **Appendix A**; it is the source for section copy
  headings, feature tiles, product one-liners, chatbot greeting, quick replies and flow. Body copy beyond it (problem
  paragraph, about story, mission/vision, comparison rows) is written by the builder from the brief + the Nepali
  brochure text, under the taste skill's copy rules, and placed in config for the owner to edit.
- Facebook assets are in `source-assets/facebook/` (emblem, Agri Mal pack, aerial/brochure pages, raw bone material).

**Builder's calls (decided here, marked as mine):**
- Emblem SVG: redrawn by the builder (me) from the 720 px raster — ring + lettering on a circular `textPath`
  (font matched closely), temple and wheat as hand-built paths, each a named `<g>` layer (`ring`, `text`, `temple`,
  `wheat-left`, `wheat-right`, `wheat-centre`, `dots`, `nepal`) so they can dissolve separately. Built first, shown to
  the owner for sign-off before the intro is built on it. Fallback if fidelity falls short: the raster cleaned to a
  transparent PNG for the intro texture, the SVG for the header.
- Nepali is indexable: the build prerenders two files, `/` (en) and `/ne/` (ne), each with its own `<html lang>`,
  title, description, OG tags and `hreflang` alternates; the toggle navigates between them (no page reload flash on
  first visit; localStorage only remembers preference for the auto-suggestion banner). Still one page per language,
  no other routing. exact palette hexes (§6.1), fonts (§6.1), Formspree as the email
service, prerender approach, file structure, Nepali translation, Lucide icons, default language English, image sizes,
Google Maps embed without API key.

**Owner decisions (2026-12-12, all three proposals accepted):** Q1 testimonials built but hidden behind `showTestimonials: false`; Q2 real sourced stats, marked placeholders where no source; Q3 Formspree ID to come later, WhatsApp + mailto fallback until then.

**Originally open (now decided as above):**
- Q1 Testimonials: the brief asks for placeholder farmer quotes. Inventing quotes and names would be fake reviews.
  Proposal: build the slider, ship it hidden (`showTestimonials: false` in config) with clearly marked sample slots
  until real quotes (with consent) are added.
- Q2 Problem-section statistics: proposal — use real, sourced figures for Nepal (e.g. soil organic matter decline,
  chemical fertilizer imports) with the source named in config; where no solid source is found, a clearly marked
  placeholder the owner edits.
- Q3 Formspree: needs a free account on manakamanaagritech@gmail.com to get the endpoint ID. Until then, completed
  chat inquiries still go to WhatsApp, and the contact form falls back to opening the visitor's email app.
- Owner to supply later (not blocking): original aerial/factory photos, team and farmer photos, Organic Carbon and Bone
  Meal pack photos, pack sizes/prices, a Nepali proofread.

---

## Appendix A — the owner's original brief (verbatim)

Build a modern, premium, fully responsive website for MANAKAMANA AGRITECH PVT. LTD., an organic fertilizer manufacturer located in Dibyanagar, Chitwan, Nepal. The site should feel like a high-end agri-tech brand, not a typical local business site.

DESIGN REFERENCE
Use https://www.farmminerals.com as the style reference: large bold headlines, a warm off-white background (#F4EDE6 or similar), lots of white space, full-bleed photography, smooth scroll-driven animations, rounded image cards, minimal navigation with a slide-out menu, and a single-column storytelling flow from problem to solution to proof to products to call to action.
Brand colors: deep earthy green (primary), warm beige/off-white (background), soil brown (accent), and a fresh leaf green for buttons and highlights. Fonts: a bold modern sans-serif for headings (e.g. "Clash Display", "General Sans" or "Manrope") and a clean, readable sans-serif for body text (e.g. "Inter").

SIGNATURE EFFECT – LOGO DROPPING INTO WATER (most important)
Build a scroll-driven intro animation using GSAP + ScrollTrigger, plus canvas/WebGL or SVG for the water:
1. On load, the Manakamana Agritech logo sits large and centered above a calm, realistic water surface (light green/blue tint).
2. As the user scrolls, the logo falls and hits the water with a splash (droplets flying up), followed by expanding circular ripples.
3. As scrolling continues, the logo sinks slowly beneath the surface, slightly blurred and distorted by the water, and bubbles rise. Then it dissolves and spreads into the water like nutrients being released, which is a metaphor for organic fertilizer feeding the soil.
4. The water then turns into soil and roots, and the hero headline fades in: "Nourish the Soil. Naturally." with the subhead "100% organic fertilizers made in Chitwan, Nepal."
The animation must be scrubbed by scroll position (it reverses when scrolling up), run smoothly at 60fps, and use a pinned section. On mobile, use a lighter version. If the user has "prefers-reduced-motion" enabled, show a static hero instead.
Also add subtle ripple effects on button hover, fade/slide-up reveals for sections, parallax on images, and smooth scrolling (Lenis).

PAGE SECTIONS (in order)
1. Header: logo on the left; "Contact Us" button and a hamburger menu on the right. Menu links: Home, Products, About, Why Organic, Gallery, Contact.
2. Hero: the logo-in-water animation above, ending with the headline and an "Explore Products" button.
3. Problem: "Chemical fertilizers are exhausting Nepal's soil." Write a short, factual paragraph on soil degradation, falling organic matter and dependence on imported chemical fertilizer, with 2–3 animated counter stats (use placeholders I can edit).
4. Solution: "We found a better way: back to nature." Introduce Manakamana Agritech and its organic manufacturing.
5. Feature grid with icons: 100% Organic · Improves Soil Health · Boosts Microbial Activity · Safe for Farmers & Livestock · Made in Nepal · Eco-friendly Production.
6. PRODUCTS: three large interactive cards with hover effects. Each opens a detail modal with description, benefits, suitable crops, application method, and pack sizes [fill in]:
   a. Organic Phosphate Fertilizer – natural phosphorus source for strong roots, flowering and fruiting.
   b. Organic Carbon Fertilizer – raises soil organic carbon, improves soil structure, water retention and microbial life.
   c. Bone Meal – natural source of phosphorus and calcium, slow-release, great for vegetables, fruits and flowers.
   Each card has an "Inquire Now" button that opens the chatbot with that product pre-selected.
7. About Us: company story, factory in Dibyanagar, Chitwan, mission and vision.
8. Why Organic / Benefits: a comparison section, Organic vs Chemical fertilizer, with an animated before/after soil visual.
9. Gallery: a masonry grid with lightbox showing the factory, production, products and farmers.
10. Testimonials: a farmer quotes slider (placeholders).
11. Final call to action: "Grow healthier crops, naturally." with buttons "Request a Quote" and "Talk to Our Team".
12. Contact: address (Dibyanagar, Chitwan, Nepal), phone [ ], WhatsApp [ ], email [ ], an embedded Google Map of the factory location, and an inquiry form (Name, Phone, Location/District, Product of interest, Quantity, Message).
13. Footer: logo, quick links, products, contact info, social icons (Facebook: https://www.facebook.com/manakamanaagritech/), "© 2026 Manakamana Agritech Pvt. Ltd."

IMAGES
- Use the real photos I provide from our Facebook page (logo, factory, products, packaging, team, farmers) as the main images. I'll upload them in an /images folder. Optimize them to WebP and lazy-load them.
- Where extra visuals are needed, use high-resolution, royalty-free stock photos (Unsplash/Pexels) that match the content: rich dark soil, organic compost, green rice/paddy fields, vegetable farms, seedlings with roots, hands holding soil, farmers in South Asian fields. Do not use low-quality, blurry or irrelevant images, and avoid images showing chemical fertilizer or synthetic-looking products.

CHATBOT – "Krishi Sathi" inquiry assistant
Add a floating chat button (bottom-right, green, leaf/chat icon) with a gentle pulse.
- When the user opens the chat, or clicks any "Contact Us", "Inquire Now" or "Request a Quote" button, the bot shows an automatic greeting with a typing animation:
  "Namaste! 🙏 Welcome to Manakamana Agritech. Thank you for your interest in our organic fertilizers. How can we help you today?"
- Quick-reply buttons: "Organic Phosphate" · "Organic Carbon" · "Bone Meal" · "Price / Bulk Order" · "Become a Dealer" · "Talk to a Person".
- Flow: ask which product, quantity, the user's name, phone number and district/location, then confirm: "Thank you, [Name]! Our team will contact you shortly."
- Hand-off to our team: (1) a "Continue on WhatsApp" button that opens wa.me/[977XXXXXXXXXX] with a pre-filled message summarizing the inquiry (name, product, quantity, location); (2) a "Message us on Facebook" button linking to m.me/manakamanaagritech; (3) send each inquiry to our email [email] via Formspree/EmailJS (or a simple backend) so no lead is lost.
- Support both English and Nepali (language toggle EN / नेपाली in the chat and the site header).
- Store the conversation in the session, and let the user minimize or close the chat.

TECHNICAL REQUIREMENTS
- Stack: React + Vite (or Next.js) + Tailwind CSS + GSAP/ScrollTrigger + Lenis. Use Three.js or a canvas shader only for the water effect.
- Mobile-first and fully responsive, with fast load times (Lighthouse 90+), accessible (alt text, contrast, keyboard navigation).
- SEO: meta title "Manakamana Agritech | Organic Fertilizer Manufacturer in Chitwan, Nepal", meta description, Open Graph tags, LocalBusiness schema, sitemap.
- Clean, well-commented code, with all text and contact details kept in one config file so they're easy to edit.

Follow-up answers from the owner (2026-12-12): use the round Facebook-profile emblem as the logo and for the dissolve; images from the Facebook page, else high-quality related web images; phone/WhatsApp +9779801069699, email manakamanaagritech@gmail.com; speed/animation trade-off as recommended; audience = farmers, dealers, distributors and bulk buyers, all four; water effect approach B; use the ui-ux-pro-max and taste skills wherever necessary.
