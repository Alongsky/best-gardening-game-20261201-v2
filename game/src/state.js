// Sunny Patch — the whole game state in one plain object.
// One job: create it, reset it, and answer "what season / weather is it".

import {
  BED_COUNT, CROPS, START_COINS, START_COMPOST, START_SEEDS, YEAR_DAYS,
} from './config.js';
import { weatherForDay } from './rng.js';

export function emptyBed() {
  return {
    crop: null, // crop id or null
    progress: 0, // 0..1 growth
    moisture: 55, // 0..100, persists across days
    compost: false, // composted beds grow faster and yield +1
  };
}

export function newGame() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(emptyBed());
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: {}, // crop id -> harvested count waiting to sell
    compost: START_COMPOST,
    beds,
    tool: { kind: 'can' }, // can | seed:<id> | compost
    selectedBed: -1,
    message: 'Welcome to Sunny Patch! Pick a seed packet, then click a bed to plant.',
    over: false,
    soldTotal: 0,
    harvestedTotal: 0,
  };
}

export function cropOf(bed) {
  return bed.crop ? CROPS[bed.crop] : null;
}

export function stageOf(bed) {
  if (!bed.crop) return -1;
  if (bed.progress >= 1) return 3;
  return Math.min(2, Math.floor(bed.progress * 3));
}

export function isRipe(bed) {
  return bed.crop !== null && bed.progress >= 1;
}

export function weatherToday(state) {
  return weatherForDay(state.day);
}

export function seasonDayCount(state) {
  return YEAR_DAYS;
}
