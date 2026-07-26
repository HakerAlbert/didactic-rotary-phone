import React, { useMemo } from 'react';
import { BoardTile } from '../types';
import { Tile } from './Tile';
import { TILE_TYPES } from '../utils/gameData';

interface GameBoardProps {
  tiles: BoardTile[];
  hintedTileId: number | null;
  targetTypeIds: string[];
  onTileSelect: (tile: BoardTile) => void;
  isTileFree: (tile: BoardTile, activeTiles: BoardTile[]) => boolean;
}

export const GameBoard = React.memo<GameBoardProps>(({
  tiles,
  hintedTileId,
  targetTypeIds,
  onTileSelect,
  isTileFree,
}) => {
  // Memoize active tiles and sort only when tiles array changes
  const activeTiles = useMemo(() => {
    return tiles
      .filter((t) => !t.isCleared)
      .sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
  }, [tiles]);

  return (
    <div className="w-full max-w-[540px] aspect-[1.1] relative mx-auto flex items-center justify-center">
      {/* Playfield Area */}
      <div className="relative w-full h-full">
        {/* Direct, ultra-fast render of active tiles without AnimatePresence diffing loop */}
        {activeTiles.map((tile) => {
          const type = TILE_TYPES.find((t) => t.id === tile.typeId) || TILE_TYPES[0];
          const isFree = isTileFree(tile, activeTiles);
          const isHinted = hintedTileId === tile.id;
          const isSelectedTarget = targetTypeIds.includes(tile.typeId);

          return (
            <Tile
              key={tile.id}
              tile={tile}
              type={type}
              isFree={isFree}
              isHinted={isHinted}
              isSelectedTarget={isSelectedTarget}
              onSelect={onTileSelect}
            />
          );
        })}

        {/* Empty State Screen */}
        {activeTiles.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-stone-900/10 backdrop-blur-[2px] rounded-2xl">
            <h3 className="text-lg font-serif font-bold text-amber-900">Поле полностью очищено!</h3>
            <p className="text-xs text-stone-600 max-w-[200px] mt-1">Идеальная гармония. Вы победили в этом раунде!</p>
          </div>
        )}
      </div>
    </div>
  );
});
