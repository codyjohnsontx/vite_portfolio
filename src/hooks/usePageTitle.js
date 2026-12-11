import { useEffect } from 'react';

/* The one title index.html ships, kept as the home page's title and as the
   fallback when a page names nothing. Every other route sets its own on the
   client, so a browser tab says which page it holds instead of all reading
   the same thing. Link previews read the static index.html tags and still
   show this title on every route. */
export const SITE_TITLE = 'Cody Johnson | Full Stack Software Engineer';

export function pageTitle(name) {
  return name ? `${name} | Cody Johnson` : SITE_TITLE;
}

/* Call it before any early return: it is a hook. A page that redirects away
   passes `undefined`, and the page it lands on sets its own title. */
export function usePageTitle(name) {
  useEffect(() => {
    document.title = pageTitle(name);
  }, [name]);
}
