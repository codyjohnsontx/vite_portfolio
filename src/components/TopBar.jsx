import PropTypes from 'prop-types';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gsap, prefersReducedMotion, startScroll, stopScroll } from '../motion/motion';
import { profile } from '../content/profile';

/* /notes is one merged index and /case-studies redirects to it, so "Case
   studies" is not a second index: it jumps to the case study tiles on the home
   page, the way "Experience" jumps to the work history. `match` says which
   pages a tab is lit on. */
const NAV = [
  { to: '/products', label: 'Work', match: (path) => path.startsWith('/products') },
  {
    to: '/#case-studies',
    label: 'Case studies',
    match: (path) => path.startsWith('/case-studies/'),
  },
  {
    to: '/notes',
    label: 'Notes',
    match: (path) => path === '/notes' || path.startsWith('/blog/'),
  },
  { to: '/#experience', label: 'Experience', match: () => false },
];

const EMAIL = profile.contactLinks.find((link) => link.href.startsWith('mailto:'));

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className="topbar__icon-btn"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span className={'topbar__theme-glyph' + (isDark ? '' : ' is-light')} aria-hidden="true" />
    </button>
  );
}

export default function TopBar({ theme, onToggleTheme, wall }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const overlayRef = useRef(null);
  const btnRef = useRef(null);
  const firstLinkRef = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    close();
  }, [location.pathname, location.hash, close]);

  // overlay open/close: scroll lock, focus, escape, inert background
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return undefined;

    /* No startScroll() here: on the first closed render that would release
       the lock the preloader takes while it is still on screen. Closing the
       overlay is handled by this effect's own cleanup. */
    if (!open) return undefined;

    stopScroll();
    // read now: the cleanup hands focus back to the button that opened it
    const opener = btnRef.current;
    const backdrop = [document.querySelector('main'), document.querySelector('.site-footer')].filter(
      Boolean,
    );
    backdrop.forEach((el) => el.setAttribute('inert', ''));

    const onKey = (e) => {
      if (e.key === 'Escape') close();
    };
    /* The menu only exists below the width where the bar fits. A window
       widened past it while the menu is open would leave the page locked
       behind an overlay whose close button is no longer drawn. */
    const wide = window.matchMedia?.('(min-width: 900px)');
    const onWide = (e) => {
      if (e.matches) close();
    };
    window.addEventListener('keydown', onKey);
    wide?.addEventListener?.('change', onWide);
    firstLinkRef.current?.focus();

    let ctx;
    if (!prefersReducedMotion()) {
      ctx = gsap.context(() => {
        gsap
          .timeline()
          .fromTo(
            overlay,
            { clipPath: 'inset(0% 0% 100% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' },
          )
          .from(
            '.menu__link-inner',
            { yPercent: 115, duration: 0.8, ease: 'expo.out', stagger: 0.05 },
            '-=0.35',
          )
          .from('.menu__email', { opacity: 0, y: 14, duration: 0.5, ease: 'expo.out' }, '-=0.5');
      }, overlay);
    } else {
      overlay.style.clipPath = 'none';
    }

    return () => {
      window.removeEventListener('keydown', onKey);
      wide?.removeEventListener?.('change', onWide);
      backdrop.forEach((el) => el.removeAttribute('inert'));
      ctx?.revert();
      overlay.style.clipPath = '';
      startScroll();
      opener?.focus();
    };
  }, [open, close]);

  const isActive = (item) => item.match(location.pathname);

  return (
    <>
      <header className={'topbar' + (wall ? ' topbar--wall' : '') + (open ? ' is-open' : '')}>
        <Link to="/" className="topbar__wordmark" aria-label="Cody Johnson, home">
          Cody Johnson
        </Link>

        <nav className="topbar__nav" aria-label="Primary">
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={'topbar__tab' + (isActive(item) ? ' is-active' : '')}
                  aria-current={
                    location.pathname === item.to ? 'page' : isActive(item) ? 'true' : undefined
                  }
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="topbar__end">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          {EMAIL ? (
            <a href={EMAIL.href} className="topbar__email">
              Email me
            </a>
          ) : null}
          <button
            ref={btnRef}
            type="button"
            className="topbar__menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Close' : 'Menu'}
            <span className={'topbar__menu-glyph' + (open ? ' is-open' : '')} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      {/* The same links as the bar, for the widths where the bar cannot hold
          them. Hidden from assistive tech and from the tab order until it is
          opened. */}
      <div
        id="site-menu"
        ref={overlayRef}
        className={'menu' + (open ? ' is-open' : '')}
        aria-hidden={!open}
      >
        <div className="menu__inner">
          <nav className="menu__nav" aria-label="Menu">
            <ul>
              {NAV.map((item, i) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    ref={i === 0 ? firstLinkRef : undefined}
                    tabIndex={open ? 0 : -1}
                    className={'menu__link' + (isActive(item) ? ' is-active' : '')}
                    aria-current={
                      location.pathname === item.to ? 'page' : isActive(item) ? 'true' : undefined
                    }
                    /* A link to where the reader already is changes no
                       location, so nothing else would close the menu. */
                    onClick={close}
                  >
                    <span className="menu__link-mask">
                      <span className="menu__link-inner">{item.label}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {EMAIL ? (
            <a href={EMAIL.href} className="menu__email" tabIndex={open ? 0 : -1} onClick={close}>
              Email me
            </a>
          ) : null}
        </div>
      </div>
    </>
  );
}

ThemeToggle.propTypes = {
  theme: PropTypes.string.isRequired,
  onToggle: PropTypes.func.isRequired,
};

TopBar.propTypes = {
  theme: PropTypes.string.isRequired,
  onToggleTheme: PropTypes.func.isRequired,
  /** true on the home page and the product wall, whose tiles sit on a
      narrower gutter than the interior pages */
  wall: PropTypes.bool,
};
