import PropTypes from 'prop-types';
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowGlyph, StackRow } from '../components/Editorial';
import { Reveal } from '../components/ScrollReveal';
import { getProductAnalysisBySlug } from '../content/productAnalyses';
import { getProductBySlug } from '../content/projects';
import { getProductResearchBySlug } from '../content/productResearch';
import { usePageTitle } from '../hooks/usePageTitle';

const BASE_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'workflow', label: 'Workflow' },
  { id: 'bet', label: 'Product bet' },
  { id: 'scope', label: 'MVP scope' },
  { id: 'metrics', label: 'Metrics' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'learnings', label: 'Learnings' },
];

function getSections(hasRoadmap) {
  if (!hasRoadmap) return BASE_SECTIONS;

  return [
    ...BASE_SECTIONS.slice(0, 6),
    { id: 'roadmap', label: 'Roadmap' },
    BASE_SECTIONS[6],
  ];
}

/* Substance fallback for the "Why this matters" box on a product that writes no
   optional heading. Sentence end is a terminator followed by whitespace or the
   end of the string, which leaves decimals and file extensions such as `.mrc` or
   `.erg` intact - the same sharp edge the `nextStep` split on ProductDetailPage
   has. Returns the whole trimmed string when it holds no terminator. */
function firstSentence(text) {
  const trimmed = text.trim();
  const match = trimmed.match(/^[\s\S]*?[.!?](?=\s|$)/);
  return match ? match[0] : trimmed;
}

function AnalysisList({ items, className = '' }) {
  if (!items?.length) return null;

  return (
    <ul className={`analysis-list ${className}`.trim()}>
      {items.map((item) => (
        <li key={item} className="body" style={{ color: 'var(--ink)' }}>
          {item}
        </li>
      ))}
    </ul>
  );
}

AnalysisList.propTypes = {
  items: PropTypes.arrayOf(PropTypes.string).isRequired,
  className: PropTypes.string,
};

AnalysisList.defaultProps = {
  className: '',
};

export default function ProductAnalysisPage() {
  const { slug } = useParams();
  const product = getProductBySlug(slug);
  const analysis = getProductAnalysisBySlug(slug);
  const research = getProductResearchBySlug(slug);
  usePageTitle(product && analysis ? `${product.name} product analysis` : undefined);
  const sections = useMemo(() => getSections(Boolean(analysis?.roadmap)), [analysis?.roadmap]);
  const [active, setActive] = useState(BASE_SECTIONS[0].id);

  useEffect(() => {
    if (!product || !analysis) return undefined;

    const onScroll = () => {
      let current = sections[0].id;
      for (const section of sections) {
        const node = document.getElementById(section.id);
        if (node && node.getBoundingClientRect().top < 200) current = section.id;
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [analysis, product, sections]);

  if (!product || !analysis) return <Navigate to="/not-found" replace />;

  return (
    <div className="fade-in">
      <Reveal as="section" className="page-hero" duration={900} aria-labelledby="analysis-title">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Index</Link>
            <span>/</span>
            <Link to="/products">Products</Link>
            <span>/</span>
            <Link to={`/products/${product.slug}`}>{product.name}</Link>
            <span>/</span>
            <span>Analysis</span>
          </div>
          <h1
            className="display"
            id="analysis-title"
            style={{ margin: 0, fontSize: 'clamp(44px, 6vw, 92px)' }}
          >
            {analysis.title}
          </h1>
          <p className="lead" style={{ marginTop: 24, maxWidth: '60ch' }}>
            {analysis.tagline}
          </p>
          <div className="analysis-hero">
            <Reveal delay={80}>
              <h2 className="subhead">Summary</h2>
              <p className="body" style={{ marginTop: 12, maxWidth: '64ch', color: 'var(--ink)' }}>
                {analysis.summary}
              </p>
            </Reveal>
            <Reveal className="analysis-hero__meta" delay={180}>
              <div>
                <h2 className="subhead">Why this matters</h2>
                {/* The optional headings are hand-written for this job, so they
                    win when they exist; the fallback is substance drawn from
                    fields every analysis carries. The old shape fell back to a
                    string equal to the row's own label
                    (`analysis.betHeading ?? 'Product bet'`), so the products
                    defining no heading printed the label back at the reader.
                    Never give a row a fallback that can equal its label. */}
                <div
                  className="meta-row meta-row--stacked"
                  role="list"
                  aria-label="Why this matters"
                >
                  {[
                    ['Product bet', analysis.betHeading ?? firstSentence(analysis.productBet)],
                    [
                      'Measurement',
                      analysis.metricsHeading ?? firstSentence(analysis.successMetrics[0].detail),
                    ],
                    [analysis.users.buyerLabel ?? 'Buyer', analysis.users.buyer],
                  ].map(([label, value]) => (
                    <span key={label} className="meta-row__item" role="listitem">
                      <strong>{label}</strong>
                      {value}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="subhead">Build</h2>
                <p className="body" style={{ margin: '8px 0 0', color: 'var(--ink)' }}>
                  {product.oneLiner}
                </p>
              </div>
              <div>
                <h2 className="subhead">Stack</h2>
                <div style={{ marginTop: 12 }}>
                  <StackRow items={product.stack} />
                </div>
              </div>
              <Link to={`/products/${product.slug}`} className="link-arrow">
                Back to build <ArrowGlyph />
              </Link>
              {research ? (
                <Link to={`/products/${product.slug}/research`} className="link-arrow">
                  View persona research <ArrowGlyph />
                </Link>
              ) : null}
            </Reveal>
          </div>
        </div>
      </Reveal>

      <div className="section section--tight">
        <div className="container pd-layout">
          <aside className="sidenav">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={active === section.id ? 'active' : ''}
                aria-current={active === section.id ? 'page' : undefined}
              >
                <span className="dash" />
                {section.label}
              </a>
            ))}
          </aside>

          <div style={{ minWidth: 0 }}>
            <Reveal id="overview" style={{ marginBottom: 88 }}>
              <h2 className="h2" style={{ margin: '0 0 20px' }}>
                The problem worth solving
              </h2>
              <p className="lead" style={{ margin: 0, color: 'var(--ink)' }}>
                {analysis.problem}
              </p>
              <div className="analysis-user-grid">
                <Reveal delay={0}>
                  <h3 className="subhead">Primary user</h3>
                  <p className="body" style={{ marginTop: 10 }}>{analysis.users.primary}</p>
                </Reveal>
                <Reveal delay={90}>
                  <h3 className="subhead">Secondary user</h3>
                  <p className="body" style={{ marginTop: 10 }}>{analysis.users.secondary}</p>
                </Reveal>
                <Reveal delay={180}>
                  <h3 className="subhead">{analysis.users.buyerLabel ?? 'Buyer'}</h3>
                  <p className="body" style={{ marginTop: 10 }}>{analysis.users.buyer}</p>
                </Reveal>
              </div>
            </Reveal>

            <Reveal id="workflow" style={{ marginBottom: 88 }}>
              <h2 className="h2" style={{ margin: '0 0 24px' }}>
                Current behavior and market gap
              </h2>
              <div className="analysis-dual-grid">
                <Reveal delay={100}>
                  <h3 className="subhead">Current workflow</h3>
                  <AnalysisList items={analysis.currentWorkflow} />
                </Reveal>
                <Reveal delay={180}>
                  <h3 className="subhead">Opportunity</h3>
                  <AnalysisList items={analysis.opportunity} />
                </Reveal>
              </div>
            </Reveal>

            <Reveal id="bet" style={{ marginBottom: 88 }}>
              {/* A record that writes no headline keeps the section's own name as
                  its heading, so the section never opens on a bare paragraph. */}
              <h2 className="h2" style={{ margin: '0 0 20px' }}>
                {analysis.betHeading ?? 'Product bet'}
              </h2>
              <p className="lead" style={{ margin: 0, color: 'var(--ink)' }}>
                {analysis.productBet}
              </p>
            </Reveal>

            <Reveal id="scope" style={{ marginBottom: 88 }}>
              <h2 className="h2" style={{ margin: '0 0 24px' }}>
                What shipped and what stayed out
              </h2>
              <div className="analysis-dual-grid">
                <Reveal delay={100}>
                  <h3 className="subhead">Shipped in MVP</h3>
                  <AnalysisList items={analysis.mvp.shipped} />
                </Reveal>
                <Reveal delay={180}>
                  <h3 className="subhead">Cut from MVP</h3>
                  <AnalysisList items={analysis.mvp.cut} />
                </Reveal>
              </div>
              <div style={{ marginTop: 40 }}>
                <h3 className="subhead">Prioritization</h3>
                <div className="priority-grid" role="list" aria-label={`${product.name} prioritization`}>
                  {analysis.priorities.map((item, index) => (
                    <Reveal
                      as="article"
                      key={item.initiative}
                      className="priority-card"
                      role="listitem"
                      delay={(index % 3) * 90}
                    >
                      <h4>{item.initiative}</h4>
                      <p className="priority-card__fact">
                        {item.value} value · {item.effort} effort
                      </p>
                      <p>{item.decision}</p>
                    </Reveal>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal id="metrics" style={{ marginBottom: 88 }}>
              <h2 className="h2" style={{ margin: '0 0 24px' }}>
                {analysis.metricsHeading ?? 'Metrics'}
              </h2>
              <div className="metric-grid">
                {analysis.successMetrics.map((metric, index) => (
                  <Reveal
                    as="article"
                    key={metric.label}
                    className="metric-card"
                    delay={(index % 3) * 90}
                  >
                    <h3 className="subhead metric-card__label">{metric.label}</h3>
                    <p className="metric-card__body">{metric.detail}</p>
                  </Reveal>
                ))}
              </div>
              <Reveal className="analysis-observability" delay={100}>
                <Reveal delay={0}>
                  <h3 className="subhead">Event plan</h3>
                  <AnalysisList items={analysis.analyticsPlan.events} className="analysis-list--dense" />
                </Reveal>
                <Reveal delay={90}>
                  <h3 className="subhead">Core funnel</h3>
                  <AnalysisList items={analysis.analyticsPlan.funnel} className="analysis-list--dense" />
                </Reveal>
                <Reveal delay={180}>
                  <h3 className="subhead">Cohorts and dashboards</h3>
                  <AnalysisList
                    items={[
                      ...analysis.analyticsPlan.cohorts,
                      ...analysis.analyticsPlan.dashboards,
                    ]}
                    className="analysis-list--dense"
                  />
                </Reveal>
              </Reveal>
              <div style={{ marginTop: 28 }}>
                <h3 className="subhead">
                  {analysis.analyticsPlan.observabilityLabel ?? 'AI observability'}
                </h3>
                <p className="body" style={{ marginTop: 10, maxWidth: '66ch' }}>
                  {analysis.analyticsPlan.observability}
                </p>
              </div>
            </Reveal>

            <Reveal id="shipped" style={{ marginBottom: 88 }}>
              <h2
                className="h2"
                style={{ margin: analysis.shippedIntro ? '0 0 12px' : '0 0 28px' }}
              >
                The milestones that changed the product
              </h2>
              {analysis.shippedIntro ? (
                <p
                  className="body"
                  style={{ marginTop: 0, marginBottom: 28, color: 'var(--ink-2)', maxWidth: '60ch' }}
                >
                  {analysis.shippedIntro}
                </p>
              ) : null}
              {analysis.shippedHighlights.map((item, index) => (
                <Reveal as="article" key={item.label} className="update" delay={(index % 4) * 80}>
                  <div className="update__body">
                    <h3>
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noreferrer">
                          {item.detail}
                        </a>
                      ) : (
                        item.detail
                      )}
                    </h3>
                    <p className="update__meta">{item.label}</p>
                  </div>
                </Reveal>
              ))}
              {analysis.decisionStory ? (
                <Reveal style={{ marginTop: 40 }}>
                  <h3 className="h3" style={{ margin: '0 0 20px' }}>
                    {analysis.decisionStory.heading}
                  </h3>
                  <div className="analysis-dual-grid">
                    {[
                      ['Problem', analysis.decisionStory.problem],
                      ['Decision', analysis.decisionStory.decision],
                      ['Outcome', analysis.decisionStory.outcome],
                    ].map(([label, body], index) => (
                      <Reveal
                        as="article"
                        key={label}
                        className="priority-card"
                        delay={index * 90}
                      >
                        <h4 className="subhead priority-card__name">{label}</h4>
                        <p>{body}</p>
                      </Reveal>
                    ))}
                  </div>
                </Reveal>
              ) : null}
            </Reveal>

            {analysis.roadmap ? (
              <Reveal id="roadmap" style={{ marginBottom: 88 }}>
                <h2 className="h2" style={{ margin: '0 0 16px' }}>
                  {analysis.roadmap.heading}
                </h2>
                <p
                  className="body"
                  style={{ marginTop: 0, marginBottom: 28, color: 'var(--ink-2)', maxWidth: '66ch' }}
                >
                  {analysis.roadmap.intro}
                </p>
                <div
                  className="priority-grid"
                  role="list"
                  aria-label={`${product.name} roadmap phases`}
                >
                  {analysis.roadmap.phases.map((phase, index) => (
                    <Reveal
                      as="article"
                      key={phase.label}
                      className="priority-card"
                      role="listitem"
                      delay={(index % 3) * 90}
                    >
                      <h3>{phase.label}</h3>
                      <p className="priority-card__fact">{phase.horizon}</p>
                      <ul style={{ margin: '14px 0 0', paddingLeft: 18 }}>
                        {phase.items.map((item) => (
                          <li key={item} className="body" style={{ color: 'var(--ink-2)', marginTop: 8 }}>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </Reveal>
                  ))}
                </div>
                <div
                  className="analysis-dual-grid"
                  role="list"
                  aria-label={`${product.name} AI roadmap guardrails`}
                  style={{ marginTop: 32 }}
                >
                  {[analysis.roadmap.aiPrep, analysis.roadmap.laterAi].filter(Boolean).map((item, index) => (
                    <Reveal
                      as="article"
                      key={item.label}
                      className="priority-card"
                      role="listitem"
                      delay={index * 90}
                    >
                      <h3>{item.label}</h3>
                      <p>{item.detail}</p>
                      {item.items?.length ? (
                        <ul style={{ margin: '14px 0 0', paddingLeft: 18 }}>
                          {item.items.map((subItem) => (
                            <li
                              key={subItem}
                              className="body"
                              style={{ color: 'var(--ink-2)', marginTop: 8 }}
                            >
                              {subItem}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </Reveal>
                  ))}
                </div>
              </Reveal>
            ) : null}

            <Reveal id="learnings">
              <h2 className="h2" style={{ margin: '0 0 24px' }}>
                What changed my product view
              </h2>
              <AnalysisList items={analysis.learnings} />
              <div style={{ marginTop: 40 }}>
                <h3 className="subhead">Next iteration</h3>
                <AnalysisList items={analysis.nextIterations} />
              </div>
            </Reveal>

            <Reveal
              style={{
                marginTop: 80,
                paddingTop: 32,
                borderTop: '1px solid var(--rule)',
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              <Link className="link-arrow" to={`/products/${product.slug}`}>
                ← Back to build
              </Link>
              {research ? (
                <Link className="link-arrow" to={`/products/${product.slug}/research`}>
                  View persona research <ArrowGlyph />
                </Link>
              ) : null}
              <a className="link-arrow" href="mailto:codyjohnsontx@gmail.com">
                Talk product strategy <ArrowGlyph />
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
