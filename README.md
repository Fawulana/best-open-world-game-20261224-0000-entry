# Emberfall Vale — Lantern Courier

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Fawulana/best-open-world-game-20261224-0000-entry/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Fawulana/best-open-world-game-20261224-0000-entry/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

An original open-world game in one valley. You are the lantern courier of
Emberfall Vale: six parcels to carry from the Emberpost to the Barleycorn
Windmill, the Summit Shrine, the Mothlight Lighthouse, Firefly Dock and the
Lanternwick Market — and home again before dark.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no assets to load.

- **WASD / arrow keys** — walk the valley
- **Shift** — sprint (watch your stamina bar)
- **E** — board or leave the lantern cart; Biscuit the pony pulls it, and
  roads are much faster than fields
- **M** — parchment map of the whole valley, with the delivery route
- **P** — pause and rest
- **Click** — walk to a point

Follow the dotted golden route along the roads to the bobbing parcel beacon,
or cut across country if you know the way. The river can only be crossed at
Trollfree Bridge; the lake shore, pine forest and mountain pass all slow you
down off-road. Twenty-four ember shards glow off the beaten path for
couriers who explore. The valley clock runs from morning to night — lanterns
light the roads at dusk and the lighthouse beam sweeps the lake.

## The world

- A 3600×2400 hand-painted valley: Lanternwick village with market stalls
  and bunting, golden crop fields, Pinewhisper Forest, the Grey Teeth
  mountains, Silverthread Falls, a river, Mothlight Lake and Firefly Dock
- Nine named landmarks, a road network that ties them together, and a
  six-delivery quest chain that crosses the whole map
- Eight villagers who wander their home ground and receive your parcels
- A drivable pony cart with canopy, parcels and a swinging front lamp
- Day cycle with golden hour, dusk and night; drifting petals, fireflies,
  water sparkle and a synthesized plucked-string ambience (WebAudio, no files)
- HUD: delivery task card, live minimap with route, compass ribbon with
  landmark ticks, stamina/speed, ember shards, embermarks and valley clock
- Title, pause, full parchment map and a completion screen with stars

## Source layout

- `game/src/world-data.js` — biomes, landmarks, roads, deliveries, prop scattering
- `game/src/art.js` — terrain painting, props and landmark art
- `game/src/actors.js` — courier, villagers, pony cart, shards, beacon
- `game/src/hud.js` — task card, minimap, compass, parchment map, screens
- `game/src/audio.js` — synthesized chimes and ambience
- `game/src/main.js` — game state, input, movement, quests, camera, loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. Built for the make.fun best open world game bounty.
