// Bloomfield Acres — the gardening verbs: plant, water, harvest, weed, feed.
// One job: every rule that changes a plot when the player acts on it.

import { cropById, isMature, sellPrice } from './state.js';
import { WATER_PER_DAY } from './config.js';

/** Plant the selected seed in an empty, weed-free plot. */
export function plant(state, plot) {
  if (plot.crop !== null) return 'That bed is already planted.';
  if (plot.weed) return 'Pull the weed first (shovel).';
  const crop = cropById(state.selectedCrop);
  if ((state.seeds[crop.id] || 0) <= 0) return `Out of ${crop.name} seeds — buy more below.`;
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.watered = false;
  plot.fed = false;
  state.stats.planted += 1;
  return `${crop.name} planted. Water it so it grows!`;
}

/** Water a planted plot. The can holds WATER_PER_DAY splashes a day. */
export function water(state, plot) {
  if (plot.crop === null) return 'Nothing to water here — plant a seed first.';
  if (plot.watered) return 'Already watered today.';
  if (state.water <= 0) return 'The can is empty until tomorrow.';
  state.water -= 1;
  plot.watered = true;
  state.stats.watered += 1;
  return 'Splish! Watered.';
}

/** Harvest a mature crop into the basket. */
export function harvest(state, plot) {
  if (plot.crop === null) return 'Nothing growing here.';
  if (!isMature(plot)) return 'Not ripe yet — water it and wait a day.';
  const crop = cropById(plot.crop);
  state.basket[crop.id] = (state.basket[crop.id] || 0) + 1;
  state.harvests += 1;
  state.stats.harvested += 1;
  const price = sellPrice(crop, state.day);
  plot.crop = null;
  plot.growth = 0;
  plot.watered = false;
  plot.fed = false;
  return `${crop.name} harvested! Worth ${price} coins at the stall.`;
}

/** Pull a weed out of a plot. */
export function weed(state, plot) {
  if (!plot.weed) return 'No weed here.';
  plot.weed = false;
  state.stats.weeded += 1;
  return 'Weed pulled. The beds breathe again.';
}

/** Spread fertiliser: the next watered day grows two stages. */
export function fertilise(state, plot) {
  if (plot.crop === null) return 'Fertiliser needs a growing crop.';
  if (plot.fed) return 'Already fed.';
  if (state.fertiliser <= 0) return 'No fertiliser — compost a harvest first.';
  state.fertiliser -= 1;
  plot.fed = true;
  return 'Fed! This crop will sprint tomorrow.';
}

/** Buy one seed of a crop with coins. */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) return `Need ${crop.seedCost} coins for ${crop.name} seeds.`;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.selectedCrop = cropId;
  return `Bought a ${crop.name} seed.`;
}

/** Compost one harvested crop into one fertiliser. */
export function compost(state) {
  const ids = Object.keys(state.basket).filter((id) => state.basket[id] > 0);
  if (ids.length === 0) return 'Basket is empty — harvest something first.';
  const id = ids[0];
  state.basket[id] -= 1;
  if (state.basket[id] === 0) delete state.basket[id];
  state.fertiliser += 1;
  return `Composted a ${cropById(id).name} into fertiliser.`;
}

export { WATER_PER_DAY };
