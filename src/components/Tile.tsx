import React from 'react';
import { motion } from 'motion/react';
import { BoardTile, TileType } from '../types';
import { TileIcon } from './TileIcon';

interface TileProps {
  tile: BoardTile;
  type: TileType;
  isFree: boolean;
  isHinted: boolean;
  isSelectedTarget: boolean; // True if it matches one of the targets
  onSelect: (tile: BoardTile) => void;
}

export const Tile = React.memo<TileProps>(({
  tile,
  type,
  isFree,
  isHinted,
  onSelect,
}) => {
  const [imgError, setImgError] = React.useState(false);

  // Clean 3D Y shift for upper layers
  const zShiftY = -tile.z * 3.5;

  return (
    <div
      id={`tile-${tile.id}`}
      style={{
        left: `calc(${tile.x}% - 7.2%)`,
        top: `calc(${tile.y}% - 11.3% + ${zShiftY}px)`,
        width: '14.4%',
        height: '22.6%',
        zIndex: 20 + tile.z * 10,
        transform: 'translateZ(0)',
      }}
      className={`absolute select-none origin-center transition-transform duration-100 ${
        isFree ? 'cursor-pointer active:scale-95 hover:scale-105' : 'cursor-default pointer-events-none'
      }`}
      onClick={() => isFree && onSelect(tile)}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isFree) onSelect(tile);
      }}
    >
      {/* Clean Tile Container — PERFECTLY ALIGNED NO-OVERLAP GRID TILES */}
      <div 
        className={`relative w-full h-full rounded-lg flex items-center justify-center transition-all duration-150 ${
          isFree 
            ? isHinted 
              ? 'animate-pulse scale-105' 
              : 'hover:drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]'
            : ''
        }`}
      >
        {/* Custom Tile Image — 100% OPAQUE, subtle darkening for locked tiles */}
        {!imgError ? (
          <img 
            src={type.image} 
            alt={type.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-contain select-none pointer-events-none transition-all duration-150 opacity-100 ${
              isFree 
                ? 'brightness-100 contrast-100 drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]' 
                : 'brightness-[0.62] contrast-[0.92] drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]'
            }`}
          />
        ) : (
          /* Fallback Tile (If image fails to load) */
          <div className={`w-full h-full flex flex-col items-center justify-between p-1.5 text-center rounded-xl border border-amber-200/60 shadow-md select-none transition-all duration-150 opacity-100 ${
            isFree 
              ? 'bg-gradient-to-b from-[#fffbf0] to-[#f4e8cb] text-amber-950' 
              : 'bg-[#cfc6b3] text-stone-700 brightness-[0.65]'
          }`}>
            <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
              <TileIcon name={type.iconName} size={32} />
            </div>
            <div className={`w-full text-left opacity-80 ${type.color}`}>
              <TileIcon name={type.iconName} size={11} />
            </div>
            <div className={`text-2xl font-serif font-extrabold leading-none tracking-tight ${type.color}`}>
              {type.kanji}
            </div>
            <div className="text-[7px] text-stone-700 font-sans font-bold uppercase tracking-wider truncate w-full px-0.5">
              {type.name}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
