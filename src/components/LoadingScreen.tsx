import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

// All game UI assets and 40 Mahjong tile images preloaded for Yandex Games compliance
const TILE_PRELOADS = Array.from({ length: 40 }, (_, i) => {
  const indexStr = String(i + 1).padStart(3, '0');
  return `./assets/tiles/tile_${indexStr}.png`;
});

const PRELOAD_IMAGES = [
  './assets/fon.png',
  './assets/emblem.webp',
  './assets/slot.webp',
  './assets/ui_frame.webp',
  './assets/ad_badge.png',
  './assets/windows/window_bg.webp',
  './assets/windows/btn_long.webp',
  './assets/icons/ic_emblem.png',
  './assets/icons/ic_home.png',
  './assets/icons/ic_sound.png',
  './assets/icons/ic_leaderboard.png',
  './assets/icons/ic_music.png',
  './assets/icons/ic_shuffle.png',
  './assets/icons/ic_hint.png',
  './assets/icons/ic_victory.png',
  './assets/icons/ic_defeat.png',
  './assets/icons/ic_easy.png',
  './assets/icons/ic_ad.png',
  './assets/icons/ic_hard.png',
  './assets/icons/ic_undo.png',
  './assets/icons/ic_medium.png',
  './assets/icons/ic_expert.png',
  ...TILE_PRELOADS,
];

interface LoadingScreenProps {
  onLoaded: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onLoaded }) => {
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let loadedCount = 0;
    const total = PRELOAD_IMAGES.length;

    const promises = PRELOAD_IMAGES.map((src) => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          loadedCount++;
          setProgress(Math.round((loadedCount / total) * 100));
          resolve();
        };
        img.onerror = () => {
          loadedCount++;
          setProgress(Math.round((loadedCount / total) * 100));
          resolve(); // Don't block on missing images
        };
        img.src = src;
      });
    });

    Promise.all(promises).then(() => {
      // Small delay for smooth transition
      setTimeout(() => {
        setLoaded(true);
        setTimeout(() => onLoaded(), 600);
      }, 300);
    });
  }, [onLoaded]);

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at center, #2a1a0e 0%, #0f0905 70%, #000000 100%)',
      }}
      animate={loaded ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Floating sakura petals background */}
      {Array.from({ length: 12 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 6 + Math.random() * 8,
            height: 6 + Math.random() * 8,
            background: `rgba(${200 + Math.random() * 55}, ${140 + Math.random() * 60}, ${160 + Math.random() * 40}, ${0.15 + Math.random() * 0.2})`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            filter: 'blur(1px)',
          }}
          animate={{
            y: [0, -30 - Math.random() * 50, 0],
            x: [0, Math.random() * 40 - 20, 0],
            opacity: [0.1, 0.35, 0.1],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 3,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Emblem */}
      <motion.img
        src="./assets/emblem.webp"
        alt="Маджонг"
        className="w-28 h-28 sm:w-32 sm:h-32 object-contain drop-shadow-[0_0_30px_rgba(200,130,80,0.4)] mb-6"
        animate={{
          scale: [1, 1.05, 1],
          filter: [
            'drop-shadow(0 0 20px rgba(200,130,80,0.3))',
            'drop-shadow(0 0 35px rgba(200,130,80,0.6))',
            'drop-shadow(0 0 20px rgba(200,130,80,0.3))',
          ],
        }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Title */}
      <motion.h1
        className="text-2xl sm:text-3xl font-serif font-extrabold tracking-wide mb-1"
        style={{
          background: 'linear-gradient(180deg, #f5deb3 0%, #c8a060 50%, #8b6914 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          textShadow: 'none',
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        Маджонг Пасьянс
      </motion.h1>

      <motion.p
        className="text-xs sm:text-sm font-serif tracking-[0.3em] uppercase mb-8"
        style={{ color: '#c8392b' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.8 }}
        transition={{ delay: 0.5 }}
      >
        Дзен Сакура
      </motion.p>

      {/* Progress bar container */}
      <div className="w-56 sm:w-64 relative">
        {/* Bar background */}
        <div
          className="w-full h-2.5 rounded-full overflow-hidden"
          style={{
            background: 'rgba(200,160,100,0.12)',
            border: '1px solid rgba(200,160,100,0.2)',
          }}
        >
          {/* Animated fill */}
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #c8392b 0%, #e8634a 50%, #c8392b 100%)',
              boxShadow: '0 0 12px rgba(200,57,43,0.5)',
            }}
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
        </div>

        {/* Progress text */}
        <motion.p
          className="text-center text-[11px] mt-3 font-sans tracking-wider"
          style={{ color: 'rgba(200,160,100,0.6)' }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {progress < 100 ? `Загрузка... ${progress}%` : 'Готово!'}
        </motion.p>
      </div>
    </motion.div>
  );
};
