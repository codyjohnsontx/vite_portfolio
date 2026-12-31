import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ArrowGlyph } from '../components/Editorial';
import { Reveal } from '../components/ScrollReveal';
import { CASE_STUDY, KIND_LABEL, writing } from '../content/writing';
import { usePageTitle } from '../hooks/usePageTitle';

/* The public section is Notes, and it holds two kinds: case studies first,
   then the shorter notes. The data module stays `writing` because "note" is
   also one of the two kinds inside it, and naming the collection after one of
   its members would be worse than the mismatch.

   Rows keep the order of `writing`; the heading between the two groups names
   the second one, and the rows under it sit one heading level below it. Each
   row opens on a plain line that starts with its kind, the one signal that
   separates a case study from a short note. Rows stay direct children of the
   container so the hairline rules `.case-row` draws from :last-child keep
   working. */
export default function NotesIndexPage() {
  usePageTitle('Notes');
  const firstNoteIndex = writing.findIndex((piece) => piece.kind !== CASE_STUDY);
  const hasGroupHeading = firstNoteIndex > 0;

  return (
    <div className="fade-in">
      <Reveal as="section" className="page-hero" duration={900} aria-labelledby="notes-title">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Index</Link>
            <span>/</span>
            <span>Notes</span>
          </div>
          <h1 className="display" id="notes-title" style={{ margin: 0 }}>
            Notes<span className="italic">.</span>
          </h1>
          <p className="lead" style={{ marginTop: 24, maxWidth: '62ch' }}>
            Case studies and shorter notes on the decisions behind the work: scope, tradeoffs,
            and what happened next.
          </p>
        </div>
      </Reveal>

      <Reveal className="section">
        <div className="container">
          {writing.map((piece, i) => {
            const Heading = hasGroupHeading && i >= firstNoteIndex ? 'h3' : 'h2';
            return (
            <Fragment key={piece.href}>
              {hasGroupHeading && i === firstNoteIndex ? (
                <Reveal className="writing-group">
                  <h2 className="h3">Notes</h2>
                </Reveal>
              ) : null}
              <Reveal as={Link} to={piece.href} className="case-row" delay={(i % 4) * 90}>
                <div>
                  <Heading className="h2" style={{ margin: '0 0 10px' }}>
                    {piece.title}
                  </Heading>
                  <p className="body" style={{ margin: '0 0 8px' }}>
                    {[KIND_LABEL[piece.kind], ...piece.meta.filter(Boolean)].join(' · ')}
                  </p>
                  <p
                    className="body"
                    style={{ color: 'var(--ink-2)', maxWidth: '70ch', margin: 0 }}
                  >
                    {piece.deck}
                  </p>
                </div>
                <div className="case-row__cta" style={{ textAlign: 'right' }}>
                  <span className="link-arrow link-arrow--bare">
                    Read <ArrowGlyph />
                  </span>
                </div>
              </Reveal>
            </Fragment>
            );
          })}
        </div>
      </Reveal>
    </div>
  );
}
