// Server entry used only at build time to prerender / and /ne/ (scripts/prerender.mjs).
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import site from './config/site.config.js';
import { t } from './i18n/t.js';
import { headTags } from './seo/head.js';

export function render(lang) {
  return {
    html: renderToString(<App lang={lang} />),
    head: headTags(lang),
    title: t(site.seo.title, lang),
  };
}
