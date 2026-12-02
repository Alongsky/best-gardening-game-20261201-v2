// Sunny Patch — tuning and content tables.
// One job: every number and name the rest of the game reads.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS;

// A season is 7 days; the year is 4 seasons, 28 days in all.
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASON_COUNT;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', dark: '#4d8f2e', favours: 'Lettuce & strawberry love spring' },
  { id: 'summer', name: 'Summer', color: '#f2c531', dark: '#b98a12', favours: 'Tomato, carrot & sunflower love summer' },
  { id: 'autumn', name: 'Autumn', color: '#e07b2e', dark: '#a34d12', favours: 'Pumpkin loves autumn' },
  { id: 'winter', name: 'Winter', color: '#7fb2d9', dark: '#3f6d94', favours: 'Winter: hardy crops only' },
];

// Soil moisture is 0..100 per bed. Growth needs damp soil; dry beds stall.
export const MOISTURE_MAX = 100;
export const MOISTURE_GROWTH_MIN = 25;
export const MOISTURE_WATER_TO = 100;
export const MOISTURE_DECAY_SUNNY = 35;
export const MOISTURE_DECAY_CLOUDY = 20;
export const MOISTURE_HARVEST_COST = 10;

export const GROWTH_STAGES = 4; // 0 seed, 1 sprout, 2 growing, 3 ripe
export const FAVOURED_GROWTH = 1.5; // in-season crops grow faster
export const COMPOST_GROWTH = 1.5; // composted beds grow faster
export const WINTER_HARDY_GROWTH = 0.5; // hardy crops creep along in winter
export const FAVOURED_BONUS_YIELD = 1; // in-season crops yield one extra

export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Lettuce', days: 2, yield: 2, seedCost: 2, sellPrice: 3,
    season: 'spring', hardy: false, leaf: '#5da83c', fruit: '#8ed06a',
    blurb: 'Fast and kind: ripe in 2 days.',
  },
  strawberry: {
    id: 'strawberry', name: 'Strawberry', days: 3, yield: 3, seedCost: 3, sellPrice: 4,
    season: 'spring', hardy: false, leaf: '#3f8f3a', fruit: '#e33e4e',
    blurb: 'Sweet berries, three at a time.',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', days: 3, yield: 2, seedCost: 2, sellPrice: 4,
    season: 'summer', hardy: true, leaf: '#4d9c3f', fruit: '#ef7d1a',
    blurb: 'Hardy roots, good in cold too.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', days: 4, yield: 3, seedCost: 4, sellPrice: 6,
    season: 'summer', hardy: false, leaf: '#3e7d33', fruit: '#d92b1f',
    blurb: 'Summer favourite, heavy harvest.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', days: 4, yield: 2, seedCost: 3, sellPrice: 5,
    season: 'summer', hardy: false, leaf: '#4d8f2e', fruit: '#f7c948',
    blurb: 'Tall and sunny, worth the wait.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', days: 6, yield: 2, seedCost: 5, sellPrice: 9,
    season: 'autumn', hardy: true, leaf: '#3f7d2e', fruit: '#e8721c',
    blurb: 'Slow giant, the autumn prize.',
  },
};

export const CROP_ORDER = ['lettuce', 'strawberry', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

export const START_COINS = 40;
export const START_SEEDS = { lettuce: 4, strawberry: 3, carrot: 4, tomato: 2, sunflower: 2, pumpkin: 1 };
export const START_COMPOST = 2;

export function seasonOfDay(day) {
  const idx = Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[idx];
}

export function seasonIndexOfDay(day) {
  return Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}
