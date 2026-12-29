/* How a tile frames its screenshot: `anchor` is the corner the crop holds on
   to, and `trim` hides that much of the image's foot whatever shape the tile
   takes. */
export function shotStyle(tile) {
  if (!tile?.anchor && !tile?.trim) return undefined;
  return {
    objectPosition: tile.anchor,
    height: tile.trim ? `calc(100% + ${tile.trim})` : undefined,
  };
}
