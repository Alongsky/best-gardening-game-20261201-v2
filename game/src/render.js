// Sunny Patch — everything the player sees.
// One job: paint the whole game on the canvas, and say what is under a point.

import {
  BED_COLS, BED_COUNT, CANVAS_H, CANVAS_W, CROP_ORDER, CROPS,
  DAYS_PER_SEASON, SEASONS, YEAR_DAYS, seasonOfDay,
} from './config.js';
import { moistureColor, moistureLabel } from './soil.js';
import { cropOf, isRipe, stageOf } from './state.js';
import { weatherForDay } from './rng.js';
import { drawPlant } from './plants.js';

export const TOP_H = 56;
export const CAL_Y = 60;
export const CAL_CELL_W = 42;
export const CAL_CELL_H = 30;
export const CAL_GAP = 2;
export const CAL_X = 25;
export const GARDEN_Y = 110;
export const BED_W = 300;
export const BED_H = 138;
export const BED_GAP_X = 16;
export const BED_GAP_Y = 11;
export const GARDEN_X = 16;
export const BOTTOM_Y = 556;

export function bedRect(i) {
  const col = i % BED_COLS;
  const row = Math.floor(i / BED_COLS);
  return {
    x: GARDEN_X + col * (BED_W + BED_GAP_X),
    y: GARDEN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function packetRect(i) {
  return { x: 16 + i * 100, y: 584, w: 92, h: 112 };
}

export const END_DAY_BTN = { x: CANVAS_W - 176, y: 10, w: 160, h: 36 };
export const SELL_BTN = { x: 1120, y: 664, w: 128, h: 34 };
export const CAN_BTN = { x: 648, y: 668, w: 110, h: 34 };
export const COMPOST_BTN = { x: 766, y: 668, w: 110, h: 34 };

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function bedAtPoint(x, y) {
  for (let i = 0; i < BED_COUNT; i++) if (inRect(x, y, bedRect(i))) return i;
  return -1;
}

export function packetAtPoint(x, y) {
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const r = packetRect(i);
    if (inRect(x, y, r)) return { index: i, buy: y > r.y + r.h - 24 };
  }
  return null;
}

export function buttonAtPoint(x, y) {
  if (inRect(x, y, END_DAY_BTN)) return 'endDay';
  if (inRect(x, y, SELL_BTN)) return 'sell';
  if (inRect(x, y, CAN_BTN)) return 'can';
  if (inRect(x, y, COMPOST_BTN)) return 'compost';
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// --- small icons, all drawn, nothing loaded ---

export function drawSunIcon(ctx, x, y, r) {
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2));
    ctx.lineTo(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6));
    ctx.stroke();
  }
}

export function drawCloudIcon(ctx, x, y, s, color = '#ffffff') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 7 * s, 0, Math.PI * 2);
  ctx.arc(x + 8 * s, y - 3 * s, 6 * s, 0, Math.PI * 2);
  ctx.arc(x + 16 * s, y, 7 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 7 * s, y, 23 * s, 6 * s);
}

export function drawRainIcon(ctx, x, y, s) {
  drawCloudIcon(ctx, x, y, s, '#dfe9f2');
  ctx.fillStyle = '#3f8fd2';
  for (const dx of [0, 7, 14]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + 11 * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWeatherIcon(ctx, kind, x, y, s = 1) {
  if (kind === 'rain') drawRainIcon(ctx, x, y, s);
  else if (kind === 'cloudy') drawCloudIcon(ctx, x, y, s, '#e8eef4');
  else drawSunIcon(ctx, x, y, 8 * s);
}

export function drawWateringCan(ctx, x, y, s, tilt = -0.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  // Body.
  ctx.fillStyle = '#2f7d4f';
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.lineTo(18, -14);
  ctx.lineTo(24, 16);
  ctx.lineTo(-16, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a9a62';
  ctx.fillRect(-22, -18, 40, 6);
  // Spout.
  ctx.strokeStyle = '#2f7d4f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.lineTo(38, -22);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.arc(40, -24, 6, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#245c3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-20, 0, 12, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawWaterDrops(ctx, x, y) {
  ctx.fillStyle = '#4aa3df';
  for (const [dx, dy, r] of [[0, 0, 3], [8, 8, 2.5], [-4, 12, 2.5], [12, 18, 2]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- the bars ---

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2e6b34';
  ctx.fillRect(0, 0, CANVAS_W, TOP_H);
  drawSunIcon(ctx, 34, 28, 11);
  text(ctx, 'Sunny Patch', 54, 29, 26, '#ffffff');
  const season = seasonOfDay(state.day);
  const weather = weatherForDay(state.day);
  const mid = `Day ${state.day} of ${YEAR_DAYS}  ·  ${season.name}  ·  ${weather === 'rain' ? 'Rainy' : weather === 'cloudy' ? 'Cloudy' : 'Sunny'}`;
  text(ctx, mid, CANVAS_W / 2, 29, 19, '#eaf6df', 'center');
  // Coins.
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(CANVAS_W - 330, 28, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b98a12';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '¢', CANVAS_W - 330, 29, 14, '#7a5b00', 'center');
  text(ctx, `${state.coins} coins`, CANVAS_W - 312, 29, 18, '#ffffff');
  // End Day button.
  ctx.fillStyle = '#f2c531';
  roundRect(ctx, END_DAY_BTN.x, END_DAY_BTN.y, END_DAY_BTN.w, END_DAY_BTN.h, 8);
  ctx.fill();
  text(ctx, 'END DAY  ⏎', END_DAY_BTN.x + END_DAY_BTN.w / 2, END_DAY_BTN.y + 19, 16, '#4a3200', 'center');
}

function drawCalendar(ctx, state) {
  for (let d = 1; d <= YEAR_DAYS; d++) {
    const i = d - 1;
    const x = CAL_X + i * (CAL_CELL_W + CAL_GAP);
    const season = SEASONS[Math.floor(i / DAYS_PER_SEASON)];
    ctx.fillStyle = season.color;
    ctx.globalAlpha = d < state.day ? 0.45 : 1;
    roundRect(ctx, x, CAL_Y, CAL_CELL_W, CAL_CELL_H, 5);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (d === state.day) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, x - 1, CAL_Y - 1, CAL_CELL_W + 2, CAL_CELL_H + 2, 6);
      ctx.stroke();
    }
    text(ctx, `${d}`, x + 9, CAL_Y + 12, 13, '#20301a');
    const w = weatherForDay(d);
    if (w === 'rain') drawRainIcon(ctx, x + 26, CAL_Y + 8, 0.55);
    else if (w === 'cloudy') drawCloudIcon(ctx, x + 24, CAL_Y + 8, 0.55, '#ffffff');
    else drawSunIcon(ctx, x + 30, CAL_Y + 15, 5);
  }
  // Season names under each group of seven days.
  for (let g = 0; g < 4; g++) {
    const cx = CAL_X + (g * 7 + 3) * (CAL_CELL_W + CAL_GAP) + CAL_CELL_W / 2;
    text(ctx, `${SEASONS[g].name.toUpperCase()} ${g * 7 + 1}–${g * 7 + 7}`, cx, CAL_Y + CAL_CELL_H + 11, 11, SEASONS[g].dark, 'center');
  }
}

function drawBed(ctx, state, i) {
  const bed = state.beds[i];
  const r = bedRect(i);
  const crop = cropOf(bed);
  const ripe = isRipe(bed);

  // Soil: dark when wet, pale when dry; cracked when parched.
  ctx.fillStyle = moistureColor(bed.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a2f16';
  ctx.lineWidth = 3;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  if (ripe) {
    ctx.strokeStyle = '#ffe14d';
    ctx.lineWidth = 4;
    roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10);
    ctx.stroke();
  }
  if (bed.moisture < 15 && !crop) {
    ctx.strokeStyle = '#3d2712';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 40, r.y + 60);
    ctx.lineTo(r.x + 90, r.y + 95);
    ctx.lineTo(r.x + 140, r.y + 70);
    ctx.moveTo(r.x + 180, r.y + 55);
    ctx.lineTo(r.x + 230, r.y + 100);
    ctx.stroke();
  }

  // Plants, three across the bed.
  if (crop) {
    const stage = stageOf(bed);
    for (const dx of [70, 150, 230]) {
      drawPlant(ctx, bed.crop, stage, r.x + dx, r.y + r.h - 34, 58);
    }
  } else {
    text(ctx, 'empty bed', r.x + r.w / 2, r.y + 58, 16, 'rgba(255,255,255,0.75)', 'center');
  }

  // Name + status line at the top of the bed.
  const label = crop ? crop.name : `Bed ${i + 1}`;
  text(ctx, label, r.x + 12, r.y + 16, 15, '#ffffff');
  let status = '';
  let statusColor = '#ffffff';
  if (crop) {
    if (ripe) { status = 'RIPE! Click to harvest'; statusColor = '#ffe14d'; }
    else if (bed.moisture < 25) { status = 'DRY — water me!'; statusColor = '#ffb3a0'; }
    else {
      const left = Math.max(1, Math.ceil((1 - bed.progress) * crop.days));
      status = `growing · ~${left} day${left > 1 ? 's' : ''} left`;
    }
  } else if (bed.moisture < 25) {
    status = 'dry soil';
    statusColor = '#ffd9c2';
  }
  if (status) text(ctx, status, r.x + r.w - 12, r.y + 16, 13, statusColor, 'right');
  if (crop && crop.season === seasonOfDay(state.day).id) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, r.x + 8, r.y + 28, 112, 18, 9);
    ctx.fill();
    drawSunIcon(ctx, r.x + 20, r.y + 37, 6);
    text(ctx, 'in season!', r.x + 32, r.y + 37, 12, '#ffe14d');
  }
  if (bed.compost) {
    text(ctx, '✿ compost', r.x + r.w - 12, r.y + 36, 12, '#e8d9a0', 'right');
  }

  // Moisture bar along the bottom of the bed.
  const barX = r.x + 12;
  const barW = r.w - 24;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, barX, r.y + r.h - 20, barW, 9, 4);
  ctx.fill();
  ctx.fillStyle = bed.moisture >= 25 ? '#4aa3df' : '#e07b2e';
  const fillW = Math.max(4, (barW * bed.moisture) / 100);
  roundRect(ctx, barX, r.y + r.h - 20, fillW, 9, 4);
  ctx.fill();
  text(ctx, `soil ${moistureLabel(bed.moisture)} ${Math.round(bed.moisture)}%`, barX, r.y + r.h - 29, 11, '#ffffff');
}

function drawSeedPackets(ctx, state) {
  text(ctx, 'SEED PACKETS — click to plant, BUY for more', 16, 572, 13, '#5b3a16');
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const crop = CROPS[CROP_ORDER[i]];
    const r = packetRect(i);
    const selected = state.tool.kind === 'seed' && state.tool.crop === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#fdf6e3';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e0a800' : '#b98a5a';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    drawPlant(ctx, crop.id, 3, r.x + r.w / 2, r.y + 52, 40);
    text(ctx, crop.name, r.x + r.w / 2, r.y + 66, 13, '#20301a', 'center');
    const owned = state.seeds[crop.id] ?? 0;
    text(ctx, `own ${owned}  ·  ${crop.days}d`, r.x + r.w / 2, r.y + 82, 11, '#5b3a16', 'center');
    ctx.fillStyle = '#2e6b34';
    roundRect(ctx, r.x + 6, r.y + r.h - 22, r.w - 12, 18, 5);
    ctx.fill();
    text(ctx, `BUY +1 · ${crop.seedCost}¢`, r.x + r.w / 2, r.y + r.h - 12, 11, '#ffffff', 'center');
  }
}

function toolName(state) {
  if (state.tool.kind === 'can') return 'Watering can';
  if (state.tool.kind === 'compost') return 'Compost';
  return `${CROPS[state.tool.crop].name} seeds`;
}

function drawToolPanel(ctx, state) {
  const x = 624;
  text(ctx, 'IN YOUR HAND', x, 572, 13, '#5b3a16');
  // Big tool display.
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, x, 584, 260, 76, 10);
  ctx.fill();
  ctx.strokeStyle = '#b98a5a';
  ctx.lineWidth = 2;
  roundRect(ctx, x, 584, 260, 76, 10);
  ctx.stroke();
  if (state.tool.kind === 'can') {
    drawWateringCan(ctx, x + 52, 622, 1.15, -0.2);
    text(ctx, 'Watering can — in hand', x + 100, 612, 15, '#20301a');
    text(ctx, 'click a bed to water it', x + 100, 634, 12, '#5b3a16');
  } else if (state.tool.kind === 'compost') {
    text(ctx, '✿', x + 52, 622, 34, '#7a5b00', 'center');
    text(ctx, 'Compost — in hand', x + 100, 612, 15, '#20301a');
    text(ctx, 'click a planted bed to feed it', x + 100, 634, 12, '#5b3a16');
  } else {
    const crop = CROPS[state.tool.crop];
    drawPlant(ctx, crop.id, 3, x + 52, 648, 40);
    text(ctx, `${crop.name} seeds — in hand`, x + 100, 612, 15, '#20301a');
    text(ctx, 'click an empty bed to plant', x + 100, 634, 12, '#5b3a16');
  }
  // Tool switch buttons.
  for (const [btn, label, active] of [
    [CAN_BTN, 'CAN [W]', state.tool.kind === 'can'],
    [COMPOST_BTN, `COMPOST [C] ×${state.compost}`, state.tool.kind === 'compost'],
  ]) {
    ctx.fillStyle = active ? '#2e6b34' : '#e8dcc0';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    text(ctx, label, btn.x + btn.w / 2, btn.y + 18, 13, active ? '#ffffff' : '#5b3a16', 'center');
  }
}

function drawBasket(ctx, state) {
  const x = 912;
  text(ctx, 'HARVEST BASKET', x, 572, 13, '#5b3a16');
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, x, 584, 352, 76, 10);
  ctx.fill();
  ctx.strokeStyle = '#b98a5a';
  ctx.lineWidth = 2;
  roundRect(ctx, x, 584, 352, 76, 10);
  ctx.stroke();
  const entries = Object.entries(state.basket);
  if (entries.length === 0) {
    text(ctx, 'Empty — harvest ripe crops to fill it.', x + 14, 622, 14, '#8a7a5a');
  } else {
    let cx = x + 14;
    let cy = 612;
    for (const [id, n] of entries) {
      const crop = CROPS[id];
      drawPlant(ctx, id, 3, cx + 18, cy + 22, 26);
      text(ctx, `${crop.name} ×${n}`, cx + 38, cy + 12, 13, '#20301a');
      cx += 118;
      if (cx > x + 240) { cx = x + 14; cy += 30; }
    }
  }
  ctx.fillStyle = '#2e6b34';
  roundRect(ctx, SELL_BTN.x, SELL_BTN.y, SELL_BTN.w, SELL_BTN.h, 8);
  ctx.fill();
  text(ctx, 'SELL ALL [S]', SELL_BTN.x + SELL_BTN.w / 2, SELL_BTN.y + 18, 14, '#ffffff', 'center');
  text(ctx, `Compost ×${state.compost}  ·  sold ${state.soldTotal}¢ so far`, x, 681, 12, '#5b3a16');
}

function drawHandCan(ctx, state) {
  if (state.tool.kind !== 'can') return;
  const hand = state.handPos || state.mouse || { x: 640, y: 300 };
  drawWateringCan(ctx, hand.x, hand.y, 1.0, -0.25);
  const bed = bedAtPoint(hand.x, hand.y);
  if (bed >= 0 && state.beds[bed].crop) {
    drawWaterDrops(ctx, hand.x + 42, hand.y - 6);
  }
}

function drawSeasonOver(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,20,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, 340, 220, 600, 240, 16);
  ctx.fill();
  text(ctx, 'Season complete!', 640, 280, 32, '#2e6b34', 'center');
  text(ctx, `You harvested ${state.harvestedTotal} crops and sold ${state.soldTotal} coins of produce.`, 640, 330, 17, '#20301a', 'center');
  text(ctx, 'Press R to start a new year.', 640, 380, 17, '#5b3a16', 'center');
}

export function render(ctx, state) {
  // Sky + grass backdrop.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#bfe3f0');
  sky.addColorStop(0.45, '#d8ecd2');
  sky.addColorStop(1, '#cfe8b8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  for (let i = 0; i < BED_COUNT; i++) drawBed(ctx, state, i);

  // Bottom panel.
  ctx.fillStyle = '#c99a5e';
  ctx.fillRect(0, BOTTOM_Y, CANVAS_W, CANVAS_H - BOTTOM_Y);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(0, BOTTOM_Y, CANVAS_W, 4);
  // The game's message, one line across the bottom strip, clear of buttons.
  text(ctx, state.message, CANVAS_W / 2, 712, 12, '#20301a', 'center');
  drawSeedPackets(ctx, state);
  drawToolPanel(ctx, state);
  drawBasket(ctx, state);
  drawHandCan(ctx, state);
  if (state.over) drawSeasonOver(ctx, state);
}
