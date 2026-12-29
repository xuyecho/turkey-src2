// hud.js — the heads-up display drawn over the run: score, distance,
// hearts, stage name, a progress ribbon to the Freedom Fence, and the
// dash stamina bar. Everything the player needs at a glance.

import { GOAL_DISTANCE, VIEW_W } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#f7e3bb';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawHud(ctx, state) {
  const { score, distanceM, turkey, stageName, farmerGap } = state;

  panel(ctx, 18, 16, 330, 64);
  ctx.fillStyle = '#f7e3bb';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${Math.floor(score)}`, 36, 58);

  panel(ctx, 362, 16, 330, 64);
  ctx.fillStyle = '#f7e3bb';
  ctx.fillText(`Distance ${Math.floor(distanceM)} m`, 380, 58);

  // Hearts.
  panel(ctx, 706, 16, 168, 64);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 736 + i * 48, 48, i < turkey.hearts);
  }

  // Stage name, top right.
  panel(ctx, VIEW_W - 352, 16, 334, 64);
  ctx.fillStyle = '#f7e3bb';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(stageName, VIEW_W - 185, 57);

  // Progress ribbon along the bottom: turkey icon to the Freedom Fence.
  const frac = Math.min(1, distanceM / GOAL_DISTANCE);
  ctx.fillStyle = 'rgba(58, 36, 16, 0.65)';
  ctx.beginPath();
  ctx.roundRect(240, 756, 800, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#f2a81e';
  ctx.beginPath();
  ctx.roundRect(240, 756, 800 * frac, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('\u{1F983}', 228 + 800 * frac, 773);
  ctx.textAlign = 'right';
  ctx.fillText('FREEDOM FENCE \u{1F333}', 1052, 773);

  // Dash stamina under the hearts.
  ctx.fillStyle = 'rgba(58, 36, 16, 0.65)';
  ctx.beginPath();
  ctx.roundRect(706, 92, 168, 12, 6);
  ctx.fill();
  ctx.fillStyle = turkey.stamina > 25 ? '#7ec850' : '#e05a2a';
  ctx.beginPath();
  ctx.roundRect(706, 92, 168 * (turkey.stamina / 100), 12, 6);
  ctx.fill();

  // Danger vignette: the screen edges warm up as Bram closes in.
  if (farmerGap < 300) {
    const heat = 1 - farmerGap / 300;
    const grad = ctx.createRadialGradient(640, 400, 320, 640, 400, 760);
    grad.addColorStop(0, 'rgba(201, 59, 46, 0)');
    grad.addColorStop(1, `rgba(201, 59, 46, ${0.35 * heat})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, 800);
  }
}

function drawHeart(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? '#e03a2a' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.bezierCurveTo(-20, -4, -12, -20, 0, -9);
  ctx.bezierCurveTo(12, -20, 20, -4, 0, 12);
  ctx.fill();
  ctx.restore();
}

// Big centred banner text with a soft shadow, for stage changes and
// narrow-escape celebrations.
export function drawBanner(ctx, text, subText, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(58, 36, 16, 0.72)';
  ctx.beginPath();
  ctx.roundRect(290, 268, 700, 128, 18);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(text, 640, 330);
  ctx.font = '24px Georgia, serif';
  ctx.fillText(subText, 640, 368);
  ctx.restore();
}
