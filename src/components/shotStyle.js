/* How a tile frames its screenshot: `anchor` is the corner the crop holds on
   to, `trim` hides that much of the image's foot whatever shape the tile takes,
   and `fit: 'contain'` draws the whole image instead of cropping it. */
export function shotStyle(tile) {
  if (!tile?.anchor && !tile?.trim && !tile?.fit) return undefined;
  return {
    objectFit: tile.fit,
    objectPosition: tile.anchor,
    height: tile.trim ? `calc(100% + ${tile.trim})` : undefined,
  };
}
