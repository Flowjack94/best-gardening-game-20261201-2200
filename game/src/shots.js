// Bloomfield Acres — screenshot scenes behind ?shot=start|play|harvest|end.
// One job: stage a real game, played forward by the real rules from a fixed
// seed, so each screenshot is what a short game really looks like.

import { CROPS, GRID } from './config.js';
import { newState, SCREEN_OVER, SCREEN_PLAY, endDay, sellBasket } from './state.js';
import { buySeed, fertilise, harvest, plant, water, weed } from './crops.js';
import { mulberry32 } from './rng.js';

const ROTATION = {
  0: ['carrot', 'lettuce', 'carrot', 'lettuce'],
  1: ['tomato', 'sunflower', 'tomato', 'sunflower'],
  2: ['pumpkin', 'strawberry', 'pumpkin', 'strawberry'],
  3: ['carrot', 'lettuce', 'strawberry', 'tomato'],
};

/** One day of honest play: plant, water, weed, then sleep. */
function playDay(state, rand) {
  const season = Math.min(3, Math.floor((state.day - 1) / 4));
  const rotation = ROTATION[season];
  let next = 0;
  for (const plot of state.plots) {
    if (plot.weed) { weed(state, plot); continue; }
    if (plot.crop === null) {
      const cropId = rotation[next % rotation.length];
      next += 1;
      state.selectedCrop = cropId;
      if ((state.seeds[cropId] || 0) <= 0) buySeed(state, cropId);
      plant(state, plot);
    }
  }
  for (const plot of state.plots) {
    if (plot.crop !== null && !plot.watered) water(state, plot);
  }
  endDay(state, rand);
}

/** Harvest every ripe crop into the basket, leaving the rest growing. */
function harvestRipe(state) {
  for (const plot of state.plots) {
    if (plot.crop !== null) {
      state.tool = 'harvest';
      harvest(state, plot);
    }
  }
}

/**
 * Stage `state` into the named scene and return the screen to draw.
 * start: day 1, first seeds in the soil. play: day 6, mixed stages.
 * harvest: day 10, ripe beds and a full basket. end: day 16, year over.
 */
export function stageShot(name, state) {
  const rand = mulberry32(20261201);
  const fresh = newState();
  Object.assign(state, fresh);
  state.screen = SCREEN_PLAY;
  if (name === 'start') {
    // plant the first two rows, water them, and sleep once: morning of
    // day 2, sprouts up, can in hand, the whole garden ahead of you.
    const firstRow = [0, 1, 2, 3, 4, 8, 9, 10, 11, 12];
    state.selectedCrop = 'carrot';
    for (const i of firstRow.slice(0, 5)) plant(state, state.plots[i]);
    state.selectedCrop = 'lettuce';
    for (const i of firstRow.slice(5)) plant(state, state.plots[i]);
    for (const i of firstRow) water(state, state.plots[i]);
    endDay(state, rand);
    state.tool = 'water';
    state.message = 'Day 2 — Spring. The first sprouts are up! Keep watering daily.';
    return SCREEN_PLAY;
  }
  const targetDay = name === 'end' ? 15 : name === 'harvest' ? 10 : 6;
  while (state.day < targetDay && !state.over) playDay(state, rand);
  if (name === 'play') {
    // harvest the back two rows and sell them, so the shot shows coins
    // earned and a basket in motion; the front rows stay ripe on the beds.
    for (let i = GRID.rows * GRID.cols - 1; i >= (GRID.rows - 2) * GRID.cols; i -= 1) {
      const plot = state.plots[i];
      if (plot.crop !== null) harvest(state, plot);
    }
    sellBasket(state);
    // one more morning of watering on the front rows, can still in hand
    for (const plot of state.plots.slice(0, GRID.rows * 2)) {
      if (plot.crop !== null && !plot.watered) water(state, plot);
    }
    state.tool = 'water';
    state.message = 'Day 6 — Summer. Tomatoes love the sun — keep them watered!';
    return SCREEN_PLAY;
  }
  if (name === 'harvest') {
    // harvest every other ripe bed so the basket fills while the other
    // half stays ripe on the beds; replant the cleared beds with pumpkins.
    state.plots.forEach((plot, i) => {
      if (i % 2 === 0 && plot.crop !== null) harvest(state, plot);
    });
    state.selectedCrop = 'pumpkin';
    for (const plot of state.plots) {
      if (plot.crop === null && !plot.weed) {
        if ((state.seeds.pumpkin || 0) <= 0) buySeed(state, 'pumpkin');
        plant(state, plot);
        water(state, plot);
      }
    }
    state.tool = 'harvest';
    state.message = 'Day 10 — Autumn. Ripe everywhere! Sell the basket before winter.';
    return SCREEN_PLAY;
  }
  // end: sell the last harvest, then play the final day out
  harvestRipe(state);
  sellBasket(state);
  playDay(state, rand);
  state.screen = SCREEN_OVER;
  return SCREEN_OVER;
}
