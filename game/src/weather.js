// Sunny Patch — weather.
// One job: name the day's weather and say what it does to the garden.

import { weatherForDay } from './rng.js';

export const WEATHER = {
  sunny: { name: 'Sunny', blurb: 'Sun dries the soil fast — water often.' },
  cloudy: { name: 'Cloudy', blurb: 'Soft light, soil dries slowly.' },
  rain: { name: 'Rainy', blurb: 'Rain waters every bed for free!' },
};

export function weatherName(day) {
  return WEATHER[weatherForDay(day)].name;
}

export function weatherBlurb(day) {
  return WEATHER[weatherForDay(day)].blurb;
}

// The next seven days' weather, for the calendar strip.
export function weekAhead(day) {
  const out = [];
  for (let d = day; d < day + 7; d++) out.push(weatherForDay(d));
  return out;
}
