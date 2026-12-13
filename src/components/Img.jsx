import manifest from '../assets/img-manifest.json';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';

/**
 * Responsive image from the pipeline (npm run images): AVIF first, WebP fallback.
 * width/height are always set (no layout shift); lazy unless `priority`.
 * A tiny blurred preview shows while the real file loads.
 */
export default function Img({ name, sizes = '100vw', priority = false, className = '', alt, ...rest }) {
  const { t } = useLang();
  const m = manifest[name];
  if (!m) throw new Error(`Unknown image "${name}" — run npm run images`);
  const set = (ext) => m.widths.map((w) => `/img/${name}-${w}.${ext} ${w}w`).join(', ');
  const fallback = m.widths.find((w) => w >= 960) ?? m.widths.at(-1);
  const img = (
    <img
      src={`/img/${name}-${fallback}.webp`}
      srcSet={set('webp')}
      sizes={sizes}
      width={m.width}
      height={m.height}
      alt={alt ?? t(site.images[name]?.alt ?? '')}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
      style={{ backgroundImage: `url(${m.lqip})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      data-source={site.images[name]?.source}
      {...rest}
    />
  );
  if (!m.avif) return img;
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      {img}
    </picture>
  );
}
