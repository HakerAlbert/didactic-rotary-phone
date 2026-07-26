import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  BookOpen, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  ChevronRight, 
  Award, 
  HelpCircle,
  Home,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

import { BoardTile, TileType, GameStatus, GameStats, FlyingTile } from './types';
import { TILE_TYPES, LAYOUTS } from './utils/gameData';
import { generateMahjongLevel, solvePairMatch } from './utils/levelGenerator';
import { audio } from './utils/audio';
import { isTileFree } from './utils/gameRules';
import { SakuraRain } from './components/SakuraRain';
import { TargetSlots } from './components/TargetSlots';
import { GameBoard } from './components/GameBoard';
import { Boosters } from './components/Boosters';
import { TileIcon } from './components/TileIcon';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Game Routing & Configuration State
  const [status, setStatus] = useState<GameStatus>('MENU');
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>('pyramid');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT'>('MEDIUM');
  const [showDifficultyModal, setShowDifficultyModal] = useState<boolean>(false);
  const [modalLayoutId, setModalLayoutId] = useState<string | null>(null);
  
  // Game Play Board State
  const [tiles, setTiles] = useState<BoardTile[]>([]);
  const [targets, setTargets] = useState<(TileType | null)[]>([null, null, null]);
  const [targetQueue, setTargetQueue] = useState<TileType[]>([]);
  const [flyingTiles, setFlyingTiles] = useState<FlyingTile[]>([]);
  const [matchingSlots, setMatchingSlots] = useState<{ slotIndex: number; type: TileType }[]>([]);
  const [dustParticles, setDustParticles] = useState<{ id: string; x: number; y: number; dx: number; dy: number; size: number }[]>([]);

  // Sizing slots dynamically based on actual game tiles
  const [slotSize, setSlotSize] = useState<{ width: number; height: number }>({ width: 60, height: 86 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      // Find the game board element
      const boardEl = container.querySelector('.aspect-\\[1\\.1\\]');
      if (boardEl) {
        const rect = boardEl.getBoundingClientRect();
        const W = rect.width;
        const tileW = W * 0.14;
        const tileH = W * 0.22; // Matches 14:22 tile ratio exactly!
        setSlotSize({ width: tileW, height: tileH });
      } else {
        const width = Math.min(container.getBoundingClientRect().width || window.innerWidth, 450);
        const tileW = width * 0.14;
        const tileH = width * 0.22; // Matches 14:22 tile ratio exactly!
        setSlotSize({ width: tileW, height: tileH });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [status]);

  // Spawns 20-25 tiny sand/stone white dust particles drifting outwards
  const spawnDustParticles = (centerX: number, centerY: number) => {
    const newParticles = Array.from({ length: 24 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.0 + Math.random() * 3.5;
      return {
        id: Math.random().toString() + '-' + i,
        x: centerX + (Math.random() * 12 - 6), // slightly spread the source
        y: centerY + (Math.random() * 12 - 6),
        dx: Math.cos(angle) * speed * 18,
        dy: Math.sin(angle) * speed * 18 - (Math.random() * 10 + 4), // upwards drift
        size: 1.0 + Math.random() * 2.8,
      };
    });

    setDustParticles(prev => [...prev, ...newParticles]);

    // Cleanup particles
    setTimeout(() => {
      const ids = newParticles.map(p => p.id);
      setDustParticles(prev => prev.filter(p => !ids.includes(p.id)));
    }, 750);
  };

  
  // Game Interactive Controls State
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [hintedTileId, setHintedTileId] = useState<number | null>(null);
  
  // Stats counters
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    tilesCleared: 0,
    totalTiles: 0,
    shufflesRemaining: 3,
    swapsRemaining: 3,
    hintsRemaining: 3,
    movesMade: 0,
  });

  // State to check if moves are available
  const [movesAvailable, setMovesAvailable] = useState<boolean>(true);

  // Background audio ambient chiming timer
  useEffect(() => {
    const interval = setInterval(() => {
      if (status === 'PLAYING' && !isMuted && Math.random() < 0.4) {
        audio.playAmbientChime();
      }
    }, 12000); // Occasionally plucks a gentle high chime
    return () => clearInterval(interval);
  }, [status, isMuted]);



  // Re-evaluate if there are valid moves left
  const checkMovesAvailability = (currentTiles: BoardTile[], currentTargets: (TileType | null)[]) => {
    const active = currentTiles.filter(t => !t.isCleared);
    if (active.length === 0) return true; // Victory state

    const freeTiles = active.filter(tile => isTileFree(tile, active));
    if (freeTiles.length === 0) {
      return false;
    }

    // If there is an empty slot, any free tile can be played into the buffer.
    const hasEmptySlot = currentTargets.some(t => t === null);
    if (hasEmptySlot) {
      return true;
    }

    // If all slots are full, we can play only matching free tiles.
    const matchExists = freeTiles.some(tile => {
      return currentTargets.some(t => {
        if (!t) return false;
        return t.id === tile.typeId;
      });
    });

    return matchExists;
  };

  // Set up a fresh level
  const startLevel = (layoutId: string, difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' = 'MEDIUM') => {
    audio.playTileTap();
    
    const levelData = generateMahjongLevel(layoutId, difficulty);

    setTiles(levelData.tiles);
    setTargets(levelData.initialTargets);
    setTargetQueue(levelData.targetQueue);
    setHintedTileId(null);
    setSelectedDifficulty(difficulty);
    
    setStats({
      score: 0,
      tilesCleared: 0,
      totalTiles: levelData.tiles.length,
      shufflesRemaining: 3,
      swapsRemaining: 3,
      hintsRemaining: 3,
      movesMade: 0,
    });

    // With empty targets at start, moves are always available initially if we have tiles
    setMovesAvailable(levelData.tiles.length > 0);
    setSelectedLayoutId(layoutId);
    setStatus('PLAYING');
    setShowDifficultyModal(false);
    setModalLayoutId(null);
  };

  // Flying animations from board to slots (snappy 450ms flight)
  const animateTileToSlot = (tileId: number, typeId: string, slotIndex: number) => {
    const containerEl = containerRef.current;
    const tileEl = document.getElementById(`tile-${tileId}`);
    const slotEl = document.getElementById(`target-slot-${slotIndex}`);
    
    if (containerEl && tileEl && slotEl) {
      const containerRect = containerEl.getBoundingClientRect();
      const tileRect = tileEl.getBoundingClientRect();
      const slotRect = slotEl.getBoundingClientRect();
      
      const startX = tileRect.left - containerRect.left;
      const startY = tileRect.top - containerRect.top;
      const endX = slotRect.left - containerRect.left;
      const endY = slotRect.top - containerRect.top;

      const clickCenterX = startX + tileRect.width / 2;
      const clickCenterY = startY + tileRect.height / 2;
      
      // 1. Spawn click white dust particles immediately
      spawnDustParticles(clickCenterX, clickCenterY);

      const newFly: FlyingTile = {
        id: Math.random().toString(),
        typeId,
        startX,
        startY,
        endX,
        endY,
        width: tileRect.width,
        height: tileRect.height,
        endWidth: slotRect.width,
        endHeight: slotRect.height,
        slotIndex,
      };
      
      setFlyingTiles(prev => [...prev, newFly]);
      
      // 2. Spawn landing dust particles when tile arrives
      setTimeout(() => {
        const landingCenterX = endX + slotRect.width / 2;
        const landingCenterY = endY + slotRect.height / 2;
        spawnDustParticles(landingCenterX, landingCenterY);
      }, 450);

      // Auto-remove flying tile element after the transition completes
      setTimeout(() => {
        setFlyingTiles(prev => prev.filter(f => f.id !== newFly.id));
      }, 450);
    }
  };

  const handleSelectSlot = (idx: number) => {
    if (status !== 'PLAYING') return;
    
    // If slot is filled, we can use a swap booster to empty it
    if (targets[idx] !== null) {
      if (stats.swapsRemaining > 0) {
        audio.playBooster();
        const nextTargets = [...targets];
        nextTargets[idx] = null;
        setTargets(nextTargets);
        
        setStats(prev => ({
          ...prev,
          swapsRemaining: prev.swapsRemaining - 1
        }));
        
        const hasMoves = checkMovesAvailability(tiles, nextTargets);
        setMovesAvailable(hasMoves);
      } else {
        audio.playTempleBell();
      }
    }
  };

  // Handle tile selection/matching
  const handleTileSelect = (selectedTile: BoardTile) => {
    if (status !== 'PLAYING') return;
    if (flyingTiles.length > 0) return; // Block clicks while a flight is active to prevent glitches

    const active = tiles.filter(t => !t.isCleared);

    // Ensure the tile is free to click
    if (!isTileFree(selectedTile, active)) {
      audio.playTileTap(); // play subtle knock warning
      return;
    }

    // Play tile tap immediately for instant click audio response
    audio.playTileTap();

    const type = TILE_TYPES.find(t => t.id === selectedTile.typeId);
    if (!type) return;

    // 1. Check if the selected tile matches one of the active targets in the slots
    const targetIdx = targets.findIndex(t => t && t.id === selectedTile.typeId);

    if (targetIdx !== -1) {
      // MATCH! Wait for the flight to arrive before clearing the slot and triggering the matching animation.
      const matchedType = targets[targetIdx];

      const updatedTiles = tiles.map(t => 
        t.id === selectedTile.id ? { ...t, isCleared: true } : t
      );
      setTiles(updatedTiles);

      const remainingActive = updatedTiles.filter(t => !t.isCleared);
      const clearedCount = stats.tilesCleared + 1;
      const points = 150 + (selectedTile.z * 50);

      // Fly to the matching slot immediately
      animateTileToSlot(selectedTile.id, selectedTile.typeId, targetIdx);
      setHintedTileId(null);

      // Delay state commitment and matching animation until flight lands exactly (450ms)
      setTimeout(() => {
        audio.playTileClear(clearedCount);

        // Put in matchingSlots so it flashes/bursts on landing!
        if (matchedType) {
          setMatchingSlots(prev => [...prev, { slotIndex: targetIdx, type: matchedType }]);
          setTimeout(() => {
            setMatchingSlots(prev => prev.filter(m => m.slotIndex !== targetIdx));
          }, 450);
        }

        // Now clear the target slot dynamically
        setTargets(prevTargets => {
          const nextTargets = [...prevTargets];
          nextTargets[targetIdx] = null;
          
          // Check moves availability post-merge
          const hasMoves = checkMovesAvailability(updatedTiles, nextTargets);
          setMovesAvailable(hasMoves);

          if (!hasMoves && remainingActive.length > 0) {
            setTimeout(() => {
              audio.playTempleBell();
              setStatus('DEFEAT');
            }, 750);
          }

          return nextTargets;
        });

        if (remainingActive.length === 0) {
          setTimeout(() => {
            audio.playVictoryFanfare();
            setStatus('VICTORY');
          }, 450);
        }
      }, 450);

      const updatedStats = {
        ...stats,
        tilesCleared: clearedCount,
        score: stats.score + points,
        movesMade: stats.movesMade + 1,
      };
      setStats(updatedStats);
    } else {
      // 2. NO MATCH, try to place in first empty slot
      const emptyIdx = targets.findIndex(t => t === null);
      if (emptyIdx !== -1) {
        const updatedTiles = tiles.map(t => 
          t.id === selectedTile.id ? { ...t, isCleared: true } : t
        );
        setTiles(updatedTiles);

        const remainingActive = updatedTiles.filter(t => !t.isCleared);
        const clearedCount = stats.tilesCleared + 1;

        // Fly to the empty slot
        animateTileToSlot(selectedTile.id, selectedTile.typeId, emptyIdx);
        setHintedTileId(null);

        // ======================================================================
        // [ПОДСТРОЙКА АНИМАЦИИ / ANIMATION TWEAK]
        // Измените время задержки (сейчас 450мс), чтобы оно совпадало с длительностью
        // анимации полета плитки `transition={{ duration: 0.45 }}` внизу файла.
        // ======================================================================
        const FLIGHT_DURATION_MS = 450; 

        setTimeout(() => {
          setTargets(prevTargets => {
            const nextTargets = [...prevTargets];
            nextTargets[emptyIdx] = type;

            // Check moves availability post-placement
            const hasMoves = checkMovesAvailability(updatedTiles, nextTargets);
            setMovesAvailable(hasMoves);

            if (!hasMoves && remainingActive.length > 0) {
              setTimeout(() => {
                audio.playTempleBell();
                setStatus('DEFEAT');
              }, 750);
            }

            return nextTargets;
          });

          if (remainingActive.length === 0) {
            setTimeout(() => {
              audio.playVictoryFanfare();
              setStatus('VICTORY');
            }, 450);
          }
        }, FLIGHT_DURATION_MS);

        const updatedStats = {
          ...stats,
          tilesCleared: clearedCount,
          movesMade: stats.movesMade + 1,
        };
        setStats(updatedStats);
      } else {
        // 3. NO SPACE, all slots are full and no match! Blocked.
        audio.playTempleBell();
      }
    }
  };

  // Booster: Replace a target slot with a random free tile currently on the board
  const handleSwapBoosterClick = () => {
    if (stats.swapsRemaining <= 0 || status !== 'PLAYING') return;
    
    const active = tiles.filter(t => !t.isCleared);
    const freeTiles = active.filter(t => isTileFree(t, active));

    if (freeTiles.length > 0) {
      audio.playBooster();
      const randomTile = freeTiles[Math.floor(Math.random() * freeTiles.length)];
      const type = TILE_TYPES.find(t => t.id === randomTile.typeId);

      if (type) {
        const nextTargets = [...targets];
        // Replace first target slot with the type of a free tile
        nextTargets[0] = type;
        setTargets(nextTargets);

        setStats(prev => ({
          ...prev,
          swapsRemaining: prev.swapsRemaining - 1
        }));

        const hasMoves = checkMovesAvailability(tiles, nextTargets);
        setMovesAvailable(hasMoves);
        setHintedTileId(null);
      }
    } else {
      audio.playTempleBell();
    }
  };

  // Booster: Shuffle Board (with solvability check!)
  const handleShuffle = () => {
    if (stats.shufflesRemaining <= 0 || status !== 'PLAYING') return;
    audio.playBooster();

    const active = tiles.filter(t => !t.isCleared);
    const cleared = tiles.filter(t => t.isCleared);

    // Extract all type IDs from remaining active tiles
    const activeTypeIds = active.map(t => t.typeId);
    
    let finalTiles = tiles;
    let success = false;
    let attempts = 0;

    // Format current targets for solver (using ids or nulls)
    const formattedTargets = targets.map(t => t ? t.id : null);

    while (!success && attempts < 100) {
      attempts++;
      const shuffledTypeIds = [...activeTypeIds].sort(() => Math.random() - 0.5);
      const updatedActive = active.map((tile, idx) => ({
        ...tile,
        typeId: shuffledTypeIds[idx]
      }));
      const testTiles = [...cleared, ...updatedActive].sort((a, b) => a.id - b.id);
      
      const solverResult = solvePairMatch(testTiles, formattedTargets);
      if (solverResult.solvable) {
        finalTiles = testTiles;
        success = true;
        break;
      }
    }

    if (!success) {
      // Fallback to random shuffle if solver can't find one
      const shuffledTypeIds = [...activeTypeIds].sort(() => Math.random() - 0.5);
      const updatedActive = active.map((tile, idx) => ({
        ...tile,
        typeId: shuffledTypeIds[idx]
      }));
      finalTiles = [...cleared, ...updatedActive].sort((a, b) => a.id - b.id);
    }

    setTiles(finalTiles);
    setHintedTileId(null);
    
    const hasMoves = checkMovesAvailability(finalTiles, targets);
    setMovesAvailable(hasMoves);

    setStats(prev => ({
      ...prev,
      shufflesRemaining: prev.shufflesRemaining - 1
    }));
  };

  // Booster: Find and Highlight a Match
  const handleHint = () => {
    if (stats.hintsRemaining <= 0 || status !== 'PLAYING') return;
    audio.playBooster();

    const active = tiles.filter(t => !t.isCleared);
    const formattedTargets = targets.map(t => t ? t.id : null);

    // Run solver to find the next optimal winning move from current state!
    const solverResult = solvePairMatch(tiles, formattedTargets);
    
    let match: BoardTile | undefined = undefined;

    if (solverResult.solvable && solverResult.path && solverResult.path.length > 0) {
      const firstTileId = solverResult.path[0];
      match = active.find(t => t.id === firstTileId);
    }

    // Fallback 1: find any free tile that matches one of the targets in slots
    if (!match) {
      const targetIds = targets.filter((t): t is TileType => t !== null).map(t => t.id);
      match = active.find(tile => {
        const isFree = isTileFree(tile, active);
        const isMatch = targetIds.includes(tile.typeId);
        return isFree && isMatch;
      });
    }

    // Fallback 2: just highlight any free tile on the board
    if (!match) {
      match = active.find(tile => isTileFree(tile, active));
    }

    if (match) {
      setHintedTileId(match.id);
      
      setTimeout(() => {
        setHintedTileId(null);
      }, 3000);

      setStats(prev => ({
        ...prev,
        hintsRemaining: prev.hintsRemaining - 1
      }));
    } else {
      audio.playTempleBell();
    }
  };

  const handleMuteToggle = () => {
    const nextState = audio.toggleMute();
    setIsMuted(nextState);
  };

  // Calculate layout tile counts for the difficulty selection modal
  const modalLayout = LAYOUTS.find(l => l.id === modalLayoutId);
  const baseCount = modalLayout ? modalLayout.tiles.length : 0;
  
  const baseEasyVal = Math.max(46, baseCount);
  const easyCount = baseEasyVal - (baseEasyVal % 2);
  
  const baseMediumVal = Math.max(56, Math.floor(baseCount * 1.2));
  const mediumCount = baseMediumVal - (baseMediumVal % 2);
  
  const baseHardVal = Math.max(68, Math.floor(baseCount * 1.5));
  const hardCount = baseHardVal - (baseHardVal % 2);
  
  const baseExpertVal = Math.max(80, Math.floor(baseCount * 1.8));
  const expertCount = Math.min(96, baseExpertVal - (baseExpertVal % 2));

  return (
    <div id="app-root" className="min-h-screen bg-japanese-garden flex items-center justify-center p-0 md:p-4 relative overflow-hidden font-sans select-none">
      
      {/* Centered Beautiful Game Container */}
      <div ref={containerRef} className="relative w-full max-w-[480px] h-[100dvh] md:h-[95vh] md:max-h-[820px] flex flex-col justify-between pt-0 pb-0.5 px-4 md:pt-2 md:pb-1 md:px-5 relative z-20 mx-auto">

        
        {/* Soft sunlight reflection overlay across the screen */}
        <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-gradient-to-br from-white/10 via-transparent to-transparent rotate-12 pointer-events-none z-30" />

        {/* Falling Sakura Petals & Sun Rays Canvas Animation */}
        <SakuraRain />

        {/* ======================================================= */}
        {/* SCREEN 1: MAIN MENU                                     */}
        {/* ======================================================= */}
        <AnimatePresence>
          {status === 'MENU' && (
            <motion.div 
              key="menu-screen"
              className="absolute inset-0 z-30 flex flex-col items-center justify-between p-7 bg-stone-950/85 backdrop-blur-[3px] md:rounded-3xl overflow-y-auto relative"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Floating Mute Button in Main Menu */}
              <button 
                onClick={handleMuteToggle}
                className="absolute top-4 right-4 w-9 h-9 rounded-lg border border-[#eedca5]/40 bg-stone-950/40 text-[#eedca5] flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-md z-40"
                title={isMuted ? "Включить звук" : "Выключить звук"}
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              {/* Header Title with Traditional Calligraphy feel */}
              <div className="w-full text-center mt-6">
                <span className="text-[11px] font-sans tracking-[0.3em] text-[#eedca5]/65 font-bold uppercase block mb-1">
                  ДЗЕН КАРТИНЫ
                </span>
                <h1 className="text-3xl font-serif font-extrabold text-[#eedca5] tracking-wide drop-shadow-md flex flex-col gap-0.5">
                  <span>Сакура</span>
                  <span className="text-xs font-sans tracking-[0.2em] text-[#eedca5]/80 font-medium">MAHJONG SOLITAIRE</span>
                </h1>
                <div className="w-24 h-[1.5px] bg-gradient-to-r from-transparent via-[#eedca5]/60 to-transparent mx-auto mt-3" />
              </div>

              {/* Layout Catalog Selection */}
              <div className="w-full flex-1 flex flex-col justify-center gap-2.5 py-3 max-w-sm">
                <p className="text-[10px] font-sans font-bold text-[#eedca5]/70 uppercase tracking-[0.25em] text-center mb-1.5">
                  Выберите планировку
                </p>

                <div className="grid grid-cols-2 gap-2.5 w-full">
                  {LAYOUTS.map((layout) => {
                    const tilesCount = layout.tiles.length;
                    return (
                      <motion.div
                        key={layout.id}
                        whileHover={{ scale: 1.02, backgroundColor: 'rgba(238, 220, 165, 0.08)' }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          audio.playTileTap();
                          setModalLayoutId(layout.id);
                          setShowDifficultyModal(true);
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all duration-300 shadow-sm
                          ${selectedLayoutId === layout.id 
                            ? 'bg-[#eedca5]/12 border-2 border-[#eedca5] text-white shadow-md' 
                            : 'bg-stone-900/50 hover:bg-stone-900/80 border-stone-800 text-stone-200'
                          }
                        `}
                      >
                        <div className="text-left flex flex-col justify-center">
                          <span className="text-[11px] font-serif font-extrabold text-[#eedca5] tracking-wide leading-tight">
                            {layout.name}
                          </span>
                          <span className="text-[8px] font-sans font-bold text-stone-400 mt-0.5 uppercase tracking-wider">
                            База: {tilesCount} плит
                          </span>
                        </div>
                        <div className="shrink-0 pl-1">
                          <ChevronRight size={12} className="text-[#eedca5]/60" />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Footnote version label */}
              <div className="w-full text-center mt-auto py-2 text-[8px] text-stone-500 font-mono tracking-[0.25em] uppercase">
                Дзен Маджонг
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ======================================================= */}
        {/* SCREEN 2: TUTORIAL                                      */}
        {/* ======================================================= */}
        <AnimatePresence>
          {status === 'TUTORIAL' && (
            <motion.div 
              key="tutorial-screen"
              className="absolute inset-0 z-30 flex flex-col items-center justify-between p-7 bg-stone-950/90 backdrop-blur-[4px] md:rounded-3xl overflow-y-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="w-full text-center mt-4">
                <h2 className="text-xl font-serif font-bold text-[#eedca5]">Священные Правила</h2>
                <div className="w-16 h-[1.5px] bg-[#eedca5]/40 mx-auto mt-2.5" />
              </div>

              {/* Instructions steps */}
              <div className="w-full flex-1 flex flex-col justify-center gap-3 max-w-sm py-4 text-stone-200 text-[11px] leading-relaxed overflow-y-auto">
                
                <div className="flex gap-3 bg-stone-900/50 p-3 rounded-xl border border-stone-800/60">
                  <span className="text-xl">⛩️</span>
                  <div>
                    <strong className="text-[#eedca5] block mb-0.5">Свободная плитка (Правило Маджонга)</strong>
                    Плитка свободна, если на ней сверху нет других плиток, и у неё открыта левая или правая боковая сторона.
                  </div>
                </div>

                <div className="flex gap-3 bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                  <span className="text-xl">☯️</span>
                  <div>
                    <strong className="text-[#eedca5] block mb-0.5">Соединение пар</strong>
                    Выбирайте свободные плитки на игровом поле. Если плитка совпадает по типу с одной из тех, что лежат в буфере, они объединяются и исчезают, освобождая место в слоте.
                  </div>
                </div>

                <div className="flex gap-3 bg-stone-900/50 p-3 rounded-xl border border-stone-800/60">
                  <span className="text-xl">⚠️</span>
                  <div>
                    <strong className="text-[#eedca5] block mb-0.5">Лимит буфера</strong>
                    В буфере всего 3 слота. Если все слоты заполнены и вы не можете сделать ход, используйте бустеры: «Микс» для перемешивания, «Подсказка» или «Сброс» для очистки слота!
                  </div>
                </div>

              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setStatus('MENU')}
                className="w-full py-3 px-4 rounded-xl bg-stone-900/75 border border-stone-800 text-[#eedca5] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                Вернуться в Меню
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ======================================================= */}
        {/* ======================================================= */}
        {/* CENTER GAMEPLAY VIEW (Centered Portrait Stack)           */}
        {/* ======================================================= */}
        {status === 'PLAYING' && (
          <div className="w-full flex-1 flex flex-col justify-between items-center z-20 relative h-full py-0">
            
            {/* Top Section: Header + Targets (Pushed to the very top with negative margin to pull up) */}
            <div className="w-full flex flex-col gap-1.5 shrink-0 z-20 -mt-3.5 pt-0.5">
              {/* Top Bar Header */}
              <div className="w-full flex justify-between items-center z-20">
                <button 
                  onClick={() => setStatus('MENU')}
                  className="w-10 h-10 rounded-lg border border-[#eedca5]/60 bg-stone-950/40 text-[#eedca5] flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-md"
                  title="В Меню"
                >
                  <Home size={16} />
                </button>

                <div className="text-center flex flex-col items-center">
                  <span 
                    className="text-[8px] font-sans font-bold tracking-[0.25em] text-[#eedca5] uppercase"
                  >
                    ОЧКИ
                  </span>
                  <h1 
                    className="text-2xl font-serif font-bold text-[#eedca5] tracking-widest leading-none my-0.5"
                  >
                    {stats.score}
                  </h1>
                  <span 
                    className="text-[9px] font-sans font-bold text-stone-100 tracking-wider"
                  >
                    ПРОГРЕСС: {Math.round((stats.tilesCleared / stats.totalTiles) * 100)}% ({stats.totalTiles - stats.tilesCleared} из {stats.totalTiles} плит)
                  </span>
                </div>

                <button 
                  onClick={handleMuteToggle}
                  className="w-10 h-10 rounded-lg border border-[#eedca5]/60 bg-stone-950/40 text-[#eedca5] flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-md"
                  title={isMuted ? "Включить звук" : "Выключить звук"}
                >
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
              </div>

              {/* Slot Target Slots */}
              <div className="w-full flex justify-center shrink-0">
                <TargetSlots
                  targets={targets}
                  matchingSlots={matchingSlots}
                  incomingSlotIndices={flyingTiles.map(f => f.slotIndex)}
                  activeAssignSlot={null}
                  onSelectSlot={handleSelectSlot}
                  highlightedIndex={null}
                  slotSize={slotSize}
                />
              </div>
            </div>

            {/* Middle Section: Gameboard (Perfectly centered vertically and horizontally) */}
            <div className="w-full flex-1 flex items-center justify-center relative my-auto min-h-[320px] max-h-[500px] z-10">
              <GameBoard
                tiles={tiles}
                hintedTileId={hintedTileId}
                targetTypeIds={targets.filter((t): t is TileType => t !== null).map(t => t.id)}
                onTileSelect={handleTileSelect}
                isTileFree={isTileFree}
              />
            </div>

            {/* Bottom Section: Boosters (Pushed to the very bottom) */}
            <div className="w-full flex-col items-center shrink-0 z-20">
              <Boosters
                shuffles={stats.shufflesRemaining}
                swaps={stats.swapsRemaining}
                hints={stats.hintsRemaining}
                onShuffle={handleShuffle}
                onActivateSwapMode={handleSwapBoosterClick}
                onHint={handleHint}
                onReset={() => startLevel(selectedLayoutId, selectedDifficulty)}
                isSwapModeActive={false}
                movesAvailable={movesAvailable}
                hasStarted={stats.movesMade > 0}
              />
            </div>

            {/* Tiny white sand/stone dust particles overlay */}
            <AnimatePresence>
              {dustParticles.map(p => (
                <motion.div
                  key={p.id}
                  className="absolute pointer-events-none rounded-full bg-stone-100/90 shadow-[0_0_4px_rgba(255,255,255,0.8)] z-50"
                  style={{
                    left: p.x,
                    top: p.y,
                    width: p.size,
                    height: p.size,
                  }}
                  initial={{ opacity: 0.9, scale: 1, x: 0, y: 0 }}
                  animate={{
                    opacity: 0,
                    scale: [1.1, 1.3, 0.4],
                    x: p.dx,
                    y: p.dy,
                  }}
                  // ======================================================================
                  // [ПОДСТРОЙКА ЧАСТИЦ ПЫЛИ / DUST PARTICLES TWEAK]
                  // Здесь регулируется длительность разлета песчинок/частиц пыли при клике (duration: 0.7 секунд).
                  // ======================================================================
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              ))}
            </AnimatePresence>

          </div>
        )}

        {/* ======================================================= */}
        {/* SCREEN 3: VICTORY SCREEN                                */}
        {/* ======================================================= */}
        <AnimatePresence>
          {status === 'VICTORY' && (
            <motion.div 
              key="victory-screen"
              className="absolute inset-0 z-30 flex flex-col items-center justify-center p-7 bg-stone-900/90 backdrop-blur-md md:rounded-3xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="text-center space-y-4 max-w-xs">
                <span className="text-6xl block animate-bounce">🎊</span>
                <span className="text-[10px] font-mono tracking-[0.3em] text-emerald-400 font-bold uppercase block">
                  Великое Очищение
                </span>
                <h1 className="text-2xl font-serif font-extrabold text-amber-100 tracking-wide">
                  Победа! Полная Гармония
                </h1>
                
                <div className="w-16 h-[1.5px] bg-emerald-500/30 mx-auto mt-2" />

                <div className="bg-amber-950/40 p-4 rounded-2xl border border-amber-900/30 space-y-2 mt-4">
                  <div className="flex justify-between text-xs text-stone-300">
                    <span>Набрано Очков:</span>
                    <strong className="text-amber-200 font-mono">{stats.score}</strong>
                  </div>
                  <div className="flex justify-between text-xs text-stone-300">
                    <span>Сделано Ходов:</span>
                    <strong className="text-amber-200 font-mono">{stats.movesMade}</strong>
                  </div>
                  <div className="flex justify-between text-xs text-stone-300">
                    <span>Очищено Плиток:</span>
                    <strong className="text-emerald-300 font-mono">{stats.tilesCleared} / {stats.totalTiles}</strong>
                  </div>
                </div>

                <p className="text-[10px] text-stone-400 mt-2 italic leading-relaxed">
                  "В саду спокойном, где цветет вишня, дух обретает покой и порядок."
                </p>

                <div className="pt-4 flex flex-col gap-2.5">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => startLevel(selectedLayoutId, selectedDifficulty)}
                    className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-amber-700 to-amber-900 border border-amber-600 text-amber-50 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <RotateCcw size={14} />
                    Сыграть Ещё Раз
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setStatus('MENU')}
                    className="w-full py-2.5 px-4 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Home size={14} />
                    В Главное Меню
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ======================================================= */}
        {/* SCREEN 4: DEFEAT SCREEN (STUCK)                         */}
        {/* ======================================================= */}
        <AnimatePresence>
          {status === 'DEFEAT' && (
            <motion.div 
              key="defeat-screen"
              className="absolute inset-0 z-30 flex flex-col items-center justify-center p-7 bg-stone-900/90 backdrop-blur-md md:rounded-3xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="text-center space-y-4 max-w-xs">
                <span className="text-6xl block">🍂</span>
                <span className="text-[10px] font-mono tracking-[0.3em] text-rose-400 font-bold uppercase block">
                  Ходы закончились
                </span>
                <h1 className="text-2xl font-serif font-extrabold text-amber-100 tracking-wide">
                  Путь Заблокирован
                </h1>
                
                <div className="w-16 h-[1.5px] bg-rose-500/30 mx-auto mt-2" />

                <div className="bg-amber-950/40 p-4 rounded-2xl border border-amber-900/30 space-y-2 mt-4">
                  <div className="flex justify-between text-xs text-stone-300">
                    <span>Ваш Счет:</span>
                    <strong className="text-amber-200 font-mono">{stats.score}</strong>
                  </div>
                  <div className="flex justify-between text-xs text-stone-300">
                    <span>Плиток Очищено:</span>
                    <strong className="text-amber-200 font-mono">{stats.tilesCleared} / {stats.totalTiles}</strong>
                  </div>
                </div>

                <p className="text-[10px] text-stone-400 mt-2 italic leading-relaxed">
                  "Опавшие лепестки не вернутся на ветку. Но весна всегда приходит снова."
                </p>

                <div className="pt-4 flex flex-col gap-2.5">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => startLevel(selectedLayoutId, selectedDifficulty)}
                    className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-amber-700 to-amber-900 border border-amber-600 text-amber-50 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <RotateCcw size={14} />
                    Попробовать Снова
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setStatus('MENU')}
                    className="w-full py-2.5 px-4 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Home size={14} />
                    Выйти в Меню
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ======================================================= */}
        {/* SCREEN 5: DIFFICULTY SELECTION MODAL                    */}
        {/* ======================================================= */}
        <AnimatePresence>
          {showDifficultyModal && modalLayoutId && (
            <motion.div 
              key="difficulty-modal"
              className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-stone-950/85 backdrop-blur-[6px] md:rounded-3xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div 
                className="w-full max-w-xs bg-stone-900 border border-stone-800 rounded-2xl p-5 text-center space-y-4 shadow-2xl relative"
                initial={{ scale: 0.9, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 15 }}
                transition={{ type: "spring", duration: 0.4 }}
              >
                <div>
                  <span className="text-3xl block mb-1">🏔️</span>
                  <h3 className="text-sm font-serif font-extrabold text-[#eedca5] tracking-wide">
                    Выбор Сложности
                  </h3>
                  <p className="text-[9px] font-sans text-stone-400 mt-1 uppercase tracking-wider">
                    планировка: «{LAYOUTS.find(l => l.id === modalLayoutId)?.name}»
                  </p>
                  <div className="w-12 h-[1px] bg-[#eedca5]/30 mx-auto mt-2" />
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    onClick={() => {
                      audio.playBooster();
                      startLevel(modalLayoutId, 'EASY');
                    }}
                    className="w-full py-2 px-3.5 rounded-xl bg-stone-950/60 border border-emerald-900/30 hover:border-emerald-500/40 text-left cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div>
                      <span className="text-emerald-400 text-xs font-bold block">⛩️ Простой ({easyCount} плит)</span>
                      <span className="text-[7.5px] text-stone-400 block mt-0.5">11 типов плит — медитативная игра</span>
                    </div>
                    <span className="text-[10px] text-stone-500 group-hover:text-emerald-400 transition-colors">→</span>
                  </button>

                  <button
                    onClick={() => {
                      audio.playBooster();
                      startLevel(modalLayoutId, 'MEDIUM');
                    }}
                    className="w-full py-2 px-3.5 rounded-xl bg-stone-950/60 border border-amber-900/30 hover:border-amber-500/40 text-left cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div>
                      <span className="text-amber-400 text-xs font-bold block">☯️ Средний ({mediumCount} плит)</span>
                      <span className="text-[7.5px] text-stone-400 block mt-0.5">14 типов плит — классическая игра</span>
                    </div>
                    <span className="text-[10px] text-stone-500 group-hover:text-amber-400 transition-colors">→</span>
                  </button>

                  <button
                    onClick={() => {
                      audio.playBooster();
                      startLevel(modalLayoutId, 'HARD');
                    }}
                    className="w-full py-2 px-3.5 rounded-xl bg-stone-950/60 border border-rose-900/30 hover:border-rose-500/40 text-left cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div>
                      <span className="text-rose-400 text-xs font-bold block">🔥 Сложный ({hardCount} плит)</span>
                      <span className="text-[7.5px] text-stone-400 block mt-0.5">20 типов плит — высокая плотность</span>
                    </div>
                    <span className="text-[10px] text-stone-500 group-hover:text-rose-400 transition-colors">→</span>
                  </button>

                  <button
                    onClick={() => {
                      audio.playBooster();
                      startLevel(modalLayoutId, 'EXPERT');
                    }}
                    className="w-full py-2 px-3.5 rounded-xl bg-stone-950/60 border border-purple-900/30 hover:border-purple-500/40 text-left cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div>
                      <span className="text-purple-400 text-xs font-bold block">🌌 Эксперт ({expertCount} плит)</span>
                      <span className="text-[7.5px] text-stone-400 block mt-0.5">26 типов плит — предел внимания</span>
                    </div>
                    <span className="text-[10px] text-stone-500 group-hover:text-purple-400 transition-colors">→</span>
                  </button>
                </div>

                <div className="pt-1">
                  <button
                    onClick={() => {
                      audio.playTileTap();
                      setShowDifficultyModal(false);
                      setModalLayoutId(null);
                    }}
                    className="w-full py-2 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Отмена
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Flying Tiles Animation Layer (Renders as direct child of containerRef for perfect 100% position accuracy) */}
        <AnimatePresence>
          {flyingTiles.map(f => {
            const type = TILE_TYPES.find(t => t.id === f.typeId) || TILE_TYPES[0];
            return (
              <motion.div
                key={f.id}
                className="absolute pointer-events-none flex flex-col items-center justify-center z-50 overflow-hidden"
                style={{
                  left: 0,
                  top: 0,
                }}
                initial={{ 
                  x: f.startX,
                  y: f.startY,
                  width: f.width,
                  height: f.height,
                  scale: 1.0, 
                  opacity: 1,
                }}
                animate={{ 
                  x: f.endX, 
                  y: f.endY, 
                  width: f.endWidth,
                  height: f.endHeight,
                  scale: 1.0, 
                  opacity: 1,
                }}
                exit={{ opacity: 0, transition: { duration: 0 } }}
                // Smooth ease-out duration slightly below FLIGHT_DURATION_MS (450ms)
                // to guarantee tile is fully settled at destination before the swap occurs!
                transition={{ duration: 0.40, ease: "easeOut" }}
              >
                <img 
                  src={type.image} 
                  alt={type.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain select-none pointer-events-none"
                />
              </motion.div>
            );
          })}
        </AnimatePresence>

      </div>
    </div>
  );
}
