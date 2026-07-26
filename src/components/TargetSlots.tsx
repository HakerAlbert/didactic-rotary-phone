import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TileType } from '../types';

interface TargetSlotsProps {
  targets: (TileType | null)[];
  matchingSlots: { slotIndex: number; type: TileType }[];
  incomingSlotIndices: number[];
  activeAssignSlot: number | null;
  onSelectSlot: (index: number) => void;
  highlightedIndex: number | null;
  slotSize: { width: number; height: number };
}

export const TargetSlots = React.memo<TargetSlotsProps>(({
  targets,
  matchingSlots,
  onSelectSlot,
  slotSize,
}) => {
  return (
    <div className="w-full flex flex-col items-center mb-2 sm:mb-3 z-20">
      {/* Slots Row - Vertical slots with tiles shifted 5px right for pixel-perfect slot centering */}
      <div className="w-full max-w-[340px] sm:max-w-[360px] flex justify-center gap-[18px] sm:gap-[20px] px-2 relative">
        {targets.map((target, idx) => {
          const matchingItem = matchingSlots.find(m => m.slotIndex === idx);
          const hasTile = target !== null;
          
          const displayTile = hasTile ? target : (matchingItem ? matchingItem.type : null);
          const isMatching = !!matchingItem;

          return (
            <div
              key={idx}
              id={`target-slot-${idx}`}
              className="relative flex flex-col items-center justify-center cursor-pointer select-none rounded-md"
              onClick={() => onSelectSlot(idx)}
              style={{
                width: `${slotSize.width}px`,
                height: `${slotSize.height}px`,
              }}
              title={displayTile ? "Тапните для сброса" : "Пустой слот"}
            >
              {/* Slot background */}
              <div 
                className="absolute"
                style={{
                  backgroundImage: "url('./assets/slot.webp')",
                  backgroundSize: '100% 100%',
                  backgroundRepeat: 'no-repeat',
                  opacity: 0.85,
                  pointerEvents: 'none',
                  transition: 'opacity 0.3s ease',
                  width: `${slotSize.height * 1.3}px`,
                  height: `${slotSize.width * 3.2}px`,
                  transform: 'translate(-50%, -50%) rotate(90deg)',
                  left: '50%',
                  top: '50%',
                }}
              />

              {/* Target Tile Visual — Fast snappy 150ms fade out when matched! */}
              <AnimatePresence mode="wait">
                {displayTile ? (
                  <motion.div
                    key={displayTile.id}
                    className="relative w-full h-full p-0 flex items-center justify-center overflow-hidden z-10 translate-x-[5px]"
                    initial={{ opacity: 1, scale: 1 }}
                    animate={isMatching ? {
                      opacity: 0,
                      scale: 0.95,
                    } : { 
                      scale: 1,
                      opacity: 1,
                    }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.15,
                      ease: "easeOut"
                    }}
                  >
                    <img 
                      src={displayTile.image} 
                      alt={displayTile.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain select-none pointer-events-none drop-shadow-sm"
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
});
