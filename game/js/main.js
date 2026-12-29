// main.js — boot: wire the canvas, input and sound into a Game, then
// run the frame loop. When the page is opened with ?shot=<name>, it
// poses that scene instead and flags when the frame is ready, which
// is how the maker's screenshots are taken.

import { Game } from './game.js';
import { Input } from './input.js';
import { SoundBox } from './audio.js';

const canvas = document.getElementById('game');
const input = new Input(canvas);
const sound = new SoundBox();
const game = new Game(canvas, input, sound);
window.__game = game; // lets the maker's playtest script drive a real run

window.addEventListener('pointerdown', () => sound.unlock(), { once: true });
window.addEventListener('keydown', () => sound.unlock(), { once: true });

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot) {
  game.setupShot(shot);
  // Let a few frames settle (fonts, first paint), then flag readiness.
  let frames = 0;
  const pose = () => {
    game.draw();
    frames += 1;
    if (frames < 4) requestAnimationFrame(pose);
    else window.__shotReady = true;
  };
  requestAnimationFrame(pose);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    game.update(dt);
    game.draw();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
