#!/bin/sh
# Usage: scripts/dev/lighthouse.sh <base-url> <out-dir>   (mobile, default Lighthouse throttling)
BASE=${1:-http://localhost:4173}; OUT=${2:-.}
for p in "" "ne/"; do
  name=$( [ -z "$p" ] && echo en || echo ne )
  CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npx lighthouse "$BASE/$p" --quiet --chrome-flags="--headless=new" --output=json --output-path="$OUT/lh-$name.json" >/dev/null 2>&1
  node -e "
const r=require('$OUT/lh-$name.json');const c=r.categories;
console.log('/$p', ['performance','accessibility','best-practices','seo'].map(k=>k+':'+Math.round(c[k].score*100)).join(' '));
console.log('   ', ['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'].map(k=>k.split('-').map(w=>w[0]).join('').toUpperCase()+' '+r.audits[k].displayValue).join(' | '));
for (const k of ['performance','accessibility','best-practices','seo']) for (const a of c[k].auditRefs) { const au=r.audits[a.id]; if (au.score!==null && au.score<0.9 && a.weight>0) console.log('    !',k,a.id,au.displayValue||'') }"
done
