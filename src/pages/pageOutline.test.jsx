import { fireEvent, render, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { blogPosts } from '../content/blogPosts';
import { caseStudies } from '../content/caseStudies';
import { experience } from '../content/experience';
import { productAnalyses } from '../content/productAnalyses';
import { productResearch } from '../content/productResearch';
import { allProducts, getProductBySlug } from '../content/projects';
import {
  KIND_LABEL,
  getRelatedForWriting,
  getWritingForSubject,
  writing,
} from '../content/writing';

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

/* Every page that links a build to its writing, with the rows it lists. */
const RELATED_ROUTES = [
  ...allProducts.map((product) => [
    `/products/${product.slug}`,
    'What has been written about this build.',
    getWritingForSubject(product.slug).map((piece) => ({
      title: piece.title,
      label: KIND_LABEL[piece.kind],
      note: piece.deck,
    })),
  ]),
  ...writing.map(({ href }) => {
    const { heading, items } = getRelatedForWriting(href);
    return [href, heading, items];
  }),
].filter(([, , rows]) => rows.length);

/* Drawings are pictures made of markup: the slides, the wireframe frames and
   the storyboard sheets keep the headings and sections they were drawn with. */
const DRAWN = '.sc-slide__inner, .dvf-canvas, .wf-page .board';

const outside = (nodes, drawn) => [...nodes].filter((node) => !node.closest(drawn));

const HEADINGS = 'h1, h2, h3, h4, h5, h6';
/* What may come before the first heading of a block. Breadcrumbs, a back bar
   and the side index are navigation. The tenancy board is a drawing whose
   cards keep the word over their name, so it is read as the other drawings
   are. */
const BEFORE_A_HEADING = '.crumbs, [class$="-backbar"], .sidenav';
const DRAWN_WITH_BOARD = `${DRAWN}, .otd-canvas`;
const LINE_LENGTH = 160;

/* The short line of text that sits over a heading, if the heading has one: the
   element before the first heading of its block, when it holds one line of
   plain text and nothing else. A heading that opens a wrapper is read from the
   wrapper, so a line beside the wrapper counts too. */
function lineOver(heading) {
  let block = heading;
  while (
    !block.previousElementSibling &&
    block.parentElement &&
    !block.parentElement.matches('main, body, #root')
  ) {
    block = block.parentElement;
  }
  const line = block.previousElementSibling;
  if (!line || line.matches(BEFORE_A_HEADING)) return null;
  for (let node = line; node; node = node.previousElementSibling) {
    if (node.matches(HEADINGS)) return null;
  }
  if (line.querySelector(`${HEADINGS}, img, svg, picture, video, table, ul, ol, button`)) return null;
  const text = line.textContent.replace(/\s+/g, ' ').trim();
  return text && text.length <= LINE_LENGTH ? text : null;
}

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
  /* The steps of a workflow are an ordered list, so their order is in the
     markup and the rows hold the step and nothing else. */
  it('lists the workflow steps of a product in an ordered list', async () => {
    await renderRoute('/products/track-tuner');

    const steps = document.querySelector('#workflow ol');
    expect([...steps.children].map((step) => step.tagName)).toEqual(
      getProductBySlug('track-tuner').coreWorkflow.map(() => 'LI'),
    );
    expect([...steps.children].map((step) => step.textContent)).toEqual(
      getProductBySlug('track-tuner').coreWorkflow,
    );
  });

  /* Each slide is headed by its name alone, one level under the page title. */
  it('heads each Session Compare slide with its name', async () => {
    await renderRoute('/products/track-tuner/session-compare');

    const captions = [...document.querySelectorAll('.sc-slide > h2')].map((h) => h.textContent);
    expect(captions).toEqual([
      'Title',
      'Problem',
      'User',
      'Current State',
      'Opportunity',
      'V1 Scope',
      'Workflow',
      'Chart Strategy',
      'Wireframes',
      'Measurement',
    ]);
    expect(document.querySelector('.sc-deck').textContent).not.toMatch(/1920 × 1080/);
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

  /* A heading opens its block. A date, a company and role or a kind of page
     reads under the title, never over it. */
  it.each(ROUTES)('%s sets no line of text over a heading', async (route) => {
    await renderRoute(route);

    const lines = outside(document.body.querySelectorAll(HEADINGS), DRAWN_WITH_BOARD)
      .map((heading) => [lineOver(heading), heading.textContent.trim()])
      .filter(([line]) => line)
      .map(([line, heading]) => `"${line}" over "${heading}"`);
    expect(lines).toEqual([]);
  });

  /* A job reads company, role, dates, summary. One column draws it in that
     order, and a wide tile sets the dates in a column beside the rest. */
  it('reads each job as its company, role, dates and summary', async () => {
    await renderRoute('/');

    const rows = [...document.querySelectorAll('#experience ol > li')];
    expect(rows.map((row) => [...row.children].map((node) => node.textContent))).toEqual(
      experience.map((job) => [job.company, job.role, job.dates, job.summary]),
    );
    rows.forEach((row) => expect(row.firstElementChild.tagName).toBe('H3'));
  });

  /* A related row reads as its title, then the kind of page it opens, then the
     note, and the name of its link keeps a space between them. */
  it.each(RELATED_ROUTES)('%s sets the kind under the title in "%s"', async (route, name, rows) => {
    await renderRoute(route);

    const heading = within(document.querySelector('main')).getByRole('heading', { name });
    const links = within(heading.parentElement.querySelector('ul')).getAllByRole('link');
    const parts = links.map((link) => [...link.querySelectorAll('*')].map(ownText).filter(Boolean));
    expect(parts.map((texts) => texts.slice(0, -2))).toEqual(
      rows.map((row) => [row.title, row.label, row.note].filter(Boolean)),
    );
    links.forEach((link, index) => {
      const { title, label, note } = rows[index];
      const start = [title, label, note].filter(Boolean).join(' ');
      expect(link.textContent.startsWith(`${start} `), link.textContent).toBe(true);
    });
  });

  /* A list is not numbered by hand: no element holds a zero-padded position
     such as 01, alone or leading a line as "01 ·" or "01 /". Any list numbered
     that way has one in its first nine rows. */
  it.each(ROUTES)('%s prints no position numbers', async (route) => {
    await renderRoute(route);

    const numbered = outside(document.body.querySelectorAll('*'), DRAWN)
      .map(ownText)
      .filter((text) => /^0\d(\s*[·/]|$)/.test(text));
    expect(numbered).toEqual([]);
  });

  /* The tenancy board is page markup, so the same holds in each of its three
     states, anywhere in a line. A rig is named by its number, as "Rig 01", and
     that name is the one zero-padded number the board holds. */
  it('prints no position numbers in any state of the tenancy board', async () => {
    await renderRoute('/case-studies/oasis-multi-tenancy/diagrams');

    const states = within(document.querySelector('.otd-tabs')).getAllByRole('button');
    expect(states).toHaveLength(3);
    states.forEach((state) => {
      fireEvent.click(state);
      const numbered = [...document.querySelectorAll('.otd-canvas *')]
        .map((node) => ownText(node).replace(/\bRig \d\d\b/g, ''))
        .filter((text) => /\b0\d\b/.test(text));
      expect(numbered, state.textContent).toEqual([]);
    });
  });
});
