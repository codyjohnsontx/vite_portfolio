import PropTypes from 'prop-types';

/* Screenshots are imported through vite-imagetools with `?shot`, which hands
   back a srcset string: "url 640w, url 1280w, url 2560w". This renders that
   with the right `sizes` so a phone fetches the 640w variant instead of the
   2560w one, which is where nearly all of the payload saving comes from. */

function widestSource(srcSet) {
  const entries = String(srcSet).split(',');
  const last = entries[entries.length - 1] ?? '';
  return last.trim().split(/\s+/)[0] ?? '';
}

export default function Shot({ source, alt, sizes, eager, ...rest }) {
  return (
    <img
      // ignored by anything that understands srcset, which is every target
      // browser; kept so the element is still valid on its own
      src={widestSource(source)}
      srcSet={source}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      {...rest}
    />
  );
}

/* The picture a product's page and its research page open on. A product with
   a `narrowImage` gets both in one `picture`: the browser draws `image` from
   WIDE_FROM, the width where the site leaves its one-column layout, and
   `narrowImage` below it, and fetches only the one it draws. `display:
   contents` keeps the image laid out as if the `picture` were not there. */
export const WIDE_FROM = '(min-width: 700px)';

export function ProductShot({ product, sizes, ...rest }) {
  const alt = product.imageAlt ?? product.name;
  if (!product.narrowImage) {
    return <Shot source={product.image} alt={alt} sizes={sizes} {...rest} />;
  }
  return (
    <picture style={{ display: 'contents' }}>
      <source media={WIDE_FROM} srcSet={product.image} sizes={sizes} />
      <Shot source={product.narrowImage} alt={alt} sizes={sizes} {...rest} />
    </picture>
  );
}

ProductShot.propTypes = {
  product: PropTypes.shape({
    name: PropTypes.string.isRequired,
    /** srcset strings produced by `?shot` imports */
    image: PropTypes.string.isRequired,
    narrowImage: PropTypes.string,
    imageAlt: PropTypes.string,
  }).isRequired,
  /** must describe the rendered width, or the browser over-fetches */
  sizes: PropTypes.string.isRequired,
};

Shot.propTypes = {
  /** srcset string produced by the `?shot` import */
  source: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
  /** must describe the rendered width, or the browser over-fetches */
  sizes: PropTypes.string.isRequired,
  eager: PropTypes.bool,
};
