// turkey.js — the hero: a very motivated turkey. Runs, jumps, dashes,
// and hides in hay bales; takes a knock and bursts free when grabbed,
// until its hearts run out.

import {
  DASH_DRAIN, DASH_REGEN, GRAVITY, GROUND_Y, HURT_INVINCIBLE,
  JUMP_VELOCITY, START_HEARTS, TURKEY_BACKPEDAL, TURKEY_DASH, TURKEY_RUN,
} from './config.js';

export class Turkey {
  constructor(startX) {
    this.x = startX;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.facing = 1;
    this.hearts = START_HEARTS;
    this.stamina = 100;
    this.dashing = false;
    this.hidden = false;
    this.invincibleFor = 0;
    this.runPhase = 0;
    this.speedNow = 0;
  }

  get bottomY() {
    return this.y;
  }

  // Standing in a hay bale's footprint, for the hide test.
  nearHay(world) {
    return world.itemsAround(this.x - 200, 400, 'hays')
      .some((hay) => Math.abs(hay.x - this.x) < 52);
  }

  update(dt, input, world, sound) {
    this.invincibleFor = Math.max(0, this.invincibleFor - dt);
    const wantsHide = input.down && this.onGround && this.nearHay(world);
    this.hidden = wantsHide;

    let target = 0;
    if (!this.hidden) {
      if (input.right) target = TURKEY_RUN;
      if (input.left) target = -TURKEY_BACKPEDAL;
      this.dashing = input.dash && this.stamina > 1 && target > 0;
      if (this.dashing) target = TURKEY_DASH;
    } else {
      this.dashing = false;
    }
    this.stamina = Math.min(100, Math.max(0,
      this.stamina + (this.dashing ? -DASH_DRAIN : DASH_REGEN) * dt));
    if (target !== 0) this.facing = target > 0 ? 1 : -1;
    this.speedNow = target;
    this.x += target * dt;
    if (this.x < 60) this.x = 60;

    if ((input.jumpPressed || input.up) && this.onGround && !this.hidden) {
      this.vy = -JUMP_VELOCITY;
      this.onGround = false;
      input.jumpPressed = false;
      sound.whoosh();
    }
    if (!this.onGround) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
      }
    }
    this.runPhase += dt * (Math.abs(target) > 0 ? Math.abs(target) / 26 : 2);
    if (this.hidden) this.runPhase += dt * 0.5; // barely a shuffle in the hay
  }

  // A knife nick, an oven scorch or a farmer grab. Returns true when
  // this was the last heart. Knockback always shoves the turkey onward:
  // a narrow escape should feel lucky, not like a wall.
  hurt(sound) {
    if (this.invincibleFor > 0) return false;
    this.hearts -= 1;
    this.invincibleFor = HURT_INVINCIBLE;
    this.hidden = false;
    this.x += 46;
    this.vy = -420;
    this.onGround = false;
    sound.squawk();
    return this.hearts <= 0;
  }

  draw(ctx, sprites, cameraX) {
    const blink = this.invincibleFor > 0 && Math.floor(this.invincibleFor * 12) % 2 === 0;
    if (blink) return; // flashing while invincible
    sprites.drawTurkey(ctx, this.x - cameraX, this.y, {
      runPhase: this.runPhase,
      facing: this.facing,
      dashing: this.dashing,
      hidden: this.hidden,
      hurt: this.invincibleFor > 0,
    });
  }
}
