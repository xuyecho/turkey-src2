// farmer.js — Farmer Bram, the chaser. He runs the turkey down with a
// rubber band so escapes stay possible, lunges when he gets close, and
// when the turkey vanishes into a hay bale he searches the last place
// he saw it before giving up and trudging back.

import {
  FARMER_BASE, FARMER_LUNGE, FARMER_LUNGE_RANGE, FARMER_RUBBER_BAND, GROUND_Y,
} from './config.js';

export class Farmer {
  constructor(startX) {
    this.x = startX;
    this.y = GROUND_Y;
    this.state = 'chase'; // chase | lunge | search | stunned
    this.runPhase = 0;
    this.lastSeenX = startX;
    this.searchFor = 0;
    this.lungeFor = 0;
    this.lungeCooldown = 1.4;
    this.stunnedFor = 0;
    this.sawTurkey = true;
  }

  update(dt, turkey, sound) {
    this.lungeCooldown -= dt;
    const gap = turkey.x - this.x;
    const canSee = !turkey.hidden;

    if (this.state === 'stunned') {
      this.stunnedFor -= dt;
      if (this.stunnedFor <= 0) this.state = 'chase';
      return;
    }

    if (canSee) {
      this.lastSeenX = turkey.x;
      if (!this.sawTurkey) sound.alarmSting(); // spotted again!
      this.sawTurkey = true;
      if (this.state === 'search') this.state = 'chase';
    } else if (this.sawTurkey) {
      this.sawTurkey = false;
      this.state = 'search';
      this.searchFor = 3.2;
    } else if (this.state === 'chase') {
      // Still hidden after a search ran out: prowl the last spot again
      // rather than beelining to a turkey he cannot see.
      this.state = 'search';
      this.searchFor = 2.4;
    }

    let speed = 0;
    if (this.state === 'chase') {
      speed = FARMER_BASE + Math.max(0, gap - 260) * FARMER_RUBBER_BAND;
      if (turkey.dashing) speed += 26; // he digs deep when it bolts
      if (gap < FARMER_LUNGE_RANGE && gap > 30 && this.lungeCooldown <= 0) {
        this.state = 'lunge';
        this.lungeFor = 0.38;
        this.lungeCooldown = 2.4;
        sound.whoosh();
      }
    } else if (this.state === 'lunge') {
      speed = FARMER_LUNGE;
      this.lungeFor -= dt;
      if (this.lungeFor <= 0) this.state = 'chase';
    } else if (this.state === 'search') {
      // Hurry to the last seen spot, prowl around it, then trail off.
      const toSpot = this.lastSeenX - this.x;
      speed = Math.abs(toSpot) > 30 ? Math.sign(toSpot) * 190 : Math.sin(this.searchFor * 2.4) * 60;
      this.searchFor -= dt;
      if (this.searchFor <= 0) {
        this.state = 'chase';
        this.lastSeenX = this.x - 200;
      }
    }

    this.x += speed * dt;
    // Never let him fall hopelessly behind or overrun the hero off-screen.
    if (this.x < turkey.x - 620) this.x = turkey.x - 620;
    if (this.x > turkey.x - 30) this.x = turkey.x - 30;
    this.runPhase += dt * (Math.abs(speed) / 24 + 0.5);
  }

  // Called when the turkey bursts out of his grip: he reels for a beat.
  getShoved() {
    this.state = 'stunned';
    this.stunnedFor = 1.25;
    this.x -= 60;
  }

  draw(ctx, sprites, cameraX) {
    sprites.drawFarmer(ctx, this.x - cameraX, this.y, {
      runPhase: this.runPhase,
      lunging: this.state === 'lunge',
      searching: this.state === 'search',
    });
  }
}
