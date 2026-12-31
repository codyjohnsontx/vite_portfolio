import PropTypes from 'prop-types';

export function ArrowGlyph() {
  return <span className="arr" aria-hidden="true">→</span>;
}

export function StackRow({ items }) {
  return (
    <div className="stack-row">
      {items.flatMap((s, i) => {
        const item = (
          <span key={`${i}-${s}`} className="stack-row__item">
            {s}
          </span>
        );
        if (i === 0) return [item];
        return [
          <span key={`${i}-${s}-sep`} className="stack-row__sep" aria-hidden="true">
            ·
          </span>,
          item,
        ];
      })}
    </div>
  );
}

export function Marquee({ items }) {
  const group = (key) => (
    <span className="marquee__group" key={key}>
      {items.map((t, i) => (
        <span key={`${key}-${i}`} style={{ display: 'inline-flex', alignItems: 'center' }}>
          <span className="marquee__item">{t}</span>
          <span className="marquee__sep" aria-hidden="true">✦</span>
        </span>
      ))}
    </span>
  );

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {group('a')}
        {group('b')}
      </div>
    </div>
  );
}

StackRow.propTypes = {
  items: PropTypes.arrayOf(PropTypes.string).isRequired,
};

Marquee.propTypes = {
  items: PropTypes.arrayOf(PropTypes.string).isRequired,
};
