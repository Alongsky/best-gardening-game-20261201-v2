// Sunny Patch — keyboard and mouse.
// One job: turn clicks and keys into actions, and remember where the mouse is.

import { CROP_ORDER, CROPS } from './config.js';
import { applyTool, buySeeds, endDay, harvestAt, sellBasket } from './actions.js';
import { bedAtPoint, buttonAtPoint, packetAtPoint } from './render.js';
import { newGame } from './state.js';

export function attachInput(canvas, state, redraw) {
  function note(err) {
    if (err) state.message = err;
    redraw();
  }

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    state.mouse = { x, y };
    state.handPos = null; // the player holds the can now
    redraw();
  });

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    if (state.over) return;
    const btn = buttonAtPoint(x, y);
    if (btn === 'endDay') { note(endDay(state)); return; }
    if (btn === 'sell') { note(sellBasket(state)); return; }
    if (btn === 'can') { state.tool = { kind: 'can' }; state.message = 'Watering can in hand.'; redraw(); return; }
    if (btn === 'compost') { state.tool = { kind: 'compost' }; state.message = 'Compost in hand — click a planted bed.'; redraw(); return; }
    const packet = packetAtPoint(x, y);
    if (packet) {
      const crop = CROPS[CROP_ORDER[packet.index]];
      if (packet.buy) { note(buySeeds(state, crop.id, 1)); return; }
      state.tool = { kind: 'seed', crop: crop.id };
      state.message = `${crop.name} seeds in hand — click an empty bed. ${crop.blurb}`;
      redraw();
      return;
    }
    const bed = bedAtPoint(x, y);
    if (bed >= 0) {
      state.selectedBed = bed;
      // A ripe crop is harvested with one click, whatever the tool.
      const b = state.beds[bed];
      if (b.crop && b.progress >= 1) {
        note(harvestAt(state, bed));
        return;
      }
      note(applyTool(state, bed));
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      note(endDay(state));
      return;
    }
    if (state.over && (e.key === 'r' || e.key === 'R')) {
      const fresh = newGame();
      Object.assign(state, fresh);
      redraw();
      return;
    }
    if (state.over) return;
    const k = e.key.toLowerCase();
    if (k === 'w') { state.tool = { kind: 'can' }; state.message = 'Watering can in hand.'; redraw(); }
    if (k === 'c') { state.tool = { kind: 'compost' }; state.message = 'Compost in hand — click a planted bed.'; redraw(); }
    if (k === 's') { note(sellBasket(state)); }
    if (k === 'b') {
      if (state.tool.kind === 'seed') note(buySeeds(state, state.tool.crop, 1));
    }
    const n = Number.parseInt(k, 10);
    if (n >= 1 && n <= CROP_ORDER.length) {
      const crop = CROPS[CROP_ORDER[n - 1]];
      state.tool = { kind: 'seed', crop: crop.id };
      state.message = `${crop.name} seeds in hand — click an empty bed. ${crop.blurb}`;
      redraw();
    }
  });
}
