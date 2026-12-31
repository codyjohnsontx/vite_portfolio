import { existsSync, readFileSync } from 'node:fs';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { blogPosts } from './content/blogPosts';
import { caseStudies, getCaseStudyTile, homeCaseStudies } from './content/caseStudies';
import { engagements } from './content/engagements';
import { KIND_LABEL, RELATED_HEADING, getRelatedForWriting, writing } from './content/writing';
import { latestSignal } from './content/latestSignal';
import { productAnalyses } from './content/productAnalyses';
import {
  allProducts,
  flagshipProducts,
  homeRows,
  olderProducts,
  products,
  unlistedProducts,
  wallProducts,
} from './content/projects';
import { ProductTile } from './components/Tiles';
import { WIDE_FROM } from './components/Shot';
import trackTunerDashboardAndComparison from './assets/track-tuner/track-tuner-dashboard-and-comparison.webp?shot';
import trackTunerDashboardPhone from './assets/track-tuner/track-tuner-dashboard-phone.webp?shot';
import trackTunerGarageCard from './assets/track-tuner/track-tuner-garage-card.webp?shot';
import trackTunerLapMetricsCard from './assets/track-tuner/track-tuner-lap-metrics-card.webp?shot';
import { SITE_TITLE } from './hooks/usePageTitle';

/* A linked tile is an <article> whose name is its one link. */
const tileFor = (href, root = document) =>
  root.querySelector(`a.tile__link[href="${href}"]`)?.closest('.tile') ?? null;

/* The theme is stored under one key, written only by the switch. The other
   is the key the site used to write on every visit; nothing reads it now. */
const THEME_CHOICE_KEY = 'cj-theme-choice';
const RETIRED_THEME_KEY = 'cj-theme';

function clearStoredTheme() {
  window.localStorage.removeItem(THEME_CHOICE_KEY);
  window.localStorage.removeItem(RETIRED_THEME_KEY);
}

/* Runs the inline scripts in index.html the way a page load does, before the
   app mounts, so the theme the first paint gets can be read off the root. */
function paintBeforeMount() {
  const page = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html');
  document.documentElement.removeAttribute('data-theme');
  page.querySelectorAll('head script:not([src])').forEach((script) => {
    window.eval(script.textContent);
  });
}

function renderApp(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe('portfolio routes and metadata', () => {
  it('renders the homepage as a wall of tiles: hero, six builds, latest and contact', () => {
    renderApp('/');

    expect(screen.getAllByRole('heading', { level: 1 }).length).toBe(1);
    expect(screen.getByText('Ambiguous to shipped')).toBeTruthy();
    /* Nothing sits above the headline: the hero tile is the field and the copy. */
    const hero = document.querySelector('.tile--hero');
    expect([...hero.children].map((node) => node.className)).toEqual(['aurora', 'hero__body']);
    expect(hero.textContent).not.toMatch(/Full stack software engineer/i);
    expect(
      screen.getByText(
        'I build business applications, third-party integrations and operational systems that hold up under failure: gathering the requirements, designing the solution, implementing the APIs and supporting it through deployment.',
      ),
    ).toBeTruthy();

    /* Six builds are drawn on the home page, in two rows of three; the rest
       are one link away on the wall. */
    for (const name of [
      'Oasis Race Control',
      'Attend',
      'Systemscape',
      'Trackday Tuner',
      'Dragonglass AI',
      'Diaz on Demand',
    ]) {
      expect(screen.getByRole('heading', { level: 3, name })).toBeTruthy();
    }
    expect(screen.getByRole('heading', { name: 'Products I own end to end.' })).toBeTruthy();
    /* The intro tile opens on its heading: no line above it, and the count
       is in the link. */
    const intro = document.querySelector('main .tile--intro');
    expect([...intro.querySelector('.intro__copy').children].map((node) => node.tagName)).toEqual([
      'H2',
      'P',
    ]);
    expect(intro.textContent).not.toMatch(/Active builds/);
    expect(
      screen.getByRole('link', { name: /^All 9 on the product wall/ }).getAttribute('href'),
    ).toBe('/products');
    for (const name of ['OncoPath', 'RideSense', 'Wattsmith', 'Shelter Flow']) {
      expect(screen.queryByRole('heading', { name })).toBeNull();
    }

    /* The home page closes on the latest block and the contact tile. */
    expect(screen.queryByText(/Verified by tests/)).toBeNull();
    expect(
      [...document.querySelectorAll('main .wall__row--close > .tile')].map((tile) =>
        tile.querySelector('h2').textContent,
      ),
    ).toEqual([latestSignal.title, 'Get in touch']);

    const latest = document.querySelector('main .wall__row--close > .tile');
    expect(latest.querySelector('.tile__line').textContent).toBe(latestSignal.date);
    expect(
      screen.getByRole('heading', {
        name: 'Two forecasts, each tested against the guess a manager would make anyway',
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Both shipped as dashboards this month, and both say where the simple guess wins.',
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /Read the parts forecast/i }).getAttribute('href'),
    ).toBe('/products/parts-forecast');
    expect(screen.getByRole('link', { name: /Read Shelter Flow/i }).getAttribute('href')).toBe(
      '/products/shelter-flow',
    );
    expect(latestSignal.links.map((link) => link.to)).toEqual([
      '/products/parts-forecast',
      '/products/shelter-flow',
    ]);

    const contact = within(screen.getByRole('region', { name: 'Get in touch' }));
    expect(contact.getByRole('link', { name: 'Email' }).getAttribute('href')).toMatch(/^mailto:/);
    expect(contact.getByRole('link', { name: 'LinkedIn' }).getAttribute('href')).toBe(
      'https://www.linkedin.com/in/codyjohnsontx/',
    );
    expect(contact.getByRole('link', { name: 'GitHub' }).getAttribute('href')).toBe(
      'https://github.com/codyjohnsontx',
    );
  });

  /* The home page is drawn in this order. The work history is the one tile the
     drawing does not have: it sits above the closing row, and the top bar's
     Experience link lands on it. */
  it('lays the home page out as hero, builds, case studies, experience, then the closing row', () => {
    renderApp('/');

    const wall = document.querySelector('main .wall');
    const order = [...wall.children].map((node) => {
      if (node.matches('.hero')) return 'hero';
      if (node.id) return node.id;
      if (node.querySelector('#experience')) return 'experience';
      if (node.matches('.wall__row--close')) return 'close';
      return node.className;
    });
    expect(order).toEqual(['hero', 'work', 'case-studies', 'experience', 'close']);

    const experience = document.getElementById('experience');
    expect(experience.querySelector('h2').textContent).toBe('Where the reps came from.');
    expect(experience.getAttribute('tabindex')).toBe('-1');
    expect(document.getElementById('case-studies').getAttribute('tabindex')).toBe('-1');
  });

  it('states the CTX Motoworks role as part-time and leads it with building Attend', () => {
    renderApp('/');

    expect(screen.getByText(/Assistant General Manager, E-commerce & Digital \(Part-time\)/i))
      .toBeTruthy();
    expect(screen.getByText(/^Designed and developed Attend, a business application built and tested at the dealership,/))
      .toBeTruthy();
    expect(screen.queryByText(/internal business application/)).toBeNull();
  });

  /* The freelance engineering work leads, covering Oasis, Diaz Martial Arts and
     HSNBA under one role. */
  it('leads experience with the freelance engineering role and names the Oasis event host', () => {
    renderApp('/');

    const [firstRow] = document.querySelectorAll('.xp__row');
    expect(within(firstRow).getByText('Software Engineer (Freelance)')).toBeTruthy();
    expect(within(firstRow).getByText('Apr 2024 - Present')).toBeTruthy();
    expect(
      within(firstRow).getByText(/Cavender Cadillac of San Antonio where more than 100 guests signed up to drive/i),
    ).toBeTruthy();
  });

  it('shows the volunteer engineering role on the HSNBA case study', () => {
    renderApp('/case-studies/hsnba-automation-and-gis');
    expect(
      within(document.querySelector('main')).getByText('Software Engineer (Volunteer)'),
    ).toBeTruthy();
  });

  it('links the HSNBA case study to its repository', () => {
    renderApp('/case-studies/hsnba-automation-and-gis');

    const source = within(document.querySelector('main')).getByRole('link', {
      name: 'https://github.com/codyjohnsontx/HSNBA',
    });
    expect(source.getAttribute('href')).toBe('https://github.com/codyjohnsontx/HSNBA');
  });

  /* Blocked storage throws on access. The page still opens light and the
     switch still flips it; only remembering the choice is lost. */
  it('opens light with a working switch when localStorage is blocked', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('localStorage is blocked');
      },
    });

    try {
      expect(() => renderApp('/')).not.toThrow();
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
      fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    } finally {
      Object.defineProperty(window, 'localStorage', descriptor);
    }
  });

  it('renders the product wall with its headline and intro', () => {
    renderApp('/products');
    const main = within(document.querySelector('main'));

    expect(main.getByRole('heading', { level: 1 }).textContent).toBe('Products I own end to end.');
    /* No label above the headline: the hero tile is the field and the copy. */
    const hero = document.querySelector('.tile--hero');
    expect([...hero.children].map((node) => node.className)).toEqual(['aurora', 'hero__body']);
    expect(main.queryByText('Active builds · 09')).toBeNull();
    expect(
      main.getByText(
        'Each one is live code with a real scope decision behind it. Open any tile for the build log, the decisions behind it, and what comes next.',
      ),
    ).toBeTruthy();
    expect(main.getByRole('link', { name: 'Read the case studies' }).getAttribute('href')).toBe(
      '/#case-studies',
    );
    expect(main.queryByText(/Verified by tests/)).toBeNull();
    expect(main.getByRole('heading', { name: /Trackday Tuner/ })).toBeTruthy();
    // the wall is the headline and the product tiles, and nothing else
    expect(
      [...document.querySelectorAll('main .products-wall .tile')].filter(
        (tile) => !tile.matches('.wall-hero, article'),
      ),
    ).toEqual([]);
    // the filter pills went with the list they filtered
    expect(main.queryByRole('group', { name: 'Filter work' })).toBeNull();
  });

  /* The whole tile is the link. The anchor is the tile's name and CSS
     stretches it over the tile, so each tile holds exactly one link, that
     link's accessible name is the name alone, and the screenshot beside it is
     decorative. */
  it('makes every tile one link named for what it opens', () => {
    const wall = renderApp('/products');
    expect(wallProducts.length).toBe(9);
    wallProducts.forEach((product) => {
      const tile = tileFor(`/products/${product.slug}`);
      const name = product.tile?.name ?? product.name;
      expect(tile.tagName).toBe('ARTICLE');
      expect(within(tile).getAllByRole('link').length).toBe(1);
      expect(within(tile).getByRole('link', { name }).closest('h2')).toBeTruthy();
      expect(within(tile).queryByRole('button')).toBeNull();
      tile.querySelectorAll('img').forEach((img) => expect(img.getAttribute('alt')).toBe(''));
    });

    wall.unmount();
    renderApp('/');
    homeRows.flat().forEach((product) => {
      const tile = tileFor(`/products/${product.slug}`);
      expect(within(tile).getAllByRole('link').length).toBe(1);
      expect(
        within(tile).getByRole('link', { name: product.tile?.name ?? product.name }).closest('h3'),
      ).toBeTruthy();
    });
    homeCaseStudies.forEach((study) => {
      const tile = tileFor(`/case-studies/${study.slug}`);
      expect(within(tile).getAllByRole('link').length).toBe(1);
      expect(within(tile).getByRole('link').closest('h3')).toBeTruthy();
    });
  });

  /* A product with a screenshot is drawn around it; one without gets a text
     tile with a chip where the screenshot would be. Every product on the wall
     has a screenshot today, so the text tile is drawn here from the two
     records that still carry its copy. */
  it('draws a text tile for a build that has no screenshot', () => {
    const textTile = (slug) => {
      const product = products.find((candidate) => candidate.slug === slug);
      const { container, unmount } = render(
        <MemoryRouter>
          <ProductTile product={product} />
        </MemoryRouter>,
      );
      const tile = container.querySelector('.tile');
      const seen = {
        className: tile.className,
        images: tile.querySelectorAll('img').length,
        tag: tile.querySelector('.tile__tag').textContent,
        link: within(tile).getByRole('link', { name: product.name }).getAttribute('href'),
      };
      unmount();
      return seen;
    };
    expect(textTile('redline')).toEqual({
      className: 'tile tile--text',
      images: 0,
      tag: 'Work in progress',
      link: '/products/redline',
    });
    expect(textTile('hsnba')).toEqual({
      className: 'tile tile--text',
      images: 0,
      tag: 'Source on GitHub',
      link: '/products/hsnba',
    });

    renderApp('/products');
    wallProducts.forEach((product) => {
      expect(tileFor(`/products/${product.slug}`).querySelector('img')).toBeTruthy();
    });
  });

  it('keeps archived concepts outside the visible product exports', () => {
    expect(allProducts.find((product) => product.slug === 'overlap-racing-radar')).toBeTruthy();
    expect(allProducts.find((product) => product.slug === 'strava-component-lifecycle')).toBeTruthy();
    expect(allProducts.find((product) => product.slug === 'instagram-comment-gif-vault')).toBeTruthy();
    expect(products.some((product) => product.slug === 'overlap-racing-radar')).toBe(false);
    expect(products.some((product) => product.slug === 'strava-component-lifecycle')).toBe(false);
    expect(products.some((product) => product.slug === 'instagram-comment-gif-vault')).toBe(false);
  });

  /* The wall and the home page are drawn layouts, so each has its own order,
     separate from the featured order the product pages and the footer use. */
  it('draws the wall and the home tiles in the order they were designed', () => {
    const wallOrder = [
      'oasis-race-control',
      'diaz-martial-arts',
      'diaz-on-demand',
      'ctx-chat',
      'track-tuner',
      'systemscape',
      'dragonglass',
      'parts-forecast',
      'shelter-flow',
    ];
    expect(wallProducts.map((p) => p.slug)).toEqual(wallOrder);
    expect([...wallProducts.map((p) => p.slug)].sort()).toEqual(
      [...flagshipProducts.map((p) => p.slug)].sort(),
    );
    const homeOrder = [
      ['oasis-race-control', 'ctx-chat', 'systemscape'],
      ['track-tuner', 'dragonglass', 'diaz-on-demand'],
    ];
    expect(homeRows.map((row) => row.map((p) => p.slug))).toEqual(homeOrder);

    const wall = renderApp('/products');
    expect(
      [...document.querySelectorAll('main a.tile__link')].map((link) => link.getAttribute('href')),
    ).toEqual(wallOrder.map((slug) => `/products/${slug}`));
    // one beside the headline, then two rows of four
    expect(
      [...document.querySelectorAll('main .products-wall > .wall__row')].map(
        (row) => row.querySelectorAll('a.tile__link').length,
      ),
    ).toEqual([1, 4, 4]);

    wall.unmount();
    renderApp('/');
    /* One row beside the intro tile, one under it, and nothing listed in
       the order is missing from the page. */
    const rows = [...document.querySelectorAll('#work > .wall__row')].map((row) =>
      [...row.querySelectorAll('a.tile__link')].map((link) => link.getAttribute('href')),
    );
    expect(rows).toEqual(homeOrder.map((row) => row.map((slug) => `/products/${slug}`)));
    expect(document.querySelector('#work > .wall__row').querySelector('#work-title')).toBeTruthy();
  });

  /* The wall cuts its order into rows, so a product the rows had no place for
     would vanish without an error. Every featured product is a tile, and the
     wall draws no tile twice. */
  it('draws every featured product on the wall, once each', () => {
    renderApp('/products');

    flagshipProducts.forEach((product) => {
      expect(tileFor(`/products/${product.slug}`), product.slug).toBeTruthy();
    });
    const drawn = [...document.querySelectorAll('main a.tile__link')].map((link) =>
      link.getAttribute('href'),
    );
    expect(drawn.length).toBe(flagshipProducts.length);
    expect(new Set(drawn).size).toBe(drawn.length);
  });

  /* Trackday Tuner draws four pictures of the app. Its tiles draw the
     dashboard's garage card, because a whole phone is taller than any tile:
     the wall tile and the wide case study tile on the home page. That case
     study sits directly under the home page's tiles, so the product's own
     tile there draws the comparison's lap metrics card instead. Both cards
     sit in the middle of clear ground, and the tiles draw the picture whole,
     because a narrow tile's crop cuts into the card. */
  it('draws the Trackday Tuner tiles from the garage card and the lap metrics card', () => {
    const trackTuner = products.find((product) => product.slug === 'track-tuner');
    expect(trackTuner.image).toBe(trackTunerDashboardAndComparison);
    expect(trackTuner.narrowImage).toBe(trackTunerDashboardPhone);
    expect(trackTuner.tile.image).toBe(trackTunerGarageCard);
    expect(trackTuner.tile.homeImage).toBe(trackTunerLapMetricsCard);
    expect(
      new Set([
        trackTuner.image,
        trackTuner.narrowImage,
        trackTuner.tile.image,
        trackTuner.tile.homeImage,
      ]).size,
    ).toBe(4);
    expect(trackTuner.tile.anchor).toBe('center');
    expect(trackTuner.tile.studyAnchor).toBe('center');

    /* The gallery on the product's page keeps its five screenshots, and none
       of the four pictures above is one of them. */
    const gallery = trackTuner.visualAssets.items;
    expect(gallery.map((item) => item.label)).toEqual([
      'Compare CTA',
      'Baseline picker',
      'Strength and metrics',
      'Context flags',
      'Setup deltas',
    ]);
    const gallerySources = gallery.map((item) => item.src);
    expect(new Set(gallerySources).size).toBe(5);
    [
      trackTuner.image,
      trackTuner.narrowImage,
      trackTuner.tile.image,
      trackTuner.tile.homeImage,
    ].forEach((picture) => expect(gallerySources).not.toContain(picture));

    const home = renderApp('/');
    const featured = document.querySelector('.tile--featured');
    expect(featured.querySelector('a.tile__link').getAttribute('href')).toBe(
      '/case-studies/track-tuner-atomic-save',
    );
    expect(featured.querySelectorAll('img').length).toBe(1);
    expect(featured.querySelector('img').getAttribute('srcset')).toBe(trackTunerGarageCard);
    expect(featured.querySelector('img').style.objectPosition).toBe('center');
    expect(featured.querySelector('img').style.objectFit).toBe('contain');
    const homeShot = tileFor('/products/track-tuner').querySelector('img');
    expect(homeShot.getAttribute('srcset')).toBe(trackTunerLapMetricsCard);
    expect(homeShot.style.objectPosition).toBe('center');
    expect(homeShot.style.objectFit).toBe('contain');
    const shots = [...document.querySelectorAll('#work img, .tile--featured img')].map((img) =>
      img.getAttribute('srcset'),
    );
    expect(new Set(shots).size).toBe(shots.length);

    home.unmount();
    renderApp('/products');
    const wallShot = tileFor('/products/track-tuner').querySelector('img');
    expect(wallShot.getAttribute('srcset')).toBe(trackTunerGarageCard);
    expect(wallShot.style.objectPosition).toBe('center');
    expect(wallShot.style.objectFit).toBe('contain');
  });

  /* Two phones side by side are too small to read on a phone, so the
     product's page and its research page hold both pictures in one `picture`
     element: the browser draws the pair from 700px and the single phone below
     it, and fetches only the one it draws. One alt text serves both, so it
     says which part only wide screens show. */
  it.each([
    ['/products/track-tuner', 'main a[aria-label="Open the live Trackday Tuner app"]'],
    ['/products/track-tuner/research', '.research-hero__media'],
  ])('offers both Trackday Tuner phone pictures on %s', (route, holder) => {
    const trackTuner = products.find((product) => product.slug === 'track-tuner');
    renderApp(route);

    const pictures = document.querySelectorAll(`${holder} picture`);
    expect(pictures.length).toBe(1);
    const [picture] = pictures;
    expect([...picture.children].map((child) => child.tagName)).toEqual(['SOURCE', 'IMG']);

    const source = picture.querySelector('source');
    expect(WIDE_FROM).toBe('(min-width: 700px)');
    expect(source.getAttribute('media')).toBe(WIDE_FROM);
    expect(source.getAttribute('srcset')).toBe(trackTunerDashboardAndComparison);

    const img = picture.querySelector('img');
    expect(img.getAttribute('srcset')).toBe(trackTunerDashboardPhone);
    expect(trackTunerDashboardPhone).toContain(img.getAttribute('src'));
    expect(source.getAttribute('sizes')).toBe(img.getAttribute('sizes'));
    expect(img.getAttribute('loading')).toBe('eager');
    expect(document.querySelectorAll(`${holder} img`).length).toBe(1);

    expect(trackTuner.imageAlt).toMatch(/^Trackday Tuner on a phone: the dashboard/);
    expect(trackTuner.imageAlt).toMatch(/on wide screens a second phone/);
    expect(img.getAttribute('alt')).toBe(trackTuner.imageAlt);
  });

  /* A product with one opening picture draws a bare image described by its
     name, with no `picture` round it. */
  it('keeps a single opening picture for a product without a narrow one', () => {
    const oasis = products.find((product) => product.slug === 'oasis-race-control');
    expect(oasis.narrowImage).toBeUndefined();
    expect(oasis.imageAlt).toBeUndefined();
    renderApp('/products/oasis-race-control');
    const [hero] = screen.getAllByRole('img', { name: oasis.name });
    expect(hero.getAttribute('srcset')).toBe(oasis.image);
    expect(hero.closest('picture')).toBeNull();
  });

  /* The featured work is the owner's ordered list. The older builds keep their
     pages and a plain row under the wall, but nothing featured links to them. */
  it('features the owner\'s nine projects in order and keeps the retired builds reachable', () => {
    expect(flagshipProducts.map((p) => p.slug)).toEqual([
      'oasis-race-control',
      'diaz-martial-arts',
      'diaz-on-demand',
      'ctx-chat',
      'track-tuner',
      'systemscape',
      'dragonglass',
      'parts-forecast',
      'shelter-flow',
    ]);

    const retired = ['draftspace', 'oncopath', 'ridesense', 'wattsmith', 'windcast'];
    for (const slug of retired) {
      expect(products.some((product) => product.slug === slug)).toBe(true);
    }
    expect(olderProducts.map((product) => product.slug).sort()).toEqual([...retired].sort());

    const home = renderApp('/');
    const work = document.querySelector('#work');
    for (const slug of retired) {
      expect(work.querySelector(`a[href="/products/${slug}"]`)).toBeNull();
    }

    home.unmount();
    renderApp('/products');
    const older = within(screen.getByRole('region', { name: 'Older work' }));
    olderProducts.forEach((product) => {
      expect(older.getByRole('link', { name: product.name }).getAttribute('href')).toBe(
        `/products/${product.slug}`,
      );
      expect(older.getByText(product.oneLiner)).toBeTruthy();
      // an older build is a row in the list, never a tile on the wall
      expect(tileFor(`/products/${product.slug}`)).toBeNull();
    });
    // every listed product is linked from the work index, exactly once: the
    // featured ones as tiles, the older ones as rows
    const listed = products.filter((product) => !unlistedProducts.includes(product));
    expect(listed.length).toBe(flagshipProducts.length + olderProducts.length);
    listed.forEach((product) => {
      expect(
        document.querySelectorAll(`main a[href="/products/${product.slug}"]`).length,
      ).toBe(1);
    });
    flagshipProducts.forEach((product) => {
      expect(tileFor(`/products/${product.slug}`)).toBeTruthy();
    });
    expect(document.querySelectorAll('main article.tile').length).toBe(flagshipProducts.length);
  });

  /* Redline and the HSNBA automation are not listed: each keeps its page at
     its own URL and is on no list of products. The case study and the note
     about the HSNBA work stay where they were: the study's tile on the home
     page, both rows on /notes, and both pages at their own URLs. */
  it('keeps the two unlisted products off every list and their pages open', () => {
    expect(unlistedProducts.map((product) => product.slug)).toEqual(['hsnba', 'redline']);
    const study = '/case-studies/hsnba-automation-and-gis';
    const note = '/blog/operational-friction-is-product-scope';
    const named = (root) =>
      [...root.querySelectorAll('a')].filter((link) =>
        /redline|hsnba/i.test(`${link.getAttribute('href')} ${link.textContent}`),
      );
    const toProduct = (root) =>
      [...root.querySelectorAll('a')].filter((link) =>
        /^\/products\/(redline|hsnba)\b/.test(link.getAttribute('href')),
      );

    // no product tile on the home page; the case study keeps its tile
    const home = renderApp('/');
    expect(toProduct(document.querySelector('main'))).toEqual([]);
    for (const name of ['Redline', 'HSNBA automation']) {
      expect(screen.queryByRole('heading', { name })).toBeNull();
    }
    expect(named(document.querySelector('main')).map((link) => link.getAttribute('href'))).toEqual([
      study,
    ]);
    expect(tileFor(study).className).toContain('tile--case');
    // the work history still carries its HSNBA line
    expect(
      within(document.getElementById('experience')).getByText(
        'Oasis Sim Racing · Diaz Martial Arts · HSNBA',
      ),
    ).toBeTruthy();
    home.unmount();

    // no tile and no older work row on the product wall
    const wall = renderApp('/products');
    expect(named(document.querySelector('main'))).toEqual([]);
    expect(document.querySelector('main').textContent).not.toMatch(/Redline|HSNBA/);
    wall.unmount();

    // the full footer lists the featured products, and only those
    const notes = renderApp('/notes');
    const footer = screen.getByRole('contentinfo');
    expect(
      [...footer.querySelectorAll('a[href^="/products/"]')].map((link) => link.getAttribute('href')),
    ).toEqual(flagshipProducts.map((product) => `/products/${product.slug}`));
    expect(named(footer)).toEqual([]);
    // the case study and the note are still rows on /notes
    const rows = [...document.querySelectorAll('main .case-row')].map((row) =>
      row.getAttribute('href'),
    );
    expect(rows).toContain(study);
    expect(rows).toContain(note);
    notes.unmount();

    // each page still opens at its own URL, and the writing still links to it
    unlistedProducts.forEach((product) => {
      const page = renderApp(`/products/${product.slug}`);
      expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(product.name);
      expect(screen.queryByRole('heading', { name: /this page does not exist/i })).toBeNull();
      page.unmount();
    });
    const studyPage = renderApp(study);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Correcting a shelter’s records inside the system it already had',
      }),
    ).toBeTruthy();
    expect(
      within(document.querySelector('main'))
        .getByRole('link', { name: /HSNBA automation/i })
        .getAttribute('href'),
    ).toBe('/products/hsnba');
    studyPage.unmount();
    renderApp(note);
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /this page does not exist/i })).toBeNull();
    expect(
      within(document.querySelector('main'))
        .getByRole('link', { name: /HSNBA automation/i })
        .getAttribute('href'),
    ).toBe('/products/hsnba');
  });

  /* Dragonglass has no release. Its tile says so, on the wall and on the home
     page, and so does the line on its page that the tile is cut from. */
  it('says on the Dragonglass tiles and on its page that it is in development', () => {
    const dragonglass = products.find((product) => product.slug === 'dragonglass');
    expect(dragonglass.tile.line).toMatch(/in development/);
    expect(dragonglass.oneLiner).toMatch(/MIT licensed and in development\.$/);
    expect(dragonglass.liveUrl).toBeUndefined();

    const wall = renderApp('/products');
    const wallTile = tileFor('/products/dragonglass');
    expect(within(wallTile).getByRole('link', { name: 'Dragonglass AI' })).toBeTruthy();
    expect(within(wallTile).getByText(dragonglass.tile.line)).toBeTruthy();
    expect(wallTile.querySelector('img')).toBeTruthy();
    wall.unmount();

    const home = renderApp('/');
    expect(
      within(tileFor('/products/dragonglass')).getByText(dragonglass.tile.line),
    ).toBeTruthy();
    home.unmount();

    renderApp('/products/dragonglass');
    expect(screen.getByText(dragonglass.oneLiner)).toBeTruthy();
    expect(screen.queryByRole('link', { name: /^Live at/ })).toBeNull();
  });

  /* The whole Obsidian window does not fit a tile without the crop's edge
     passing through the note beside the plugin, so both Dragonglass tiles draw
     the plugin's sidebar, cut from the capture its page opens on. */
  it('draws the Dragonglass tiles from the sidebar of the capture its page opens on', () => {
    const dragonglass = products.find((product) => product.slug === 'dragonglass');
    expect(dragonglass.tile.image).toBeTruthy();
    expect(dragonglass.tile.image).not.toBe(dragonglass.image);

    const wall = renderApp('/products');
    expect(tileFor('/products/dragonglass').querySelector('img').getAttribute('srcset')).toBe(
      dragonglass.tile.image,
    );
    wall.unmount();

    const home = renderApp('/');
    expect(tileFor('/products/dragonglass').querySelector('img').getAttribute('srcset')).toBe(
      dragonglass.tile.image,
    );
    home.unmount();

    renderApp('/products/dragonglass');
    expect(
      screen.getAllByRole('img', { name: 'Dragonglass AI' })[0].getAttribute('srcset'),
    ).toBe(dragonglass.image);
  });

  /* The whole Systemscape window leaves the map's boxes too small to read at
     a tile's width, so both tiles draw a close-up of the map and the page
     still opens on the whole window. */
  it('draws the Systemscape tiles from a close-up of the map its page opens on', () => {
    const systemscape = products.find((product) => product.slug === 'systemscape');
    expect(systemscape.tile.image).toBeTruthy();
    expect(systemscape.tile.image).not.toBe(systemscape.image);
    expect(systemscape.visualAssets.items.map((item) => item.src)).not.toContain(
      systemscape.tile.image,
    );

    const wall = renderApp('/products');
    const wallShot = tileFor('/products/systemscape').querySelector('img');
    expect(wallShot.getAttribute('srcset')).toBe(systemscape.tile.image);
    expect(wallShot.style.objectPosition).toBe(systemscape.tile.anchor);
    expect(document.querySelector('main picture')).toBeNull();
    wall.unmount();

    /* The home page's first row turns tall at 1200px, where the close-up
       would show lines over its upper part. From that width the tile swaps
       in a taller cut of the same view; no other tile carries a second one. */
    const home = renderApp('/');
    const homeShot = tileFor('/products/systemscape').querySelector('img');
    expect(homeShot.getAttribute('srcset')).toBe(systemscape.tile.image);
    expect(homeShot.style.objectPosition).toBe(systemscape.tile.anchor);
    expect(systemscape.tile.tallImage).toBeTruthy();
    expect(systemscape.tile.tallImage).not.toBe(systemscape.tile.image);
    const sources = [...document.querySelectorAll('#work picture > source')];
    expect(sources.length).toBe(1);
    expect(sources[0].parentElement).toBe(homeShot.parentElement);
    expect(sources[0].getAttribute('media')).toBe('(min-width: 1200px)');
    expect(sources[0].getAttribute('srcset')).toBe(systemscape.tile.tallImage);
    expect(sources[0].getAttribute('sizes')).toBe(homeShot.getAttribute('sizes'));
    home.unmount();

    renderApp('/products/systemscape');
    expect(
      screen.getAllByRole('img', { name: 'Systemscape' })[0].getAttribute('srcset'),
    ).toBe(systemscape.image);
  });

  it('does not expose Overlap on primary public product surfaces', () => {
    const firstRender = renderApp('/');
    expect(screen.queryByRole('heading', { name: 'Overlap' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Overlap' })).toBeNull();

    firstRender.unmount();
    renderApp('/products');
    expect(screen.queryByRole('heading', { name: 'Overlap' })).toBeNull();
    expect(screen.queryByRole('link', { name: /Overlap/ })).toBeNull();
  });

  it('renders every case study and note on the merged notes index', () => {
    renderApp('/notes');

    expect(screen.getByRole('heading', { name: /^Notes\.$/ })).toBeTruthy();
    writing.forEach((piece) => {
      expect(screen.getByRole('heading', { name: piece.title })).toBeTruthy();
      expect(
        screen.getByRole('link', { name: new RegExp(piece.title, 'i') }).getAttribute('href'),
      ).toBe(piece.href);
    });
  });

  it('lists the case studies newest first on the index and in the drawn order on the home page', () => {
    // The order is authored, not derived, so it is pinned here: the index
    // renders src/content/caseStudies.js in plain array order.
    const newestFirst = [
      '/case-studies/moonfin-offline-progress',
      '/case-studies/diaz-martial-arts-design',
      '/case-studies/track-tuner-atomic-save',
      '/case-studies/firstmate-hook-prompt',
      '/case-studies/diaz-deploy-gate',
      '/case-studies/oasis-multi-tenancy',
      '/case-studies/hsnba-automation-and-gis',
      '/case-studies/lambda-curry-scope-monitoring',
    ];
    const hrefs = (nodes) => Array.from(nodes, (node) => node.getAttribute('href'));

    const indexPage = renderApp('/notes');

    // Case studies are pinned above the notes, so they are the first rows,
    // and every study in the content module is one of them.
    expect(hrefs(document.querySelectorAll('main .case-row')).slice(0, newestFirst.length)).toEqual(
      newestFirst,
    );
    expect(newestFirst).toEqual(caseStudies.map((study) => `/case-studies/${study.slug}`));

    indexPage.unmount();
    renderApp('/');

    // The home page is a drawn layout: one study leads as the wide tile, and
    // the other six follow in two rows of three. Every study is on it except
    // the ones that opt out with `home: false`.
    const drawn = [
      '/case-studies/track-tuner-atomic-save',
      '/case-studies/diaz-deploy-gate',
      '/case-studies/oasis-multi-tenancy',
      '/case-studies/diaz-martial-arts-design',
      '/case-studies/firstmate-hook-prompt',
      '/case-studies/hsnba-automation-and-gis',
      '/case-studies/lambda-curry-scope-monitoring',
    ];
    expect(hrefs(document.querySelectorAll('#case-studies a[href^="/case-studies/"]'))).toEqual(
      drawn,
    );
    const optedOut = caseStudies
      .filter((study) => study.home === false)
      .map((study) => `/case-studies/${study.slug}`);
    expect(optedOut).toEqual(['/case-studies/moonfin-offline-progress']);
    expect([...drawn, ...optedOut].sort()).toEqual([...newestFirst].sort());
    expect(tileFor(drawn[0]).className).toContain('tile--featured');
  });

  /* The two kinds share the same row markup, so the kind that starts the line
     under each row's title and the order are the only things telling a reader that a case
     study is not a short essay. */
  it('pins case studies above notes and names the kind under every row title', () => {
    const { container } = renderApp('/notes');

    // A row opens on its title, and the line under the title starts with the kind.
    const rows = [...container.querySelectorAll('.case-row > div:first-child')];
    expect(rows.map((row) => row.firstElementChild.textContent)).toEqual(
      writing.map((piece) => piece.title),
    );
    const firstLines = rows.map((row) => row.querySelector('h2 + p, h3 + p').textContent);
    expect(firstLines).toEqual(
      writing.map((piece) => [KIND_LABEL[piece.kind], ...piece.meta.filter(Boolean)].join(' · ')),
    );
    const kinds = firstLines.map((line) => line.split(' · ')[0]);
    expect(kinds).toEqual(writing.map((piece) => KIND_LABEL[piece.kind]));
    expect(kinds.slice(0, caseStudies.length).every((k) => k === 'Case study')).toBe(true);
    expect(kinds.slice(caseStudies.length).every((k) => k === 'Note')).toBe(true);
    expect(blogPosts.length).toBeGreaterThan(0);

    // The second group has its own heading, and its rows sit one level under it.
    const group = within(container).getByRole('heading', { level: 2, name: 'Notes' });
    expect(group.closest('.writing-group')).toBeTruthy();
    expect(
      [...container.querySelectorAll('.case-row')].map((row) => row.querySelector('h2, h3').tagName),
    ).toEqual(writing.map((piece) => (piece.kind === 'case-study' ? 'H2' : 'H3')));
  });

  it('redirects both retired index paths to the merged notes index', () => {
    const fromCaseStudies = renderApp('/case-studies');
    expect(screen.getByRole('heading', { name: /^Notes\.$/ })).toBeTruthy();

    fromCaseStudies.unmount();
    renderApp('/blog');
    expect(screen.getByRole('heading', { name: /^Notes\.$/ })).toBeTruthy();
  });

  /* The availability line and the copyright line are gone from both footers,
     so each is pinned by what is left in it rather than by the old words. */
  it('closes the wall pages on the index links and nothing else', () => {
    renderApp('/');

    const footer = screen.getByRole('contentinfo');
    expect([...footer.querySelectorAll('a')].map((link) => link.textContent)).toEqual([
      'Home',
      'Work',
      'Notes',
    ]);
    expect(footer.textContent).toBe('HomeWorkNotes');
  });

  it('keeps the full footer to its headline, mail link and three headed columns', () => {
    renderApp('/notes');

    const footer = screen.getByRole('contentinfo');
    const cta = footer.querySelector('.site-footer__cta');
    expect([...cta.children].map((node) => node.tagName)).toEqual(['H2', 'A']);
    expect(
      [...footer.querySelectorAll('.site-footer__grid > div > h3')].map((label) => label.textContent),
    ).toEqual(['Index', 'Builds', 'Elsewhere']);
    expect(footer.textContent).not.toMatch(/Built with/);
  });

  /* The shell is what every page shares: the bar, its menu, a hero tile where
     the page has one, and the footer, full on /notes and compact elsewhere. */
  it('shows no location in the page shell', () => {
    for (const route of ['/', '/products', '/notes']) {
      const page = renderApp(route);
      const shell = [
        screen.getByRole('banner'),
        document.getElementById('site-menu'),
        screen.getByRole('contentinfo'),
        ...document.querySelectorAll('.tile--hero'),
      ];
      expect(shell.length).toBe(route === '/notes' ? 3 : 4);
      shell.forEach((node) => {
        expect(node.textContent).not.toMatch(/Austin|Texas|\bTX\b|Central time|Based in/i);
      });
      page.unmount();
    }
  });

  /* The experience tags are gone: a row is its company, role, dates and
     summary, in that order. */
  it('draws each experience row without a tag list', () => {
    renderApp('/');

    const rows = [...document.querySelectorAll('.xp__row')];
    expect(rows).toHaveLength(3);
    rows.forEach((row) => {
      expect(row.querySelector('ul')).toBeNull();
      expect([...row.children].map((node) => node.tagName)).toEqual(['H3', 'P', 'P', 'P']);
    });
  });

  /* Every route names itself in the browser tab, and the home page keeps the
     title index.html ships. Lazy pages are awaited because the title is set
     by the page component once it has loaded. */
  const PAGE_TITLES = [
    ['/', SITE_TITLE],
    ['/products', 'Work | Cody Johnson'],
    ['/products/parts-forecast', 'Dealership Parts Demand Forecasting | Cody Johnson'],
    ['/products/track-tuner/analysis', 'Trackday Tuner product analysis | Cody Johnson'],
    ['/products/track-tuner/research', 'Trackday Tuner research | Cody Johnson'],
    ['/products/track-tuner/session-compare', 'Session Compare | Cody Johnson'],
    ['/products/diaz-on-demand/video-first', 'Video-first browse and watch | Cody Johnson'],
    ['/notes', 'Notes | Cody Johnson'],
    [
      '/case-studies/oasis-multi-tenancy',
      'One database or many: picking a tenancy model for a sim racing platform | Cody Johnson',
    ],
    ['/case-studies/oasis-multi-tenancy/diagrams', 'One database or many | Cody Johnson'],
    [
      '/case-studies/track-tuner-atomic-save/diagrams',
      'The save that could half-happen | Cody Johnson',
    ],
    [
      '/blog/mvp-sequencing-memory-before-intelligence',
      'MVP sequencing: memory before intelligence | Cody Johnson',
    ],
    ['/this-page-does-not-exist', 'Page not found | Cody Johnson'],
    ['/products/not-a-real-product', 'Page not found | Cody Johnson'],
  ];

  it.each(PAGE_TITLES)('titles %s as %s', async (path, title) => {
    renderApp(path);
    await waitFor(() => expect(document.title).toBe(title));
  });

  it('restores the home title after leaving a product page', async () => {
    renderApp('/products/redline');
    await waitFor(() => expect(document.title).toBe('Redline | Cody Johnson'));
    fireEvent.click(within(document.querySelector('.page-hero')).getByRole('link', { name: 'Index' }));
    await waitFor(() => expect(document.title).toBe(SITE_TITLE));
  });

  it('ships the index.html title as the hook\'s site title', () => {
    expect(readFileSync('index.html', 'utf8')).toContain(`<title>${SITE_TITLE}</title>`);
  });

  /* /notes is one merged index and /case-studies redirects to it, so the Case
     studies link is not a second index: it lands on the home page's case study
     tiles, the way Experience lands on the work history. The menu has the bar's
     four links, plus the email link the bar does not carry. */
  it('puts the same four links in the top bar and in the menu, and the email link only in the menu', () => {
    renderApp('/notes');

    const footerNotesLink = within(screen.getByRole('contentinfo')).getByRole('link', {
      name: 'Notes',
    });
    expect(footerNotesLink.getAttribute('href')).toBe('/notes');

    const expected = [
      ['Work', '/products'],
      ['Case studies', '/#case-studies'],
      ['Notes', '/notes'],
      ['Experience', '/#experience'],
    ];
    const links = (nav) =>
      within(nav)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]);

    const banner = screen.getByRole('banner');
    const primary = within(banner).getByRole('navigation', { name: 'Primary' });
    expect(links(primary)).toEqual(expected);
    expect(within(primary).getByRole('link', { name: 'Notes' }).className).toContain('is-active');
    expect(within(primary).queryByRole('link', { name: 'Blog' })).toBeNull();
    /* The bar ends on the theme switch and, below 900px, the Menu button; the
       email link is in the menu, not in the bar. */
    expect(within(banner).queryByRole('link', { name: 'Email me' })).toBeNull();
    expect(banner.querySelector('[href^="mailto:"]')).toBeNull();
    expect(
      [...banner.querySelector('.topbar__end').children].map((node) => node.className),
    ).toEqual(['topbar__icon-btn', 'topbar__menu']);

    // Closed, the menu is hidden from assistive tech and out of the tab order.
    const toggle = within(banner).getByRole('button', { name: /menu/i });
    const overlay = document.getElementById(toggle.getAttribute('aria-controls'));
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(overlay.getAttribute('aria-hidden')).toBe('true');
    overlay.querySelectorAll('a').forEach((link) => expect(link.tabIndex).toBe(-1));

    fireEvent.click(toggle);

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(overlay.getAttribute('aria-hidden')).toBe('false');
    const menu = within(overlay).getByRole('navigation', { name: 'Menu' });
    expect(links(menu)).toEqual(expected);
    expect(within(menu).getByRole('link', { name: 'Notes' }).className).toContain('is-active');
    expect(within(overlay).getByRole('link', { name: 'Email me' }).getAttribute('href')).toMatch(
      /^mailto:/,
    );
    overlay.querySelectorAll('a').forEach((link) => expect(link.tabIndex).toBe(0));
    expect(document.activeElement).toBe(within(menu).getByRole('link', { name: 'Work' }));
    // the page behind an open menu is inert
    expect(document.querySelector('main').hasAttribute('inert')).toBe(true);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.querySelector('main').hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(toggle);
  });

  /* Light is what the tile pages were drawn in, so it is what everyone gets
     until they pick; the switch in the top bar flips it and names the mode it
     will go to. Opening the page stores nothing. */
  it('opens in the light theme and switches to dark from the top bar', () => {
    clearStoredTheme();
    renderApp('/');

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(window.localStorage.getItem(THEME_CHOICE_KEY)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    clearStoredTheme();
  });

  /* The retired key was written on every visit, chosen or not, so it says
     nothing about what the visitor wants: the app ignores it. */
  it.each(['dark', 'light', 'ink', 'paper'])(
    'opens light and stores no choice when the retired theme key holds %s',
    (retired) => {
      clearStoredTheme();
      window.localStorage.setItem(RETIRED_THEME_KEY, retired);
      renderApp('/');

      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      expect(window.localStorage.getItem(THEME_CHOICE_KEY)).toBeNull();
      clearStoredTheme();
    },
  );

  it.each([
    ['dark', 'Switch to dark mode'],
    ['light', 'Switch to light mode'],
  ])('remembers a choice of %s made with the switch across a reload', (choice, label) => {
    clearStoredTheme();
    // start from the other theme so that choosing this one is a real switch
    if (choice === 'light') window.localStorage.setItem(THEME_CHOICE_KEY, 'dark');
    const first = renderApp('/');
    fireEvent.click(screen.getByRole('button', { name: label }));
    expect(window.localStorage.getItem(THEME_CHOICE_KEY)).toBe(choice);
    expect(window.localStorage.getItem(RETIRED_THEME_KEY)).toBeNull();

    first.unmount();
    paintBeforeMount();
    expect(document.documentElement.getAttribute('data-theme')).toBe(choice);
    renderApp('/');
    expect(document.documentElement.getAttribute('data-theme')).toBe(choice);
    clearStoredTheme();
  });

  it.each([
    [{}, 'light'],
    [{ [RETIRED_THEME_KEY]: 'dark' }, 'light'],
    [{ [RETIRED_THEME_KEY]: 'light' }, 'light'],
    [{ [RETIRED_THEME_KEY]: 'ink' }, 'light'],
    [{ [THEME_CHOICE_KEY]: 'dark' }, 'dark'],
    [{ [THEME_CHOICE_KEY]: 'light' }, 'light'],
    [{ [THEME_CHOICE_KEY]: 'sepia' }, 'light'],
    [{ [THEME_CHOICE_KEY]: 'light', [RETIRED_THEME_KEY]: 'dark' }, 'light'],
    [{ [THEME_CHOICE_KEY]: 'dark', [RETIRED_THEME_KEY]: 'light' }, 'dark'],
  ])('paints storage of %o as %s before the app mounts', (stored, expected) => {
    clearStoredTheme();
    Object.entries(stored).forEach(([key, value]) => window.localStorage.setItem(key, value));

    paintBeforeMount();

    expect(document.documentElement.getAttribute('data-theme')).toBe(expected);
    expect(window.localStorage.getItem(RETIRED_THEME_KEY)).toBeNull();
    expect(window.localStorage.getItem(THEME_CHOICE_KEY)).toBe(stored[THEME_CHOICE_KEY] ?? null);
    clearStoredTheme();
  });

  it('paints light before the app mounts when localStorage is blocked', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('localStorage is blocked');
      },
    });

    try {
      expect(() => paintBeforeMount()).not.toThrow();
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    } finally {
      Object.defineProperty(window, 'localStorage', descriptor);
    }
  });

  products.forEach((product) => {
    it(`renders the product detail page for ${product.slug}`, () => {
      renderApp(`/products/${product.slug}`);

      expect(screen.getByRole('heading', { name: 'How it works end-to-end' })).toBeTruthy();
      expect(screen.getByText(product.oneLiner)).toBeTruthy();
    });
  });

  /* Every product with a repository links it from the hero, and every live one
     links its deployment there too, so a product with no live app (Dragonglass)
     still has somewhere to send a reader. */
  const REPO_LINKED = {
    'ctx-chat': 'https://github.com/codyjohnsontx/ctxconnect',
    'parts-forecast': 'https://github.com/codyjohnsontx/parts-forecast',
    'shelter-flow': 'https://github.com/codyjohnsontx/shelter-flow',
    redline: 'https://github.com/codyjohnsontx/redline',
    'oasis-race-control': 'https://github.com/codyjohnsontx/oasisRaceControl',
    'track-tuner': 'https://github.com/codyjohnsontx/trackday_tuner',
    hsnba: 'https://github.com/codyjohnsontx/HSNBA',
    'diaz-martial-arts': 'https://github.com/codyjohnsontx/DiazMartialArts',
    'diaz-on-demand': 'https://github.com/codyjohnsontx/DiazOnDemand',
    dragonglass: 'https://github.com/codyjohnsontx/dragonglass',
    systemscape: 'https://github.com/codyjohnsontx/systemscape',
  };
  /* Attend's link lands on its demo login page rather than a route that bounces
     a signed-out visitor there, Trackday Tuner's drops straight into the demo,
     and Diaz on Demand lives on its own subdomain everywhere. */
  const LIVE_LINKED = {
    'ctx-chat': 'https://ctxconnect.vercel.app/login',
    'parts-forecast': 'https://parts-forecast.vercel.app',
    'shelter-flow': 'https://shelter-flow.vercel.app',
    'oasis-race-control': 'https://oasis-race-control.vercel.app',
    'track-tuner': 'https://trackday-tuner.vercel.app/demo',
    'diaz-martial-arts': 'https://www.diazmartialarts.com',
    'diaz-on-demand': 'https://ondemand.diazmartialarts.com',
    systemscape: 'https://systemscape-ochre.vercel.app',
  };
  /* Redline has no public app, and the HSNBA
     scripts run inside the shelter's own system, so each says so where the
     live link would be. Nothing on the site may still point at the retired
     Diaz on Demand host. */
  const LIVE_NOTED = {
    redline: 'A static results dashboard built from committed eval runs',
    hsnba: /Runs inside the shelter’s own ShelterManager account/,
  };

  products.forEach((product) => {
    it(`links ${product.slug} to its source and its deployment where they exist`, () => {
      renderApp(`/products/${product.slug}`);
      const hero = within(document.querySelector('.page-hero'));

      if (REPO_LINKED[product.slug]) {
        expect(product.repoUrl).toBe(REPO_LINKED[product.slug]);
      }
      if (LIVE_LINKED[product.slug]) {
        expect(product.liveUrl).toBe(LIVE_LINKED[product.slug]);
      }
      if (product.repoUrl) {
        expect(
          hero.getByRole('link', { name: /Source on GitHub/ }).getAttribute('href'),
        ).toBe(product.repoUrl);
      } else {
        expect(hero.queryByRole('link', { name: /Source on GitHub/ })).toBeNull();
      }
      if (product.liveUrl) {
        expect(hero.getByRole('link', { name: /^Live at / }).getAttribute('href')).toBe(
          product.liveUrl,
        );
        expect(product.liveNote).toBeUndefined();
      } else {
        expect(hero.queryByRole('link', { name: /^Live at / })).toBeNull();
      }
      if (LIVE_NOTED[product.slug]) {
        expect(product.liveUrl).toBeUndefined();
        expect(hero.getByText(LIVE_NOTED[product.slug])).toBeTruthy();
      } else {
        expect(document.querySelector('.page-hero .pd-links__note')).toBeNull();
      }
    });
  });

  it('says Diaz on Demand is live', () => {
    renderApp('/products/diaz-on-demand');

    expect(screen.getByText(/live with its library, sign-in, and premium paths/i)).toBeTruthy();
  });

  /* Systemscape's page states what was checked against its public repository:
     the three levels, the nine parsed languages, sealing with rotation, both
     daily limits and the dated test count. */
  it('states the checked Systemscape claims', () => {
    renderApp('/products/systemscape');

    expect(screen.getByRole('heading', { level: 1, name: 'Systemscape' })).toBeTruthy();
    expect(screen.getByText(/^The facts roll up into three levels, System, Containers and Components/)).toBeTruthy();
    expect(screen.getByText(/^Imports are parsed in nine languages\./)).toBeTruthy();
    expect(
      screen.getByText(/^Stored GitHub tokens and AI keys sealed with AES-256-GCM, .* under a key ring that rotates/),
    ).toBeTruthy();
    expect(
      screen.getByText(/5 new repo commits a day for each user and 40 site-wide, .* 5 free questions a day each and 80 site-wide/),
    ).toBeTruthy();
    expect(screen.getByText(/^911 tests ran in CI on 2026-12-21 /)).toBeTruthy();
    expect(screen.getByText(/^A contrast test of the theme’s color tokens: /)).toBeTruthy();
  });

  /* The parts forecast keeps real and simulated results apart. Every profit
     figure on the page comes from made-up shops and has to say so in the same
     bullet, and the verified accuracy numbers are the study's own. The
     renamed scope section is pinned too, so a study never reads as an MVP. */
  it('labels every simulated parts-forecast result and keeps the verified numbers', () => {
    renderApp('/products/parts-forecast');
    const main = within(document.querySelector('main'));

    expect(main.getByRole('heading', { name: 'What the test found' })).toBeTruthy();
    expect(main.getByRole('link', { name: 'Findings' }).getAttribute('href')).toBe('#scope');
    expect(main.queryByText('What ships first')).toBeNull();
    expect(main.getByText(/MASE 1\.15 against Croston 1\.20, SBA 1\.18 and TSB 1\.16/)).toBeTruthy();
    expect(
      main.getByText(/TSB needs 2\.80 units per part against 2\.86 for the 12-month average and 3\.33 for Croston/),
    ).toBeTruthy();
    expect(main.getAllByText(/2,509/).length).toBeGreaterThan(0);
    expect(main.getAllByText(/75% of part-months have no sale/).length).toBeGreaterThan(0);

    const scope = document.getElementById('scope');
    const bullets = [...scope.querySelectorAll('li')].map((node) => node.textContent);
    bullets
      .filter((text) => /\$/.test(text))
      .forEach((text) => expect(text).toMatch(/^Simulated shops only:/));
    expect(bullets.some((text) => /\$3,632/.test(text))).toBe(true);
    expect(main.getByText(/not a measured result/)).toBeTruthy();
  });

  /* Shelter Flow says where the simple guess wins, in the findings and in the
     headline above them, and the two verdicts the owner asked to see stated
     plainly are pinned by their own words. */
  it('states where the Shelter Flow forecast loses to the simple guess', () => {
    renderApp('/products/shelter-flow');
    const main = within(document.querySelector('main'));

    expect(
      main.getByRole('heading', { name: 'Where the forecast earns its place, and where it does not' }),
    ).toBeTruthy();
    expect(main.getAllByText(/173,812 intakes/).length).toBeGreaterThan(0);
    expect(main.getByText(/average miss of 26 animals against 33/)).toBeTruthy();
    expect(main.getByText(/average miss of 40 against 47/)).toBeTruthy();
    expect(main.getByText(/average miss of 43 against 52/)).toBeTruthy();
    expect(
      main.getByText(/"same as today" was closer than the forecast every time, so the dashboard says to keep using today’s count for dogs/),
    ).toBeTruthy();
    expect(main.getByText(/so the dashboard says not to plan 8 weeks out from this forecast/)).toBeTruthy();
    expect(main.getAllByText(/frozen study, not a live forecast/i).length).toBeGreaterThan(0);
  });

  /* Redline states no judge score. The page names its results dashboard and
     carries only the repository link. */
  it('holds Redline to its repository and a results-dashboard note, with no scores', () => {
    renderApp('/products/redline');
    const hero = within(document.querySelector('.page-hero'));

    expect(hero.getByText('A static results dashboard built from committed eval runs')).toBeTruthy();
    expect(hero.queryByRole('link', { name: /^Live at / })).toBeNull();
    expect(hero.getByRole('link', { name: /Source on GitHub/ }).getAttribute('href')).toBe(
      'https://github.com/codyjohnsontx/redline',
    );
    expect(document.querySelector('main').textContent).not.toMatch(/\b(F1|precision|recall)\b[^.]*\d+(\.\d+)?%/);
    expect(screen.getByRole('heading', { name: 'What exists today' })).toBeTruthy();
  });

  /* HSNBA moved from an engagement row to a product on the same slug, so the
     case study and the note that point at `hsnba` land on the product page,
     and the product page lists them back. */
  it('links the HSNBA product to its case study and note, and back', () => {
    const fromProduct = renderApp('/products/hsnba');
    const main = within(document.querySelector('main'));
    expect(main.getByRole('heading', { name: 'Two jobs, safe to run again' })).toBeTruthy();
    expect(
      main.getAllByRole('link', { name: /Correcting a shelter’s records inside the system it already had/i })
        .map((link) => link.getAttribute('href')),
    ).toContain('/case-studies/hsnba-automation-and-gis');
    expect(
      main.getAllByRole('link', { name: /Operational friction is product scope/i })
        .map((link) => link.getAttribute('href')),
    ).toContain('/blog/operational-friction-is-product-scope');

    fromProduct.unmount();
    renderApp('/case-studies/hsnba-automation-and-gis');
    expect(
      within(document.querySelector('main'))
        .getByRole('link', { name: /HSNBA automation/i })
        .getAttribute('href'),
    ).toBe('/products/hsnba');
    expect(engagements.map((engagement) => engagement.slug)).toEqual(['lambda-curry']);
  });

  /* Each product's `updates` array is its own feed, and the newest entry has to sit
     first: the page renders the feed in array order. Putting an entry in the wrong
     position is silent, so the feeds listed below pin their newest entry's date, tag,
     title, and pull request or commit link. The meta values are exact strings, not regexes, so "Update 17" cannot be
     satisfied by "Update 170". */
  const NEWEST_UPDATES = [
    {
      slug: 'track-tuner',
      meta: 'Oct 22, 2026 · Update 20',
      title: 'Run the Playwright suite on every pull request against a local Supabase',
      url: 'https://github.com/codyjohnsontx/trackday_tuner/pull/119',
    },
    {
      slug: 'oasis-race-control',
      meta: 'Oct 03, 2026 · PR #57',
      title: 'Gave league night a live race board, and scored rounds by finish',
      url: 'https://github.com/codyjohnsontx/oasisRaceControl/pull/57',
    },
    {
      slug: 'ctx-chat',
      meta: 'Oct 30, 2026 · PR #43',
      title: 'Sent every outbound text through one consent gate',
      url: 'https://github.com/codyjohnsontx/ctxconnect/pull/43',
    },
    {
      slug: 'draftspace',
      meta: 'Aug 14, 2026 · PR #16',
      title: 'Kept the selection when a duplicate is refused',
      url: 'https://github.com/codyjohnsontx/draftSpace/pull/16',
    },
    {
      slug: 'diaz-on-demand',
      meta: 'Nov 10, 2026 · DiazOnDemand PR #52',
      title: 'Restyled the web app on one token set and a shared component library',
      url: 'https://github.com/codyjohnsontx/DiazOnDemand/pull/52',
    },
    {
      slug: 'parts-forecast',
      meta: 'Dec 10, 2026 · Docs',
      title: 'Rewrote the README for a business reader and tested every quoted number',
      url: 'https://github.com/codyjohnsontx/parts-forecast/commit/60a9049',
    },
    {
      slug: 'shelter-flow',
      meta: 'Dec 10, 2026 · Build',
      title: 'Published the Austin forecast: frozen results, plain-language docs and an Evidence dashboard',
      url: 'https://github.com/codyjohnsontx/shelter-flow/commit/905a59c',
    },
    {
      slug: 'redline',
      meta: 'Dec 10, 2026 · PR #8',
      title: 'Added a results dashboard, an export command and a recorded Claude judge',
      url: 'https://github.com/codyjohnsontx/redline/pull/8',
    },
    {
      slug: 'systemscape',
      meta: 'Dec 21, 2026 · Fix',
      title: 'Capped shared daily usage and bounded repo parsing',
      url: 'https://github.com/codyjohnsontx/systemscape/commit/c6f19f5',
    },
  ];

  NEWEST_UPDATES.forEach(({ slug, meta, title, url }) => {
    it(`leads the ${slug} update feed with its newest entry`, () => {
      renderApp(`/products/${slug}`);

      const [firstUpdate] = document.querySelectorAll('.update');
      expect(within(firstUpdate).getByText(meta)).toBeTruthy();
      expect(within(firstUpdate).getByRole('link', { name: title }).getAttribute('href')).toBe(url);
    });
  });

  it('renders the Trackday Tuner Session Comparison v1 update and screenshots', () => {
    renderApp('/products/track-tuner');

    expect(screen.getByText(/Update 12/)).toBeTruthy();
    const comparisonUpdateLink = screen.getByRole('link', {
      name: 'Ship Session Comparison v1',
    });
    expect(comparisonUpdateLink).toBeTruthy();
    expect(comparisonUpdateLink.getAttribute('href')).toBe(
      'https://github.com/codyjohnsontx/trackday_tuner/pull/16',
    );
    expect(screen.getByText(/rules-based, avoids causal claims/i)).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Product screenshots' })).toBeTruthy();
    expect(screen.getByText('Baseline picker')).toBeTruthy();
    expect(screen.getByText('Strength and metrics')).toBeTruthy();
    expect(screen.getByText('Context flags')).toBeTruthy();
    expect(screen.getByText('Setup deltas')).toBeTruthy();
  });

  it('renders the Trackday Tuner Session Compare brief when ResizeObserver is unavailable', async () => {
    const resizeObserverDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver');
    Object.defineProperty(globalThis, 'ResizeObserver', {
      configurable: true,
      value: undefined,
    });

    try {
      renderApp('/products/track-tuner/session-compare');

      await waitFor(() =>
        expect(screen.getByRole('heading', { name: /Session Compare/i })).toBeTruthy(),
      );
      const main = within(document.querySelector('main'));
      expect(main.getByText(/Session Comparison v1/i)).toBeTruthy();
      expect(main.getByText(/rules-based/i)).toBeTruthy();
      expect(main.getByText(/free previous-session comparison intact/i)).toBeTruthy();
    } finally {
      if (resizeObserverDescriptor) {
        Object.defineProperty(globalThis, 'ResizeObserver', resizeObserverDescriptor);
      } else {
        delete globalThis.ResizeObserver;
      }
    }
  });

  it('says on the Session Compare brief that the feature shipped', async () => {
    renderApp('/products/track-tuner/session-compare');

    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: 'Session Compare' })).toBeTruthy(),
    );
    expect(within(document.querySelector('main')).getByText('Shipped feature')).toBeTruthy();
  });

  /* The Diaz on Demand video-first pair follows the Trackday Tuner
     featurePresentations shape, and the two routes are guarded to that one
     product the same way Session Compare is guarded to Trackday Tuner. */
  it('offers the video-first brief and wireframes from Diaz on Demand only', () => {
    const withFeature = renderApp('/products/diaz-on-demand');

    expect(screen.getByRole('heading', { name: 'Working briefs and wireframes' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Video-first browse and watch' })).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /Read the brief/i }).getAttribute('href'),
    ).toBe('/products/diaz-on-demand/video-first');
    expect(
      screen.getByRole('link', { name: /View wireframes/i }).getAttribute('href'),
    ).toBe('/products/diaz-on-demand/video-first/wireframes');

    withFeature.unmount();
    renderApp('/products/oncopath');
    expect(screen.queryByRole('heading', { name: 'Video-first browse and watch' })).toBeNull();
  });

  it('leads the video-first brief with the sparse catalogue and keeps the thumbnail question open', async () => {
    renderApp('/products/diaz-on-demand/video-first');

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'A video product with almost no video in it' }),
      ).toBeTruthy(),
    );

    const main = within(document.querySelector('main'));
    // The sparse-versus-populated framing is the lead, not a footnote.
    expect(main.getByText(/every screen was drawn twice/i)).toBeTruthy();
    expect(main.getByText(/have no video source at all/i)).toBeTruthy();
    expect(main.getByText(/point at video assets that do not exist/i)).toBeTruthy();

    // All four decisions, and the thread that connects them.
    expect(main.getByText(/Where does a paid lesson’s thumbnail come from\?/)).toBeTruthy();
    expect(main.getByText(/What picture does a course row use\?/)).toBeTruthy();
    expect(main.getByText(/Do unfilmed lessons appear in the library\?/)).toBeTruthy();
    expect(main.getByText(/Which typeface\?/)).toBeTruthy();
    expect(main.getByText(/The drawings are the proposal for the next build/i)).toBeTruthy();
    expect(main.queryByText(/All four landed/i)).toBeNull();

    /* One call is still the owner's and is not answered here. Pinned so a later
       copy pass cannot quietly resolve it. */
    expect(main.getByText('Still open')).toBeTruthy();
    expect(
      main.getByText(/Does that address return the real frame to a signed-out visitor/i),
    ).toBeTruthy();
  });

  it('renders both versions of every wireframe screen', async () => {
    renderApp('/products/diaz-on-demand/video-first/wireframes');

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Every screen, drawn twice' })).toBeTruthy(),
    );

    expect(screen.getByRole('heading', { name: 'Four states, and only four' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Library — rows expand in place/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Watch — the rail carries the course/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Both screens at 390px' })).toBeTruthy();

    // Four desktop pairs plus the locked view plus four phones.
    expect(document.querySelectorAll('.dvf-frame').length).toBe(9);
    expect(screen.getAllByText(/Populated — the target/).length).toBe(3);
    expect(screen.getAllByText(/Sparse — what ships first/).length).toBe(3);

    // The wireframes carry no headings and no controls of their own: they are
    // drawings, so nothing in them joins the page outline or the focus order.
    const canvases = document.querySelectorAll('.dvf-frame__inner');
    canvases.forEach((canvas) => {
      expect(canvas.querySelector('h1, h2, h3, button, a')).toBeNull();
    });
  });

  it('redirects the video-first routes for any other product', async () => {
    const brief = renderApp('/products/track-tuner/video-first');
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'This page does not exist.' })).toBeTruthy(),
    );
    expect(screen.queryByRole('heading', { name: /almost no video in it/i })).toBeNull();

    brief.unmount();
    renderApp('/products/track-tuner/video-first/wireframes');
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'This page does not exist.' })).toBeTruthy(),
    );
    expect(screen.queryByRole('heading', { name: 'Every screen, drawn twice' })).toBeNull();
  });

  it('renders the refreshed RideSense product proof and screenshot section', () => {
    renderApp('/products/ridesense');

    expect(
      screen.getByText(
        /Full-stack training analytics MVP that unifies Strava and uploaded ride files/i,
      ),
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Product screenshots' })).toBeTruthy();
    expect(
      screen.getByText('Public screenshots use seeded demo data, not private athlete data.'),
    ).toBeTruthy();
    expect(
      screen.getByRole('img', {
        name: 'RideSense desktop dashboard showing seeded demo training analytics.',
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('img', {
        name: 'RideSense mobile dashboard showing seeded demo training analytics.',
      }),
    ).toBeTruthy();
    expect(screen.getByText(/PR #18/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Added README screenshots with seeded demo data' })).toBeTruthy();
    expect(screen.getByText(/PR #8/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Hardened Strava OAuth sync and range filtering' })).toBeTruthy();
    expect(screen.getByText(/PR #7/)).toBeTruthy();
  });

  it('renders the Wattsmith automated export verification update without overclaiming', () => {
    renderApp('/products/wattsmith');

    expect(screen.getAllByText(/FTP-based structured workouts/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Jul 4, 2026 · PR #10/)).toBeTruthy();
    expect(
      screen.getByRole('link', {
        name: /Wattsmith automated export verification/i,
      }),
    ).toBeTruthy();
    expect(screen.getByText(/automated checks in the codebase/i)).toBeTruthy();
    expect(
      screen.getAllByText(/durations, power targets, ramps, repeats, and cues/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/Golden-file checks/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/84 to 119/i)).toBeTruthy();
    expect(
      screen.getByText(/third-party app acceptance remains a separate optional check/i),
    ).toBeTruthy();
    expect(screen.getAllByText(/Next\.js/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/React/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/TypeScript/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Tailwind CSS/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Vitest/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/measured adoption result/i)).toBeNull();
    expect(screen.queryByText(/conversion lift/i)).toBeNull();
    expect(screen.queryByText(/measured revenue result/i)).toBeNull();
    expect(screen.getByText('Template preview')).toBeTruthy();
    expect(screen.getByText('Collapsed editor')).toBeTruthy();
    expect(screen.getByText('Export readiness')).toBeTruthy();
    expect(screen.getByText('Builder workspace')).toBeTruthy();
    expect(screen.getByText('Reusable block palette')).toBeTruthy();
    expect(screen.getByText('Workout step editor')).toBeTruthy();
    expect(screen.getAllByText(/Wattsmith is a cycling training workspace/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/self-coached riders and coach-led athletes/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/a workout builder with FTP history, estimated TSS and ride analysis/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/accounts, and an optional Strava link/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/export correctness is now verified in the codebase/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Read product analysis/i })).toBeTruthy();
  });

  it('opens RideSense screenshots in a zoom dialog and restores focus on close', async () => {
    renderApp('/products/ridesense');
    const zoomButton = screen.getByRole('button', { name: 'Zoom Desktop dashboard' });

    zoomButton.focus();
    fireEvent.click(zoomButton);

    expect(
      screen.getByRole('dialog', { name: 'Desktop dashboard enlarged screenshot' }),
    ).toBeTruthy();
    expect(
      screen.getAllByRole('img', {
        name: 'RideSense desktop dashboard showing seeded demo training analytics.',
      }).length,
    ).toBeGreaterThan(1);

    const closeButton = screen.getByRole('button', { name: 'Close' });
    await waitFor(() => expect(document.activeElement).toBe(closeButton));

    fireEvent.keyDown(closeButton, { key: 'Tab' });
    expect(document.activeElement).toBe(closeButton);
    expect(document.activeElement).not.toBe(zoomButton);

    fireEvent.keyDown(closeButton, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(closeButton);
    expect(document.activeElement).not.toBe(zoomButton);

    fireEvent.click(closeButton);

    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(zoomButton));
  });

  it('renders the Trackday Tuner product analysis page', () => {
    renderApp('/products/track-tuner/analysis');

    expect(screen.getByRole('heading', { name: /Trackday Tuner product analysis/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /The problem worth solving/i })).toBeTruthy();
    expect(screen.getAllByText(/Session Comparison v1/i).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/Impact to validate through compare starts/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(/PR #16/i)).toBeTruthy();
    expect(screen.getAllByText(/context warnings/i).length).toBeGreaterThan(0);
    expect(
      screen.queryByRole('heading', { name: /Roadmap staged around trust before AI/i }),
    ).toBeNull();
  });

  it('renders the Trackday Tuner research page', () => {
    renderApp('/products/track-tuner/research');

    expect(screen.getByRole('heading', { name: /Trackday Tuner research system/i })).toBeTruthy();
    expect(screen.getAllByText('Progression Addict').length).toBeGreaterThan(0);
    expect(screen.getByText('First-Track Learner')).toBeTruthy();
    expect(screen.getByText('Coach Operator')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /The wedge is memory before intelligence/i })).toBeTruthy();
    expect(screen.getByText(/Feature prioritization matrix across Beginner/i)).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Beginner' })).toBeTruthy();
    expect(screen.getByRole('rowheader', { name: 'Race Engineer AI' })).toBeTruthy();
  });

  it('renders the RideSense research page', () => {
    renderApp('/products/ridesense/research');

    expect(screen.getByRole('heading', { name: /RideSense research system/i })).toBeTruthy();
    expect(screen.getAllByText('Structured Amateur').length).toBeGreaterThan(0);
    expect(screen.getByText('Data-Aware Recreational Rider')).toBeTruthy();
    expect(screen.getByText('Event-Driven Rider')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Interpretation is the product wedge/i })).toBeTruthy();
    expect(screen.getByText(/Feature prioritization matrix across Structured/i)).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Structured' })).toBeTruthy();
    expect(screen.getByRole('rowheader', { name: 'Deduped canonical feed' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Read product analysis/i })).toBeNull();
  });

  it('renders the Attend product analysis page', () => {
    renderApp('/products/ctx-chat/analysis');

    expect(screen.getByRole('heading', { name: /Attend product analysis/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /The problem worth solving/i })).toBeTruthy();
    expect(screen.getAllByText(/A dealership-specific communication tool/i).length).toBeGreaterThan(0);
  });

  it('renders the Wattsmith product analysis page', () => {
    renderApp('/products/wattsmith/analysis');

    expect(screen.getByRole('heading', { name: /Wattsmith product analysis/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Manual builder first before AI/i })).toBeTruthy();
    expect(screen.getAllByText(/Reusable starter palette/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Drag\/drop composition/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Custom reusable blocks/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/PR #10/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/PR #6/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole('heading', { name: /Export confidence moved into the codebase/i }),
    ).toBeTruthy();
    expect(screen.getAllByText(/Problem/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Decision/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Outcome/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/round-trip/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/golden-file/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/84 to 119/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/template previews/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/collapsible workout editing/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/export readiness checklist/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole('heading', { name: /Roadmap staged around trust before AI/i }),
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Manual builder trust/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Library depth/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /^Export confidence$/i })).toBeTruthy();
    expect(screen.getByText('Done')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Science and rationale/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Training metrics/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Athlete profile warnings/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /AI\/RAG preparation/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Later AI/i })).toBeTruthy();
  });

  it('renders the OncoPath product page with the eval story and the repo link', () => {
    renderApp('/products/oncopath');

    expect(
      screen.getByText(/plain-English explanations of public clinical trials/i),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /No account and no name\. Saved searches and the discussion sheet stay in the browser\. A search itself goes to the app’s server and on to ClinicalTrials\.gov, and the cancer type and age group go to the model provider that writes the explanation\. No privacy or HIPAA review has been done\./,
      ),
    ).toBeTruthy();
    const evalUpdateLink = screen.getByRole('link', {
      name: 'Built an accuracy-evaluation harness and a faithfulness judge',
    });
    expect(evalUpdateLink.getAttribute('href')).toBe('https://github.com/codyjohnsontx/ocnoPath');
    expect(screen.getAllByText(/not trusted yet/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/81 percent accurate/i)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Product screenshots' })).toBeTruthy();
    expect(
      screen.getByText(
        /The app uses public ClinicalTrials\.gov records and only the basic context a person chooses to share/i,
      ),
    ).toBeTruthy();
    const liveUpdateLink = screen.getByRole('link', {
      name: 'Deployed OncoPath to production',
    });
    expect(liveUpdateLink.getAttribute('href')).toBe('https://onco-path.vercel.app');
    expect(screen.getByText('Explanation notes')).toBeTruthy();
    expect(screen.getByText('Eval run output')).toBeTruthy();
    const liveAppLink = screen.getByRole('link', {
      name: 'Open the live OncoPath app',
    });
    expect(liveAppLink.getAttribute('href')).toBe('https://onco-path.vercel.app');
    expect(
      screen.getByRole('img', {
        name: 'OncoPath trial detail page showing plain-English explanation notes generated from the official record.',
      }),
    ).toBeTruthy();
  });

  it('renders the OncoPath product analysis page without overclaiming', () => {
    renderApp('/products/oncopath/analysis');

    expect(screen.getByRole('heading', { name: /OncoPath product analysis/i })).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: /Built to be checked, not trusted blindly/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: /The judge said 81 percent and I did not believe it/i }),
    ).toBeTruthy();
    expect(screen.getAllByText(/0 percent usable/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/67/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/n=6/).length).toBeGreaterThan(0);
    expect(
      screen.getByText(
        /A search itself goes to the app’s server and on to ClinicalTrials\.gov, and the cancer type and age group go to the model provider that writes the explanation\. No privacy or HIPAA review has been done\./,
      ),
    ).toBeTruthy();
    expect(screen.getByText('No accounts, local saves')).toBeTruthy();
  });

  // OncoPath sends each search to its server, so neither claim can come back on a page about it.
  it.each([
    '/',
    '/products',
    '/products/oncopath',
    '/products/oncopath/analysis',
    '/notes',
    '/blog/is-an-ai-medical-summary-lying-to-you',
  ])('never claims on %s that no PHI is collected or that HIPAA is sidestepped', (path) => {
    const { container } = renderApp(path);

    expect(screen.getAllByRole('heading').length).toBeGreaterThan(0);
    const alts = [...container.querySelectorAll('img[alt]')].map((img) => img.alt).join(' ');
    expect(`${container.textContent} ${alts}`).not.toMatch(
      /\bno[- ]PHI\b|\bno protected health information\b|sidesteps? HIPAA/i,
    );
  });

  /* The "Why this matters" box on every analysis page. It shipped as
     `analysis.betHeading ?? 'Product bet'` and
     `analysis.metricsHeading ?? 'Measurement plan'` - fallbacks whose value was
     the row's own label - so the two products that define neither heading
     printed the label straight back at the reader, while the third row showed
     `users.buyer` under an invented "No overclaim" label on all four. Nothing
     asserted this box, which is why it reached visitors; assert it on every
     page, not just one. The stutter guard below is the load-bearing part: it
     fails on a value that equals its label AND on one that merely starts with
     it, which is the shape "Measurement / Measurement plan" had. */
  const ANALYSIS_META_ROWS = [
    {
      slug: 'track-tuner',
      rows: [
        [
          'Product bet',
          'If session logging is fast enough to repeat and comparison is careful enough not to overclaim, riders will build structured history they can actually use.',
        ],
        [
          'Measurement',
          'Impact to validate through compare starts, repeat comparison use, Pro gate hits, and follow-up track-day retention.',
        ],
        [
          'Buyer',
          'The same person as the user: a self-serve B2C subscription with no separate economic buyer.',
        ],
      ],
    },
    {
      slug: 'ctx-chat',
      rows: [
        [
          'Product bet',
          'A dealership-specific communication tool with clear ownership and next actions can outperform generic texting vendors when it matches the real workflow of the sales floor and service lane.',
        ],
        [
          'Measurement',
          'Track how quickly staff responds once a customer conversation enters the shared inbox.',
        ],
        [
          'Buyer',
          'The dealership GM or ownership team, with a single-store internal rollout planned before any broader expansion.',
        ],
      ],
    },
    {
      slug: 'wattsmith',
      rows: [
        ['Product bet', 'Manual builder first before AI'],
        ['Measurement', 'Measure whether the builder is useful'],
        [
          'Buyer',
          'Self-serve: the rider who builds the workout is the one who would pay for it.',
        ],
      ],
    },
    {
      slug: 'oncopath',
      rows: [
        ['Product bet', 'Built to be checked, not trusted blindly'],
        ['Measurement', 'Measured on the eval bench, not in production'],
        [
          'Mission',
          'OncoPath is free and will stay free. It exists to help people in one of the hardest moments of their lives use public information that already belongs to them. It is live at onco-path.vercel.app, with a faithfulness number that is reported but not yet validated.',
        ],
      ],
    },
  ];

  /* The expected labels and values above stay hand-written - they are what
     catches a borrowed or wrong value - but the slug list must not be, or a
     fifth analysis page would render its box entirely unasserted while the
     suite stayed green. */
  it('pins the "Why this matters" box on every analysis page that exists', () => {
    expect(ANALYSIS_META_ROWS.map((row) => row.slug)).toEqual(
      productAnalyses.map((analysis) => analysis.slug),
    );
  });

  it.each(ANALYSIS_META_ROWS)(
    'renders a "Why this matters" box of real content on the $slug analysis page',
    ({ slug, rows }) => {
      renderApp(`/products/${slug}/analysis`);

      const box = screen.getByRole('list', { name: 'Why this matters' });
      const items = within(box).getAllByRole('listitem');

      expect(items).toHaveLength(rows.length);

      items.forEach((item, index) => {
        const [expectedLabel, expectedValue] = rows[index];
        const label = item.querySelector('strong').textContent;
        const value = item.textContent.slice(label.length).trim();

        expect(label).toBe(expectedLabel);
        expect(value).not.toBe('');
        // Checked before the value itself so a reintroduced stutter reports as
        // a stutter rather than as an ordinary content diff.
        expect(`${label} -> ${value.toLowerCase().startsWith(label.toLowerCase())}`).toBe(
          `${label} -> false`,
        );
        expect(value).toBe(expectedValue);
      });
    },
  );

  /* The same borrowed-default shape one component up from the box: three
     hardcoded strings stood in whenever a product wrote no optional field, so
     Attend's dealership page carried two of Trackday Tuner's motorsport
     headlines and a "fourteen pull requests" intro above four entries whose
     first is a single commit. Sections now render nothing rather than borrow. */
  const RETIRED_ANALYSIS_DEFAULTS = [
    'Win the trackside loop first',
    'Measure whether the loop sticks',
    'Fourteen pull requests landed in the first public build cycle. These are the ones that most clearly changed the product story, monetization path, and trust model.',
  ];

  it.each(productAnalyses.map((analysis) => analysis.slug))(
    'renders no other product\'s headline on the %s analysis page',
    (slug) => {
      renderApp(`/products/${slug}/analysis`);

      RETIRED_ANALYSIS_DEFAULTS.forEach((text) => {
        expect(screen.queryAllByText(text)).toHaveLength(0);
      });

      productAnalyses
        .filter((other) => other.slug !== slug)
        .flatMap((other) => [other.betHeading, other.metricsHeading, other.shippedIntro])
        .filter(Boolean)
        .forEach((text) => {
          expect(screen.queryAllByText(text)).toHaveLength(0);
        });
    },
  );

  /* Both branches of the two optional headings, on every product: each section
     exposes exactly one level-2 heading, carrying the authored headline when
     the record writes one and the section's own name when it does not, so the
     heading outline never skips either section and never doubles up. Keyed per field
     rather than per product, so authoring a heading for one of the two products
     that writes none cannot quietly drop the other field's pin. The section ids
     are this page's own sidenav anchor targets. */
  it.each(productAnalyses.map((analysis) => analysis.slug))(
    'renders the bet and metrics sections from the %s analysis record',
    (slug) => {
      const analysis = productAnalyses.find((entry) => entry.slug === slug);
      renderApp(`/products/${slug}/analysis`);

      const sectionHeadings = (id) =>
        within(document.getElementById(id))
          .getAllByRole('heading', { level: 2 })
          .map((heading) => heading.textContent);

      const bet = document.getElementById('bet');
      expect(sectionHeadings('bet')).toEqual([analysis.betHeading ?? 'Product bet']);
      expect(within(bet).getByText(analysis.productBet)).toBeTruthy();

      const metrics = document.getElementById('metrics');
      expect(sectionHeadings('metrics')).toEqual([analysis.metricsHeading ?? 'Metrics']);
      expect(within(metrics).getAllByRole('article').map((card) => card.textContent)).toEqual(
        analysis.successMetrics.map((metric) => `${metric.label}${metric.detail}`),
      );
    },
  );

  it.each(
    productAnalyses.filter((analysis) => analysis.shippedIntro).map((analysis) => analysis.slug),
  )('renders the %s shipped intro from its own record', (slug) => {
    const analysis = productAnalyses.find((entry) => entry.slug === slug);
    renderApp(`/products/${slug}/analysis`);

    expect(
      within(document.getElementById('shipped')).getByText(analysis.shippedIntro),
    ).toBeTruthy();
  });

  /* No intro paragraph at all, not a neutral replacement one: the section holds
     its static headline and this product's own shipped highlights, and nothing
     else. */
  it.each(
    productAnalyses.filter((analysis) => !analysis.shippedIntro).map((analysis) => analysis.slug),
  )('writes no shipped intro of its own on the %s analysis page', (slug) => {
    const analysis = productAnalyses.find((entry) => entry.slug === slug);
    renderApp(`/products/${slug}/analysis`);

    expect(document.getElementById('shipped').textContent).toBe(
      [
        'The milestones that changed the product',
        ...analysis.shippedHighlights.flatMap((item) => [item.detail, item.label]),
      ].join(''),
    );
  });

  it('shows the product analysis CTA only for products with analysis content', () => {
    const firstRender = renderApp('/products/track-tuner');
    expect(screen.getByRole('link', { name: /Read product analysis/i })).toBeTruthy();

    firstRender.unmount();
    const secondRender = renderApp('/products/ctx-chat');
    expect(screen.getByRole('link', { name: /Read product analysis/i })).toBeTruthy();

    secondRender.unmount();
    renderApp('/products/ridesense');
    expect(screen.queryByRole('link', { name: /Read product analysis/i })).toBeNull();
  });

  /* The Oasis page carries the owner's Excalidraw drawing of the system as one
     static SVG, outside the screenshot gallery and its lightbox. The link opens
     the file itself full-size in a new tab, so a phone reader can get past the
     shrunken inline copy. The earlier dark architecture PNG described a previous
     shape of the system and left the gallery with it, so the page never shows
     two architectures that disagree. */
  it('renders the Oasis architecture drawing with a full-size link and no second diagram', () => {
    const oasis = products.find((product) => product.slug === 'oasis-race-control');
    renderApp('/products/oasis-race-control');

    const heading = screen.getByRole('heading', { name: 'Architecture', level: 2 });
    const section = heading.closest('section');
    const drawing = within(section).getByRole('img');
    expect(drawing.getAttribute('alt')).toBe(oasis.architecture.alt);
    expect(drawing.getAttribute('alt')).toMatch(/three tiers/i);
    expect(drawing.getAttribute('src')).toMatch(/oasis-architecture.*\.svg$/);
    expect(drawing.getAttribute('width')).toBe('1710');
    expect(drawing.getAttribute('height')).toBe('908');

    const link = within(section).getByRole('link', { name: oasis.architecture.alt });
    expect(link.getAttribute('href')).toBe(drawing.getAttribute('src'));
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noreferrer');
    expect(within(section).getByText(oasis.architecture.caption)).toBeTruthy();
    expect(heading.parentElement.firstElementChild).toBe(heading);

    const gallery = screen.getByRole('heading', { name: 'Product screenshots' }).closest('div');
    expect(within(gallery).queryByLabelText('Zoom System architecture')).toBeNull();
    expect(within(gallery).getAllByRole('img').length).toBe(oasis.visualAssets.items.length);
    expect(screen.getAllByRole('heading', { name: 'Architecture' }).length).toBe(1);
  });

  it('draws the architecture section only for a product that carries one', () => {
    expect(products.filter((product) => product.architecture).map((p) => p.slug)).toEqual([
      'oasis-race-control',
    ]);

    renderApp('/products/track-tuner');
    expect(screen.queryByRole('heading', { name: 'Architecture' })).toBeNull();
  });

  /* The gallery images are captures of the renamed Attend app. Their pixels are not
     testable here, so this pins the two things that are: every screenshot still reaches
     the page with alt text, and the retired CTX Chat product name stays off it. The
     ctxconnect URLs and the ctx-chat slug are public identifiers and deliberately stay. */
  it('renders the Attend screenshot gallery without the retired product name', () => {
    renderApp('/products/ctx-chat');

    const gallery = screen.getByRole('heading', { name: 'Product screenshots' }).closest('div');
    const shots = within(gallery).getAllByRole('img');
    expect(shots.length).toBe(7);
    shots.forEach((shot) => expect(shot.getAttribute('alt')).toBeTruthy());
    expect(within(gallery).getByLabelText('Zoom Tasks with status views')).toBeTruthy();

    expect(document.body.textContent).not.toMatch(/CTX\s*Chat/i);
  });

  it('shows the research CTA only for products with research content', () => {
    const firstRender = renderApp('/products/track-tuner');
    expect(screen.getByRole('link', { name: /View persona research/i })).toBeTruthy();

    firstRender.unmount();
    const secondRender = renderApp('/products/ridesense');
    expect(screen.getByRole('link', { name: /View persona research/i })).toBeTruthy();

    secondRender.unmount();
    renderApp('/products/ctx-chat');
    expect(screen.queryByRole('link', { name: /View persona research/i })).toBeNull();
  });

  it('exposes Trackday Tuner research from the product analysis page', () => {
    renderApp('/products/track-tuner/analysis');
    expect(screen.getAllByRole('link', { name: /View persona research/i }).length).toBeGreaterThan(0);
  });

  it('sends product analysis slugs without content to the not-found experience', () => {
    renderApp('/products/ridesense/analysis');

    expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy();
  });

  it('sends product research slugs without content to the not-found experience', () => {
    renderApp('/products/diaz-on-demand/research');

    expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy();
  });

  caseStudies.forEach((study) => {
    it(`renders the case study page for ${study.slug}`, () => {
      renderApp(`/case-studies/${study.slug}`);

      expect(screen.getByRole('heading', { name: study.title })).toBeTruthy();
      expect(document.querySelectorAll('main figure.case-figure')).toHaveLength(
        study.figures?.length ?? 0,
      );
    });
  });

  /* The summary between the title and Context is drawn field by field, so the
     firstmate and Track Tuner studies can open straight onto their
     sections. Every other study carries all of those fields and has to keep
     rendering all of them: the tagline under the title, the Role / Team /
     Outcome row with its values, the Challenge, and every impact highlight. */
  const SUMMARY_LABELS = ['Role', 'Team', 'Outcome', 'Challenge', 'Impact highlights'];
  const OPENS_ON_SECTIONS = [
    'moonfin-offline-progress',
    'diaz-martial-arts-design',
    'track-tuner-atomic-save',
    'firstmate-hook-prompt',
  ];

  caseStudies
    .filter((study) => !OPENS_ON_SECTIONS.includes(study.slug))
    .forEach((study) => {
      it(`keeps the full summary block on ${study.slug}`, () => {
        renderApp(`/case-studies/${study.slug}`);

        const main = within(document.querySelector('main'));
        const title = main.getByRole('heading', { level: 1, name: study.title });
        expect(title.nextElementSibling.textContent).toBe(study.tagline);
        expect(
          main
            .getAllByRole('heading', { level: 2 })
            .map((node) => node.textContent)
            .filter((label) => SUMMARY_LABELS.includes(label)),
        ).toEqual(SUMMARY_LABELS);
        const stats = document.querySelector('main .case-stats');
        expect([...stats.querySelectorAll('p')].map((node) => node.textContent)).toEqual([
          study.role,
          study.team,
          study.featuredOutcome,
        ]);
        const grid = document.querySelector('main .case-grid-2');
        expect(grid.querySelector('p.drop-cap').textContent).toBe(study.challenge);
        expect(
          [...grid.querySelectorAll('li')].map((node) => node.textContent),
        ).toEqual(study.impactHighlights);
      });
    });

  it('opens the firstmate case study straight onto its drawing link and its sections', () => {
    renderApp('/case-studies/firstmate-hook-prompt');

    const main = within(document.querySelector('main'));
    const title = main.getByRole('heading', { level: 1, name: 'A prompt nobody could answer' });
    // No line under the title: the Context section already opens with it.
    expect(title.nextElementSibling).toBeNull();
    expect(main.getAllByText(/half my code review wasn't happening/)).toHaveLength(1);
    SUMMARY_LABELS.forEach((label) => expect(main.queryByText(label)).toBeNull());
    expect(document.querySelector('main .case-stats')).toBeNull();
    expect(document.querySelector('main .case-grid-2')).toBeNull();
    expect(main.queryByText('Contributor')).toBeNull();
    expect(
      main
        .getAllByRole('heading', { level: 2 })
        .slice(0, 2)
        .map((heading) => heading.textContent),
    ).toEqual(['How it broke and how we fixed it', 'Context']);
  });

  /* The notes index prints a study's deck. Its home tile is smaller, so it
     prints the study's shorter `tile` line under the same title and role. */
  it('keeps the deck of the firstmate case study on the notes index and its line on the home tile', () => {
    const deck = "For about two weeks, half my code review wasn't happening and I didn't notice.";
    const notes = renderApp('/notes');
    expect(
      screen.getByRole('link', { name: /A prompt nobody could answer/ }).textContent,
    ).toContain(deck);

    notes.unmount();
    renderApp('/');
    const card = tileFor('/case-studies/firstmate-hook-prompt');
    expect(within(card).getByRole('link', { name: 'A prompt nobody could answer' })).toBeTruthy();
    expect(card.textContent).toContain("For about two weeks, half my code review wasn't happening.");
    expect(card.textContent).toContain('Contributor');
    expect(card.textContent).toContain('Every second review since has started clean.');
  });

  /* The two open-source contributions are the case studies that name none of
     the products, so their subjects lists are empty on purpose. Each still has
     to render everywhere a case study does, and must not grow a Related block. */
  it('renders a case study with no subject, without a Related block', () => {
    const subjectless = caseStudies.filter((study) => !study.subjects?.length);
    expect(subjectless.map((study) => study.slug)).toEqual([
      'moonfin-offline-progress',
      'firstmate-hook-prompt',
    ]);

    subjectless.forEach((study) => {
      const page = renderApp(`/case-studies/${study.slug}`);

      expect(screen.getByRole('heading', { level: 1, name: study.title })).toBeTruthy();
      const main = within(document.querySelector('main'));
      expect(main.queryByRole('heading', { name: RELATED_HEADING.withSubject })).toBeNull();
      expect(main.queryByRole('heading', { name: RELATED_HEADING.writingOnly })).toBeNull();
      expect(getRelatedForWriting(`/case-studies/${study.slug}`).items).toEqual([]);
      page.unmount();
    });
  });

  it('draws no label over the Related heading on a case study or a note', () => {
    ['/case-studies/oasis-multi-tenancy', '/blog/mvp-sequencing-memory-before-intelligence'].forEach(
      (path) => {
        const view = renderApp(path);
        const main = within(document.querySelector('main'));
        const heading = main.getByRole('heading', { name: RELATED_HEADING.withSubject });
        const block = heading.closest('section');
        expect(heading.parentElement.firstElementChild).toBe(heading);
        expect(within(block).queryByText('Related')).toBeNull();
        view.unmount();
      },
    );
  });

  it('keeps both blunt parts of the firstmate case study', () => {
    renderApp('/case-studies/firstmate-hook-prompt');

    const main = within(document.querySelector('main'));
    expect(main.getAllByText(/half my code review wasn't happening/).length).toBeGreaterThan(0);
    expect(main.getByText(/The line says a human trusted eleven hooks\. No human did\./)).toBeTruthy();
    expect(main.getByText(/Consent you manufacture for yourself isn't consent/)).toBeTruthy();
  });

  it('links the firstmate case study to its source of record', () => {
    renderApp('/case-studies/firstmate-hook-prompt');

    const main = within(document.querySelector('main'));
    const source = main.getByRole('link', {
      name: 'https://github.com/kunchenguid/firstmate/pull/4689',
    });
    expect(source.getAttribute('href')).toBe('https://github.com/kunchenguid/firstmate/pull/4689');
    expect(source.closest('li').textContent).toContain(
      'Source of record: https://github.com/kunchenguid/firstmate/pull/4689 - merged 2026-09-17, authored by codyjohnsontx, 234 lines added.',
    );
    expect(main.queryByText(/Solo/)).toBeNull();
  });

  /* The Moonfin study is fixes to someone else's project. Its page has to say
     what was merged and where, in the words below, and carry the two shots of
     the same screen on the build before the fix and on the fix. */
  it('opens the Moonfin case study straight onto its sections, with its before and after', () => {
    renderApp('/case-studies/moonfin-offline-progress');

    const main = document.querySelector('main');
    const page = within(main);
    const title = page.getByRole('heading', { level: 1, name: 'The sync that ran too early' });
    expect(title.nextElementSibling).toBeNull();
    SUMMARY_LABELS.forEach((label) => expect(page.queryByText(label)).toBeNull());
    expect(main.querySelector('.case-stats')).toBeNull();
    expect(main.querySelector('.case-grid-2')).toBeNull();
    expect(page.queryByText('Contributor')).toBeNull();
    expect(page.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Context',
      'The problem',
      'The goal',
      'Decisions',
      'Tradeoffs',
      'Execution',
      'Outcomes',
    ]);

    // One figure, after the goal: the same screen before and after.
    const figures = [...main.querySelectorAll('figure.case-figure')];
    expect(figures).toHaveLength(1);
    const goal = page.getByRole('heading', { level: 2, name: 'The goal' }).closest('section');
    expect(goal.nextElementSibling.querySelector('figure.case-figure')).toBe(figures[0]);
    expect([...figures[0].querySelectorAll('.case-figure__label')].map((n) => n.textContent)).toEqual(
      ['Before', 'After'],
    );
    const [before, after] = figures[0].querySelectorAll('img');
    expect(before.getAttribute('alt')).toContain('Resume from 1m');
    expect(after.getAttribute('alt')).toContain('Resume from 4m');
    [before, after].forEach((img) => {
      expect(img.getAttribute('srcset')).toContain('640w');
      expect(img.getAttribute('width')).toBe('402');
      expect(img.getAttribute('height')).toBe('582');
    });
    expect(main.textContent).not.toContain('\u2014');
  });

  it('states what the Moonfin fix was and how it was proved', () => {
    renderApp('/case-studies/moonfin-offline-progress');

    const main = within(document.querySelector('main'));
    // Whose project it is.
    expect(main.getByText(/I don't maintain Moonfin\./)).toBeTruthy();
    expect(main.getByText(/merged by the people who do maintain it/)).toBeTruthy();
    // What a person saw, and the cause.
    expect(main.getByText(/the item offered Resume from 1m/)).toBeTruthy();
    expect(main.getByText(/The rule was fine\. It wasn't running\./)).toBeTruthy();
    expect(
      main.getByText(/before sign-in had produced a server client, found nothing to sync with and returned silently/),
    ).toBeTruthy();
    // The design choice, and the second bug it turned up.
    expect(main.getByText(/the trigger went into the one function every sign-in ends in/)).toBeTruthy();
    expect(main.getByText(/pushed A's progress to B and marked it synced, and A never got it/)).toBeTruthy();
    expect(main.getByText(/it now runs one at a time/)).toBeTruthy();
    // How it was proved, with the figures the pull request records.
    expect(main.getByText(/Fourteen unit tests, the first on this path/)).toBeTruthy();
    expect(main.getByText(/the server had the offline 4:12 two seconds after launch/)).toBeTruthy();
    expect(
      main.getByText(/the fix pushed the offline progress 6 times out of 6, and the build before it 0 out of 6/),
    ).toBeTruthy();
    // The one tradeoff the page carries, whole.
    expect(
      main.getByText(
        'I kept the fix to the bug that was reported, and raised the other questions I had found with the maintainers in the pull request.',
      ),
    ).toBeTruthy();
    expect(
      caseStudies.find((study) => study.slug === 'moonfin-offline-progress').sections.tradeoffs,
    ).toHaveLength(1);
    // What changed.
    expect(
      main.getByText(/Offline progress now reaches the server when the app is opened with the network already up/),
    ).toBeTruthy();
    expect(
      main.getByText(
        "Three smaller fixes followed in November, all in how the app shows and changes artwork. The project's maintainers merged each one.",
      ),
    ).toBeTruthy();
  });

  it('links the Moonfin case study to its four merged pull requests and the report', () => {
    renderApp('/case-studies/moonfin-offline-progress');

    const main = within(document.querySelector('main'));
    const repo = 'https://github.com/Moonfin-Client/Moonfin-Core';
    const lineFor = (url) => {
      const link = main.getByRole('link', { name: url });
      expect(link.getAttribute('href')).toBe(url);
      // The sentence the link sits in.
      return link.parentElement.textContent;
    };

    expect(lineFor(`${repo}/pull/1621`)).toBe(
      `Source of record: ${repo}/pull/1621 - merged 2026-09-27, authored by codyjohnsontx, 668 lines added, 558 of them the test file. It closed the report it started from: ${repo}/issues/1603`,
    );
    expect(lineFor(`${repo}/issues/1603`)).toContain('It closed the report it started from');
    expect(lineFor(`${repo}/pull/2406`)).toBe(
      `${repo}/pull/2406 - merged 2026-11-25. A playlist keeps its own backdrop once its tracks load, where it used to switch to the first track's cover.`,
    );
    expect(lineFor(`${repo}/pull/2425`)).toBe(
      `${repo}/pull/2425 - merged 2026-11-26. A backdrop set in the Change Artwork dialog shows on the detail page without reopening the item, however the dialog was closed.`,
    );
    expect(lineFor(`${repo}/pull/2503`)).toBe(
      `${repo}/pull/2503 - merged 2026-11-28. Clear All in that dialog removes every image, including when it is confirmed while the item is still loading.`,
    );
    expect(
      main.getAllByRole('link', { name: new RegExp(`^${repo}/`) }).map((a) => a.getAttribute('href')),
    ).toEqual([
      `${repo}/pull/1621`,
      `${repo}/issues/1603`,
      `${repo}/pull/2406`,
      `${repo}/pull/2425`,
      `${repo}/pull/2503`,
    ]);
  });

  /* The study is on the notes index with its deck and opens at its own URL.
     It is the one study not drawn on the home page, whose case study rows
     stay as they were drawn; its record still carries everything a tile
     prints, so turning `home` on is the whole change. */
  it('lists the Moonfin case study on the notes index and keeps it off the home page', () => {
    const notes = renderApp('/notes');
    const row = screen.getByRole('link', { name: /The sync that ran too early/ });
    expect(row.getAttribute('href')).toBe('/case-studies/moonfin-offline-progress');
    expect(row.textContent).toContain('Case study');
    expect(row.textContent).toContain(
      'Moonfin-Client/Moonfin-Core · Open-source contribution, September to November 2026',
    );
    expect(row.textContent).toContain(
      'Moonfin lost your place in a downloaded film if you closed the app and opened it again with the network back. The sync that should have saved it ran once, before sign-in had finished.',
    );

    notes.unmount();
    renderApp('/');
    expect(document.querySelector('a[href="/case-studies/moonfin-offline-progress"]')).toBeNull();
    expect(document.querySelectorAll('#case-studies .wall__row--cases .tile')).toHaveLength(6);
    expect(homeCaseStudies.map((study) => study.slug)).not.toContain('moonfin-offline-progress');

    caseStudies.forEach((study) => {
      Object.values(getCaseStudyTile(study)).forEach((printed) => {
        expect(typeof printed).toBe('string');
        expect(printed.length).toBeGreaterThan(0);
      });
    });
  });

  it('opens the Track Tuner case study onto its drawing and then its sections', () => {
    renderApp('/case-studies/track-tuner-atomic-save');

    const main = within(document.querySelector('main'));
    const title = main.getByRole('heading', { level: 1, name: 'The save that could half-happen' });
    // No line under the title: the drawing link is the first thing beneath it.
    expect(title.nextElementSibling).toBeNull();
    SUMMARY_LABELS.forEach((label) => expect(main.queryByText(label)).toBeNull());
    expect(document.querySelector('main .case-stats')).toBeNull();
    expect(document.querySelector('main .case-grid-2')).toBeNull();
    expect(
      main
        .getAllByRole('heading', { level: 2 })
        .slice(0, 2)
        .map((heading) => heading.textContent),
    ).toEqual(['The save, before and after', 'Context']);
    // The essay's own words, in the owner's voice, with no em dashes anywhere.
    expect(main.getByText(/Nothing is lost silently/)).toBeTruthy();
    expect(main.getByText(/you've stopped fixing bugs\. You're defending a design\./)).toBeTruthy();
    expect(main.getByText(/It was a do-they-want-it problem/)).toBeTruthy();
    expect(main.getByText(/safe by construction/)).toBeTruthy();
    expect(document.querySelector('main').textContent).not.toContain('\u2014');
    // The build it came out of, one click away.
    expect(
      main
        .getAllByRole('link', { name: /Trackday Tuner/i })
        .map((link) => link.getAttribute('href')),
    ).toContain('/products/track-tuner');
  });

  /* The design study is the one case study built around screenshots. It opens
     on the live home page at both widths, with nothing under its title, and
     carries two before-and-after pairs. Each figure label is a bare value. */
  it('opens the Diaz Martial Arts design study straight onto its screenshots', () => {
    renderApp('/case-studies/diaz-martial-arts-design');

    const main = document.querySelector('main');
    const page = within(main);
    const title = page.getByRole('heading', {
      level: 1,
      name: 'A gym site that stopped explaining itself',
    });
    expect(title.nextElementSibling).toBeNull();
    SUMMARY_LABELS.forEach((label) => expect(page.queryByText(label)).toBeNull());
    expect(main.querySelector('.case-stats')).toBeNull();
    expect(main.querySelector('.case-grid-2')).toBeNull();

    // The first thing under the title is the live home page at both widths.
    const figures = [...main.querySelectorAll('figure.case-figure')];
    expect(figures).toHaveLength(4);
    const hero = title.closest('section').nextElementSibling;
    expect(hero.querySelector('figure.case-figure')).toBe(figures[0]);
    expect([...figures[0].querySelectorAll('.case-figure__label')].map((n) => n.textContent)).toEqual(
      ['1440 px', '390 px'],
    );
    figures.forEach((figure) => {
      figure.querySelectorAll('img').forEach((img) => {
        expect(img.getAttribute('alt').length).toBeGreaterThan(20);
        expect(img.getAttribute('srcset')).toContain('640w');
        expect(Number(img.getAttribute('width'))).toBeGreaterThan(0);
      });
      expect(figure.querySelector('figcaption').textContent.length).toBeGreaterThan(40);
    });
    // Both before-and-after pairs sit under Decisions, in the order the
    // changes shipped: the hero photo, then the labels coming off.
    const labels = [...main.querySelectorAll('.case-figure__label')].map((n) => n.textContent);
    expect(labels).toEqual([
      '1440 px',
      '390 px',
      '/programs, 1440 px',
      '/coaches, 1440 px',
      'Before, 18 August 2026',
      'After',
      'Before, 1 November 2026',
      'After, 3 November 2026',
    ]);
    const decisions = page.getByRole('heading', { level: 2, name: 'Decisions' }).closest('section');
    expect(decisions.nextElementSibling.querySelector('figure.case-figure')).toBe(figures[2]);
    expect(decisions.nextElementSibling.nextElementSibling.querySelector('figure.case-figure')).toBe(
      figures[3],
    );
    expect(page.getAllByRole('heading', { level: 2 })[0].textContent).toBe('Context');
    // Each decision opens on a plain lead sentence (an h3, not a label) over
    // short paragraphs, so the section scans one decision at a time.
    const leads = [...decisions.querySelectorAll('h3.case-item__lead')].map((n) => n.textContent);
    expect(leads).toEqual([
      'One typeface, set hard.',
      'One red, rationed.',
      'The gym’s own photo, with contrast as a guarantee.',
      'Rows, not cards.',
      'One motion effect, only where it costs nothing.',
      'Then take things away.',
    ]);
    decisions.querySelectorAll('li').forEach((item) => {
      expect(item.querySelectorAll('p.case-item__body').length).toBeGreaterThanOrEqual(2);
    });
    // The phone pair is the one portrait figure, laid out with its caption
    // beside it rather than left in half the column.
    expect(
      figures.map((figure) => figure.classList.contains('case-figure--portrait')),
    ).toEqual([false, false, false, true]);

    // Claims that have to stay tied to the Diaz repository's own record.
    expect(page.getByText(/252 lines out and 105 in across 28 files/)).toBeTruthy();
    expect(page.getByText(/no less than 82 percent coverage/)).toBeTruthy();
    expect(
      page.getByText(/The only numbers in this study are the ones measured in the browser/),
    ).toBeTruthy();
    expect(main.textContent).not.toContain('—');
    expect(
      page.getAllByRole('link', { name: /Diaz Martial Arts/i }).map((link) => link.getAttribute('href')),
    ).toContain('/products/diaz-martial-arts');
  });

  it('keeps the deck of the design study on the notes index, its line on the home tile, and its link on the product page', () => {
    const deck =
      'Diaz Martial Arts got a front door that looks like the gym. Most of the design work was deciding what not to put on it.';
    const notes = renderApp('/notes');
    expect(
      screen.getByRole('link', { name: /A gym site that stopped explaining itself/ }).textContent,
    ).toContain(deck);

    notes.unmount();
    const home = renderApp('/');
    const card = tileFor('/case-studies/diaz-martial-arts-design');
    expect(
      within(card).getByRole('link', { name: 'A gym site that stopped explaining itself' }),
    ).toBeTruthy();
    expect(card.textContent).toContain(
      'One typeface, one red, the gym’s own photo, live at diazmartialarts.com.',
    );
    expect(card.textContent).toContain('Designer and developer');

    home.unmount();
    renderApp('/products/diaz-martial-arts');
    const toStudy = within(document.querySelector('main')).getAllByRole('link', {
      name: /A gym site that stopped explaining itself/i,
    });
    expect(toStudy.length).toBeGreaterThan(0);
    toStudy.forEach((link) => {
      expect(link.getAttribute('href')).toBe('/case-studies/diaz-martial-arts-design');
    });
  });

  /* The study that leads the home page gets the wide tile, which has room for
     the deck and the outcome in full. */
  it('keeps the deck of the Track Tuner case study on the notes index and the home tile', () => {
    const deck =
      'My app promised it would never lose a session without telling you. Four review rounds in, I realized I was patching that promise instead of keeping it.';
    const notes = renderApp('/notes');
    expect(
      screen.getByRole('link', { name: /The save that could half-happen/ }).textContent,
    ).toContain(deck);

    notes.unmount();
    renderApp('/');
    const card = tileFor('/case-studies/track-tuner-atomic-save');
    expect(card.className).toContain('tile--featured');
    expect(card.querySelector('.tile__line').textContent).toBe('Trackday Tuner · Software engineer');
    expect(card.textContent).toContain(deck);
    expect(card.textContent).toContain('What happened after');
    expect(card.textContent).toContain(
      'A whole class of bug gone at once, and a retry that is safe by construction.',
    );
  });

  /* The six smaller tiles print the short form of each study. These are the
     words on the page, so a change to any of them is a change to this test. */
  it('prints each case study tile with its company, role, title and line', () => {
    renderApp('/');

    const tiles = Object.fromEntries(
      homeCaseStudies.slice(1).map((study) => {
        const tile = tileFor(`/case-studies/${study.slug}`);
        return [
          study.slug,
          [
            tile.querySelector('.tile__line').textContent,
            tile.querySelector('.tile__title').textContent,
            tile.querySelector('.tile__body').textContent,
          ],
        ];
      }),
    );
    expect(tiles).toEqual({
      'diaz-deploy-gate': [
        'Diaz on Demand · Freelance',
        'A build that refuses to ship',
        'A gate of about 300 lines that stops a deployment that reads fine for a month and breaks on its first write.',
      ],
      'oasis-multi-tenancy': [
        'Oasis Race Control · Freelance',
        'One database or many',
        'One shared database with a venue column, decided and written down with the argument attached.',
      ],
      'diaz-martial-arts-design': [
        'Diaz Martial Arts · Designer and developer',
        'A gym site that stopped explaining itself',
        'One typeface, one red, the gym’s own photo, live at diazmartialarts.com.',
      ],
      'firstmate-hook-prompt': [
        'kunchenguid/firstmate · Contributor',
        'A prompt nobody could answer',
        "For about two weeks, half my code review wasn't happening. Every second review since has started clean.",
      ],
      'hsnba-automation-and-gis': [
        'HSNBA · Volunteer',
        'Correcting a shelter’s records inside the system it already had',
        'Two report-driven cleanup jobs run end to end, and a rerun leaves an already-correct record alone.',
      ],
      'lambda-curry-scope-monitoring': [
        'Lambda Curry · Product Owner',
        'Multi-product delivery, scope to launch',
        'Requirements and success measures for a checkout redesign that contributed to a 12 percent first-week sales increase.',
      ],
    });
  });

  it('lists the Track Tuner case study on the build it came out of', () => {
    renderApp('/products/track-tuner');

    const toStudy = within(document.querySelector('main')).getAllByRole('link', {
      name: /The save that could half-happen/i,
    });
    expect(toStudy.length).toBeGreaterThan(0);
    toStudy.forEach((link) => {
      expect(link.getAttribute('href')).toBe('/case-studies/track-tuner-atomic-save');
    });
  });

  it('links the Track Tuner case study to its hand-drawn diagram', async () => {
    const page = renderApp('/case-studies/track-tuner-atomic-save');
    expect(screen.getByText('The save, before and after')).toBeTruthy();
    expect(screen.queryByText('System design')).toBeNull();
    expect(
      screen.getByRole('link', { name: /View the drawing/i }).getAttribute('href'),
    ).toBe('/case-studies/track-tuner-atomic-save/diagrams');

    page.unmount();
    renderApp('/case-studies/track-tuner-atomic-save/diagrams');
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: 'The save that could half-happen' }),
      ).toBeTruthy(),
    );

    // The title is drawn into the picture, so the page's only heading is a
    // visually hidden h1 that stays in the document outline.
    const main = within(document.querySelector('main'));
    const headings = main.getAllByRole('heading');
    expect(headings).toHaveLength(1);
    expect(headings[0].className).toBe('sr-only');

    // A wide drawing and a stacked one for narrow screens, chosen by the browser.
    const drawing = main.getByRole('img');
    expect(drawing.getAttribute('src')).toMatch(/atomic-save[^/]*\.svg/);
    expect(drawing.getAttribute('src')).not.toMatch(/phone/);
    const stacked = drawing.closest('picture').querySelector('source');
    expect(stacked.getAttribute('srcset')).toMatch(/atomic-save-phone[^/]*\.svg/);
    expect(stacked.getAttribute('media')).toBe('(max-width: 1099px)');

    // The drawing's words reach a reader who cannot see it through the alt text.
    const alt = drawing.getAttribute('alt');
    [
      'The save that could half-happen',
      'a queue of changes waiting for signal',
      'signal found, the outbox sends it',
      'Before: three separate writes, plus a cleanup delete',
      'a database write fails partway, and so does the cleanup delete',
      'Half-saved, a session with no laps',
      'already saved',
      'The laps are gone, and nothing on screen says so',
      'After: one transaction, all or nothing',
      'a database transaction',
      'No reply reached the phone. The server stored everything or nothing',
      'finds the complete session or writes it safely',
      'Any session a retry meets is whole',
    ].forEach((words) => expect(alt).toContain(words));

    expect(
      screen.getAllByRole('link', { name: /Back to the case study/ })[0].getAttribute('href'),
    ).toBe('/case-studies/track-tuner-atomic-save');
    // No pull request link: the atomic save is in a private repository.
    expect(screen.queryByRole('link', { name: /The pull request/ })).toBeNull();
  });

  it('renders the Oasis tenancy case study with the argument that decided it', () => {
    renderApp('/case-studies/oasis-multi-tenancy');

    expect(
      screen.getByRole('heading', {
        name: /One database or many: picking a tenancy model for a sim racing platform/i,
      }),
    ).toBeTruthy();
    const main = within(document.querySelector('main'));
    expect(main.getAllByText(/Thirteen turned up/).length).toBeGreaterThan(0);
    expect(main.getByText(/exactly one open league round/)).toBeTruthy();
    expect(main.getByText(/One direction you can walk back/)).toBeTruthy();
    expect(main.getByText(/an actual clause, written by an actual lawyer/i)).toBeTruthy();
  });

  it('offers the system design diagrams from the tenancy case study only', () => {
    const withDiagrams = renderApp('/case-studies/oasis-multi-tenancy');

    expect(screen.getByText('System design')).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: /View the system design wireframes/i })
        .getAttribute('href'),
    ).toBe('/case-studies/oasis-multi-tenancy/diagrams');

    withDiagrams.unmount();
    renderApp('/case-studies/lambda-curry-scope-monitoring');
    expect(screen.queryByText('System design')).toBeNull();
    expect(screen.queryByRole('link', { name: /system design wireframes/i })).toBeNull();
  });

  it('renders all three tenancy states on the system design diagrams route', async () => {
    renderApp('/case-studies/oasis-multi-tenancy/diagrams');

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'One database or many' })).toBeTruthy(),
    );

    // The default state is the single venue that exists today, including the
    // three schema assumptions that stop being true with a second one.
    expect(screen.getByRole('heading', { name: /Today · one venue/i })).toBeTruthy();
    expect(screen.getByText(/One open round in the whole table/)).toBeTruthy();
    expect(screen.getByText(/Every venue is in Chicago/)).toBeTruthy();
    expect(
      screen.getByText(/Rig numbers and driver names are globally unique/),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Shared database/i }));
    expect(
      screen.getByRole('heading', { name: /One shared database, with a venue column/i }),
    ).toBeTruthy();
    expect(screen.getAllByText(/venue filter left off/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Database per franchise/i }));
    expect(
      screen.getByRole('heading', { name: /A database per franchise/i }),
    ).toBeTruthy();
    expect(screen.getAllByText(/N independent driver namespaces/).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/migration runs per deploy, with partial failure semantics/),
    ).toBeTruthy();

    // The reversibility argument stays on screen whichever state is selected.
    expect(screen.getByText(/Shared → separate, later/)).toBeTruthy();
    expect(screen.getByText(/Separate → shared, later/)).toBeTruthy();
  });

  it('links the firstmate case study to its hand-drawn diagram', async () => {
    const page = renderApp('/case-studies/firstmate-hook-prompt');
    expect(screen.getByText('How it broke and how we fixed it')).toBeTruthy();
    expect(screen.queryByText('System design')).toBeNull();
    expect(
      screen.getByRole('link', { name: /View the drawing/i }).getAttribute('href'),
    ).toBe('/case-studies/firstmate-hook-prompt/diagrams');

    page.unmount();
    renderApp('/case-studies/firstmate-hook-prompt/diagrams');
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: 'How it broke, how it was fixed' }),
      ).toBeTruthy(),
    );

    // One drawing replaces the panels. Its title is drawn into it, so the page's
    // only heading is a visually hidden h1 that stays in the document outline.
    const main = within(document.querySelector('main'));
    const headings = main.getAllByRole('heading');
    expect(headings).toHaveLength(1);
    expect(headings[0].className).toBe('sr-only');

    // A wide drawing and a stacked one for narrow screens, chosen by the browser.
    const drawing = main.getByRole('img');
    expect(drawing.getAttribute('src')).toMatch(/how-it-broke[^/]*\.svg/);
    expect(drawing.getAttribute('src')).not.toMatch(/phone/);
    const stacked = drawing.closest('picture').querySelector('source');
    expect(stacked.getAttribute('srcset')).toMatch(/how-it-broke-phone[^/]*\.svg/);
    expect(stacked.getAttribute('media')).toBe('(max-width: 1099px)');

    // The drawing's words reach a reader who cannot see it through the alt text.
    const alt = drawing.getAttribute('alt');
    [
      'How it broke, how it was fixed',
      'Enter, Esc and Ctrl-C',
      'Before:',
      'Hooks need review, 11 new or changed',
      "can't move the cursor",
      'Stuck, no second review',
      'After:',
      'hook layer off',
      'Reads the diff',
      'Second review runs',
      'Not taken:',
      'the shortcut',
      "Write 'trusted' into the config",
      'Says a human trusted 11 hooks, nobody did',
    ].forEach((words) => expect(alt).toContain(words));

    expect(
      screen.getAllByRole('link', { name: /Back to the case study/ })[0].getAttribute('href'),
    ).toBe('/case-studies/firstmate-hook-prompt');
    expect(screen.getByRole('link', { name: /The pull request/ }).getAttribute('href')).toBe(
      'https://github.com/kunchenguid/firstmate/pull/4689',
    );
  });

  it('sends other case study slugs away from the diagrams route', async () => {
    renderApp('/case-studies/lambda-curry-scope-monitoring/diagrams');

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy(),
    );
  });

  it('renders the Lambda Curry product-owner proof points', () => {
    renderApp('/case-studies/lambda-curry-scope-monitoring');

    expect(screen.getAllByText(/requirements, user stories, acceptance criteria/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/release-ready scope/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/backlog priorities/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/delivery visibility/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/success metrics/i).length).toBeGreaterThan(0);
  });

  /* The trip that started this work: someone looking for "the Oasis thing"
     used to dead-end on the product page, which carried no route at all to the
     tenancy decision. Both directions are one click now. */
  it('links the Oasis build to its tenancy case study and back', () => {
    const fromProduct = renderApp('/products/oasis-race-control');
    const productMain = within(document.querySelector('main'));
    const toStudy = productMain.getAllByRole('link', {
      name: /One database or many|Read the case study/i,
    });
    expect(toStudy.length).toBeGreaterThan(0);
    toStudy.forEach((link) => {
      expect(link.getAttribute('href')).toBe('/case-studies/oasis-multi-tenancy');
    });

    fromProduct.unmount();
    renderApp('/case-studies/oasis-multi-tenancy');
    expect(
      within(document.querySelector('main'))
        .getByRole('link', { name: /Oasis Race Control/i })
        .getAttribute('href'),
    ).toBe('/products/oasis-race-control');
  });

  it('links a note to the build it came out of, and the build back to it', () => {
    const fromNote = renderApp('/blog/mvp-sequencing-memory-before-intelligence');
    expect(
      within(document.querySelector('main'))
        .getByRole('link', { name: /Trackday Tuner/i })
        .getAttribute('href'),
    ).toBe('/products/track-tuner');

    fromNote.unmount();
    renderApp('/products/track-tuner');
    const backToNote = within(document.querySelector('main')).getAllByRole('link', {
      name: /MVP sequencing: memory before intelligence/i,
    });
    expect(backToNote.length).toBeGreaterThan(0);
    backToNote.forEach((link) => {
      expect(link.getAttribute('href')).toBe(
        '/blog/mvp-sequencing-memory-before-intelligence',
      );
    });
  });

  /* Client engagements have no live app, no update feed and no product page,
     so they were never products. Their row in the older work list opens the
     case study. */
  it('lists the client engagements in the work index', () => {
    renderApp('/products');

    const older = within(screen.getByRole('region', { name: 'Older work' }));
    expect(engagements.length).toBeGreaterThan(0);
    engagements.forEach((engagement) => {
      expect(older.getByRole('link', { name: engagement.name }).getAttribute('href')).toBe(
        engagement.href,
      );
      expect(engagement.href).toMatch(/^\/case-studies\//);
    });
  });

  blogPosts.forEach((post) => {
    it(`renders the blog post page for ${post.slug}`, () => {
      renderApp(`/blog/${post.slug}`);

      expect(screen.getByRole('heading', { name: post.title })).toBeTruthy();
      expect(screen.getByText(post.deck)).toBeTruthy();
      expect(screen.getByRole('heading', { name: post.sections[0].heading })).toBeTruthy();
    });
  });

  it('sends unknown product and case study slugs to the not-found experience', () => {
    const firstRender = renderApp('/products/not-a-real-product');
    expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy();

    firstRender.unmount();
    renderApp('/case-studies/not-a-real-study');
    expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy();
  });

  it('sends unknown blog slugs to the not-found experience', () => {
    renderApp('/blog/not-a-real-post');

    expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy();
  });

  it('sends the archived Overlap product route to the not-found experience', () => {
    renderApp('/products/overlap-racing-radar');

    expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy();
  });

  it('does not expose the dev mode route while it is being reworked', () => {
    renderApp('/dev-mode');

    expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy();
  });

  /* Everything in public/ ships as a static asset whether or not a page links
     to it, so nothing there may serve a resume and no redirect may point at one. */
  it('publishes no resume from the site', () => {
    expect(existsSync('public/resume')).toBe(false);
    const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
    vercel.redirects.forEach((rule) => {
      expect(rule.source).not.toMatch(/^\/resume\//);
      expect(rule.destination).not.toMatch(/^\/resume\//);
    });
  });

  it('does not expose the resume page route', () => {
    renderApp('/resume');

    expect(screen.getByRole('heading', { name: /this page does not exist/i })).toBeTruthy();
  });

  it('includes the required social metadata in index.html', () => {
    const indexHtml = readFileSync('index.html', 'utf8');

    expect(indexHtml).toContain('<title>Cody Johnson | Full Stack Software Engineer</title>');
    expect(indexHtml).toContain('rel="canonical"');
    expect(indexHtml).toContain('property="og:title"');
    expect(indexHtml).toContain('property="og:description"');
    expect(indexHtml).toContain('property="og:image"');
    expect(indexHtml).toContain('name="twitter:card"');
    expect(indexHtml).toContain('name="twitter:title"');
    expect(indexHtml).toContain('name="twitter:description"');
  });

  /* Both of these were broken and produced no link card at all, so they are
     pinned rather than left to regress. */
  it('gives crawlers absolute canonical and Open Graph URLs', () => {
    const indexHtml = readFileSync('index.html', 'utf8');
    const attr = (re) => indexHtml.match(re)?.[1];

    ['canonical', 'og:url', 'og:image', 'twitter:image'].forEach((key) => {
      const value = attr(
        new RegExp(`(?:rel|property|name)="${key}"[^>]*content="([^"]+)"|` +
          `content="([^"]+)"[^>]*(?:rel|property|name)="${key}"`),
      ) ?? indexHtml.match(new RegExp(`${key}"\\s+href="([^"]+)"`))?.[1];
      expect(value, `${key} must be absolute`).toMatch(/^https:\/\//);
    });
  });

  it('uses a raster Open Graph image, since no major platform renders SVG', () => {
    const indexHtml = readFileSync('index.html', 'utf8');
    const images = [...indexHtml.matchAll(/(?:og:image|twitter:image)"\s+content="([^"]+)"/g)].map(
      (m) => m[1],
    );

    expect(images.length).toBeGreaterThan(0);
    images.forEach((src) => expect(src).toMatch(/\.(jpg|jpeg|png)$/));
  });
});
