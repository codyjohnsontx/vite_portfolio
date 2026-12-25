import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Footer from './Footer';
import Preloader from './Preloader';
import TopBar from './TopBar';
import {
  ScrollTrigger,
  destroySmoothScroll,
  initSmoothScroll,
  scrollToTop,
} from '../motion/motion';

/* The theme is stored only when the visitor uses the switch, so the stored
   value is always a choice. The key before this one was written on every
   visit, chosen or not, and it holds the old dark default for anyone who came
   by then; it is never read, and it is removed. Keep both keys and the
   accepted values in sync with the script in index.html. */
const CHOICE_KEY = 'cj-theme-choice';
const RETIRED_KEY = 'cj-theme';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    const chosen = window.localStorage?.getItem?.(CHOICE_KEY);
    if (chosen === 'light' || chosen === 'dark') return chosen;
  } catch {
    /* storage blocked - fall through to the default */
  }
  // Light is the art direction the tile pages were drawn in, so it is what
  // everyone gets until they pick, regardless of OS preference.
  return 'light';
}

/* The two pages built as a wall of tiles. They sit on a narrower gutter than
   the interior pages and end on their own closing row. */
const WALL_PATHS = ['/', '/products'];

export default function SiteLayout() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [loaded, setLoaded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  /* Owned here rather than in TopBar because the top fade needs it too. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // index.html removes the retired key before first paint; this covers a
  // mount that did not come through that script.
  useEffect(() => {
    try {
      window.localStorage?.removeItem?.(RETIRED_KEY);
    } catch {
      /* storage blocked - nothing to remove */
    }
  }, []);

  useEffect(() => {
    initSmoothScroll();
    return () => destroySmoothScroll();
  }, []);

  // route change: jump to top, then let the new page's triggers re-measure
  useEffect(() => {
    scrollToTop(true);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [location.pathname]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    // the one place the theme is stored: here it is a choice
    try {
      window.localStorage?.setItem?.(CHOICE_KEY, next);
    } catch {
      /* storage blocked - the switch still works for this visit */
    }
    // View Transitions gives the theme flip a real cross-fade for free
    if (document.startViewTransition) {
      document.startViewTransition(() => setTheme(next));
    } else {
      setTheme(next);
    }
  }, [theme]);

  const isWall = WALL_PATHS.includes(location.pathname);

  const onLoaded = useCallback(() => {
    setLoaded(true);
    ScrollTrigger.refresh();
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <Preloader onDone={onLoaded} />

      {/* Dissolves page content into the background as it approaches the
          bar, so nothing ever slides up and collides with it. */}
      <div className={'topfade' + (scrolled ? ' is-on' : '')} aria-hidden="true" />

      <TopBar theme={theme} onToggleTheme={toggleTheme} wall={isWall} />

      {/* tabIndex -1 so the skip link can actually move focus here; without
          it browsers scroll to the target but leave focus behind. */}
      <main id="main" tabIndex={-1} key={location.pathname}>
        <Outlet context={{ loaded }} />
      </main>

      <Footer compact={isWall} />
    </>
  );
}
