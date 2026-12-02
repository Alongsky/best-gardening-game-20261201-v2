// Sunny Patch — a tiny deterministic random source.
// One job: the same seed always gives the same weather, so screenshots are reproducible.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Weather is a pure function of the day number: no run ever surprises a screenshot.
export function weatherForDay(day) {
  const roll = mulberry32(day * 7919 + 13)();
  if (roll < 0.15) return 'rain';
  if (roll < 0.4) return 'cloudy';
  return 'sunny';
}
