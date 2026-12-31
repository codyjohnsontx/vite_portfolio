import PropTypes from 'prop-types';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Shot from './Shot';
import { getCaseStudyTile } from '../content/caseStudies';
import { useReveal } from '../motion/hooks';
import { shotStyle } from './shotStyle';

/* The tiles the home page and the product wall are built from. Each linked
   tile follows one rule: the tile's name is the anchor, and pages.css
   stretches that anchor over the whole tile. So there is one link per tile,
   its accessible name is the name alone, and everything else on the tile
   (screenshot, line, stack, arrow) is plain content beside it. */

/* The arrows are drawn rather than typed: the text face's own arrow glyphs
   are hairline at these sizes. They size with the text they sit in. */
export function Arrow({ external = false }) {
  return (
    <svg className="glyph arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={external ? 'M4.5 11.5 11.5 4.5M5.5 4.5h6v6' : 'M2.5 8h11M9 3.5 13.5 8 9 12.5'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TileArrow() {
  return (
    <span className="tile__arrow" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
        <path
          d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/* A headline set on fixed lines. Each line is its own block, and the space
   between them is a real text node, so the heading still reads as one sentence
   to a screen reader and to anything that copies it. */
export function TitleLines({ lines }) {
  return lines.map((line, i) => (
    <Fragment key={line}>
      {i > 0 ? ' ' : null}
      <span>{line}</span>
    </Fragment>
  ));
}

/* A title whose hyphenated words stay whole. Left alone, a browser is happy
   to end a line on the hyphen of "half-happen". */
export function Title({ children }) {
  return children.split(/(\S*-\S*)/).map((part, i) =>
    part.includes('-') ? (
      <span key={i} className="nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/* A row of the wall that fades up as it scrolls in. */
export function WallRow({ className = '', children, ...rest }) {
  const ref = useReveal({ y: 22 });
  return (
    <div
      className={'wall__row' + (className ? ` ${className}` : '')}
      ref={ref}
      style={{ opacity: 0 }}
      {...rest}
    >
      {children}
    </div>
  );
}

/* One product. A product with a screenshot is drawn around it; one without
   is a text tile with its `tile.tag` chip in the screenshot's place.
   `compact` is the home page's tile: the shorter line, no stack.
   `image` is a screenshot to draw in place of the tile's own, which is
   `tile.image` where the product has one and its `image` otherwise.
   `tallImage` is a second screenshot for a row whose tiles turn tall at
   TALL_FROM: the browser swaps it in from that width and the tile is
   otherwise the same, anchor included. */
const TALL_FROM = '(min-width: 1200px)';

export function ProductTile({
  product,
  as: Heading = 'h2',
  compact = false,
  sizes,
  eager = false,
  image = product.tile?.image ?? product.image,
  tallImage,
}) {
  const tile = product.tile ?? {};
  const name = tile.name ?? product.name;
  const line = (compact && tile.short) || tile.line || product.oneLiner;
  const stack = tile.stack ?? product.stack?.slice(0, 3) ?? [];
  const text = (
    <div className="tile__text">
      <Heading className="tile__name">
        <Link className="tile__link" to={`/products/${product.slug}`}>
          {name}
        </Link>
      </Heading>
      <p className="tile__line">{line}</p>
      {!compact && stack.length ? <p className="tile__stack">{stack.join(' · ')}</p> : null}
    </div>
  );

  if (!image) {
    return (
      <article className="tile tile--text">
        {tile.tag ? <span className="tile__tag">{tile.tag}</span> : <span />}
        {text}
      </article>
    );
  }

  const shot = (
    <Shot source={image} alt="" sizes={sizes} eager={eager} style={shotStyle(tile)} />
  );

  return (
    <article className={'tile tile--shot' + (compact ? ' tile--compact' : '')}>
      <div className="tile__shot">
        {/* Decorative here: the tile's name is its accessible name, and the
            product page carries the described screenshots. */}
        {tallImage ? (
          <picture>
            <source media={TALL_FROM} srcSet={tallImage} sizes={sizes} />
            {shot}
          </picture>
        ) : (
          shot
        )}
      </div>
      <div className="tile__caption">
        {text}
        <TileArrow />
      </div>
    </article>
  );
}

export function CaseTile({ study }) {
  const tile = getCaseStudyTile(study);
  return (
    <article className="tile tile--case">
      <div className="tile__top">
        <h3 className="tile__title">
          <Link className="tile__link" to={`/case-studies/${study.slug}`}>
            <Title>{tile.title}</Title>
          </Link>
        </h3>
        <p className="tile__line">
          {tile.company} · {tile.role}
        </p>
        <p className="tile__body">{tile.line}</p>
      </div>
      <span className="tile__read" aria-hidden="true">
        Read <Arrow />
      </span>
    </article>
  );
}

Title.propTypes = {
  children: PropTypes.string.isRequired,
};

Arrow.propTypes = {
  external: PropTypes.bool,
};

TitleLines.propTypes = {
  lines: PropTypes.arrayOf(PropTypes.string).isRequired,
};

WallRow.propTypes = {
  className: PropTypes.string,
  children: PropTypes.node,
};

ProductTile.propTypes = {
  product: PropTypes.shape({
    slug: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    oneLiner: PropTypes.string.isRequired,
    image: PropTypes.string,
    stack: PropTypes.arrayOf(PropTypes.string),
    tile: PropTypes.shape({
      name: PropTypes.string,
      line: PropTypes.string,
      short: PropTypes.string,
      stack: PropTypes.arrayOf(PropTypes.string),
      tag: PropTypes.string,
      anchor: PropTypes.string,
      trim: PropTypes.string,
      fit: PropTypes.string,
      image: PropTypes.string,
      homeImage: PropTypes.string,
      tallImage: PropTypes.string,
      studyAnchor: PropTypes.string,
    }),
  }).isRequired,
  as: PropTypes.elementType,
  compact: PropTypes.bool,
  /** a srcset string from a `?shot` import; defaults to the product's own */
  image: PropTypes.string,
  /** a srcset string from a `?shot` import, drawn from 1200px in its place */
  tallImage: PropTypes.string,
  /** describes the tile's rendered width, so a phone fetches the small file;
      a tile with no screenshot never reads it */
  sizes: PropTypes.string,
  eager: PropTypes.bool,
};

CaseTile.propTypes = {
  study: PropTypes.shape({
    slug: PropTypes.string.isRequired,
  }).isRequired,
};
