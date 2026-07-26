// Script to analyze solvability and search complexity for different gap values
import { LAYOUTS } from './src/utils/gameData.js';
import { isTileFree } from './src/utils/gameRules.js';
import { solvePairMatch } from './src/utils/levelGenerator.js';
import { TILE_TYPES } from './src/utils/gameData.js';

function buildRemovalOrder(layoutTiles, numPairs, buriedPairRatio = 0.0) {
  const coords = layoutTiles.map(c => ({
    id: c.id, x: c.x, y: c.y, z: c.z, isCleared: false,
  }));
  const removalOrder = [];
  while (coords.filter(t => !t.isCleared).length >= 2) {
    const active = coords.filter(t => !t.isCleared);
    const free = active.filter(t => isTileFree(t, active));
    if (free.length === 0) {
      if (active.length >= 2) {
        coords.find(c => c.id === active[0].id).isCleared = true;
        coords.find(c => c.id === active[1].id).isCleared = true;
        removalOrder.push([active[0].id, active[1].id]);
      } else {
        return null;
      }
      continue;
    }
    const useBuried = Math.random() < buriedPairRatio && free.length >= 1;
    if (useBuried) {
      const shuffledFree = [...free].sort(() => Math.random() - 0.5);
      const c1 = shuffledFree[0];
      coords.find(c => c.id === c1.id).isCleared = true;
      const newActive = coords.filter(t => !t.isCleared);
      const newFree = newActive.filter(t => isTileFree(t, newActive));
      const previouslyFreeIds = new Set(free.filter(f => f.id !== c1.id).map(f => f.id));
      const newlyFreed = newFree.filter(t => !previouslyFreeIds.has(t.id));
      if (newlyFreed.length > 0) {
        const c2 = newlyFreed[Math.floor(Math.random() * newlyFreed.length)];
        coords.find(c => c.id === c2.id).isCleared = true;
        removalOrder.push([c1.id, c2.id]);
      } else if (newFree.length > 0) {
        const c2 = newFree[Math.floor(Math.random() * newFree.length)];
        coords.find(c => c.id === c2.id).isCleared = true;
        removalOrder.push([c1.id, c2.id]);
      } else if (newActive.length > 0) {
        const c2 = newActive[0];
        coords.find(c => c.id === c2.id).isCleared = true;
        removalOrder.push([c1.id, c2.id]);
      } else {
        return null;
      }
    } else {
      if (free.length >= 2) {
        const shuffled = [...free].sort(() => Math.random() - 0.5);
        const c1 = shuffled[0];
        const c2 = shuffled[1];
        coords.find(c => c.id === c1.id).isCleared = true;
        coords.find(c => c.id === c2.id).isCleared = true;
        removalOrder.push([c1.id, c2.id]);
      } else {
        const c1 = free[0];
        coords.find(c => c.id === c1.id).isCleared = true;
        const newActive = coords.filter(t => !t.isCleared);
        const newFree = newActive.filter(t => isTileFree(t, newActive));
        if (newFree.length > 0) {
          const c2 = newFree[Math.floor(Math.random() * newFree.length)];
          coords.find(c => c.id === c2.id).isCleared = true;
          removalOrder.push([c1.id, c2.id]);
        } else if (newActive.length > 0) {
          const c2 = newActive[0];
          coords.find(c => c.id === c2.id).isCleared = true;
          removalOrder.push([c1.id, c2.id]);
        } else {
          return null;
        }
      }
    }
  }
  return removalOrder;
}

function assignTypesWithSeparation(removalOrder, levelTypes, gap) {
  const uniqueTypesCount = levelTypes.length;
  const tileTypeMap = new Map();
  const flat = [];
  for (const [id1, id2] of removalOrder) {
    flat.push(id1, id2);
  }
  const totalTiles = flat.length;
  const effectiveGap = Math.max(1, Math.min(gap, Math.floor(totalTiles / 2)));
  const typePool = [...levelTypes].sort(() => Math.random() - 0.5);
  const assigned = new Set();
  let typeIdx = 0;

  for (let i = 0; i < totalTiles; i++) {
    if (assigned.has(i)) continue;
    const partner = i + effectiveGap;
    if (partner < totalTiles && !assigned.has(partner)) {
      const type = typePool[typeIdx % uniqueTypesCount];
      typeIdx++;
      tileTypeMap.set(flat[i], type.id);
      tileTypeMap.set(flat[partner], type.id);
      assigned.add(i);
      assigned.add(partner);
    }
  }

  const unpaired = [];
  for (let i = 0; i < totalTiles; i++) {
    if (!assigned.has(i)) unpaired.push(i);
  }
  for (let i = 0; i + 1 < unpaired.length; i += 2) {
    const type = typePool[typeIdx % uniqueTypesCount];
    typeIdx++;
    tileTypeMap.set(flat[unpaired[i]], type.id);
    tileTypeMap.set(flat[unpaired[i + 1]], type.id);
  }
  if (unpaired.length % 2 !== 0) {
    tileTypeMap.set(flat[unpaired[unpaired.length - 1]], typePool[0].id);
  }
  return tileTypeMap;
}

const layout = LAYOUTS[0]; // pyramid
const N = layout.tiles.length;
const numPairs = N / 2;
const levelTypes = TILE_TYPES.slice(0, 24);

console.log(`Analyzing gaps for ${N} tiles layout...`);

for (const gap of [1, 2, 3, 4, 5, 6, 7]) {
  let solvableCount = 0;
  let total = 20;
  
  for (let i = 0; i < total; i++) {
    const removalOrder = buildRemovalOrder(layout.tiles, numPairs, 0.8);
    const tileTypeMap = assignTypesWithSeparation(removalOrder, levelTypes, gap);
    const tiles = layout.tiles.map(c => ({
      id: c.id,
      typeId: tileTypeMap.get(c.id) || levelTypes[0].id,
      x: c.x,
      y: c.y,
      z: c.z,
      isCleared: false,
    }));
    
    const result = solvePairMatch(tiles, [null, null, null], { maxNodes: 50000 });
    if (result.solvable) {
      solvableCount++;
    }
  }
  
  console.log(`Gap ${gap}: Solvability = ${Math.round(solvableCount / total * 100)}% (${solvableCount}/${total})`);
}
