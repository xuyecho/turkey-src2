// scenery.js — the painted backdrops: one painter per stage, all in a
// warm autumn palette, drawn with parallax so the world feels deep.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';
import { drawBush, drawFencePost, drawHayBale, drawPie } from './sprites.js';

function skyGradient(ctx, top, bottom) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
}

function rollingHills(ctx, cameraX, color, baseY, amp, wavelength) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let sx = 0; sx <= VIEW_W; sx += 16) {
    const worldX = sx + cameraX;
    ctx.lineTo(sx, baseY - Math.sin(worldX / wavelength) * amp - Math.sin(worldX / (wavelength * 0.37)) * amp * 0.4);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function dirtGround(ctx, floorColor, lineColor) {
  ctx.fillStyle = floorColor;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = lineColor;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * scale, 17 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 30 * scale, y + 5 * scale, 34 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 32 * scale, y + 5 * scale, 36 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarnSilhouette(ctx, x, groundY) {
  ctx.fillStyle = '#a03d22';
  ctx.fillRect(x, groundY - 120, 170, 120);
  ctx.beginPath();
  ctx.moveTo(x - 12, groundY - 120);
  ctx.lineTo(x + 85, groundY - 178);
  ctx.lineTo(x + 182, groundY - 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7e3bb';
  ctx.fillRect(x + 62, groundY - 74, 46, 74);
  ctx.strokeStyle = '#7a2c16';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 62, groundY - 74); ctx.lineTo(x + 108, groundY);
  ctx.moveTo(x + 108, groundY - 74); ctx.lineTo(x + 62, groundY);
  ctx.stroke();
}

export function drawFarmyard(ctx, cameraX, world) {
  skyGradient(ctx, '#f7b733', '#fde3ae');
  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1080, 120, 54, 0, Math.PI * 2);
  ctx.fill();
  // Clouds and a pair of distant geese, drifting slower than the hills.
  const cloudOff = (cameraX * 0.15) % 1500;
  drawCloud(ctx, 300 - cloudOff, 92, 1);
  drawCloud(ctx, 760 - cloudOff, 150, 0.75);
  drawCloud(ctx, 1420 - cloudOff, 70, 1.15);
  ctx.strokeStyle = 'rgba(58, 36, 16, 0.55)';
  ctx.lineWidth = 2.5;
  for (const [bx, by] of [[520, 120], [566, 104], [612, 122]]) {
    ctx.beginPath();
    ctx.moveTo(bx - 11, by);
    ctx.quadraticCurveTo(bx - 4, by - 8, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 8, bx + 11, by);
    ctx.stroke();
  }
  rollingHills(ctx, cameraX * 0.3, '#d98a3a', GROUND_Y - 90, 26, 420);
  const barnX = 700 - (cameraX * 0.3) % 2600;
  drawBarnSilhouette(ctx, barnX, GROUND_Y - 58);
  drawBarnSilhouette(ctx, barnX + 2600, GROUND_Y - 58);
  rollingHills(ctx, cameraX * 0.6, '#b5522a', GROUND_Y - 30, 18, 300);
  dirtGround(ctx, '#8a5a33', '#6b4226');
  drawDecor(ctx, cameraX, world);
}

export function drawBarnInterior(ctx, cameraX, world) {
  // Inside the Big Red Barn: plank walls, a hay loft, shafts of light.
  ctx.fillStyle = '#7a3b1e';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let x = -((cameraX * 0.9) % 90); x < VIEW_W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
  }
  ctx.fillStyle = '#5d2c14';
  ctx.fillRect(0, 120, VIEW_W, 26); // loft beam
  ctx.fillStyle = 'rgba(255, 214, 120, 0.20)';
  for (const offset of [180, 560, 940]) {
    const sx = offset - (cameraX * 0.9) % 1280;
    ctx.beginPath();
    ctx.moveTo(sx, 0); ctx.lineTo(sx + 90, 0); ctx.lineTo(sx + 210, GROUND_Y); ctx.lineTo(sx + 60, GROUND_Y);
    ctx.closePath(); ctx.fill();
  }
  // Hanging tools on the wall: a saw and a spare knife rack (foreboding!).
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FRESH  EGGS  DAILY', 640, 84);
  dirtGround(ctx, '#6e4525', '#54331a');
  drawDecor(ctx, cameraX, world);
}

export function drawKitchen(ctx, cameraX, world) {
  // Grandma's Kitchen: tiled walls, a dresser of pies, hanging pans.
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.strokeStyle = 'rgba(140, 59, 29, 0.25)';
  ctx.lineWidth = 2;
  const tileOff = -((cameraX * 0.9) % 64);
  for (let x = tileOff; x < VIEW_W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
  }
  for (let y = 0; y < GROUND_Y; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // Window with gingham curtains.
  ctx.fillStyle = '#bfe3ee';
  ctx.fillRect(880, 70, 200, 170);
  ctx.fillStyle = '#c93b2e';
  ctx.fillRect(880, 70, 200, 26);
  for (let i = 0; i < 5; i++) ctx.fillRect(880 + i * 44, 70, 20, 26);
  ctx.strokeStyle = '#8c3b1d';
  ctx.lineWidth = 8;
  ctx.strokeRect(880, 70, 200, 170);
  // A shelf of pies cooling — the stakes, made visible.
  drawPie(ctx, 180, 200);
  drawPie(ctx, 300, 200);
  drawPie(ctx, 420, 200);
  ctx.fillStyle = '#8c5a2b';
  ctx.fillRect(120, 210, 340, 14);
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TONIGHT\u2019S MENU: ROAST TURKEY', 120, 180);
  dirtGround(ctx, '#a3703c', '#7d5527'); // kitchen boards
  drawDecor(ctx, cameraX, world);
}

// Bushes, fences and hay bales from the world chunks, in world order.
function drawDecor(ctx, cameraX, world) {
  for (const bush of world.itemsAround(cameraX, VIEW_W, 'bushes')) {
    drawBush(ctx, bush.x - cameraX, GROUND_Y, bush.scale);
  }
  for (const fence of world.itemsAround(cameraX, VIEW_W, 'fences')) {
    drawFencePost(ctx, fence.x - cameraX, GROUND_Y, false);
  }
  for (const hay of world.itemsAround(cameraX, VIEW_W, 'hays')) {
    drawHayBale(ctx, hay.x - cameraX, GROUND_Y);
  }
}

// The Freedom Fence at the goal: a gap in the fence and open sky beyond.
export function drawFreedomGate(ctx, gateX, cameraX) {
  const sx = gateX - cameraX;
  if (sx < -200 || sx > VIEW_W + 200) return;
  ctx.save();
  ctx.translate(sx, GROUND_Y);
  ctx.fillStyle = '#9a6a3c';
  ctx.fillRect(-70, -150, 12, 150);
  ctx.fillRect(58, -150, 12, 150);
  ctx.fillStyle = '#5d8a3c';
  ctx.beginPath();
  ctx.ellipse(0, -168, 86, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', 0, -162);
  ctx.restore();
}
