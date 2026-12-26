import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getLenis, prefersReducedMotion } from '../motion/motion';

/* Hash anchoring only. Plain route changes are reset by SiteLayout, which
   also owns the Lenis instance - two components calling window.scrollTo
   would fight the virtual scroll. */
function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return undefined;

    const raf = requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1));
      if (!target) return;

      /* `force` because the preloader holds the scroll lock on a first load,
         and a link that arrives with a hash should already be at its section
         when the curtain lifts. */
      const lenis = getLenis();
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(target, { force: true });
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }

      /* A section the top bar jumps to carries tabIndex -1, so the keyboard
         carries on from it instead of from the link that was followed. */
      if (target.tabIndex === -1) target.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(raf);
  }, [location]);

  return null;
}

export default ScrollManager;
