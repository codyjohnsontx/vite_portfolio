/* How the product wall cuts its products into rows.

   One product sits beside the headline. The rest go three across, the row the
   wall was drawn with, and a count three does not divide is made up with rows
   of four, the width of the home page's product tiles: six are three and
   three, seven are three and four, eight are four and four. From three
   products up no row holds a single tile. */

const SHAPE_FOR = { 1: 'one', 2: 'two', 3: 'three', 4: 'four' };

function rowSizes(count) {
  if (count <= 0) return [];
  if (count <= 2) return [count];
  /* the one count threes and fours cannot make */
  if (count === 5) return [3, 2];
  const fours = count % 3;
  const threes = (count - fours * 4) / 3;
  return [...Array(threes).fill(3), ...Array(fours).fill(4)];
}

export function planWallRows(products) {
  const [lead, ...rest] = products;

  const rows = [];
  let at = 0;
  rowSizes(rest.length).forEach((size) => {
    rows.push({ shape: SHAPE_FOR[size], products: rest.slice(at, at + size) });
    at += size;
  });

  /* A second row of three closes the wall the way it was drawn, wide tile
     first. */
  const closing = rows[rows.length - 1];
  if (closing?.shape === 'three' && rows.length > 1 && rows[rows.length - 2].shape === 'three') {
    closing.shape = 'last';
  }

  return {
    lead,
    rows,
    /* Below the drawn layout the rows dissolve into two columns. An odd
       number of products would leave the last one beside a gap, so the lead
       tile takes a row to itself. */
    leadSpans: products.length % 2 === 1,
  };
}
