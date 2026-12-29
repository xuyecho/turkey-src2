// game.js — the orchestrator: owns the run's state machine (title,
// playing, paused, caught, escaped), the score, the camera, collisions
// between the turkey and everything that wants to eat it, and the
// posed scenes the screenshot maker uses.

import {
  CATCH_DISTANCE, CORN_SCORE, GOAL_DISTANCE, GROUND_Y, METRE_SCORE,
  PIE_SCORE, STAGES, VIEW_W,
} from './config.js';
import { Farmer } from './farmer.js';
import { drawBanner, drawHud } from './hud.js';
import { drawEndScreen, drawTitleScreen } from './screens.js';
import { drawBarnInterior, drawFarmyard, drawFreedomGate, drawKitchen } from './scenery.js';
import * as sprites from './sprites.js';
import { Turkey } from './turkey.js';
import { PX_PER_METRE, World, goalX, stageAt } from './world.js';

const STAGE_PAINTS = [drawFarmyard, drawBarnInterior, drawKitchen];

export class Game {
  constructor(canvas, input, sound) {
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.sound = sound;
    this.state = 'title';
    this.bestScore = 0;
    this.time = 0;
    this.reset();
  }

  reset() {
    this.world = new World();
    this.turkey = new Turkey(220);
    this.farmer = new Farmer(-80);
    this.cameraX = 0;
    this.score = 0;
    this.startX = this.turkey.x;
    this.stageIndex = 0;
    this.banner = null;
    this.result = null;
  }

  get distanceM() {
    return Math.max(0, (this.turkey.x - this.startX) / PX_PER_METRE);
  }

  startRun() {
    this.reset();
    this.state = 'playing';
    this.sound.unlock();
    this.sound.gobble();
  }

  finishRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    this.result = {
      escaped,
      score: this.score,
      distanceM: this.distanceM,
      bestScore: this.bestScore,
    };
    this.bestScore = Math.max(this.bestScore, this.score);
    this.sound.fanfare(escaped);
  }

  update(dt) {
    this.time += dt;
    if (this.input.takeMute()) this.sound.toggleMute();
    if (this.state === 'title') {
      if (this.input.takeConfirm()) this.startRun();
      return;
    }
    if (this.state === 'escaped' || this.state === 'caught') {
      if (this.input.takeConfirm()) this.state = 'title';
      return;
    }
    if (this.input.takePause()) {
      this.state = this.state === 'paused' ? 'playing' : 'paused';
    }
    if (this.state !== 'playing') return;

    const turkey = this.turkey;
    turkey.update(dt, this.input, this.world, this.sound);
    this.farmer.update(dt, turkey, this.sound);
    this.world.updateKnives(dt, turkey, this.distanceM, this.time);
    this.score += (turkey.speedNow > 0 ? turkey.speedNow * dt / PX_PER_METRE : 0) * METRE_SCORE;

    this.checkPickups();
    this.checkHazards();
    if (this.state !== 'playing') return;

    // Stage changes get a banner and a fresh coat of paint.
    const stage = stageAt(this.distanceM);
    if (stage !== this.stageIndex) {
      this.stageIndex = stage;
      this.banner = { text: STAGES[stage].name, sub: 'It gets hotter from here…', ttl: 2.4 };
      this.sound.gobble();
    }
    if (this.banner) {
      this.banner.ttl -= dt;
      if (this.banner.ttl <= 0) this.banner = null;
    }

    if (turkey.x >= goalX() + this.startX - 220) this.finishRun(true);
    this.cameraX = Math.max(0, turkey.x - 430);
    this.sound.updateMusic(dt, true);
  }

  checkPickups() {
    const turkey = this.turkey;
    const midY = turkey.y - 40;
    for (const corn of this.world.itemsAround(turkey.x - 120, 240, 'corns')) {
      if (!corn.taken && Math.abs(corn.x - turkey.x) < 38 && Math.abs(corn.y - midY) < 54) {
        corn.taken = true;
        this.score += CORN_SCORE;
        this.sound.munch();
      }
    }
    for (const pie of this.world.itemsAround(turkey.x - 120, 240, 'pies')) {
      if (!pie.taken && Math.abs(pie.x - turkey.x) < 44 && Math.abs(pie.y - midY) < 56) {
        pie.taken = true;
        this.score += PIE_SCORE;
        turkey.stamina = 100;
        this.sound.munch();
      }
    }
  }

  checkHazards() {
    const turkey = this.turkey;

    // Thrown carving knives.
    for (const knife of this.world.knives) {
      const hitsX = Math.abs(knife.x - turkey.x) < 30;
      const hitsY = knife.y > turkey.y - 78 && knife.y < turkey.y;
      if (hitsX && hitsY && turkey.invincibleFor <= 0) {
        knife.x = -9999; // spent
        if (turkey.hurt(this.sound)) return this.finishRun(false);
      }
    }

    // Kitchen ovens, mid-flare.
    if (stageAt(this.distanceM) === 2) {
      for (const oven of this.world.itemsAround(turkey.x - 160, 320, 'ovens')) {
        const inRange = Math.abs(oven.x - turkey.x) < 60;
        if (inRange && turkey.onGround && this.world.ovenFlaring(oven, this.time)) {
          if (turkey.hurt(this.sound)) return this.finishRun(false);
        }
      }
    }

    // Farmer Bram's hands.
    const gap = turkey.x - this.farmer.x;
    if (gap < CATCH_DISTANCE && !turkey.hidden && turkey.invincibleFor <= 0) {
      const died = turkey.hurt(this.sound);
      this.farmer.getShoved();
      this.sound.thud();
      if (died) return this.finishRun(false);
      this.banner = { text: 'NARROW ESCAPE!', sub: 'He nearly had you — keep running!', ttl: 1.6 };
    }
  }

  draw() {
    const ctx = this.ctx;
    if (this.state === 'title') {
      drawTitleScreen(ctx, this.time);
      return;
    }
    if (this.state === 'escaped' || this.state === 'caught') {
      drawEndScreen(ctx, this.result);
      return;
    }
    const cameraX = this.cameraX;
    STAGE_PAINTS[this.stageIndex](ctx, cameraX, this.world);
    drawFreedomGate(ctx, goalX() + this.startX - 220, cameraX);

    // Ovens stand on the kitchen floor, drawn over the backdrop.
    if (this.stageIndex === 2) {
      for (const oven of this.world.itemsAround(cameraX, VIEW_W, 'ovens')) {
        sprites.drawOven(ctx, oven.x - cameraX, GROUND_Y, this.world.ovenFlaring(oven, this.time));
        if (this.world.ovenWarning(oven, this.time)) {
          ctx.fillStyle = '#c93b2e';
          ctx.font = 'bold 30px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', oven.x - cameraX, GROUND_Y - 158);
        }
      }
    }

    // Uneaten pickups.
    for (const corn of this.world.itemsAround(cameraX, VIEW_W, 'corns')) {
      if (!corn.taken) sprites.drawCorn(ctx, corn.x - cameraX, corn.y, this.time * 2 + corn.x);
    }
    for (const pie of this.world.itemsAround(cameraX, VIEW_W, 'pies')) {
      if (!pie.taken) sprites.drawPie(ctx, pie.x - cameraX, pie.y);
    }

    this.farmer.draw(ctx, sprites, cameraX);
    this.turkey.draw(ctx, sprites, cameraX);

    // Knives in flight, spinning.
    for (const knife of this.world.knives) {
      sprites.drawKnifeShape(ctx, knife.x - cameraX, knife.y, knife.angle);
    }

    drawHud(ctx, {
      score: this.score,
      distanceM: this.distanceM,
      turkey: this.turkey,
      stageName: STAGES[this.stageIndex].name,
      farmerGap: this.turkey.x - this.farmer.x,
    });

    if (this.banner) {
      const alpha = Math.min(1, this.banner.ttl / 0.5);
      drawBanner(ctx, this.banner.text, this.banner.sub, alpha);
    }
    if (this.state === 'paused') {
      ctx.fillStyle = 'rgba(42, 22, 8, 0.6)';
      ctx.fillRect(0, 0, VIEW_W, 800);
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', 640, 410);
    }
    if (this.sound.muted) {
      ctx.fillStyle = 'rgba(58,36,16,0.8)';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('MUTED', VIEW_W - 20, 790);
    }
  }

  // Posed scenes for the maker's screenshots: real game state, frozen
  // at its most readable moment. main.js renders these when ?shot= is set.
  setupShot(name) {
    this.reset();
    this.state = 'playing';
    const turkey = this.turkey;
    if (name === 'title') {
      this.state = 'title';
      return;
    }
    if (name === 'chase') {
      turkey.x = 5200;
      turkey.runPhase = 2.4;
      this.farmer.x = turkey.x - 250;
      this.farmer.runPhase = 3.1;
      this.score = 1375;
      this.world.knives.push({ x: turkey.x + 330, y: turkey.y - 66, vx: 0, vy: 0, angle: 2.6, spin: 0 });
    } else if (name === 'kitchen') {
      turkey.x = 57500;
      turkey.runPhase = 1.2;
      turkey.hearts = 2;
      this.score = 3425;
      this.stageIndex = 2;
      // Pose the next oven ahead mid-flare, clearly in the turkey's
      // path: stand her a run-up before it, Bram a stride behind her.
      const ovens = this.world.itemsAround(turkey.x, 1600, 'ovens')
        .filter((oven) => oven.x > turkey.x + 200);
      if (ovens.length) {
        const oven = ovens[0];
        oven.cycle = 3.5 - (this.time % 4);
        turkey.x = oven.x - 330;
      }
      this.farmer.x = turkey.x - 300;
      this.farmer.runPhase = 0.6;
      this.world.knives.push({ x: turkey.x + 420, y: turkey.y - 90, vx: 0, vy: 0, angle: 2.9, spin: 0 });
    } else if (name === 'escaped') {
      this.finishRun(true);
      this.result.score = 5125;
      this.result.distanceM = GOAL_DISTANCE;
      this.result.bestScore = 5125;
      return;
    }
    this.cameraX = Math.max(0, turkey.x - 430);
    this.stageIndex = stageAt(this.distanceM);
    if (name === 'kitchen') this.stageIndex = 2;
  }
}
