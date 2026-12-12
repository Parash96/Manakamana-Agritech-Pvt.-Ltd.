# Manakamana Agritech website

The website of Manakamana Agritech Pvt. Ltd., Dibyanagar, Chitwan: organic fertilizers for farmers, dealers, distributors and bulk buyers. It has an English page (`/`) and a Nepali page (`/ne/`).

React, Vite, Tailwind CSS 4, GSAP ScrollTrigger and Lenis. The water intro is a single WebGL fragment shader in `src/hero/`. The build prerenders both language pages to static HTML, so any static host can serve `dist/`.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit and component tests
npm run build        # production build in dist/ (prerendered /, /ne/, sitemap.xml, credits.html)
npm run test:build   # checks the built pages' SEO tags, schema, sitemap (run after build)
npm run preview      # serve dist/ at http://localhost:4173
```

Node 20 or newer.

## Change the text

All words on the site, in both languages, live in **`src/config/site.config.js`**. Each piece of text is a pair:

```js
heading: { en: 'Three fertilizers. One healthier field.', ne: 'तीन मल, एउटा स्वस्थ खेत।' },
```

Edit it, save, and run `npm run build`. The same file holds:

- **Contact details**: `contact` (phone, WhatsApp number, email, Facebook, Messenger, address, map search).
- **Products**: `products` (description, benefits, crops, the application-rate table, pack sizes). Bone Meal's `packSizes: 'TODO'` shows "Ask us for pack sizes" until you replace it with a list, e.g. `['1 kg', '5 kg', '25 kg']`.
- **Problem-section figures**: `problem.stats`. Each figure links to its published source; keep a source on any figure you add.
- **Testimonials**: `testimonials`. The section stays hidden while `show: false`. Add real quotes from real farmers (with their permission), then set `show: true`.
- **SEO**: `seo` (page titles, descriptions, the site address). Change `seo.siteUrl` if the domain is not `https://manakamanaagritech.com.np`.

## Receive form and chat inquiries by email (Formspree)

The contact form and the Krishi Sathi chat both send inquiries. Until an endpoint is set, the form opens the visitor's email app with the inquiry written out, and the chat offers WhatsApp, Messenger and a phone call.

1. Create a free form at <https://formspree.io> with `manakamanaagritech@gmail.com` as the recipient.
2. Copy the form ID (the part after `/f/`, e.g. `xyzabcde`).
3. Put it in `src/config/site.config.js` → `contact.formspreeId: 'xyzabcde'`, then rebuild.

## Change or add photos

Photos are made into responsive WebP files (480, 960 and 1600 px) with a blurred placeholder.

1. Put the original in `source-assets/` (landscape, at least 1600 px wide).
2. Add or change its entry in `scripts/images.mjs` (`SOURCES`), optionally with a crop.
3. Add its alt text in both languages in `site.config.js` → `images`.
4. Run `npm run images`, then `npm run build`.

`IMAGES-TO-REPLACE.md` lists the stand-in photos (from Wikimedia Commons, credited on `/credits.html`) that should be replaced with your own.

The emblem (`src/assets/emblem.svg` and `public/favicon.svg`) is redrawn as vector art from the round logo by `npm run emblem`.

## Publish

`npm run build` writes everything to `dist/`. Upload that folder to any static host: Netlify, Cloudflare Pages, Vercel, GitHub Pages, or ordinary shared hosting. Point the domain at it, and serve `dist/ne/index.html` at `/ne/`; every host does this by default.

After the site is live:

- Submit `https://<your-domain>/sitemap.xml` in Google Search Console.
- Create or claim the Google Business Profile for Dibyanagar, Chitwan, with the same name, phone and address as the site.

## How the intro behaves

- **Computers and phones with a graphics chip**: the emblem falls into the water, splashes, sinks and dissolves into soil, and roots grow, all following the scroll. WebGL starts on the visitor's first movement, touch or key press. Before that, a CSS picture of the same still water is shown.
- **Reduced motion, no WebGL, or WebGL without a graphics chip**: a still soil scene with the headline, with no pinning.
- **Skip intro** jumps straight to the content.

## Project layout

```
src/config/site.config.js   all copy (en/ne), contact details, products
src/components/             header, hero, footer, image, modal, emblem
src/sections/               page sections (problem … contact)
src/hero/                   water shader, renderer, scroll phases, capability detection
src/chat/                   Krishi Sathi chat (state machine, hand-off, storage)
src/motion/                 Lenis smooth scroll, reveals, parallax, ripple
src/seo/head.js             meta tags, hreflang, JSON-LD
scripts/                    images, emblem, og-image, prerender
scripts/dev/                local checks (screenshots, fps, Lighthouse, keyboard)
```
