// Sunny Patch — everything the player can do.
// One job: plant, water, harvest, compost, sell, and end the day. Each answers at once.

import {
  COMPOST_GROWTH, CROPS, FAVOURED_BONUS_YIELD, FAVOURED_GROWTH,
  MOISTURE_HARVEST_COST, WINTER_HARDY_GROWTH, YEAR_DAYS, seasonOfDay,
} from './config.js';
import { weatherForDay } from './rng.js';
import { dryOvernight, moistureLabel, waterBed, canGrow } from './soil.js';
import { cropOf, isRipe, stageOf } from './state.js';

export function growthRate(state, bed) {
  const crop = cropOf(bed);
  if (!crop) return 0;
  if (!canGrow(bed)) return 0; // dry beds stall — water them!
  const season = seasonOfDay(state.day).id;
  let rate = 1 / crop.days;
  if (season === 'winter' && !crop.hardy) return 0; // tender crops sleep in winter
  if (season === 'winter' && crop.hardy) rate *= WINTER_HARDY_GROWTH;
  if (crop.season === season) rate *= FAVOURED_GROWTH; // in-season crops surge
  if (bed.compost) rate *= COMPOST_GROWTH;
  return rate;
}

export function harvestYield(state, bed) {
  const crop = cropOf(bed);
  if (!crop) return 0;
  let n = crop.yield;
  if (crop.season === seasonOfDay(state.day).id) n += FAVOURED_BONUS_YIELD;
  if (bed.compost) n += 1;
  return n;
}

export function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  const crop = CROPS[cropId];
  if (!bed || !crop) return 'Nothing to plant there.';
  if (bed.crop) return 'That bed is already planted.';
  if ((state.seeds[cropId] ?? 0) <= 0) return `No ${crop.name} seeds left — buy more with coins.`;
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.progress = 0;
  bed.compost = false;
  state.message = `Planted ${crop.name}! Water it so it grows.`;
  return null;
}

export function buySeeds(state, cropId, count = 1) {
  const crop = CROPS[cropId];
  if (!crop) return 'Unknown seed.';
  const cost = crop.seedCost * count;
  if (state.coins < cost) return `Need ${cost} coins for ${count} ${crop.name} seed${count > 1 ? 's' : ''}.`;
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + count;
  state.message = `Bought ${count} ${crop.name} seed${count > 1 ? 's' : ''} for ${cost} coins.`;
  return null;
}

export function waterAt(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return 'No bed there.';
  if (!bed.crop) return 'Nothing planted here — plant a seed first.';
  waterBed(bed);
  state.message = `${cropOf(bed).name} watered — soil soaked.`;
  return null;
}

export function compostAt(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return 'No bed there.';
  if (!bed.crop) return 'Compost feeds a growing plant — plant first.';
  if (bed.compost) return 'This bed already has compost.';
  if (state.compost <= 0) return 'Out of compost — harvest crops to make more.';
  state.compost -= 1;
  bed.compost = true;
  state.message = `Compost on the ${cropOf(bed).name} — it grows faster and yields +1.`;
  return null;
}

export function harvestAt(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return 'No bed there.';
  if (!bed.crop) return 'Nothing planted here.';
  if (!isRipe(bed)) {
    const stage = stageOf(bed);
    const names = ['seed', 'sprout', 'growing'];
    return `${cropOf(bed).name} is still a ${names[stage]} — wait for it to ripen.`;
  }
  const crop = cropOf(bed);
  const n = harvestYield(state, bed);
  state.basket[crop.id] = (state.basket[crop.id] ?? 0) + n;
  state.harvestedTotal += n;
  state.compost += 1; // plant remains become compost
  bed.crop = null;
  bed.progress = 0;
  bed.compost = false;
  bed.moisture = Math.max(0, bed.moisture - MOISTURE_HARVEST_COST);
  state.message = `Harvested ${n} ${crop.name}! +1 compost from the remains. Sell from the basket.`;
  return null;
}

export function sellBasket(state) {
  let earned = 0;
  let count = 0;
  for (const [id, n] of Object.entries(state.basket)) {
    earned += n * CROPS[id].sellPrice;
    count += n;
  }
  if (count === 0) return 'Basket is empty — harvest something first.';
  state.basket = {};
  state.coins += earned;
  state.soldTotal += earned;
  state.message = `Sold ${count} crops for ${earned} coins!`;
  return null;
}

// One clean day end: weather dries or soaks the soil, crops grow, the day turns.
export function endDay(state) {
  if (state.over) return 'Season over — start a new year.';
  const todayWeather = weatherForDay(state.day);
  for (const bed of state.beds) {
    const rate = growthRate(state, bed);
    bed.progress = Math.min(1, bed.progress + rate);
    dryOvernight(bed, todayWeather);
  }
  state.day += 1;
  if (state.day > YEAR_DAYS) {
    state.over = true;
    state.message = `Season complete! You sold ${state.soldTotal} coins of crops and harvested ${state.harvestedTotal}. Press R for a new year.`;
    return null;
  }
  const tomorrow = weatherForDay(state.day);
  const dryNote = state.beds.some((b) => b.crop && b.moisture < 25)
    ? ' Some beds are dry — water them!'
    : '';
  state.message = `Day ${state.day}: ${tomorrow === 'rain' ? 'Rain coming — free water!' : tomorrow === 'cloudy' ? 'Cloudy day.' : 'Sunny day.'}${dryNote}`;
  return null;
}

// Apply the chosen tool to a bed; returns an error string or null.
export function applyTool(state, bedIndex) {
  const tool = state.tool;
  if (tool.kind === 'can') return waterAt(state, bedIndex);
  if (tool.kind === 'compost') return compostAt(state, bedIndex);
  if (tool.kind === 'seed') {
    const err = plantSeed(state, bedIndex, tool.crop);
    if (err) return err;
    // Keep the seed packet in hand while the player still holds that seed.
    if ((state.seeds[tool.crop] ?? 0) <= 0) state.tool = { kind: 'can' };
    return null;
  }
  return 'Pick a tool first.';
}
