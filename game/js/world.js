// world.js — the scrolling world of Feather Frenzy: three stages from
// farmyard to barn to kitchen, laid out in deterministic chunks, with
// the corn, pies, hay bales, ovens and thrown knives that fill them.

import { GOAL_DISTANCE, GROUND_Y, STAGES } from './config.js';
import { makeRandom } from './random.js';

export const PX_PER_METRE = 50;
export const CHUNK_PX = 600;

export function stageAt(distanceM) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distanceM < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}

// Everything a chunk holds is decided by the chunk's own seed, so the
// world is the same on every run and in every screenshot.
export function chunkContents(chunkIndex) {
  const rng = makeRandom(1000 + chunkIndex * 77);
  const baseX = chunkIndex * CHUNK_PX;
  const stage = stageAt(baseX / PX_PER_METRE);
  const items = { corns: [], pies: [], hays: [], ovens: [], bushes: [], fences: [] };
  if (chunkIndex === 0) return items; // the turkey's own yard starts clear

  // A little trail of corn to follow, sometimes arcing over a jump.
  const cornCount = 3 + Math.floor(rng() * 3);
  const cornStart = baseX + 60 + rng() * 120;
  const arc = rng() > 0.55;
  for (let i = 0; i < cornCount; i++) {
    const lift = arc ? Math.sin((i / (cornCount - 1)) * Math.PI) * 90 : 0;
    items.corns.push({ x: cornStart + i * 52, y: GROUND_Y - 46 - lift, taken: false });
  }
  if (rng() > 0.82) items.pies.push({ x: baseX + 200 + rng() * 300, y: GROUND_Y - 40, taken: false });
  if (rng() > 0.45) items.hays.push({ x: baseX + 120 + rng() * 360 });
  if (stage === 2 && rng() > 0.35) {
    items.ovens.push({ x: baseX + 260 + rng() * 200, cycle: rng() * 4 });
  }
  const bushCount = 1 + Math.floor(rng() * 3);
  for (let i = 0; i < bushCount; i++) {
    items.bushes.push({ x: baseX + rng() * CHUNK_PX, scale: 0.8 + rng() * 0.7 });
  }
  if (stage < 2 && rng() > 0.5) items.fences.push({ x: baseX + 80 + rng() * 420 });
  return items;
}

export class World {
  constructor() {
    this.chunks = new Map(); // chunkIndex -> contents (kept once made)
    this.knives = []; // live thrown knives: {x, y, vx, vy, angle, spin}
    this.knifeTimer = 2.2; // seconds until the next knife is thrown
  }

  contents(chunkIndex) {
    if (!this.chunks.has(chunkIndex)) this.chunks.set(chunkIndex, chunkContents(chunkIndex));
    return this.chunks.get(chunkIndex);
  }

  // Every item of a kind in the window around the camera, for drawing
  // and for collision tests.
  itemsAround(cameraX, viewW, kind) {
    const found = [];
    const first = Math.max(0, Math.floor((cameraX - 100) / CHUNK_PX));
    const last = Math.floor((cameraX + viewW + 100) / CHUNK_PX);
    for (let c = first; c <= last; c++) {
      for (const item of this.contents(c)[kind]) found.push(item);
    }
    return found;
  }

  // The kitchen ovens flare on a four-second cycle: two seconds of
  // warning glow, then a burst of flame that burns a grounded turkey.
  ovenFlaring(oven, timeNow) {
    return (timeNow + oven.cycle) % 4 > 3.1;
  }

  ovenWarning(oven, timeNow) {
    const phase = (timeNow + oven.cycle) % 4;
    return phase > 2.2 && phase <= 3.1;
  }

  // Knives whistle in from the right at the turkey's height, faster and
  // more often the further the run has gone.
  updateKnives(dt, turkey, distanceM, timeNow) {
    this.knifeTimer -= dt;
    const interval = Math.max(0.85, 2.4 - distanceM / 700);
    if (this.knifeTimer <= 0) {
      this.knifeTimer = interval;
      const fromRight = turkey.x + 900;
      this.knives.push({
        x: fromRight,
        y: turkey.y - 52 - Math.random() * 30,
        vx: -560 - distanceM * 0.12,
        vy: 30,
        angle: Math.PI,
        spin: 9 + Math.random() * 5,
      });
    }
    for (const knife of this.knives) {
      knife.x += knife.vx * dt;
      knife.y += knife.vy * dt;
      knife.angle += knife.spin * dt;
    }
    this.knives = this.knives.filter((k) => k.x > turkey.x - 500 && k.y < 900);
    return timeNow;
  }
}

export function goalX() {
  return GOAL_DISTANCE * PX_PER_METRE;
}
