// main.js — boot and the one loop: the 3D scene renders every frame, the
// clock ticks in fixed steps, and the HUD follows the world. ?seed=N fixes
// the letter rack; ?shot=start|play|reject|end stages that scene instead of the
// live loop and sets window.__shotReady once it has been painted twice.
import { createWorld, tick } from './world.js';
import { createScene } from './scene3d.js';
import { createInput } from './input.js';
import { updateHud, showScreen } from './hud.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const world = createWorld(seed);
const scene = createScene(canvas, world);

function refresh() {
  updateHud(world);
  showScreen(world);
}

function runShot(name) {
  stageShot(name, world);
  refresh();
  let painted = 0;
  function paint(time) {
    scene.render(world, (time || 0) / 1000);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(world, scene, refresh);
  refresh();
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (world.screen === 'play') {
      accumulator += elapsed;
      while (accumulator >= 1) {
        tick(world, 1);
        accumulator -= 1;
        refresh();
      }
    }
    scene.render(world, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
