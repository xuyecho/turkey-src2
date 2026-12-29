// sprites.js — every character and prop in Feather Frenzy is drawn here
// with canvas paths: the turkey hero, Farmer Bram with his carving knife,
// the ovens, corn, hay bales and scenery. One function per thing drawn,
// each taking the 2d context and the thing's feet position.

export function drawTurkey(ctx, x, groundY, opts) {
  const { runPhase, facing, dashing, hidden, hurt } = opts;
  const bob = hidden ? 0 : Math.abs(Math.sin(runPhase)) * 5;
  const y = groundY - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  if (hidden) ctx.globalAlpha = 0.25;

  // Tail fan: five autumn feathers fanned behind the body.
  const fan = ['#b5522a', '#d98a3a', '#8c3b1d', '#e0aa4e', '#a03d22'];
  for (let i = 0; i < 5; i++) {
    const angle = -0.5 - i * 0.28;
    ctx.save();
    ctx.translate(-16, -34);
    ctx.rotate(angle);
    ctx.fillStyle = fan[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e3bb';
    ctx.beginPath();
    ctx.ellipse(0, -48, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs, scissoring with the run cycle.
  ctx.strokeStyle = '#e08a1e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = Math.sin(runPhase) * 14;
  ctx.beginPath();
  ctx.moveTo(-4, -18); ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(8, -18); ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Plump body.
  const bodyGrad = ctx.createLinearGradient(0, -64, 0, -14);
  bodyGrad.addColorStop(0, '#8a5a33');
  bodyGrad.addColorStop(1, '#6b4226');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -36, 30, 24, -0.12, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping harder while dashing.
  const flap = Math.sin(runPhase * (dashing ? 2 : 1)) * (dashing ? 10 : 5);
  ctx.fillStyle = '#74492a';
  ctx.beginPath();
  ctx.ellipse(-2, -36 + flap * 0.3, 17, 10, -0.5 + flap * 0.02, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head with wattle and beak.
  ctx.strokeStyle = '#7a4e2c';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(20, -46);
  ctx.quadraticCurveTo(32, -58, 34, -68);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.arc(35, -70, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c93b2e'; // wattle
  ctx.beginPath();
  ctx.ellipse(40, -60, 4.5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a81e'; // beak
  ctx.beginPath();
  ctx.moveTo(44, -72); ctx.lineTo(58, -68); ctx.lineTo(44, -64);
  ctx.closePath();
  ctx.fill();
  // Eye: wide with panic while the farmer is close, calm otherwise.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(38, -73, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20140a';
  ctx.beginPath();
  ctx.arc(39, -73, hurt ? 3.4 : 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, x, groundY, opts) {
  const { runPhase, lunging, searching } = opts;
  const bob = Math.abs(Math.sin(runPhase)) * 4;
  const y = groundY - bob;
  ctx.save();
  ctx.translate(x, y);

  // Boots and dungaree legs.
  ctx.strokeStyle = '#33506e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const stride = Math.sin(runPhase) * 16;
  ctx.beginPath();
  ctx.moveTo(-6, -52); ctx.lineTo(-6 + stride, 0);
  ctx.moveTo(8, -52); ctx.lineTo(8 - stride, 0);
  ctx.stroke();
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(-14 + stride, -4, 15, 6);
  ctx.fillRect(2 - stride, -4, 15, 6);

  // Checked shirt torso, leaning into the chase.
  ctx.save();
  ctx.rotate(lunging ? 0.22 : 0.1);
  ctx.fillStyle = '#b3402e';
  ctx.fillRect(-17, -108, 36, 60);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = -1; i < 3; i++) ctx.fillRect(-17 + i * 14, -108, 4, 60);
  for (let i = 0; i < 4; i++) ctx.fillRect(-17, -108 + i * 16, 36, 4);
  // Apron over the top: he came straight from carving duty.
  ctx.fillStyle = '#efe6d0';
  ctx.fillRect(-11, -100, 24, 44);
  ctx.restore();

  // Arm swinging the carving knife.
  const swing = lunging ? 0.9 : Math.sin(runPhase) * 0.45;
  ctx.save();
  ctx.translate(16, -98);
  ctx.rotate(-0.7 + swing);
  ctx.strokeStyle = '#caa06a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(20, 12);
  ctx.stroke();
  drawKnifeShape(ctx, 22, 14, 0.5);
  ctx.restore();

  // Head: straw hat, big moustache, determined eyebrows.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(2, -124, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c84a';
  ctx.fillRect(-18, -136, 42, 7);
  ctx.fillRect(-8, -148, 24, 13);
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.ellipse(6, -114, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -130); ctx.lineTo(4, -128);
  ctx.moveTo(10, -128); ctx.lineTo(17, -130);
  ctx.stroke();
  if (searching) {
    // A big question mark while he hunts for the hidden turkey.
    ctx.fillStyle = '#8c3b1d';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 4, -158);
  }
  ctx.restore();
}

// One carving knife, drawn at the origin pointing right; callers rotate it.
export function drawKnifeShape(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#6b4226'; // handle
  ctx.fillRect(-4, -3, 12, 6);
  const blade = ctx.createLinearGradient(8, 0, 34, 0);
  blade.addColorStop(0, '#dfe6ec');
  blade.addColorStop(1, '#9fb2c0');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(8, -5);
  ctx.lineTo(30, -5);
  ctx.quadraticCurveTo(40, 0, 30, 5);
  ctx.lineTo(8, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, x, groundY, flaring) {
  ctx.save();
  ctx.translate(x, groundY);
  // Cast-iron body with a door, a stovepipe and a warning glow.
  ctx.fillStyle = '#33383e';
  ctx.fillRect(-46, -104, 92, 104);
  ctx.fillStyle = '#22262b';
  ctx.fillRect(-34, -88, 68, 56);
  const glow = flaring ? '#ff7a26' : '#a33d12';
  const grad = ctx.createRadialGradient(0, -60, 4, 0, -60, 34);
  grad.addColorStop(0, flaring ? '#ffd23e' : '#ff9a3e');
  grad.addColorStop(1, glow);
  ctx.fillStyle = grad;
  ctx.fillRect(-28, -82, 56, 44);
  ctx.strokeStyle = '#14171a';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 16, -82); ctx.lineTo(i * 16, -38);
    ctx.stroke();
  }
  ctx.fillStyle = '#454b52';
  ctx.fillRect(28, -138, 10, 36);
  ctx.fillStyle = '#c93b2e';
  ctx.beginPath();
  ctx.arc(0, -96, 4, 0, Math.PI * 2);
  ctx.fill();
  if (flaring) {
    // Flame tongues bursting out of the door when the oven flares.
    ctx.fillStyle = 'rgba(255, 110, 20, 0.95)';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 20 - 11, -36);
      ctx.quadraticCurveTo(i * 20, -86, i * 20 + 11, -36);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffd23e';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 20 - 6, -36);
      ctx.quadraticCurveTo(i * 20, -64, i * 20 + 6, -36);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCorn(ctx, x, y, sway) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(sway) * 0.12);
  ctx.fillStyle = '#f2c21e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d99a16';
  ctx.lineWidth = 1.6;
  for (let r = -10; r <= 10; r += 5) {
    ctx.beginPath(); ctx.moveTo(-8, r); ctx.lineTo(8, r); ctx.stroke();
  }
  ctx.fillStyle = '#5d8a3c';
  ctx.beginPath();
  ctx.ellipse(-8, 8, 5, 12, -0.7, 0, Math.PI * 2);
  ctx.ellipse(8, 8, 5, 12, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPie(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath();
  ctx.ellipse(0, 4, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e08a3a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b5522a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(14, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, 3); ctx.lineTo(12, -3); ctx.stroke();
  ctx.fillStyle = '#fff7ea';
  ctx.beginPath();
  ctx.arc(0, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHayBale(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#d9a83e';
  ctx.beginPath();
  ctx.ellipse(0, -26, 46, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b5852a';
  ctx.lineWidth = 3;
  for (const r of [10, 18, 25]) {
    ctx.beginPath();
    ctx.ellipse(0, -26, r + 16, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8c5d14';
  ctx.beginPath();
  ctx.moveTo(-46, -26); ctx.lineTo(46, -26);
  ctx.stroke();
  ctx.restore();
}

export function drawFencePost(ctx, x, groundY, broken) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#9a6a3c';
  ctx.save();
  if (broken) ctx.rotate(0.5);
  ctx.fillRect(-5, -64, 10, 64);
  ctx.restore();
  ctx.fillRect(-26, -52, 52, 8);
  ctx.fillRect(-26, -28, 52, 8);
  ctx.restore();
}

export function drawBush(ctx, x, groundY, scale) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-4, -26, 8, 26);
  const greens = ['#c96a1e', '#e08a2a', '#a34d16'];
  const blobs = [[-26, -38, 22], [0, -52, 28], [26, -38, 22], [-12, -30, 18], [14, -30, 18]];
  blobs.forEach(([bx, by, r], i) => {
    ctx.fillStyle = greens[i % greens.length];
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}
