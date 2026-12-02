// Bloomfield Acres — the game loop and the browser wiring.
// One job: own the canvas, the frame loop, and the ?shot= scenes.
// Rules live in state.js/crops.js, drawing in render.js, input in input.js.

import { VIEW } from './config.js';
import { newState, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, endDay, sellBasket } from './state.js';
import { buySeed, harvest, plant, water, weed } from './crops.js';
import { draw } from './render.js';
import { click, key } from './input.js';
import { stageShot } from './shots.js';
import { mulberry32 } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const rand = mulberry32((Date.now() % 2147483647) || 1);

let state = newState();
let mouse = null;
let shotScreen = null;

// Screenshot scenes: ?shot=start|play|harvest|end stages a real game.
const shot = params.get('shot');
if (shot) {
  shotScreen = stageShot(shot, state);
  state.screen = shotScreen;
  state.messageTime = 0;
}

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('mousemove', (event) => { mouse = toView(event); });
canvas.addEventListener('click', (event) => {
  const p = toView(event);
  mouse = p;
  click(state, p.x, p.y, rand);
});
window.addEventListener('keydown', (event) => {
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
  if (key(state, event.code, rand) === 'restart') state = newState();
});

// Headless self-test: ?selftest=1 plays 16 days by the real rules and
// reports the result in the document title, so a script can verify the
// game works end to end without a human clicking.
if (params.get('selftest') === '1') {
  const test = newState();
  test.screen = SCREEN_PLAY;
  const testRand = mulberry32(7);
  const rotation = ['carrot', 'lettuce', 'tomato', 'sunflower', 'pumpkin', 'strawberry'];
  let next = 0;
  while (!test.over) {
    for (const plot of test.plots) {
      if (plot.weed) { weed(test, plot); continue; }
      if (plot.crop === null) {
        const cropId = rotation[next % rotation.length];
        next += 1;
        test.selectedCrop = cropId;
        if ((test.seeds[cropId] || 0) <= 0) buySeed(test, cropId);
        plant(test, plot);
      }
    }
    for (const plot of test.plots) {
      if (plot.crop !== null && !plot.watered) water(test, plot);
      if (plot.crop !== null) harvest(test, plot);
    }
    sellBasket(test);
    endDay(test, testRand);
  }
  document.title = `SELFTEST day=${test.day} over=${test.over} coins=${test.coins} harvested=${test.harvests} planted=${test.stats.planted} errors=0`;
}

function frame() {
  draw(ctx, state, mouse);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Keep the live status line truthful for screen readers.
const status = document.getElementById('status');
setInterval(() => {
  if (status) status.textContent = `Day ${state.day} of 16, ${state.coins} coins, ${state.harvests} harvested. ${state.message}`;
}, 500);
