// Bloomfield Acres — mouse and keyboard input.
// One job: turn clicks and keys into gardening verbs, and say what happened.

import { CROPS, GRID } from './config.js';
import { buySeed, compost, fertilise, harvest, plant, water, weed } from './crops.js';
import { endDay, sellBasket } from './state.js';
import { plotAt, UI } from './render.js';
import { sounds } from './audio.js';
import { mulberry32 } from './rng.js';

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function say(state, message) {
  state.message = message;
  state.messageTime = Date.now();
}

/** Apply the current tool to a plot, with the matching sound. */
function applyTool(state, plot) {
  let message;
  if (state.tool === 'seed') { message = plant(state, plot); sounds.plant(state); }
  else if (state.tool === 'water') { message = water(state, plot); sounds.water(state); }
  else if (state.tool === 'harvest') { message = harvest(state, plot); sounds.harvest(state); }
  else if (state.tool === 'shovel') { message = weed(state, plot); sounds.weed(state); }
  else { message = fertilise(state, plot); sounds.plant(state); }
  say(state, message);
}

/** A click at canvas coordinates (already scaled to the 1280×800 view). */
export function click(state, x, y, rand) {
  if (state.screen === 'title') {
    state.screen = 'play';
    say(state, 'Pick a seed packet, then click a bed to plant.');
    return;
  }
  if (state.screen === 'over') return;
  if (inRect(x, y, UI.endDay)) {
    endDay(state, rand);
    sounds.day(state);
    say(state, state.message);
    return;
  }
  if (inRect(x, y, UI.sell)) {
    const gained = sellBasket(state);
    if (gained > 0) {
      sounds.coin(state);
      say(state, `Sold the basket for ${gained} coins!`);
    } else {
      sounds.error(state);
      say(state, 'Basket is empty — harvest ripe crops first.');
    }
    return;
  }
  // tool buttons
  const toolNames = ['seed', 'water', 'harvest', 'shovel', 'fertilise'];
  for (let i = 0; i < toolNames.length; i += 1) {
    const r = { x: UI.sidebar.x + 14 + i * 64, y: UI.toolY, w: 58, h: UI.toolH };
    if (inRect(x, y, r)) {
      state.tool = toolNames[i];
      say(state, `Tool: ${toolNames[i]}.`);
      return;
    }
  }
  // seed shop rows: click selects the seed, click the buy corner buys one
  for (let i = 0; i < CROPS.length; i += 1) {
    const r = { x: UI.sidebar.x + 12, y: UI.seedRowY + i * UI.seedRowH, w: UI.sidebar.w - 24, h: 42 };
    if (inRect(x, y, r)) {
      const crop = CROPS[i];
      if (x > r.x + r.w - 90) {
        say(state, buySeed(state, crop.id));
      } else {
        state.selectedCrop = crop.id;
        state.tool = 'seed';
        say(state, `${crop.name} selected — click a bed to plant.`);
      }
      return;
    }
  }
  // garden plots
  const cell = plotAt(x, y);
  if (cell) {
    const plot = state.plots[cell.row * GRID.cols + cell.col];
    applyTool(state, plot);
  }
}

/** A key press. `rand` is the run's random source (for end-of-day weeds). */
export function key(state, code, rand) {
  if (state.screen === 'over') {
    if (code === 'KeyR') return 'restart';
    return null;
  }
  if (state.screen === 'title') {
    if (code === 'Enter' || code === 'Space') state.screen = 'play';
    return null;
  }
  if (code === 'Space') {
    endDay(state, rand);
    sounds.day(state);
    say(state, state.message);
    return null;
  }
  if (code === 'KeyS') {
    const gained = sellBasket(state);
    if (gained > 0) {
      sounds.coin(state);
      say(state, `Sold the basket for ${gained} coins!`);
    } else {
      sounds.error(state);
      say(state, 'Basket is empty — harvest ripe crops first.');
    }
    return null;
  }
  if (code === 'KeyC') {
    say(state, compost(state));
    return null;
  }
  if (code === 'KeyR') return 'restart';
  if (code === 'KeyM') {
    state.muted = !state.muted;
    say(state, state.muted ? 'Sound off.' : 'Sound on.');
    return null;
  }
  if (code === 'KeyW') { state.tool = 'water'; say(state, 'Tool: water.'); return null; }
  if (code === 'KeyH') { state.tool = 'harvest'; say(state, 'Tool: harvest.'); return null; }
  if (code === 'KeyX') { state.tool = 'shovel'; say(state, 'Tool: shovel.'); return null; }
  if (code === 'KeyF') { state.tool = 'fertilise'; say(state, 'Tool: feed.'); return null; }
  const digit = /^Digit([1-6])$/.exec(code);
  if (digit) {
    const crop = CROPS[Number(digit[1]) - 1];
    state.selectedCrop = crop.id;
    state.tool = 'seed';
    say(state, `${crop.name} selected — click a bed to plant.`);
  }
  return null;
}

export { mulberry32 };
