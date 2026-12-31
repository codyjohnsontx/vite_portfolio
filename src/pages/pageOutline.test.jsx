import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { blogPosts } from '../content/blogPosts';
import { caseStudies } from '../content/caseStudies';
import { productAnalyses } from '../content/productAnalyses';
import { productResearch } from '../content/productResearch';
import { allProducts } from '../content/projects';

/* Every address the router serves a page at. */
const ROUTES = [
  '/',
  '/products',
  '/notes',
  '/not-found',
  ...allProducts.map((product) => `/products/${product.slug}`),
  ...productAnalyses.map((analysis) => `/products/${analysis.slug}/analysis`),
  ...productResearch.map((research) => `/products/${research.slug}/research`),
  '/products/ridesense/wireframes',
  '/products/track-tuner/session-compare',
  '/products/track-tuner/session-compare/wireframes',
  '/products/diaz-on-demand/video-first',
  '/products/diaz-on-demand/video-first/wireframes',
  ...caseStudies.map((study) => `/case-studies/${study.slug}`),
  '/case-studies/oasis-multi-tenancy/diagrams',
  '/case-studies/firstmate-hook-prompt/diagrams',
  '/case-studies/track-tuner-atomic-save/diagrams',
  ...blogPosts.map((post) => `/blog/${post.slug}`),
];

/* Drawings are pictures made of markup: the slides, the wireframe frames and
   the storyboard sheets keep the headings and sections they were drawn with. */
const DRAWN = '.sc-slide__inner, .dvf-canvas, .wf-page .board';
/* The tenancy board is drawn too, but its sections and headings are part of
   the page outline, so only its class names are left out. */
const DRAWN_CLASSES = `${DRAWN}, .otd-canvas`;

const outside = (nodes, drawn) => [...nodes].filter((node) => !node.closest(drawn));

/* Some pages load on demand, so a page is read once its title is on it. */
async function renderRoute(route) {
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
  await waitFor(() => expect(document.querySelector('main h1')).not.toBeNull());
}

function accessibleName(node) {
  const label = node.getAttribute('aria-label');
  if (label) return label.trim();
  return (node.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent.trim() ?? '')
    .join(' ')
    .trim();
}

/* The text an element holds itself, not through its children. */
const ownText = (node) =>
  [...node.childNodes]
    .filter((child) => child.nodeType === 3)
    .map((child) => child.textContent)
    .join('')
    .trim();

describe('page outline', () => {
  it('covers every kind of page', () => {
    expect(new Set(ROUTES).size).toBe(ROUTES.length);
    expect(ROUTES.length).toBeGreaterThan(40);
  });

  it.each(ROUTES)('%s has one level-1 heading and skips no heading level', async (route) => {
    await renderRoute(route);

    const headings = outside(document.body.querySelectorAll('h1, h2, h3, h4, h5, h6'), DRAWN);
    const levels = headings.map((heading) => Number(heading.tagName[1]));

    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);
    levels.forEach((level, index) => {
      if (index > 0) {
        expect(
          level - levels[index - 1],
          `"${headings[index].textContent}" follows a level-${levels[index - 1]} heading`,
        ).toBeLessThanOrEqual(1);
      }
    });
    headings.forEach((heading) => expect(heading.textContent.trim()).not.toBe(''));
  });

  it.each(ROUTES)('%s names every section', async (route) => {
    await renderRoute(route);

    outside(document.body.querySelectorAll('section'), DRAWN).forEach((section) => {
      expect(
        accessibleName(section),
        `section ${section.id || section.className} has no accessible name`,
      ).not.toBe('');
    });
  });

  it.each(ROUTES)('%s sets no label above a heading', async (route) => {
    await renderRoute(route);

    const labelled = outside(document.body.querySelectorAll('[class]'), DRAWN_CLASSES).filter(
      (node) =>
        [...node.classList].some(
          (name) => /eyebrow|kicker/.test(name) || name === 'mono' || name === 'uppercase',
        ),
    );
    expect(labelled.map((node) => node.className)).toEqual([]);
  });

  /* A list is not numbered by hand: no element holds a zero-padded position
     such as 01, alone or leading a line as "01 ·" or "01 /". Any list numbered
     that way has one in its first nine rows. The workflow steps on a product
     page and the slide captions are the two places that still count. */
  it.each(ROUTES)('%s prints no position numbers', async (route) => {
    await renderRoute(route);

    const counted = '#workflow .numeral, .sc-slide__caption, .sc-slide__caption *';
    const numbered = outside(document.body.querySelectorAll('*'), DRAWN_CLASSES)
      .filter((node) => !node.matches(counted))
      .map(ownText)
      .filter((text) => /^0\d(\s*[·/]|$)/.test(text));
    expect(numbered).toEqual([]);
  });
});
