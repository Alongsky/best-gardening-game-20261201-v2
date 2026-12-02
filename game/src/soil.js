// Sunny Patch — soil moisture.
// One job: moisture lives on each bed, carries between days, and decides growth.

import {
  MOISTURE_DECAY_CLOUDY, MOISTURE_DECAY_SUNNY, MOISTURE_GROWTH_MIN,
  MOISTURE_MAX, MOISTURE_WATER_TO,
} from './config.js';

export function clampMoisture(v) {
  return Math.max(0, Math.min(MOISTURE_MAX, v));
}

// Watering a bed fills it to the top at once.
export function waterBed(bed) {
  bed.moisture = MOISTURE_WATER_TO;
}

// Overnight, soil dries out — unless the rain soaked it.
export function dryOvernight(bed, weather) {
  if (weather === 'rain') {
    bed.moisture = MOISTURE_MAX;
    return;
  }
  const decay = weather === 'cloudy' ? MOISTURE_DECAY_CLOUDY : MOISTURE_DECAY_SUNNY;
  bed.moisture = clampMoisture(bed.moisture - decay);
}

// A bed only grows while its soil is damp enough.
export function canGrow(bed) {
  return bed.crop !== null && bed.moisture >= MOISTURE_GROWTH_MIN;
}

export function moistureLabel(moisture) {
  if (moisture >= 70) return 'soaked';
  if (moisture >= MOISTURE_GROWTH_MIN) return 'damp';
  if (moisture > 0) return 'dry';
  return 'parched';
}

export function moistureColor(moisture) {
  // Dark rich brown when wet, pale dusty brown when dry.
  const t = moisture / MOISTURE_MAX;
  const r = Math.round(185 - 110 * t);
  const g = Math.round(138 - 72 * t);
  const b = Math.round(90 - 44 * t);
  return `rgb(${r},${g},${b})`;
}
