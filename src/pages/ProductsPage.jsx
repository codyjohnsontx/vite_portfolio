import { Link } from 'react-router-dom';
import { Arrow, ProductTile, TestsTile, TitleLines, WallRow } from '../components/Tiles';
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
  third: `${NARROW}, 420px`,
  half: `${NARROW}, 450px`,
  quarter: `${NARROW}, 340px`,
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
  /* The wall is drawn for ten: one beside the headline, a row of three, two
     beside the tests tile, and a closing row of four. */
  const [lead, ...rest] = wallProducts;
  const three = rest.slice(0, 3);
  const pair = rest.slice(3, 5);
  const last = rest.slice(5, 9);
  /* Below 1200px the tiles pair up in two columns under the headline, and the
     tests tile is one of them. An even number of products therefore leaves
     the last one on a row by itself, so it takes the whole row. */
  const lastAlone = wallProducts.length % 2 === 0;

  return (
    <div className="wall">
      <div className="products-wall">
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

        <WallRow className="wall__row--three">
          {three.map((product) => (
            <ProductTile key={product.slug} product={product} sizes={SIZES.third} />
          ))}
        </WallRow>

        <WallRow className="wall__row--tests">
          <TestsTile />
          {pair.map((product) => (
            <ProductTile key={product.slug} product={product} sizes={SIZES.half} />
          ))}
        </WallRow>

        <WallRow className={'wall__row--work' + (lastAlone ? ' wall__row--odd' : '')}>
          {last.map((product) => (
            <ProductTile key={product.slug} product={product} sizes={SIZES.quarter} />
          ))}
        </WallRow>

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
