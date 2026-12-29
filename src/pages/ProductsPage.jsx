import { Link } from 'react-router-dom';
import { Arrow, ProductTile, TitleLines, WallRow } from '../components/Tiles';
import { planWallRows } from '../components/wallRows';
import { engagements } from '../content/engagements';
import { profile } from '../content/profile';
import { olderProducts, wallProducts } from '../content/projects';
import { olderWork, workIntro } from '../content/wall';
import { usePageTitle } from '../hooks/usePageTitle';
import AuroraField from '../webgl/AuroraField';

/* What a tile's screenshot is drawn at, by row, so the browser fetches the
   file that fits. Below 1200px every tile is half the window or all of it. */
const NARROW = '(max-width: 699px) 92vw, (max-width: 1199px) 46vw';
const SIZES = {
  lead: `${NARROW}, 760px`,
  one: `${NARROW}, 1280px`,
  two: `${NARROW}, 760px`,
  three: `${NARROW}, 420px`,
  four: `${NARROW}, 320px`,
  last: `${NARROW}, 540px`,
};

/* The older builds and the client engagement, which has no product page: its
   row opens the case study instead. */
const OLDER = [
  ...olderProducts.map((product) => ({
    slug: product.slug,
    name: product.name,
    line: product.oneLiner,
    href: `/products/${product.slug}`,
  })),
  ...engagements.map((engagement) => ({
    slug: engagement.slug,
    name: engagement.name,
    line: engagement.oneLiner,
    href: engagement.href,
  })),
];

export default function ProductsPage() {
  usePageTitle('Work');
  const github = profile.contactLinks.find((link) => link.label === 'GitHub');
  /* One product sits beside the headline; wallRows.js cuts the rest into
     rows, whatever their number. */
  const { lead, rows, leadSpans } = planWallRows(wallProducts);

  return (
    <div className="wall">
      <div className={'products-wall' + (leadSpans ? ' products-wall--lead-spans' : '')}>
        <WallRow className="wall__row--lead">
          <section className="tile tile--hero wall-hero" aria-labelledby="wall-title">
            <AuroraField />
            <p className="hero__chip">
              {workIntro.kicker} · {String(wallProducts.length).padStart(2, '0')}
            </p>
            <div className="hero__body">
              <h1 className="wall-hero__title" id="wall-title">
                <TitleLines lines={workIntro.titleLines} />
              </h1>
              <p className="hero__support">
                {workIntro.line} {workIntro.more}
              </p>
              <div className="hero__actions">
                <Link className="btn btn--light" to="/#case-studies">
                  Read the case studies
                </Link>
                {github ? (
                  <a className="btn btn--ghost" href={github.href} target="_blank" rel="noreferrer">
                    {github.label}
                    <Arrow external />
                  </a>
                ) : null}
              </div>
            </div>
          </section>
          {lead ? <ProductTile product={lead} sizes={SIZES.lead} eager /> : null}
        </WallRow>

        {rows.map((row) => (
          <WallRow key={row.products[0].slug} className={`wall__row--${row.shape}`}>
            {row.products.map((product) => (
              <ProductTile key={product.slug} product={product} sizes={SIZES[row.shape]} />
            ))}
          </WallRow>
        ))}

        <section className="older" aria-labelledby="older-title">
          <h2 className="older__title" id="older-title">
            {olderWork.title}
          </h2>
          <ul className="older__list">
            {OLDER.map((item) => (
              <li key={item.slug}>
                <Link to={item.href}>{item.name}</Link>
                <p>{item.line}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
