import { describe, expect, it } from 'vitest';
import { planWallRows } from './wallRows';
import { wallProducts } from '../content/projects';

const some = (count) => Array.from({ length: count }, (_, i) => ({ slug: `p${i + 1}` }));

/* A plan written the way the wall reads: each row's shape and how many
   products it holds, after the one beside the headline. */
const shapes = (count) =>
  planWallRows(some(count)).rows.map((row) => `${row.shape}:${row.products.length}`);

describe('product wall rows', () => {
  it('cuts today\'s wall into the lead and two rows of three', () => {
    const { lead, rows, leadSpans } = planWallRows(wallProducts);

    expect(wallProducts.length).toBe(7);
    expect(lead.slug).toBe('oasis-race-control');
    expect(rows.map((row) => [row.shape, row.products.map((product) => product.slug)])).toEqual([
      ['three', ['ctx-chat', 'parts-forecast', 'shelter-flow']],
      ['last', ['track-tuner', 'diaz-on-demand', 'diaz-martial-arts']],
    ]);
    // seven is odd, so in two columns the lead takes a row to itself
    expect(leadSpans).toBe(true);
  });

  it('makes up a count three does not divide with rows of four', () => {
    expect(shapes(8)).toEqual(['three:3', 'four:4']);
    expect(shapes(9)).toEqual(['four:4', 'four:4']);
    expect(shapes(10)).toEqual(['three:3', 'three:3', 'last:3']);
  });

  it('draws every product once, in order, and leaves no tile alone in a row', () => {
    for (let count = 3; count <= 14; count += 1) {
      const products = some(count);
      const { lead, rows, leadSpans } = planWallRows(products);

      expect([lead, ...rows.flatMap((row) => row.products)]).toEqual(products);
      rows.forEach((row) => {
        expect(row.products.length).toBeGreaterThanOrEqual(2);
        expect(row.products.length).toBeLessThanOrEqual(4);
      });
      // two columns: an odd number of tiles gives the lead a row to itself
      expect(leadSpans).toBe(count % 2 === 1);
    }
  });
});
