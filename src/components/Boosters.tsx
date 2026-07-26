import React from 'react';
import { motion } from 'motion/react';

interface BoostersProps {
  shuffles: number;
  swaps: number;
  hints: number;
  onShuffle: () => void;
  onActivateSwapMode: () => void;
  onHint: () => void;
  onReset: () => void;
  isSwapModeActive: boolean;
  movesAvailable: boolean;
  hasStarted: boolean;
  slotSize: { width: number; height: number };
}

export const Boosters: React.FC<BoostersProps> = ({
  shuffles,
  swaps,
  hints,
  onShuffle,
  onActivateSwapMode,
  onHint,
}) => {
  return (
    <div className="w-full flex justify-center items-center z-20">
      {/* Dynamic 3-Column Booster Layout cleanly centered without arbitrary translateX */}
      <div className="w-full max-w-[340px] grid grid-cols-3 justify-items-center items-center gap-1 sm:gap-2 px-2">
        
        {/* Shuffle Booster */}
        <div className="flex flex-col items-center justify-center">
          <motion.button
            whileHover={shuffles > 0 ? { scale: 1.1, y: -2 } : {}}
            whileTap={shuffles > 0 ? { scale: 0.92 } : {}}
            disabled={shuffles <= 0}
            onClick={onShuffle}
            className="w-[clamp(2.8rem,11vw,3.75rem)] h-[clamp(2.8rem,11vw,3.75rem)] relative flex items-center justify-center cursor-pointer p-0 bg-transparent border-0 outline-none active:translate-y-0.5"
            title="Перемешать плитки"
          >
            <img 
              src="./assets/icons/ic_shuffle.png" 
              alt="Микс" 
              className={`w-full h-full object-contain drop-shadow-md transition-transform ${shuffles <= 0 ? 'grayscale opacity-40' : ''}`}
            />

            {/* Count Badge */}
            <div className={`absolute top-0 right-0 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold border-2 shadow-md ${
              shuffles > 0 
                ? 'bg-[#c8392b] border-[#fbf6ee] text-white' 
                : 'bg-stone-500 border-stone-300 text-white'
            }`}>
              {shuffles}
            </div>
          </motion.button>
          <span className="text-[clamp(8px,2vw,10px)] font-sans font-extrabold text-[#5c4a3b] mt-0.5 uppercase tracking-wider">
            Микс
          </span>
        </div>

        {/* Swap Target Booster */}
        <div className="flex flex-col items-center justify-center">
          <motion.button
            whileHover={swaps > 0 ? { scale: 1.1, y: -2 } : {}}
            whileTap={swaps > 0 ? { scale: 0.92 } : {}}
            disabled={swaps <= 0}
            onClick={onActivateSwapMode}
            className="w-[clamp(2.8rem,11vw,3.75rem)] h-[clamp(2.8rem,11vw,3.75rem)] relative flex items-center justify-center cursor-pointer p-0 bg-transparent border-0 outline-none active:translate-y-0.5"
            title="Очистить последний слот"
          >
            <img 
              src="./assets/icons/ic_undo.png" 
              alt="Сброс" 
              className={`w-full h-full object-contain drop-shadow-md transition-transform ${swaps <= 0 ? 'grayscale opacity-40' : ''}`}
            />

            {/* Count Badge */}
            <div className={`absolute top-0 right-0 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold border-2 shadow-md ${
              swaps > 0 
                ? 'bg-[#c8392b] border-[#fbf6ee] text-white' 
                : 'bg-stone-500 border-stone-300 text-white'
            }`}>
              {swaps}
            </div>
          </motion.button>
          <span className="text-[clamp(8px,2vw,10px)] font-sans font-extrabold text-[#5c4a3b] mt-0.5 uppercase tracking-wider">
            Сброс
          </span>
        </div>

        {/* Hint Booster */}
        <div className="flex flex-col items-center justify-center">
          <motion.button
            whileHover={hints > 0 ? { scale: 1.1, y: -2 } : {}}
            whileTap={hints > 0 ? { scale: 0.92 } : {}}
            disabled={hints <= 0}
            onClick={onHint}
            className="w-[clamp(2.8rem,11vw,3.75rem)] h-[clamp(2.8rem,11vw,3.75rem)] relative flex items-center justify-center cursor-pointer p-0 bg-transparent border-0 outline-none active:translate-y-0.5"
            title="Подсказка"
          >
            <img 
              src="./assets/icons/ic_hint.png" 
              alt="Помощь" 
              className={`w-full h-full object-contain drop-shadow-md transition-transform ${hints <= 0 ? 'grayscale opacity-40' : ''}`}
            />

            {/* Count Badge */}
            <div className={`absolute top-0 right-0 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold border-2 shadow-md ${
              hints > 0 
                ? 'bg-[#c8392b] border-[#fbf6ee] text-white' 
                : 'bg-stone-500 border-stone-300 text-white'
            }`}>
              {hints}
            </div>
          </motion.button>
          <span className="text-[clamp(8px,2vw,10px)] font-sans font-extrabold text-[#5c4a3b] mt-0.5 uppercase tracking-wider">
            Помощь
          </span>
        </div>

      </div>
    </div>
  );
};
