import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { profile } from '../content/profile';
import { flagshipProducts } from '../content/projects';
import { useKineticText, useMagnetic } from '../motion/hooks';

const INDEX = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Work' },
  { to: '/notes', label: 'Notes' },
];

const EMAIL = profile.contactLinks.find((link) => link.href.startsWith('mailto:'));

/* The home page and the product wall close on their own tiles, the contact
   tile among them, so under them the footer is one row: the index, on the
   wall's own left edge. */
function CompactFooter() {
  return (
    <footer className="site-footer site-footer--compact">
      <div className="site-footer__strip">
        <ul>
          {INDEX.map((item) => (
            <li key={item.to}>
              <Link to={item.to}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

export default function Footer({ compact = false }) {
  return compact ? <CompactFooter /> : <FullFooter />;
}

Footer.propTypes = {
  compact: PropTypes.bool,
};

function FullFooter() {
  const ctaRef = useKineticText({ mode: 'chars', stagger: 0.022, y: '105%' });
  const mailRef = useMagnetic({ strength: 0.24 });

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="site-footer__cta">
          <h2 className="display site-footer__headline" ref={ctaRef} style={{ opacity: 0 }}>
            Let&rsquo;s build
          </h2>
          {EMAIL ? (
            <a ref={mailRef} href={EMAIL.href} className="pill pill--solid site-footer__mail">
              {EMAIL.href.replace('mailto:', '')}
            </a>
          ) : null}
        </div>

        <hr className="hair" />

        <div className="site-footer__grid">
          <div>
            <span className="mono">Index</span>
            <ul>
              {INDEX.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="mono">Active builds</span>
            <ul>
              {flagshipProducts.map((p) => (
                <li key={p.slug}>
                  <Link to={`/products/${p.slug}`}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="mono">Elsewhere</span>
            <ul>
              {profile.contactLinks.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target={l.external ? '_blank' : undefined}
                    rel={l.external ? 'noreferrer' : undefined}
                  >
                    {l.label}
                    {l.external ? <span aria-hidden="true" className="site-footer__ext"> ↗</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="mono">Based in</span>
            <ul>
              <li>Austin, Texas</li>
              <li>Central time</li>
            </ul>
          </div>
        </div>

        <div className="site-footer__base">
          <span className="mono">Built with React, GSAP &amp; WebGL</span>
        </div>
      </div>
    </footer>
  );
}
