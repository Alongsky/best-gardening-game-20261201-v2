// Sunny Patch — drawing one plant.
// One job: given a crop and a growth stage, paint it recognisably on the canvas.

import { CROPS } from './config.js';

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y0, y1, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Draw one plant of `cropId` at stage 0..3, rooted at (x, baseY), about `size` tall.
export function drawPlant(ctx, cropId, stage, x, baseY, size) {
  const crop = CROPS[cropId];
  if (!crop) return;
  const s = size / 60; // scale: size 60 draws at natural size

  if (stage === 0) {
    // Seeds: three little mounds in the soil.
    ctx.fillStyle = '#5d3a1e';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, baseY - 3 * s, 7 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    dot(ctx, x - 14 * s, baseY - 6 * s, 2.5 * s, '#e8d9a0');
    dot(ctx, x, baseY - 6 * s, 2.5 * s, '#e8d9a0');
    dot(ctx, x + 14 * s, baseY - 6 * s, 2.5 * s, '#e8d9a0');
    return;
  }

  if (stage === 1) {
    // Sprout: two small leaves on a short stem.
    stem(ctx, x, baseY, baseY - 16 * s, crop.leaf);
    leaf(ctx, x, baseY - 14 * s, 16 * s, -0.7, crop.leaf);
    leaf(ctx, x, baseY - 14 * s, 16 * s, 0.7, crop.leaf);
    return;
  }

  if (stage === 2) {
    // Growing: a bushy plant, crop-coloured, not yet fruiting.
    stem(ctx, x, baseY, baseY - 34 * s, crop.leaf);
    leaf(ctx, x, baseY - 18 * s, 26 * s, -0.9, crop.leaf);
    leaf(ctx, x, baseY - 18 * s, 26 * s, 0.9, crop.leaf);
    leaf(ctx, x, baseY - 30 * s, 22 * s, -0.3, crop.leaf);
    leaf(ctx, x, baseY - 30 * s, 22 * s, 0.3, crop.leaf);
    dot(ctx, x, baseY - 36 * s, 4 * s, '#f7e06a'); // a first flower bud
    return;
  }

  // Stage 3 — ripe: each crop shows its own fruit, big and unmistakable.
  if (cropId === 'lettuce') {
    leaf(ctx, x, baseY - 10 * s, 30 * s, -0.9, crop.leaf);
    leaf(ctx, x, baseY - 10 * s, 30 * s, 0.9, crop.leaf);
    leaf(ctx, x, baseY - 16 * s, 26 * s, -0.3, '#6db84a');
    leaf(ctx, x, baseY - 16 * s, 26 * s, 0.3, '#6db84a');
    dot(ctx, x, baseY - 14 * s, 13 * s, crop.fruit);
    dot(ctx, x - 6 * s, baseY - 18 * s, 5 * s, '#a5dd85');
  } else if (cropId === 'strawberry') {
    leaf(ctx, x, baseY - 12 * s, 26 * s, -0.8, crop.leaf);
    leaf(ctx, x, baseY - 12 * s, 26 * s, 0.8, crop.leaf);
    dot(ctx, x - 12 * s, baseY - 10 * s, 7 * s, crop.fruit);
    dot(ctx, x + 11 * s, baseY - 8 * s, 7 * s, crop.fruit);
    dot(ctx, x, baseY - 4 * s, 8 * s, crop.fruit);
    dot(ctx, x - 12 * s, baseY - 13 * s, 2 * s, '#ffd9de');
    dot(ctx, x, baseY - 7 * s, 2 * s, '#ffd9de');
  } else if (cropId === 'carrot') {
    leaf(ctx, x, baseY - 22 * s, 30 * s, -0.7, crop.leaf);
    leaf(ctx, x, baseY - 22 * s, 30 * s, 0.7, crop.leaf);
    leaf(ctx, x, baseY - 26 * s, 24 * s, 0, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(x - 9 * s, baseY - 2 * s);
    ctx.lineTo(x + 9 * s, baseY - 2 * s);
    ctx.lineTo(x, baseY + 12 * s);
    ctx.closePath();
    ctx.fill();
  } else if (cropId === 'tomato') {
    stem(ctx, x, baseY, baseY - 36 * s, crop.leaf);
    leaf(ctx, x, baseY - 18 * s, 26 * s, -0.9, crop.leaf);
    leaf(ctx, x, baseY - 18 * s, 26 * s, 0.9, crop.leaf);
    dot(ctx, x - 13 * s, baseY - 16 * s, 8 * s, crop.fruit);
    dot(ctx, x + 12 * s, baseY - 22 * s, 8 * s, crop.fruit);
    dot(ctx, x, baseY - 30 * s, 8 * s, crop.fruit);
    dot(ctx, x - 13 * s, baseY - 19 * s, 2.5 * s, '#ff8a7a');
    dot(ctx, x, baseY - 33 * s, 2.5 * s, '#ff8a7a');
  } else if (cropId === 'sunflower') {
    stem(ctx, x, baseY, baseY - 52 * s, crop.leaf);
    leaf(ctx, x, baseY - 20 * s, 22 * s, -0.8, crop.leaf);
    leaf(ctx, x, baseY - 20 * s, 22 * s, 0.8, crop.leaf);
    // The bloom: yellow petals around a brown heart.
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      leaf(ctx, x + Math.cos(a) * 13 * s, baseY - 54 * s + Math.sin(a) * 13 * s, 16 * s, a + Math.PI / 2, crop.fruit);
    }
    dot(ctx, x, baseY - 54 * s, 10 * s, '#6b4423');
  } else if (cropId === 'pumpkin') {
    leaf(ctx, x, baseY - 12 * s, 28 * s, -0.8, crop.leaf);
    leaf(ctx, x, baseY - 12 * s, 28 * s, 0.8, crop.leaf);
    dot(ctx, x - 12 * s, baseY - 6 * s, 12 * s, crop.fruit);
    dot(ctx, x + 13 * s, baseY - 5 * s, 11 * s, crop.fruit);
    ctx.strokeStyle = '#3f7d2e';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(x - 12 * s, baseY - 16 * s);
    ctx.quadraticCurveTo(x - 12 * s, baseY - 24 * s, x - 6 * s, baseY - 22 * s);
    ctx.stroke();
  }
}
