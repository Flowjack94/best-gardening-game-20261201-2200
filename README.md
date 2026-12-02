# Bloomfield Acres — Make the best gardening game

[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Flowjack94/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Flowjack94/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A tiny original gardening game for the [make.fun](https://make.fun) bounty
`best-gardening-game-20261201-2200`. Play it in any desktop browser, offline:
serve `game/` with any static server (`node serve.ts`, then
http://localhost:8080) and open `game/index.html`.

## How to play

You run a garden for one year — 16 days across Spring, Summer, Autumn and
Winter. Plant seeds in the beds, water them every day, pull the weeds, harvest
ripe crops and sell them at the stall. The year ends after Day 16; most coins
wins.

- **6 crops, 6 schedules:** Carrot (2d), Lettuce (2d), Tomato (3d),
  Sunflower (3d), Pumpkin (4d), Strawberry (3d). Each crop thrives in one
  season: plant it then for faster growth and +50% sell price.
- **Water carries the day:** a crop only grows on a day its bed was watered.
  The can holds 24 splashes a day and refills every morning.
- **Weeds** sprout overnight and stall growth until pulled with the shovel.
- **Compost** a harvested crop into fertiliser (C) for a two-stage growth
  sprint the next watered day.
- **Tools:** Plant, Water, Harvest, Shovel, Feed — mouse or keys
  (1–6 seeds, W water, H harvest, X shovel, F feed, S sell, C compost,
  Space end day, R restart, M mute).

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop and wiring
- `game/src/config.js` — crops, seasons, prices, layout
- `game/src/state.js` — world shape and the day/season clock
- `game/src/crops.js` — plant / water / harvest / weed / feed rules
- `game/src/input.js` — mouse and keyboard
- `game/src/render.js` — everything drawn on the canvas
- `game/src/audio.js` — synthesised sounds, no audio files
- `game/src/shots.js` — the `?shot=` screenshot scenes
- `game/src/rng.js` — deterministic random numbers
- `main.ts` — hands `game/` + `screenshots/` in via `vendor/makefun-game.ts`

## Screenshots

`?shot=start|play|harvest|end` stages a real game played forward by the
real rules from a fixed seed, so each shot is what a short game really looks
like. `?selftest=1` plays a full 16-day year headlessly and reports the
result in the document title.
