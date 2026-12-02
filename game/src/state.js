// Bloomfield Acres — the game state and the day/season clock.
// One job: own the shape of the world (plots, wallet, inventory, calendar)
// and the rules that move time forward. No drawing, no input here.

import {
  CROPS, DAYS_PER_SEASON, DAYS_PER_YEAR, GRID, SEASONS,
  START_COINS, START_SEEDS, WATER_PER_DAY, WEED_CHANCE_PER_DAY,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A single garden plot: crop id or null, growth 0..growDays, watered?, weed?, fed? */
export function emptyPlot() {
  return { crop: null, growth: 0, watered: false, weed: false, fed: false };
}

/** Fresh world for a new year. */
export function newState() {
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push(emptyPlot());
  return {
    screen: SCREEN_TITLE,
    day: 1, // 1..16
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: {}, // crop id -> harvested count waiting to be sold
    sold: {}, // crop id -> total sold this year
    water: WATER_PER_DAY,
    fertiliser: 0,
    plots,
    selectedCrop: 'carrot',
    tool: 'seed',
    message: 'Pick a seed packet, then click a bed to plant.',
    messageTime: 0,
    harvests: 0,
    coinsEarned: 0,
    bestCombo: 0,
    muted: false,
    over: false,
    stats: { planted: 0, watered: 0, harvested: 0, weeded: 0 },
  };
}

export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonDayOf(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

/** Growth a crop needs before it can be harvested. */
export function growthNeeded(plot) {
  const crop = cropById(plot.crop);
  return crop ? crop.growDays : 0;
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= growthNeeded(plot);
}

/** Sell price of one unit, with the in-season bonus applied. */
export function sellPrice(crop, day) {
  const mult = crop.bestSeason === seasonOf(day) ? 1.5 : 1;
  return Math.round(crop.sellPrice * mult);
}

/**
 * End the day: watered crops grow (two stages when fed or in their best
 * season), soil dries, the can refills, weeds may sprout, and the year
 * ends after day 16.
 */
export function endDay(state, rand) {
  if (state.over) return;
  for (const plot of state.plots) {
    if (plot.crop !== null) {
      if (plot.watered) {
        const crop = cropById(plot.crop);
        let gain = plot.weed ? 0 : 1;
        if (plot.fed) gain += 1;
        if (crop.bestSeason === seasonOf(state.day)) gain += 1;
        plot.growth = Math.min(growthNeeded(plot), plot.growth + gain);
        plot.fed = false;
      }
      plot.watered = false;
    }
    if (plot.crop === null && !plot.weed && rand() < WEED_CHANCE_PER_DAY) {
      plot.weed = true;
    }
  }
  state.water = WATER_PER_DAY;
  if (state.day >= DAYS_PER_YEAR) {
    state.over = true;
    state.screen = SCREEN_OVER;
    state.message = 'The year is over — what a harvest!';
  } else {
    state.day += 1;
    state.message = `Day ${state.day} — ${SEASONS[seasonOf(state.day)].name}. The beds are thirsty again.`;
  }
}

/** Total coins the basket would bring if sold right now. */
export function basketValue(state) {
  let total = 0;
  for (const [id, count] of Object.entries(state.basket)) {
    total += sellPrice(cropById(id), state.day) * count;
  }
  return total;
}

/** Sell everything in the basket. Returns coins gained. */
export function sellBasket(state) {
  const value = basketValue(state);
  if (value === 0) return 0;
  for (const [id, count] of Object.entries(state.basket)) {
    state.sold[id] = (state.sold[id] || 0) + count;
  }
  state.basket = {};
  state.coins += value;
  state.coinsEarned += value;
  return value;
}
