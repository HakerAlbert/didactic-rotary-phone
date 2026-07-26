import { BoardTile } from '../types';

type TileLike = Omit<BoardTile, 'typeId' | 'isCleared'> | BoardTile;

// Physical dimensions of rendered tiles in board percentage units.
export const TILE_PHYSICAL_WIDTH = 14.0;
export const TILE_PHYSICAL_HEIGHT = 22.0;

// Layout step between neighboring columns is ~15.0, keep a small epsilon.
export const SIDE_BLOCK_X_THRESHOLD = 15.1;

// Small epsilon to avoid float precision edge behavior.
export const EPS = 0.1;

/**
 * Master logic to check if a tile is playable (Free from covering and side blocks).
 * Matches the Mojang Mahjong Solitaire rules perfectly:
 * 1. Covered from above (strictly higher z layer, and overlapping horizontally and vertically).
 * 2. Blocked on both left and right sides on the same layer.
 * 
 * Grid spacing in layout percentages:
 * - Half-width step: 7.5% (Full tile logical width: 15.0%)
 * - Half-height step: 8.0% (Full tile logical height: 16.0%)
 */
export const isTileFree = (
  tile: TileLike,
  activeTiles: TileLike[]
): boolean => {
  const overlapsX = (a: TileLike, b: TileLike) => Math.abs(a.x - b.x) < (TILE_PHYSICAL_WIDTH - EPS);
  const overlapsY = (a: TileLike, b: TileLike) => Math.abs(a.y - b.y) < (TILE_PHYSICAL_HEIGHT - EPS);

  // Mahjong rule: a tile is blocked from top if any higher-layer tile overlaps it.
  const isCovered = activeTiles.some(b => 
    b.id !== tile.id &&
    b.z > tile.z &&
    overlapsX(b, tile) &&
    overlapsY(b, tile)
  );
  if (isCovered) return false;

  // Mahjong rule: side is blocked if neighbor is on same layer, close enough on X and overlapping on Y.
  const isBlockedOnLeft = activeTiles.some(b => 
    b.id !== tile.id &&
    b.z === tile.z &&
    b.x < tile.x &&
    (tile.x - b.x) < SIDE_BLOCK_X_THRESHOLD &&
    overlapsY(b, tile)
  );

  const isBlockedOnRight = activeTiles.some(b => 
    b.id !== tile.id &&
    b.z === tile.z &&
    b.x > tile.x &&
    (b.x - tile.x) < SIDE_BLOCK_X_THRESHOLD &&
    overlapsY(b, tile)
  );

  // Tile is playable when top is clear and at least one side is open.
  return !isBlockedOnLeft || !isBlockedOnRight;
};
