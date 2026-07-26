import { TileType, GameLayout } from '../types';

const TILE_NAMES_RU = [
  "Сакура", "Карп Кои", "Бамбук", "Журавль", "Гора Фудзи", "Врата Тории", "Золотой Веер", "Бонсай", 
  "Осенняя Луна", "Солнце Аматэрасу", "Водный Дракон", "Чай Матча", "Белый Лотос", "Японская Сосна", 
  "Дух Сакуры", "Японский Клен", "Золотой Будда", "Маска Хання", "Талисман Дарума", "Кот Манеки-неко",
  "Бамбуковый Лес", "Весенний Ветер", "Каменный Фонарь", "Дзен-Свиток", "Императорский Карп", "Самурайский Меч",
  "Шелковый Веер", "Гейша Сан", "Оригами Птица", "Морская Волна", "Снежный Пик", "Японский Барабан",
  "Музыкальная Флейта", "Чайный Венчик", "Золотая Монета", "Деревянная Гета", "Рисовое Поле", "Храм Киото",
  "Красная Пагода", "Дзен Медитация"
];

const KANJI_LIST = [
  "櫻", "鯉", "竹", "鶴", "富", "鳥", "扇", "盆", "月", "日", "龍", "茶", "蓮", "松", "咲", "楓",
  "佛", "般", "達", "招", "林", "風", "燈", "軸", "錦", "刀", "扇", "芸", "折", "波", "雪", "鼓",
  "笛", "筅", "小", "屐", "田", "庵", "塔", "禅"
];

const TAILWIND_COLORS = [
  "text-rose-500", "text-cyan-600", "text-emerald-600", "text-red-500", "text-indigo-600", "text-red-600",
  "text-amber-500", "text-green-700", "text-purple-600", "text-amber-600", "text-yellow-600", "text-lime-700"
];

const PASTEL_BG_GRADIENTS = [
  "from-rose-50 to-pink-100 border-rose-200 shadow-rose-100",
  "from-cyan-50 to-teal-100 border-cyan-200 shadow-cyan-100",
  "from-emerald-50 to-green-100 border-emerald-200 shadow-emerald-100",
  "from-orange-50 to-red-100 border-red-200 shadow-red-100",
  "from-indigo-50 to-purple-100 border-indigo-200 shadow-indigo-100",
  "from-amber-50 to-orange-100 border-orange-200 shadow-orange-100",
  "from-amber-50 to-yellow-100 border-amber-200 shadow-yellow-100",
  "from-lime-50 to-emerald-100 border-emerald-200 shadow-emerald-100",
  "from-purple-50 to-violet-100 border-purple-200 shadow-purple-100",
  "from-yellow-50 to-amber-100 border-yellow-200 shadow-yellow-100",
  "from-orange-50 to-amber-100 border-amber-200 shadow-amber-100",
  "from-lime-50 to-yellow-50 border-lime-200 shadow-lime-100"
];

export const TILE_TYPES: TileType[] = Array.from({ length: 40 }, (_, i) => {
  const indexStr = String(i + 1).padStart(3, '0');
  return {
    id: `tile_${indexStr}`,
    name: TILE_NAMES_RU[i] || `Дзен Плитка ${i + 1}`,
    kanji: KANJI_LIST[i] || "禅",
    color: TAILWIND_COLORS[i % TAILWIND_COLORS.length],
    bgColor: PASTEL_BG_GRADIENTS[i % PASTEL_BG_GRADIENTS.length],
    iconName: "Sparkles",
    description: `Традиционный дзен-символ: ${TILE_NAMES_RU[i] || `Дзен Плитка`}.`,
    image: `./assets/tiles/tile_${indexStr}.png`,
    value: i + 1
  };
});

// Helper to generate IDs for layout coordinates
let globalTileId = 1;
const nextId = () => globalTileId++;

// Definitions of beautiful responsive coordinates for mobile (board width: 0-100, height: 0-100)
// A single tile has horizontal size ~12.5% and vertical size ~15.5%
export const LAYOUTS: GameLayout[] = [
  {
    id: 'pyramid',
    name: 'Священная Пирамида',
    description: 'Классическая четырехслойная пирамида маджонга. Сбалансированная сложность.',
    tiles: [
      // Layer 0 (Bottom) - 24 tiles in a structured grid
      { id: nextId(), x: 20, y: 15, z: 0 },
      { id: nextId(), x: 35, y: 15, z: 0 },
      { id: nextId(), x: 50, y: 15, z: 0 },
      { id: nextId(), x: 65, y: 15, z: 0 },
      { id: nextId(), x: 80, y: 15, z: 0 },

      { id: nextId(), x: 12.5, y: 32, z: 0 },
      { id: nextId(), x: 27.5, y: 32, z: 0 },
      { id: nextId(), x: 42.5, y: 32, z: 0 },
      { id: nextId(), x: 57.5, y: 32, z: 0 },
      { id: nextId(), x: 72.5, y: 32, z: 0 },
      { id: nextId(), x: 87.5, y: 32, z: 0 },

      { id: nextId(), x: 12.5, y: 50, z: 0 },
      { id: nextId(), x: 27.5, y: 50, z: 0 },
      { id: nextId(), x: 42.5, y: 50, z: 0 },
      { id: nextId(), x: 57.5, y: 50, z: 0 },
      { id: nextId(), x: 72.5, y: 50, z: 0 },
      { id: nextId(), x: 87.5, y: 50, z: 0 },

      { id: nextId(), x: 20, y: 68, z: 0 },
      { id: nextId(), x: 35, y: 68, z: 0 },
      { id: nextId(), x: 50, y: 68, z: 0 },
      { id: nextId(), x: 65, y: 68, z: 0 },
      { id: nextId(), x: 80, y: 68, z: 0 },

      { id: nextId(), x: 35, y: 85, z: 0 },
      { id: nextId(), x: 50, y: 85, z: 0 },
      { id: nextId(), x: 65, y: 85, z: 0 },

      // Layer 1 - 12 tiles (staggered slightly)
      { id: nextId(), x: 27.5, y: 24, z: 1 },
      { id: nextId(), x: 42.5, y: 24, z: 1 },
      { id: nextId(), x: 57.5, y: 24, z: 1 },
      { id: nextId(), x: 72.5, y: 24, z: 1 },

      { id: nextId(), x: 20, y: 41, z: 1 },
      { id: nextId(), x: 35, y: 41, z: 1 },
      { id: nextId(), x: 50, y: 41, z: 1 },
      { id: nextId(), x: 65, y: 41, z: 1 },
      { id: nextId(), x: 80, y: 41, z: 1 },

      { id: nextId(), x: 27.5, y: 59, z: 1 },
      { id: nextId(), x: 42.5, y: 59, z: 1 },
      { id: nextId(), x: 57.5, y: 59, z: 1 },
      { id: nextId(), x: 72.5, y: 59, z: 1 },

      // Layer 2 - 6 tiles
      { id: nextId(), x: 35, y: 32, z: 2 },
      { id: nextId(), x: 50, y: 32, z: 2 },
      { id: nextId(), x: 65, y: 32, z: 2 },
      { id: nextId(), x: 35, y: 50, z: 2 },
      { id: nextId(), x: 50, y: 50, z: 2 },
      { id: nextId(), x: 65, y: 50, z: 2 },

      // Layer 3 - 2 tiles
      { id: nextId(), x: 42.5, y: 41, z: 3 },
      { id: nextId(), x: 57.5, y: 41, z: 3 },

      // Layer 4 (Top Cap) - 1 tile
      { id: nextId(), x: 50, y: 41, z: 4 }
    ]
  },
  {
    id: 'torii',
    name: 'Врата Храма',
    description: 'Форма священных ворот Тории. Широкий силуэт с высокими колоннами.',
    tiles: [
      // Layer 0 - Base columns and horizontal top
      // Left Column
      { id: nextId(), x: 20, y: 80, z: 0 },
      { id: nextId(), x: 20, y: 64, z: 0 },
      { id: nextId(), x: 20, y: 48, z: 0 },
      { id: nextId(), x: 20, y: 32, z: 0 },

      // Right Column
      { id: nextId(), x: 80, y: 80, z: 0 },
      { id: nextId(), x: 80, y: 64, z: 0 },
      { id: nextId(), x: 80, y: 48, z: 0 },
      { id: nextId(), x: 80, y: 32, z: 0 },

      // Crossbeams (Top)
      { id: nextId(), x: 12.5, y: 16, z: 0 },
      { id: nextId(), x: 27.5, y: 16, z: 0 },
      { id: nextId(), x: 42.5, y: 16, z: 0 },
      { id: nextId(), x: 57.5, y: 16, z: 0 },
      { id: nextId(), x: 72.5, y: 16, z: 0 },
      { id: nextId(), x: 87.5, y: 16, z: 0 },

      // Middle connection
      { id: nextId(), x: 35, y: 32, z: 0 },
      { id: nextId(), x: 50, y: 32, z: 0 },
      { id: nextId(), x: 65, y: 32, z: 0 },

      // Layer 1 - Reinforcing the top and columns
      // Top row layer 1
      { id: nextId(), x: 20, y: 16, z: 1 },
      { id: nextId(), x: 35, y: 16, z: 1 },
      { id: nextId(), x: 50, y: 16, z: 1 },
      { id: nextId(), x: 65, y: 16, z: 1 },
      { id: nextId(), x: 80, y: 16, z: 1 },

      // Left column layer 1
      { id: nextId(), x: 20, y: 56, z: 1 },
      { id: nextId(), x: 20, y: 40, z: 1 },

      // Right column layer 1
      { id: nextId(), x: 80, y: 56, z: 1 },
      { id: nextId(), x: 80, y: 40, z: 1 },

      // Center decor
      { id: nextId(), x: 50, y: 32, z: 1 },

      // Layer 2 - Caps and decorations
      { id: nextId(), x: 35, y: 16, z: 2 },
      { id: nextId(), x: 50, y: 16, z: 2 },
      { id: nextId(), x: 65, y: 16, z: 2 },
      { id: nextId(), x: 20, y: 48, z: 2 },
      { id: nextId(), x: 80, y: 48, z: 2 },

      // Layer 3 - Topmost peaks
      { id: nextId(), x: 50, y: 16, z: 3 }
    ]
  },
  {
    id: 'sakura_blossom',
    name: 'Цветок Лотоса',
    description: 'Круглая симметричная форма с концентрическими слоями, напоминающая распускающийся бутон.',
    tiles: [
      // Layer 0 - Outer ring (20 tiles)
      { id: nextId(), x: 50, y: 10, z: 0 },
      { id: nextId(), x: 35, y: 18, z: 0 },
      { id: nextId(), x: 65, y: 18, z: 0 },
      { id: nextId(), x: 20, y: 30, z: 0 },
      { id: nextId(), x: 80, y: 30, z: 0 },
      { id: nextId(), x: 12.5, y: 48, z: 0 },
      { id: nextId(), x: 87.5, y: 48, z: 0 },
      { id: nextId(), x: 20, y: 66, z: 0 },
      { id: nextId(), x: 80, y: 66, z: 0 },
      { id: nextId(), x: 35, y: 78, z: 0 },
      { id: nextId(), x: 65, y: 78, z: 0 },
      { id: nextId(), x: 50, y: 86, z: 0 },

      // Inner ring Layer 0
      { id: nextId(), x: 35, y: 38, z: 0 },
      { id: nextId(), x: 65, y: 38, z: 0 },
      { id: nextId(), x: 27.5, y: 48, z: 0 },
      { id: nextId(), x: 72.5, y: 48, z: 0 },
      { id: nextId(), x: 35, y: 58, z: 0 },
      { id: nextId(), x: 65, y: 58, z: 0 },
      { id: nextId(), x: 50, y: 32, z: 0 },
      { id: nextId(), x: 50, y: 64, z: 0 },

      // Layer 1 - Intermediate petal ring
      { id: nextId(), x: 50, y: 22, z: 1 },
      { id: nextId(), x: 30, y: 38, z: 1 },
      { id: nextId(), x: 70, y: 38, z: 1 },
      { id: nextId(), x: 30, y: 58, z: 1 },
      { id: nextId(), x: 70, y: 58, z: 1 },
      { id: nextId(), x: 50, y: 74, z: 1 },
      { id: nextId(), x: 42.5, y: 48, z: 1 },
      { id: nextId(), x: 57.5, y: 48, z: 1 },

      // Layer 2 - Inner core (6 tiles)
      { id: nextId(), x: 50, y: 35, z: 2 },
      { id: nextId(), x: 37.5, y: 48, z: 2 },
      { id: nextId(), x: 62.5, y: 48, z: 2 },
      { id: nextId(), x: 50, y: 61, z: 2 },

      // Layer 3 - Core peak
      { id: nextId(), x: 50, y: 48, z: 3 }
    ]
  },
  {
    id: 'turtle',
    name: 'Мудрая Черепаха',
    description: 'Легендарная классическая фигура маджонга. Четыре уровня сбалансированного дзен-вызова.',
    tiles: [
      // Layer 0 - Flat Base
      { id: nextId(), x: 35, y: 20, z: 0 },
      { id: nextId(), x: 50, y: 20, z: 0 },
      { id: nextId(), x: 65, y: 20, z: 0 },

      { id: nextId(), x: 20, y: 36, z: 0 },
      { id: nextId(), x: 35, y: 36, z: 0 },
      { id: nextId(), x: 50, y: 36, z: 0 },
      { id: nextId(), x: 65, y: 36, z: 0 },
      { id: nextId(), x: 80, y: 36, z: 0 },

      { id: nextId(), x: 12.5, y: 52, z: 0 },
      { id: nextId(), x: 27.5, y: 52, z: 0 },
      { id: nextId(), x: 42.5, y: 52, z: 0 },
      { id: nextId(), x: 57.5, y: 52, z: 0 },
      { id: nextId(), x: 72.5, y: 52, z: 0 },
      { id: nextId(), x: 87.5, y: 52, z: 0 },

      { id: nextId(), x: 20, y: 68, z: 0 },
      { id: nextId(), x: 35, y: 68, z: 0 },
      { id: nextId(), x: 50, y: 68, z: 0 },
      { id: nextId(), x: 65, y: 68, z: 0 },
      { id: nextId(), x: 80, y: 68, z: 0 },

      { id: nextId(), x: 35, y: 84, z: 0 },
      { id: nextId(), x: 50, y: 84, z: 0 },
      { id: nextId(), x: 65, y: 84, z: 0 },

      // Layer 1 - Shell Ring
      { id: nextId(), x: 35, y: 28, z: 1 },
      { id: nextId(), x: 50, y: 28, z: 1 },
      { id: nextId(), x: 65, y: 28, z: 1 },

      { id: nextId(), x: 27.5, y: 44, z: 1 },
      { id: nextId(), x: 42.5, y: 44, z: 1 },
      { id: nextId(), x: 57.5, y: 44, z: 1 },
      { id: nextId(), x: 72.5, y: 44, z: 1 },

      { id: nextId(), x: 27.5, y: 60, z: 1 },
      { id: nextId(), x: 42.5, y: 60, z: 1 },
      { id: nextId(), x: 57.5, y: 60, z: 1 },
      { id: nextId(), x: 72.5, y: 60, z: 1 },

      { id: nextId(), x: 35, y: 76, z: 1 },
      { id: nextId(), x: 50, y: 76, z: 1 },
      { id: nextId(), x: 65, y: 76, z: 1 },

      // Layer 2 - Inner Peak
      { id: nextId(), x: 42.5, y: 36, z: 2 },
      { id: nextId(), x: 57.5, y: 36, z: 2 },
      { id: nextId(), x: 35, y: 52, z: 2 },
      { id: nextId(), x: 50, y: 52, z: 2 },
      { id: nextId(), x: 65, y: 52, z: 2 },
      { id: nextId(), x: 42.5, y: 68, z: 2 },
      { id: nextId(), x: 57.5, y: 68, z: 2 },

      // Layer 3 - Core Dome
      { id: nextId(), x: 42.5, y: 52, z: 3 },
      { id: nextId(), x: 57.5, y: 52, z: 3 },

      // Layer 4 - Crown Jewel
      { id: nextId(), x: 50, y: 52, z: 4 }
    ]
  },
  {
    id: 'zen_spiral',
    name: 'Дзен Спираль',
    description: 'Вдохновленная узорами песчаных садов Киото. Плитки закручиваются ввысь к центру.',
    tiles: [
      // Layer 0 - Outer Frame
      { id: nextId(), x: 20, y: 15, z: 0 },
      { id: nextId(), x: 35, y: 15, z: 0 },
      { id: nextId(), x: 50, y: 15, z: 0 },
      { id: nextId(), x: 65, y: 15, z: 0 },
      { id: nextId(), x: 80, y: 15, z: 0 },
      { id: nextId(), x: 80, y: 32, z: 0 },
      { id: nextId(), x: 80, y: 50, z: 0 },
      { id: nextId(), x: 80, y: 68, z: 0 },
      { id: nextId(), x: 80, y: 85, z: 0 },
      { id: nextId(), x: 65, y: 85, z: 0 },
      { id: nextId(), x: 50, y: 85, z: 0 },
      { id: nextId(), x: 35, y: 85, z: 0 },
      { id: nextId(), x: 20, y: 85, z: 0 },
      { id: nextId(), x: 20, y: 68, z: 0 },
      { id: nextId(), x: 20, y: 50, z: 0 },
      { id: nextId(), x: 20, y: 32, z: 0 },

      // Layer 1 - Intermediate Swirl
      { id: nextId(), x: 35, y: 32, z: 1 },
      { id: nextId(), x: 50, y: 32, z: 1 },
      { id: nextId(), x: 65, y: 32, z: 1 },
      { id: nextId(), x: 65, y: 50, z: 1 },
      { id: nextId(), x: 65, y: 68, z: 1 },
      { id: nextId(), x: 50, y: 68, z: 1 },
      { id: nextId(), x: 35, y: 68, z: 1 },
      { id: nextId(), x: 35, y: 50, z: 1 },

      // Layer 2 - Inner Peak
      { id: nextId(), x: 50, y: 41, z: 2 },
      { id: nextId(), x: 50, y: 59, z: 2 },

      // Layer 3 - Core Center
      { id: nextId(), x: 50, y: 50, z: 3 }
    ]
  },
  {
    id: 'infinity',
    name: 'Песочные Часы',
    description: 'Форма бесконечной петли. Узкий перешеек в центре требует стратегического планирования.',
    tiles: [
      // Layer 0 - Base Hourglass
      { id: nextId(), x: 20, y: 15, z: 0 },
      { id: nextId(), x: 35, y: 15, z: 0 },
      { id: nextId(), x: 65, y: 15, z: 0 },
      { id: nextId(), x: 80, y: 15, z: 0 },

      { id: nextId(), x: 27.5, y: 32, z: 0 },
      { id: nextId(), x: 42.5, y: 32, z: 0 },
      { id: nextId(), x: 57.5, y: 32, z: 0 },
      { id: nextId(), x: 72.5, y: 32, z: 0 },

      { id: nextId(), x: 42.5, y: 50, z: 0 },
      { id: nextId(), x: 57.5, y: 50, z: 0 },

      { id: nextId(), x: 27.5, y: 68, z: 0 },
      { id: nextId(), x: 42.5, y: 68, z: 0 },
      { id: nextId(), x: 57.5, y: 68, z: 0 },
      { id: nextId(), x: 72.5, y: 68, z: 0 },

      { id: nextId(), x: 20, y: 85, z: 0 },
      { id: nextId(), x: 35, y: 85, z: 0 },
      { id: nextId(), x: 65, y: 85, z: 0 },
      { id: nextId(), x: 80, y: 85, z: 0 },

      // Layer 1 - Raised Ring
      { id: nextId(), x: 35, y: 24, z: 1 },
      { id: nextId(), x: 50, y: 24, z: 1 },
      { id: nextId(), x: 65, y: 24, z: 1 },

      { id: nextId(), x: 42.5, y: 41, z: 1 },
      { id: nextId(), x: 57.5, y: 41, z: 1 },

      { id: nextId(), x: 42.5, y: 59, z: 1 },
      { id: nextId(), x: 57.5, y: 59, z: 1 },

      { id: nextId(), x: 35, y: 76, z: 1 },
      { id: nextId(), x: 50, y: 76, z: 1 },
      { id: nextId(), x: 65, y: 76, z: 1 },

      // Layer 2 - Center Core
      { id: nextId(), x: 50, y: 32, z: 2 },
      { id: nextId(), x: 50, y: 50, z: 2 },
      { id: nextId(), x: 50, y: 68, z: 2 }
    ]
  }
];
