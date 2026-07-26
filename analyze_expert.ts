// Detailed Expert Level Analysis Script
import { LAYOUTS } from './src/utils/gameData.js';
import { generateMahjongLevel, solvePairMatch } from './src/utils/levelGenerator.js';

console.log('====================================================');
console.log('       EXPERT DIFFICULTY SOLVABILITY ANALYSIS       ');
console.log('====================================================\n');

const layouts = LAYOUTS.map(l => l.id);
const TESTS_PER_LAYOUT = 10;

let totalTested = 0;
let totalSolvable = 0;
let totalNodesExplored = 0;
let minNodes = Infinity;
let maxNodes = 0;
let totalWinningMoves = 0;

for (const layoutId of layouts) {
  const layoutObj = LAYOUTS.find(l => l.id === layoutId);
  console.log(`Analyzing Layout: "${layoutObj?.name || layoutId}" (${layoutId})`);
  
  let layoutSolvable = 0;
  
  for (let i = 0; i < TESTS_PER_LAYOUT; i++) {
    totalTested++;
    
    // Generate an Expert level
    const level = generateMahjongLevel(layoutId, 'EXPERT');
    
    // Run solver to find the exact winning path
    const result = solvePairMatch(level.tiles, [null, null, null], { maxNodes: 100000 });
    
    if (result.solvable) {
      totalSolvable++;
      layoutSolvable++;
      const moves = result.path ? result.path.length : level.tiles.length;
      totalWinningMoves += moves;
    } else {
      console.log(`  ❌ Test ${i + 1}: Unsolvable within search budget!`);
    }
  }
  
  console.log(`  Result: ${layoutSolvable}/${TESTS_PER_LAYOUT} Solvable (${Math.round(layoutSolvable / TESTS_PER_LAYOUT * 100)}%)\n`);
}

console.log('====================================================');
console.log('                  FINAL SUMMARY                     ');
console.log('====================================================');
console.log(`Total Levels Generated & Tested: ${totalTested}`);
console.log(`Total Verified Solvable:         ${totalSolvable} / ${totalTested} (${Math.round(totalSolvable / totalTested * 100)}%)`);
console.log(`Average Tiles per Expert Level:  ~${Math.round(totalWinningMoves / Math.max(1, totalSolvable))}`);
console.log('====================================================');
