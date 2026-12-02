# Sunny Patch — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunny Patch** is an original gardening game for the
[best-gardening-game-20261201-2200](https://make.fun/c/best-gardening-game-20261201-2200)
competition on [make.fun](https://make.fun). Twelve beds, six crops, one 28-day
year across four seasons — plant, water, harvest, sell, and do it again.

## How it plays

- **Plant** — pick a seed packet (keys 1–6), click an empty bed.
- **Water** — the watering can (W) fills a bed's soil to 100%. Soil moisture
  carries between days; dry beds stop growing, so water matters.
- **Feed** — compost (C) makes a bed grow half again as fast and yield +1.
  Harvesting leaves compost behind.
- **Seasons matter** — every crop has a favourite season (lettuce loves spring,
  tomatoes love summer, pumpkins love autumn) and grows half again as fast in
  it, with +1 yield. In winter only hardy crops (carrot, pumpkin) grow at all.
- **Weather** — sunny days dry the soil fast, cloudy days dry it slowly, and
  rain waters every bed for free.
- **Harvest & sell** — click a glowing ripe bed, then sell the basket (S) for
  coins to buy more seeds.
- **End the day** — Space or the END DAY button. The season ends after day 28.

## Files

- `game/index.html` — the page; `game/style.css` — the page around the canvas
- `game/src/config.js` — crops, seasons and tuning
- `game/src/state.js` — the game state
- `game/src/soil.js` — soil moisture that carries between days
- `game/src/weather.js` — the day's weather
- `game/src/rng.js` — deterministic weather, same every run
- `game/src/actions.js` — plant, water, harvest, compost, sell, end day
- `game/src/plants.js` — drawing each crop at each growth stage
- `game/src/render.js` — painting the whole game
- `game/src/input.js` — keyboard and mouse
- `game/src/scenes.js` — the four showcase states for the screenshots
- `game/src/main.js` — bootstrap
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`

## Play it

Serve `game/` with any static server and open `index.html` — no build step,
no network. For example: `python3 -m http.server` inside `game/`, then
http://localhost:8000/.

## License

MIT — see `LICENSE`.
