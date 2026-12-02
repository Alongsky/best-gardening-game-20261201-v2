// Sunny Patch — bootstrap.
// One job: open the page, pick the state (?shot= names a showcase scene),
// and keep the canvas painted.

import { CANVAS_H, CANVAS_W } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { sceneByName } from './scenes.js';
import { newGame } from './state.js';

const canvas = document.getElementById('garden');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? sceneByName(shot) : newGame();

function redraw() {
  render(ctx, state);
}

attachInput(canvas, state, redraw);
redraw();

// Expose the live state for play-testing in the console.
window.sunnyPatch = { state, redraw };
