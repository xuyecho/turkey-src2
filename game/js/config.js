// config.js — every tuning number for Feather Frenzy in one place.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const GROUND_Y = 648; // y of the dirt line the runners stand on

export const GOAL_DISTANCE = 1500; // metres to the Freedom Fence
export const START_HEARTS = 3;

export const STAGES = [
  { name: 'Maple Farmyard', until: 500 },
  { name: 'The Big Red Barn', until: 1000 },
  { name: 'Grandma\u2019s Kitchen', until: Infinity },
];

// Turkey movement.
export const TURKEY_RUN = 265; // px per second at a steady trot
export const TURKEY_DASH = 430; // px per second while dashing
export const TURKEY_BACKPEDAL = 150;
export const JUMP_VELOCITY = 860;
export const GRAVITY = 2300;
export const DASH_DRAIN = 34; // stamina per second while dashing
export const DASH_REGEN = 20; // stamina per second while not dashing
export const HURT_INVINCIBLE = 1.6; // seconds of grace after a hit

// Farmer chase.
export const FARMER_BASE = 238; // his cruising speed, a hair under the trot
export const FARMER_RUBBER_BAND = 0.55; // extra speed per 100px he trails by
export const FARMER_LUNGE = 520; // burst speed of a lunge
export const FARMER_LUNGE_RANGE = 190;
export const CATCH_DISTANCE = 44;

// Hazards and pickups.
export const KNIFE_SPEED = 560;
export const CORN_SCORE = 25;
export const PIE_SCORE = 100;
export const METRE_SCORE = 2; // score per metre of ground covered
