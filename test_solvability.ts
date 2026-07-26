// Quick solvability test for generated levels
import { generateMahjongLevel, solvePairMatch } from './src/utils/levelGenerator.js';

const difficulties = ['EASY', 'MEDIUM', 'HARD', 'EXPERT'] as const;
const layouts = ['pyramid', 'cross', 'fortress', 'spiral'];
const TESTS_PER_COMBO = 5;

console.log('=== SOLVABILITY TEST ===\n');

for (const diff of difficulties) {
  let passed = 0;
  let total = 0;
  for (const layout of layouts) {
    for (let i = 0; i < TESTS_PER_COMBO; i++) {
      total++;
      const level = generateMahjongLevel(layout, diff);
      const result = solvePairMatch(level.tiles, [null, null, null], { maxNodes: 100000 });
      if (result.solvable) passed++;
      else console.log(`  FAIL: ${layout} ${diff} attempt ${i+1}`);
    }
  }
  console.log(`${diff}: ${passed}/${total} solvable (${Math.round(passed/total*100)}%)`);
}
