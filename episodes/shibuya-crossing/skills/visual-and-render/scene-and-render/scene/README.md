# Scene source

The Shibuya Crossing Short page used on this film: `scene.html`, `city.js`, `paint.js`, `crowd.js`, and `show.js`.

Copy these five files into your episode `work/` directory, next to `scene_data.json` (from `prep_scene.py`) and the Node scripts. Then:

```
# Picture-only stills (--ui=0) do not need a locale file. Copy a locale only
# after the venue-cards interview (see ../../../sound-and-packaging/venue-cards/SKILL.md).
npm i three@0.170.0 playwright@1.60.0
npx playwright install chromium
node ./still.mjs scene.html keys --ui=0 --t=0
```

Paths are relative to `work/`. There are no machine-specific browser or folder paths in these files; set `CHROME` if you need a particular Chromium binary.

## What is not in this folder

- `scene_data.json` — generate it from the PLATEAU extract with `prep_scene.py` (PDL 1.0; not relicensed, not vendored).
- `cutouts/*.png` — optional images for the made-up advertising boards. The page runs without them (typography only). On this film the six boards used simcraft's sample cut-outs (MIT, Copyright (c) 2026 Simran Sachdeva); those PNGs are not in this repo. To reproduce this film, the [scene-and-render Quick start](../SKILL.md#quick-start) clones simcraft and copies `cat`, `onigiri`, `sneaker`, `can`, `nigiri` and `mecha` into `work/cutouts/`, with simcraft's MIT notice. For a new film, draw your own at the same paths.
- `gen/food_*.png` — optional generated illustrations for the five venue cards (`food_parfait.png`, `food_coffee.png`, `food_cafe.png`, `food_yakiniku.png`, `food_rooftop.png`). The page runs without them. Do not paste official venue photos here. How to make them is in [venue-cards](../../../sound-and-packaging/venue-cards/SKILL.md#make-the-illustration-tiles); prompts are in [tile-prompts.md](../../../sound-and-packaging/venue-cards/templates/tile-prompts.md).
- Brand logos, channel editions, fonts, and maps or photographs.

`city.js` is Shibuya-specific. It needs the five tagged heroes (`qfront`, `nwblock`, `ekimae`, `magnet`, `seibu`) plus two hard-coded 8-character id prefixes (`aba50b67` for the SHIBUYA109 cylinder, `84560e8a` for the Mark City bridge; see [hero-buildings.md](../../../research/open-city-model/references/hero-buildings.md)). It finds hero faces by scene-frame coordinates for this origin, bearing and PLATEAU FY2025 extract, and will throw if a newer release changes those gml:ids.

`scene.html` keeps the simcraft MIT notice (Copyright (c) 2026 Simran Sachdeva). The city, paint, crowd and show modules are original, MIT, Copyright (c) 2026 indiehack in. See [LICENSING.md](../../../../LICENSING.md).
