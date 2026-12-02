// Sunny Patch — fixed showcase states for the screenshots.
// One job: build the four scenes the screenshots show, deterministically.
// These are ordinary game states reached by playing; the ?shot= parameter only
// picks which one the page opens on, so a screenshot is a real render.

import { CROPS } from './config.js';
import { newGame } from './state.js';

function setBed(state, i, cropId, progress, moisture, compost = false) {
  const bed = state.beds[i];
  bed.crop = cropId;
  bed.progress = progress;
  bed.moisture = moisture;
  bed.compost = compost;
}

function setSeeds(state, seeds) {
  for (const [id, n] of Object.entries(seeds)) state.seeds[id] = n;
}

// Cover: summer, beds at every stage, can in hand over a thirsty bed.
export function sceneGrow() {
  const s = newGame();
  s.day = 11;
  s.coins = 63;
  setBed(s, 0, 'lettuce', 1, 82);
  setBed(s, 1, 'tomato', 0.55, 64);
  setBed(s, 2, 'carrot', 1, 48);
  setBed(s, 3, 'sunflower', 0.8, 71);
  setBed(s, 4, 'strawberry', 0.35, 58);
  setBed(s, 5, 'tomato', 1, 30, true);
  setBed(s, 6, 'pumpkin', 0.5, 18); // dry — the can is watering it
  setBed(s, 7, 'lettuce', 0.15, 90);
  setBed(s, 8, 'carrot', 0.75, 66);
  setBed(s, 9, 'sunflower', 1, 55);
  setBed(s, 10, 'strawberry', 1, 40);
  setBed(s, 11, 'pumpkin', 0.2, 77);
  s.basket = { lettuce: 2, tomato: 3 };
  s.compost = 3;
  s.tool = { kind: 'can' };
  s.handPos = { x: 700, y: 300 };
  s.message = 'Summer day 11 — tomatoes love it. Water the dry pumpkin bed!';
  return s;
}

// Spring planting: fresh sprouts, damp soil, a seed packet in hand.
export function scenePlant() {
  const s = newGame();
  s.day = 2;
  s.coins = 34;
  setBed(s, 0, 'lettuce', 0.5, 95);
  setBed(s, 1, 'strawberry', 0.33, 92);
  setBed(s, 2, 'carrot', 0.2, 88);
  setBed(s, 3, 'lettuce', 0, 96);
  setBed(s, 4, 'tomato', 0, 90);
  setSeeds(s, { lettuce: 3, strawberry: 2, carrot: 3, tomato: 2, sunflower: 2, pumpkin: 1 });
  s.tool = { kind: 'seed', crop: 'tomato' };
  s.message = 'Spring day 2 — tomato seeds in hand. Click an empty bed to plant.';
  return s;
}

// Harvest: ripe rows, a full basket, coins from selling.
export function sceneHarvest() {
  const s = newGame();
  s.day = 12;
  s.coins = 112;
  setBed(s, 0, 'tomato', 1, 45, true);
  setBed(s, 1, 'tomato', 1, 52);
  setBed(s, 2, 'carrot', 1, 60);
  setBed(s, 3, 'sunflower', 1, 58);
  setBed(s, 4, 'lettuce', 1, 70);
  setBed(s, 5, 'strawberry', 1, 66);
  setBed(s, 6, 'pumpkin', 0.85, 50);
  setBed(s, 7, 'carrot', 0.4, 80);
  setBed(s, 8, 'lettuce', 0.6, 84);
  setBed(s, 9, 'tomato', 0.3, 76);
  setBed(s, 10, 'sunflower', 0.5, 72);
  setBed(s, 11, 'strawberry', 0.35, 88);
  s.basket = { tomato: 6, carrot: 4, lettuce: 4, sunflower: 2 };
  s.compost = 5;
  s.soldTotal = 48;
  s.harvestedTotal = 16;
  s.tool = { kind: 'can' };
  s.handPos = { x: 340, y: 300 };
  s.message = 'Summer day 12 — everything is ripe! Click a glowing bed to harvest.';
  return s;
}

// Autumn rain: pumpkins ripening, rain watering every bed for free.
export function sceneAutumn() {
  const s = newGame();
  s.day = 18;
  s.coins = 87;
  setBed(s, 0, 'pumpkin', 0.9, 100);
  setBed(s, 1, 'pumpkin', 1, 100);
  setBed(s, 2, 'carrot', 1, 100, true);
  setBed(s, 3, 'pumpkin', 0.65, 96);
  setBed(s, 4, 'lettuce', 0.4, 98);
  setBed(s, 5, 'strawberry', 0.7, 94);
  setBed(s, 6, 'tomato', 0.5, 97);
  setBed(s, 7, 'sunflower', 0.8, 99);
  setBed(s, 8, 'pumpkin', 0.35, 100);
  setBed(s, 9, 'carrot', 0.6, 95);
  setBed(s, 10, 'lettuce', 1, 93);
  setBed(s, 11, 'pumpkin', 0.55, 98);
  s.basket = { pumpkin: 2, carrot: 2 };
  s.compost = 4;
  s.tool = { kind: 'compost' };
  s.message = 'Autumn day 18 — rain soaks every bed for free. Pumpkins love autumn!';
  return s;
}

export const SCENES = {
  grow: sceneGrow,
  plant: scenePlant,
  harvest: sceneHarvest,
  autumn: sceneAutumn,
};

// Pick a scene by name; anything unknown opens a fresh spring morning.
export function sceneByName(name) {
  const build = SCENES[name] || null;
  return build ? build() : newGame();
}

export { CROPS };
