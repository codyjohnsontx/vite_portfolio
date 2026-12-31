import { Link } from 'react-router-dom';
import { ArrowGlyph } from '../components/Editorial';
import { Reveal } from '../components/ScrollReveal';
import { usePageTitle } from '../hooks/usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <section className="section" aria-labelledby="not-found-title">
      <Reveal className="container" duration={900}>
        <h1 className="display" id="not-found-title" style={{ margin: '0 0 24px' }}>
          This page does not exist.
        </h1>
        <p className="lead" style={{ maxWidth: '52ch', margin: '0 0 32px' }}>
          The rebuild is intentionally small. Head back to the index or browse the product work.
        </p>
        <Reveal delay={120} style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
          <Link className="link-arrow" to="/">
            Go home <ArrowGlyph />
          </Link>
          <Link className="link-arrow" to="/products">
            Browse products <ArrowGlyph />
          </Link>
        </Reveal>
      </Reveal>
    </section>
  );
}
