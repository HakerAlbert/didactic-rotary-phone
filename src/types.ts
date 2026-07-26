export interface TileType {
  id: string;
  name: string;
  kanji: string;
  color: string; // Tailwind color classes for the icon/kanji
  bgColor: string; // Pastel background gradient for the ceramic tile
  iconName: string; // Name of Lucide icon
  description: string;
  image: string; // URL path of the tile image
  value: number; // Mathematical value (1-40) for sequences
}

export interface BoardTile {
  id: number;
  typeId: string;
  x: number; // Grid X coordinate (can be over percentages 0-100)
  y: number; // Grid Y coordinate
  z: number; // Layer index (0 = base, 1, 2, 3...)
  isCleared: boolean;
}

export interface GameLayout {
  id: string;
  name: string;
  description: string;
  tiles: Omit<BoardTile, 'typeId' | 'isCleared'>[];
}

export type GameStatus = 'MENU' | 'PLAYING' | 'VICTORY' | 'DEFEAT' | 'TUTORIAL';

export interface GameStats {
  score: number;
  tilesCleared: number;
  totalTiles: number;
  shufflesRemaining: number;
  swapsRemaining: number;
  hintsRemaining: number;
  movesMade: number;
}

export interface FlyingTile {
  id: string;
  typeId: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  width: number;
  height: number;
  endWidth: number;
  endHeight: number;
  slotIndex: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  layout: string;
  date: string;
}
