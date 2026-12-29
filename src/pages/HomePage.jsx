import PropTypes from 'prop-types';
import { useEffect, useRef } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import Shot from '../components/Shot';
import {
  Arrow,
  CaseTile,
  ProductTile,
  TileArrow,
  Title,
  WallRow,
} from '../components/Tiles';
import { shotStyle } from '../components/shotStyle';
import { gsap, prefersReducedMotion, splitChars } from '../motion/motion';
import { getCaseStudyDeck, homeCaseStudies } from '../content/caseStudies';
import { experience } from '../content/experience';
import { latestSignal } from '../content/latestSignal';
import { profile } from '../content/profile';
import { flagshipProducts, getProductBySlug, homeRows } from '../content/projects';
import { contactTile, experienceTile, workIntro } from '../content/wall';
import { usePageTitle } from '../hooks/usePageTitle';
import AuroraField from '../webgl/AuroraField';

const HERO_LINES = ['Ambiguous', 'to shipped'];

const externalProps = (link) =>
  link.external ? { target: '_blank', rel: 'noreferrer' } : {};

function ExternalMark({ link }) {
  return link.external ? <Arrow external /> : null;
}

/* ------------------------------- hero ------------------------------- */

function Hero({ ready }) {
  const rootRef = useRef(null);
  /* GitHub leads here, as drawn; the contact tile keeps the list's own order. */
  const elsewhere = ['GitHub', 'LinkedIn']
    .map((label) => profile.contactLinks.find((link) => link.label === label))
    .filter(Boolean);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !ready) return undefined;

    if (prefersReducedMotion()) {
      gsap.set(root.querySelectorAll('[data-hero]'), { opacity: 1 });
      return undefined;
    }

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray('.hero__line');
      const chars = lines.map((line) => splitChars(line));

      gsap.set('[data-hero]', { opacity: 1 });

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.from('.hero__chip', { opacity: 0, y: 12, duration: 0.9 });

      chars.forEach((set, i) => {
        tl.from(
          set,
          { yPercent: 128, duration: 1.35, stagger: 0.028 },
          i === 0 ? '-=0.75' : '-=1.18',
        );
      });

      tl.from('.hero__foot', { opacity: 0, y: 20, duration: 1 }, '-=0.95');
    }, root);

    return () => ctx.revert();
  }, [ready]);

  return (
    <section className="tile tile--hero hero" ref={rootRef} aria-labelledby="hero-title">
      <AuroraField />

      <p className="hero__chip" data-hero style={{ opacity: 0 }}>
        Full stack software engineer · C#/.NET · TypeScript · React · SQL · Austin, TX
      </p>

      <div className="hero__body">
        <h1 className="display hero__title" id="hero-title">
          <span className="sr-only">Ambiguous to shipped</span>
          {HERO_LINES.map((line) => (
            <span className="hero__line-mask" key={line} aria-hidden="true">
              <span className="hero__line" data-hero style={{ opacity: 0 }}>
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div className="hero__foot" data-hero style={{ opacity: 0 }}>
          <div className="hero__intro">
            <p className="hero__support">{profile.heroSupport}</p>
            <div className="hero__actions">
              <Link className="btn btn--light" to="/products">
                Browse the product wall <Arrow />
              </Link>
              <Link className="btn btn--ghost" to="/#case-studies">
                Read the case studies
              </Link>
            </div>
          </div>
          <ul className="hero__links">
            {elsewhere.map((link) => (
              <li key={link.label}>
                <a href={link.href} {...externalProps(link)}>
                  {link.label}
                  <ExternalMark link={link} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- work ------------------------------- */

/* What a tile's screenshot is drawn at, by row. Below 1200px every tile is
   half the window or all of it. */
const NARROW = '(max-width: 699px) 92vw, (max-width: 1199px) 46vw';

/* Six products in two rows: three beside the intro tile, then a row of
   three. A product can name a second screenshot for this page. */
function Work() {
  const count = flagshipProducts.length;
  const [beside, below] = homeRows;
  return (
    <div className="products-wall" id="work">
      <WallRow className="wall__row--work">
        <section className="tile tile--intro" aria-labelledby="work-title">
          <div className="intro__copy">
            <p className="tile__kicker">
              {workIntro.kicker} · {String(count).padStart(2, '0')}
            </p>
            <h2 className="intro__title" id="work-title">
              {workIntro.title}
            </h2>
            <p className="tile__body">{workIntro.line}</p>
          </div>
          <Link className="btn btn--accent" to="/products">
            All {count} on the product wall <Arrow />
          </Link>
        </section>
        {beside.map((product) => (
          <ProductTile
            key={product.slug}
            product={product}
            as="h3"
            compact
            sizes={`${NARROW}, 300px`}
            image={product.tile?.homeImage}
          />
        ))}
      </WallRow>
      <WallRow className="wall__row--three">
        {below.map((product) => (
          <ProductTile
            key={product.slug}
            product={product}
            as="h3"
            compact
            sizes={`${NARROW}, 420px`}
            image={product.tile?.homeImage}
          />
        ))}
      </WallRow>
    </div>
  );
}

/* ---------------------------- case studies ---------------------------- */

/* The study that leads gets the wide tile, with a screenshot of the product
   it is about. It prints the study's own deck and outcome in full; only the
   six tiles under it use the shorter `tile` line. */
function FeaturedCase({ study }) {
  const product = study.subjects?.map(getProductBySlug).find((subject) => subject?.image);
  return (
    <article className="tile tile--featured">
      <div className="featured__copy">
        <div className="featured__top">
          <p className="tile__kicker tile__kicker--accent">
            Case study · {study.company} · {study.role}
          </p>
          <h3 className="featured__title">
            <Link className="tile__link" to={`/case-studies/${study.slug}`}>
              <Title>{study.title}</Title>
            </Link>
          </h3>
          <p className="featured__lead">{getCaseStudyDeck(study)}</p>
        </div>
        <div className="featured__bottom">
          <div className="featured__outcome">
            <p className="tile__kicker">What happened after</p>
            <p className="featured__outcome-text">{study.featuredOutcome}</p>
          </div>
          <TileArrow />
        </div>
      </div>
      {product ? (
        <div className="tile__shot">
          <Shot
            source={product.image}
            alt=""
            sizes="(max-width: 899px) 92vw, 640px"
            style={shotStyle({
              ...product.tile,
              anchor: product.tile?.studyAnchor ?? product.tile?.anchor,
            })}
          />
        </div>
      ) : null}
    </article>
  );
}

function CaseStudies() {
  const [featured, ...rest] = homeCaseStudies;
  return (
    <section className="wall__section" id="case-studies" tabIndex={-1} aria-labelledby="cases-title">
      <h2 className="sr-only" id="cases-title">
        Case studies
      </h2>
      <WallRow>
        <FeaturedCase study={featured} />
      </WallRow>
      <WallRow className="wall__row--cases">
        {rest.map((study) => (
          <CaseTile key={study.slug} study={study} />
        ))}
      </WallRow>
    </section>
  );
}

/* ----------------------------- experience ----------------------------- */

function Experience() {
  return (
    /* The id sits on a wrapper that never moves. The row inside it rises as it
       fades in, and a jump link that measured the row mid-rise would land the
       tile under the top bar. */
    <div className="wall__section" id="experience" tabIndex={-1}>
      <WallRow>
        <section className="tile tile--experience" aria-labelledby="experience-title">
          <div className="intro__copy">
            <p className="tile__kicker">{experienceTile.kicker}</p>
            <h2 className="intro__title" id="experience-title">
              {experienceTile.title}
            </h2>
          </div>
          <ol className="xp">
            {experience.map((job) => (
              <li className="xp__row" key={`${job.company}-${job.dates}`}>
                <p className="tile__kicker">{job.dates}</p>
                <div className="xp__what">
                  <h3 className="xp__company">{job.company}</h3>
                  <p className="tile__kicker">{job.role}</p>
                  <p className="tile__body">{job.summary}</p>
                  <ul className="xp__tags">
                    {job.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </WallRow>
    </div>
  );
}

/* --------------------------- latest and contact --------------------------- */

function Latest() {
  return (
    <section className="tile tile--latest" aria-labelledby="latest-title">
      <div className="latest__top">
        <p className="tile__kicker tile__kicker--accent">
          <span>Latest</span> · {latestSignal.date}
        </p>
        <h2 className="latest__title" id="latest-title">
          {latestSignal.title}
        </h2>
        <p className="tile__body">{latestSignal.body}</p>
      </div>
      <div className="latest__links">
        {latestSignal.links.map((link) => (
          <Link key={link.to} to={link.to} className="text-link">
            {link.label} <Arrow />
          </Link>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="tile tile--contact" aria-labelledby="contact-title">
      <h2 className="contact__title" id="contact-title">
        {contactTile.title}
      </h2>
      <ul className="contact__links">
        {profile.contactLinks.map((link) => (
          <li key={link.label}>
            <a href={link.href} {...externalProps(link)}>
              {link.label}
              <ExternalMark link={link} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------- page -------------------------------- */

export default function HomePage() {
  usePageTitle();
  const { loaded } = useOutletContext() ?? { loaded: true };

  return (
    <div className="wall">
      <Hero ready={loaded} />
      <Work />
      <CaseStudies />
      {/* The work history is one full-width tile, on the owner's call, placed
          so the page still closes on the row it was drawn to close on. */}
      <Experience />
      <WallRow className="wall__row--close">
        <Latest />
        <Contact />
      </WallRow>
    </div>
  );
}

Hero.propTypes = {
  ready: PropTypes.bool,
};

FeaturedCase.propTypes = {
  study: PropTypes.shape({
    slug: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    company: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    deck: PropTypes.string,
    tagline: PropTypes.string,
    featuredOutcome: PropTypes.string.isRequired,
    subjects: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
};

ExternalMark.propTypes = {
  link: PropTypes.shape({ external: PropTypes.bool }).isRequired,
};
