// Bloomfield Acres — game constants: crops, seasons, prices, layout.
// One job: every number the game balances on lives here, nowhere else.

export const VIEW = { width: 1280, height: 800 };

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: ['#bfe8ff', '#e8f7d9'], days: 4 },
  { name: 'Summer', color: '#f2b705', sky: ['#8fd4ff', '#fff3c4'], days: 4 },
  { name: 'Autumn', color: '#e07840', sky: ['#ffd9a0', '#ffe9c9'], days: 4 },
  { name: 'Winter', color: '#7fb2d9', sky: ['#cfe4f5', '#eef6fb'], days: 4 },
];
export const DAYS_PER_SEASON = 4;
export const DAYS_PER_YEAR = 16;

// crop: id, name, growDays (watered days to mature), seedCost, sellPrice,
// seasonIndex where it thrives (grows 1 extra stage per watered day, +50% price),
// colour used for the mature plant, and the shape the renderer draws.
export const CROPS = [
  { id: 'carrot', name: 'Carrot', growDays: 2, seedCost: 2, sellPrice: 6, bestSeason: 0, color: '#ff7f2a', leaf: '#3f9e4d' },
  { id: 'lettuce', name: 'Lettuce', growDays: 2, seedCost: 3, sellPrice: 8, bestSeason: 0, color: '#7ed957', leaf: '#4c9a3f' },
  { id: 'tomato', name: 'Tomato', growDays: 3, seedCost: 5, sellPrice: 14, bestSeason: 1, color: '#e63946', leaf: '#2f7d32' },
  { id: 'sunflower', name: 'Sunflower', growDays: 3, seedCost: 4, sellPrice: 12, bestSeason: 1, color: '#ffd60a', leaf: '#3d8b40' },
  { id: 'pumpkin', name: 'Pumpkin', growDays: 4, seedCost: 8, sellPrice: 25, bestSeason: 2, color: '#f4842b', leaf: '#2e7d32' },
  { id: 'strawberry', name: 'Strawberry', growDays: 3, seedCost: 6, sellPrice: 16, bestSeason: 2, color: '#ff4d6d', leaf: '#388e3c' },
];

export const GRID = { cols: 8, rows: 4, x: 48, y: 168, cell: 96, gap: 8 };
export const START_COINS = 20;
export const START_SEEDS = { carrot: 6, lettuce: 4, tomato: 3, sunflower: 3, pumpkin: 2, strawberry: 2 };
export const WATER_PER_DAY = 24;
export const WEED_CHANCE_PER_DAY = 0.16;
export const COMPOST_PER_CROP = 1; // one harvested crop composts into one fertiliser
export const SEASON_BONUS_PRICE = 1.5; // sell price multiplier in a crop's best season
export const TOOLS = ['seed', 'water', 'harvest', 'shovel', 'fertilise'];
