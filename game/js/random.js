// random.js — a small seeded random number generator (mulberry32).
// Seeded runs make the farmyard lay out the same way every time, which
// keeps screenshot scenes and playtests reproducible.

export function makeRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomRange(nextRandom, low, high) {
  return low + nextRandom() * (high - low);
}

export function randomPick(nextRandom, list) {
  return list[Math.floor(nextRandom() * list.length) % list.length];
}
