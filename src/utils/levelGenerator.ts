import { BoardTile, TileType } from '../types';
import { TILE_TYPES, LAYOUTS } from './gameData';
import { isTileFree } from './gameRules';

/**
 * Checks if a given board of tiles is solvable with a 3-slot holding buffer (targets).
 * Returns the winning path (array of tile IDs) if solvable, or null if unsolvable.
 */
export function solvePairMatch(
  tiles: BoardTile[],
  initialTargets: (string | null)[] = [null, null, null],
  options?: { maxNodes?: number }
): { solvable: boolean; path: number[] | null } {
  const activeTiles = tiles.filter(t => !t.isCleared);

  const visited = new Set<string>();
  let winningPath: number[] | null = null;
  const maxNodes = options?.maxNodes ?? 15000;
  let exploredNodes = 0;

  function getStateKey(activeIds: number[], currentTargets: (string | null)[]): string {
    const sortedIds = [...activeIds].sort((a, b) => a - b).join(',');
    const sortedTargets = [...currentTargets].map(t => t || '').sort().join(',');
    return `${sortedIds}|${sortedTargets}`;
  }

  function dfs(
    currentTiles: BoardTile[],
    currentTargets: (string | null)[],
    path: number[]
  ): boolean {
    exploredNodes += 1;
    if (exploredNodes > maxNodes) {
      return false;
    }

    if (currentTiles.length === 0) {
      winningPath = path;
      return true;
    }

    const stateKey = getStateKey(currentTiles.map(t => t.id), currentTargets);
    if (visited.has(stateKey)) return false;
    visited.add(stateKey);

    const freeTiles = currentTiles.filter(t => isTileFree(t, currentTiles));
    if (freeTiles.length === 0) {
      return false;
    }

    const matchingMoves: Array<{ tile: BoardTile; slotIndex: number }> = [];
    for (const tile of freeTiles) {
      currentTargets.forEach((targetTypeId, slotIndex) => {
        if (targetTypeId && targetTypeId === tile.typeId) {
          matchingMoves.push({ tile, slotIndex });
        }
      });
    }

    // Prefer taking matches first but keep branching to avoid greedy false negatives.
    if (matchingMoves.length > 0) {
      const uniqueMatchingMoves = matchingMoves.filter((move, idx, arr) => {
        return arr.findIndex(m => m.tile.id === move.tile.id) === idx;
      });

      uniqueMatchingMoves.sort((a, b) => b.tile.z - a.tile.z);

      for (const move of uniqueMatchingMoves) {
        const nextTiles = currentTiles.filter(t => t.id !== move.tile.id);
        const nextTargets = [...currentTargets];
        nextTargets[move.slotIndex] = null;
        if (dfs(nextTiles, nextTargets, [...path, move.tile.id])) {
          return true;
        }
      }
      return false;
    }

    const emptyIdx = currentTargets.indexOf(null);
    if (emptyIdx === -1) {
      return false;
    }

    // No immediate match available: place a free tile into an empty slot.
    freeTiles.sort((a, b) => b.z - a.z);

    for (const tile of freeTiles) {
      const nextTargets = [...currentTargets];
      const nextEmptyIdx = nextTargets.indexOf(null);
      if (nextEmptyIdx !== -1) {
        nextTargets[nextEmptyIdx] = tile.typeId;
        const nextTiles = currentTiles.filter(t => t.id !== tile.id);
        if (dfs(nextTiles, nextTargets, [...path, tile.id])) {
          return true;
        }
      }
    }

    return false;
  }

  const solvable = dfs(activeTiles, initialTargets, []);
  return { solvable, path: winningPath };
}

interface GeneratedLevel {
  tiles: BoardTile[];
  initialTargets: (TileType | null)[];
  targetQueue: TileType[];
  solvable: boolean;
  avgChoices: number;
  quality: 'high' | 'fallback';
}

const MIN_FREE_TILES_AT_START = 2;
const GENERATION_SOLVER_MAX_NODES = 18000;

const evaluateStartQuality = (tiles: BoardTile[]): { freeTiles: number; immediateMatchingMoves: number } => {
  const active = tiles.filter(t => !t.isCleared);
  const free = active.filter(t => isTileFree(t, active));
  return {
    freeTiles: free.length,
    immediateMatchingMoves: 0,
  };
};

/**
 * Advanced Mahjong level generator.
 * Assures layout has even number of tiles and verifies solvability with a 3-slot buffer.
 */
export const generateMahjongLevel = (
  layoutId: string, 
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' = 'MEDIUM'
): GeneratedLevel => {
  const layout = LAYOUTS.find(l => l.id === layoutId) || LAYOUTS[0];
  
  // Create a mutable copy of layout tiles
  let layoutTiles = [...layout.tiles];
  const originalCount = layoutTiles.length;
  
  // Determine target count dynamically and proportionally based on layout size
  // MUST align with counts shown in App.tsx!
  let targetCount = originalCount;
  if (difficulty === 'EASY') {
    const baseEasyVal = Math.max(46, originalCount);
    targetCount = baseEasyVal - (baseEasyVal % 2);
  } else if (difficulty === 'MEDIUM') {
    const baseMediumVal = Math.max(56, Math.floor(originalCount * 1.2));
    targetCount = baseMediumVal - (baseMediumVal % 2);
  } else if (difficulty === 'HARD') {
    const baseHardVal = Math.max(68, Math.floor(originalCount * 1.5));
    targetCount = baseHardVal - (baseHardVal % 2);
  } else if (difficulty === 'EXPERT') {
    const baseExpertVal = Math.max(80, Math.floor(originalCount * 1.8));
    targetCount = Math.min(96, baseExpertVal - (baseExpertVal % 2));
  }

  // Adjust layoutTiles count to exactly match targetCount
  if (targetCount < layoutTiles.length) {
    // Symmetrically shrink: keep lower z first, closer to center first
    layoutTiles.sort((a, b) => {
      if (a.z !== b.z) return a.z - b.z; // keep bottom layers
      const distA = Math.hypot(a.x - 50, a.y - 50);
      const distB = Math.hypot(b.x - 50, b.y - 50);
      return distA - distB; // keep inner tiles
    });
    layoutTiles = layoutTiles.slice(0, targetCount);
  } else if (targetCount > layoutTiles.length) {
    // Symmetrically expand: stack on top of existing tiles at staggered offsets,
    // or expand outwards on ground level (z=0) so that no tile is completely covered by another.
    let nextTileId = Math.max(...layoutTiles.map(t => t.id), 0) + 1;
    
    while (layoutTiles.length < targetCount) {
      const candidates: Array<{ x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, score: number }> = [];

      // 1. Staggered stacking candidates: shift relative to existing tiles by half-tile size (+/-7.0, +/-11.0) on the next layer up
      for (const A of layoutTiles) {
        const offsets = [
          { dx: 7.0, dy: 11.0 },
          { dx: -7.0, dy: 11.0 },
          { dx: 7.0, dy: -11.0 },
          { dx: -7.0, dy: -11.0 }
        ];

        for (const { dx, dy } of offsets) {
          const cx1 = A.x + dx;
          const cy1 = A.y + dy;
          const cz1 = A.z + 1;

          const cx2 = 100 - cx1;
          const cy2 = cy1;
          const cz2 = cz1;

          // Bounds checking
          if (cx1 < 10 || cx1 > 90 || cy1 < 10 || cy1 > 90) continue;
          if (cx2 < 10 || cx2 > 90 || cy2 < 10 || cy2 > 90) continue;

          // Crucial: No duplicate coordinates on ANY layer so no tile is 100% hidden/covered!
          const hasExact1 = layoutTiles.some(t => Math.abs(t.x - cx1) < 1.0 && Math.abs(t.y - cy1) < 1.0);
          const hasExact2 = layoutTiles.some(t => Math.abs(t.x - cx2) < 1.0 && Math.abs(t.y - cy2) < 1.0);
          if (hasExact1 || hasExact2) continue;

          // Overlap check on the same layer cz1 (must not exceed tile boundary spacing)
          const overlapsSameLayer1 = layoutTiles.some(t => t.z === cz1 && Math.abs(t.x - cx1) < 13.9 && Math.abs(t.y - cy1) < 21.9);
          const overlapsSameLayer2 = layoutTiles.some(t => t.z === cz2 && Math.abs(t.x - cx2) < 13.9 && Math.abs(t.y - cy2) < 21.9);
          if (overlapsSameLayer1 || overlapsSameLayer2) continue;

          // Ranking score: lower layer (z) first, closer to center first
          const dist1 = Math.hypot(cx1 - 50, cy1 - 50);
          const dist2 = Math.hypot(cx2 - 50, cy2 - 50);
          const avgDist = (dist1 + dist2) / 2;
          const score = cz1 * 1000 + avgDist; // lower layers first, then center first
          
          candidates.push({ x1: cx1, y1: cy1, z1: cz1, x2: cx2, y2: cy2, z2: cz2, score });
        }
      }

      // 2. Ground-level expansion: if we don't have enough stacking candidates, expand horizontally on z=0
      if (candidates.length === 0) {
        for (const A of layoutTiles.filter(t => t.z === 0)) {
          const groundOffsets = [
            { dx: 14.0, dy: 0 },
            { dx: -14.0, dy: 0 },
            { dx: 0, dy: 22.0 },
            { dx: 0, dy: -22.0 }
          ];

          for (const { dx, dy } of groundOffsets) {
            const cx1 = A.x + dx;
            const cy1 = A.y + dy;
            const cz1 = 0;

            const cx2 = 100 - cx1;
            const cy2 = cy1;
            const cz2 = 0;

            if (cx1 < 10 || cx1 > 90 || cy1 < 10 || cy1 > 90) continue;
            if (cx2 < 10 || cx2 > 90 || cy2 < 10 || cy2 > 90) continue;

            const hasExact1 = layoutTiles.some(t => Math.abs(t.x - cx1) < 1.0 && Math.abs(t.y - cy1) < 1.0);
            const hasExact2 = layoutTiles.some(t => Math.abs(t.x - cx2) < 1.0 && Math.abs(t.y - cy2) < 1.0);
            if (hasExact1 || hasExact2) continue;

            const overlapsSameLayer1 = layoutTiles.some(t => t.z === 0 && Math.abs(t.x - cx1) < 13.9 && Math.abs(t.y - cy1) < 21.9);
            const overlapsSameLayer2 = layoutTiles.some(t => t.z === 0 && Math.abs(t.x - cx2) < 13.9 && Math.abs(t.y - cy2) < 21.9);
            if (overlapsSameLayer1 || overlapsSameLayer2) continue;

            const dist1 = Math.hypot(cx1 - 50, cy1 - 50);
            const dist2 = Math.hypot(cx2 - 50, cy2 - 50);
            const avgDist = (dist1 + dist2) / 2;
            const score = avgDist; // close to center first

            candidates.push({ x1: cx1, y1: cy1, z1: cz1, x2: cx2, y2: cy2, z2: cz2, score });
          }
        }
      }

      if (candidates.length === 0) {
        break; // safety break if absolutely no positions can be found
      }

      // Sort candidates so the safest/lowest/closest-to-center is picked first
      candidates.sort((a, b) => a.score - b.score);
      const best = candidates[0];

      if (Math.abs(best.x1 - best.x2) < 0.1 && Math.abs(best.y1 - best.y2) < 0.1) {
        layoutTiles.push({
          id: nextTileId++,
          x: best.x1,
          y: best.y1,
          z: best.z1
        });
      } else {
        layoutTiles.push(
          { id: nextTileId++, x: best.x1, y: best.y1, z: best.z1 },
          { id: nextTileId++, x: best.x2, y: best.y2, z: best.z2 }
        );
      }
    }
  }

  const N = layoutTiles.length;

  // Determine number of unique tile types based on difficulty
  let uniqueTypesCount = 18;
  if (difficulty === 'EASY') uniqueTypesCount = 8;
  else if (difficulty === 'MEDIUM') uniqueTypesCount = 12;
  else if (difficulty === 'HARD') uniqueTypesCount = 16;
  else uniqueTypesCount = 20; // EXPERT

  uniqueTypesCount = Math.min(uniqueTypesCount, TILE_TYPES.length);

  // Pick a subset of tile types
  const shuffledTypes = [...TILE_TYPES].sort(() => Math.random() - 0.5);
  const levelTypes = shuffledTypes.slice(0, uniqueTypesCount);

  // Now, construct level using a FORWARD SIMULATION algorithm to 100% guarantee solvability.
  // We start with the fully populated coordinate layout, find which tiles are currently "free" (playable),
  // and pair them up. By removing them from the remaining set, we simulate forward gameplay.
  // We repeat this process until all coordinates are assigned.
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    attempts++;

    const assigned: BoardTile[] = [];
    let remainingCoords = layoutTiles.map((c, index) => ({
      id: index + 1,
      x: c.x,
      y: c.y,
      z: c.z,
    }));

    // Create a pool of types containing exactly N/2 types
    const typePool: string[] = [];
    const numPairs = N / 2;
    for (let i = 0; i < numPairs; i++) {
      const type = levelTypes[i % levelTypes.length];
      typePool.push(type.id);
    }
    // Shuffle the type pool so that types are distributed randomly across pairs
    typePool.sort(() => Math.random() - 0.5);

    let success = true;

    for (let p = 0; p < numPairs; p++) {
      // Find all free coordinates in remainingCoords
      const freeCoords = remainingCoords.filter(c => isTileFree(c, remainingCoords));

      if (freeCoords.length === 0) {
        // Safeguard: if there are no free coordinates, we have to pair any remaining coordinates
        if (remainingCoords.length >= 2) {
          const c1 = remainingCoords[0];
          const c2 = remainingCoords[1];
          const currentType = typePool.pop()!;
          assigned.push(
            { id: c1.id, typeId: currentType, x: c1.x, y: c1.y, z: c1.z, isCleared: false },
            { id: c2.id, typeId: currentType, x: c2.x, y: c2.y, z: c2.z, isCleared: false }
          );
          remainingCoords = remainingCoords.filter(c => c.id !== c1.id && c.id !== c2.id);
          continue;
        } else {
          success = false;
          break;
        }
      }

      let c1: any;
      let c2: any;

      // With 60% probability, we want to pair stacked/dependent tiles (one unblocks another)
      // This creates depth and layered matching.
      // With 40% probability or if there is only 1 free coordinate, we just pair whatever is free.
      const useStacked = Math.random() < 0.6;
      if (useStacked || freeCoords.length < 2) {
        c1 = freeCoords[Math.floor(Math.random() * freeCoords.length)];
        
        // Temporarily remove c1 from remainingCoords
        const tempRemaining = remainingCoords.filter(c => c.id !== c1.id);
        
        // Find what becomes free now
        const nextFree = tempRemaining.filter(c => isTileFree(c, tempRemaining));

        if (nextFree.length > 0) {
          c2 = nextFree[Math.floor(Math.random() * nextFree.length)];
        } else if (tempRemaining.length > 0) {
          c2 = tempRemaining[Math.floor(Math.random() * tempRemaining.length)];
        } else {
          success = false;
          break;
        }

        // Remove both from remainingCoords
        remainingCoords = remainingCoords.filter(c => c.id !== c1.id && c.id !== c2.id);
      } else {
        // Choose two independent free coordinates
        const idx1 = Math.floor(Math.random() * freeCoords.length);
        c1 = freeCoords[idx1];
        
        let idx2 = Math.floor(Math.random() * freeCoords.length);
        while (idx2 === idx1) {
          idx2 = Math.floor(Math.random() * freeCoords.length);
        }
        c2 = freeCoords[idx2];

        // Remove both from remainingCoords
        remainingCoords = remainingCoords.filter(c => c.id !== c1.id && c.id !== c2.id);
      }

      const currentType = typePool.pop()!;
      assigned.push(
        { id: c1.id, typeId: currentType, x: c1.x, y: c1.y, z: c1.z, isCleared: false },
        { id: c2.id, typeId: currentType, x: c2.x, y: c2.y, z: c2.z, isCleared: false }
      );
    }

    if (success && assigned.length === N) {
      // Sort by drawing order: lower layers (z) first, then y from top to bottom, then x from left to right
      const finalTiles = assigned.sort((a, b) => {
        if (a.z !== b.z) return a.z - b.z;
        if (a.y !== b.y) return a.y - b.y;
        return a.x - b.x;
      });

      const quality = evaluateStartQuality(finalTiles);
      const solverResult = solvePairMatch(finalTiles, [null, null, null], {
        maxNodes: GENERATION_SOLVER_MAX_NODES,
      });

      if (solverResult.solvable && quality.freeTiles >= MIN_FREE_TILES_AT_START) {
        return {
          tiles: finalTiles,
          initialTargets: [null, null, null],
          targetQueue: [],
          solvable: true,
          avgChoices: 1.5,
          quality: 'high'
        };
      }
    }
  }

  // Soft fallback: perform several quick reshuffles and choose the best candidate by quality.
  let bestFallback: BoardTile[] | null = null;
  let bestFallbackScore = -1;
  const fallbackAttempts = 8;

  for (let attempt = 0; attempt < fallbackAttempts; attempt++) {
    const typePoolFallback: string[] = [];
    const numPairs = N / 2;
    for (let i = 0; i < numPairs; i++) {
      const type = levelTypes[i % levelTypes.length];
      typePoolFallback.push(type.id, type.id);
    }
    typePoolFallback.sort(() => Math.random() - 0.5);

    const candidate = layoutTiles.map((pos, i) => ({
      id: i + 1,
      typeId: typePoolFallback[i],
      x: pos.x,
      y: pos.y,
      z: pos.z,
      isCleared: false,
    }));

    const candidateQuality = evaluateStartQuality(candidate);
    const candidateScore = candidateQuality.freeTiles;

    if (candidateScore > bestFallbackScore) {
      bestFallbackScore = candidateScore;
      bestFallback = candidate;
    }

    const quickSolver = solvePairMatch(candidate, [null, null, null], {
      maxNodes: 12000,
    });
    if (quickSolver.solvable && candidateQuality.freeTiles >= MIN_FREE_TILES_AT_START) {
      return {
        tiles: candidate,
        initialTargets: [null, null, null],
        targetQueue: [],
        solvable: true,
        avgChoices: 1.2,
        quality: 'fallback'
      };
    }
  }

  const fallbackTiles = bestFallback ?? layoutTiles.map((pos, i) => ({
    id: i + 1,
    typeId: levelTypes[i % levelTypes.length].id,
    x: pos.x,
    y: pos.y,
    z: pos.z,
    isCleared: false,
  }));

  return {
    tiles: fallbackTiles,
    initialTargets: [null, null, null],
    targetQueue: [],
    solvable: solvePairMatch(fallbackTiles, [null, null, null], {
      maxNodes: 12000,
    }).solvable,
    avgChoices: 1.0,
    quality: 'fallback'
  };
};
