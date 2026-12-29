// screens.js — the title screen and the two end screens (escaped and
// caught). These carry the game's story at a glance, which is why they
// are drawn big, warm and readable even when shrunk to a thumbnail.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';
import { drawFarmer, drawHayBale, drawTurkey } from './sprites.js';

function autumnBackdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, '#f7b733');
  grad.addColorStop(1, '#fde3ae');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(150, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b5522a';
  ctx.beginPath();
  ctx.ellipse(300, GROUND_Y - 10, 420, 90, 0, Math.PI, Math.PI * 2);
  ctx.ellipse(1020, GROUND_Y - 4, 460, 110, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
}

function shadowText(ctx, text, x, y, font, fill) {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(58, 36, 16, 0.45)';
  ctx.fillText(text, x + 4, y + 5);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

export function drawTitleScreen(ctx, timeNow) {
  autumnBackdrop(ctx);
  drawHayBale(ctx, 108, GROUND_Y);
  drawHayBale(ctx, 1172, GROUND_Y);
  // The hero, mid-strut at the left, and Bram looming at the right,
  // clear of the words in the middle.
  drawTurkey(ctx, 268, GROUND_Y, {
    runPhase: timeNow * 6, facing: 1, dashing: false, hidden: false, hurt: false,
  });
  drawFarmer(ctx, 1018, GROUND_Y, {
    runPhase: timeNow * 5, lunging: false, searching: false,
  });

  ctx.fillStyle = 'rgba(58, 36, 16, 0.82)';
  ctx.beginPath();
  ctx.roundRect(190, 48, 900, 276, 22);
  ctx.fill();
  shadowText(ctx, 'FEATHER FRENZY', 640, 140, 'bold 84px Georgia, serif', '#ffe9b0');
  shadowText(ctx, 'Turkey on the Loose', 640, 200, 'italic bold 40px Georgia, serif', '#f2a81e');
  ctx.font = '23px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7e3bb';
  ctx.fillText('Thanksgiving is coming — and you are the main course.', 640, 246);
  ctx.fillText('Outrun Farmer Bram, dodge his carving knives,', 640, 276);
  ctx.fillText('and reach the Freedom Fence 1,500 m away!', 640, 306);

  ctx.fillStyle = 'rgba(58, 36, 16, 0.82)';
  ctx.beginPath();
  ctx.roundRect(360, 556, 560, 118, 16);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Arrows / WASD — run & jump · Down in hay — hide', 640, 596);
  ctx.fillText('Shift — dash · Corn & pie — points', 640, 630);
  const pulse = 0.75 + Math.sin(timeNow * 4) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Click or press Enter to RUN!', 640, 716);
  ctx.restore();
}

export function drawEndScreen(ctx, result) {
  autumnBackdrop(ctx);
  const { escaped, score, distanceM, bestScore } = result;
  if (escaped) {
    drawTurkey(ctx, 268, GROUND_Y, {
      runPhase: 2.2, facing: 1, dashing: true, hidden: false, hurt: false,
    });
    ctx.fillStyle = 'rgba(46, 84, 32, 0.88)';
  } else {
    // Caught: Bram stands over the turkey at the left of the screen.
    drawFarmer(ctx, 218, GROUND_Y, { runPhase: 0, lunging: false, searching: false });
    drawTurkey(ctx, 330, GROUND_Y, {
      runPhase: 0, facing: -1, dashing: false, hidden: false, hurt: true,
    });
    ctx.fillStyle = 'rgba(120, 32, 20, 0.88)';
  }
  ctx.beginPath();
  ctx.roundRect(240, 56, 800, 288, 22);
  ctx.fill();
  shadowText(ctx, escaped ? 'PARDONED!' : 'CAUGHT!', 640, 138, 'bold 76px Georgia, serif', '#ffe9b0');
  shadowText(
    ctx,
    escaped ? 'You escaped Thanksgiving dinner!' : 'Farmer Bram got his Thanksgiving dinner…',
    640, 192, 'italic bold 31px Georgia, serif', '#f7e3bb',
  );
  ctx.font = '27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.fillText(`Final score  ${Math.floor(score)}`, 640, 244);
  ctx.fillText(`Distance  ${Math.floor(distanceM)} m of 1,500 m`, 640, 284);
  if (bestScore > 0) ctx.fillText(`Best score  ${Math.floor(bestScore)}`, 640, 324);

  ctx.fillStyle = 'rgba(58, 36, 16, 0.82)';
  ctx.beginPath();
  ctx.roundRect(390, 566, 500, 66, 14);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Press Enter to run again', 640, 608);
}
