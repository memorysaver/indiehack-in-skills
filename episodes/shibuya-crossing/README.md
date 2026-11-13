# 澀谷十字路口 Short

這是 [indiehack in](https://www.youtube.com/@indiehackin) 這集短片實際用過的技能組。把這個 repo 交給你自己的 Claude Code，從 [`skills/open-data-place-short/SKILL.md`](skills/open-data-place-short/SKILL.md) 總流程開始，就可以試著用官方開放資料重做這座路口。

Claude Code 會直接開始研究和量測，只在三個地方停下來問你（節拍與長度、資訊卡、配樂）；想照這集的設定做，回答「用預設」就好。預設會重做這集的場景、運鏡、資訊卡與配樂（基本版，片尾字卡另加 OpenStreetMap 標示）；頻道版的片頭文案、標誌與片尾動畫不包含在內，資訊卡插畫和廣告看板圖片需另行準備。流程可以照跑，也歡迎自己改配色、換風格。

更新和製作筆記在 [indiehack.in](https://indiehack.in)。更多有趣的原理解說，歡迎[訂閱 YouTube 的 indiehack in](https://www.youtube.com/@indiehackin?sub_confirmation=1)。

---

## Shibuya Crossing Short

> Inspired by [simcraft](https://github.com/dotslashsimran/simcraft) by Simran Sachdeva — the perspective-illusion camera and look this Short is built on come from its `skills/video/perspective-illusion` skill (MIT).

How we made this film: the skills, templates and scripts used to research, model, render and package this short. Updates and build notes live at [indiehack.in](https://indiehack.in).

The film is a 9:16, 1080×1920, 30 fps, 36-second looping illustrated short of Shibuya Scramble Crossing. The scene was built at true scale from Japan Project PLATEAU building and road data, OpenStreetMap crossing lines, and dated photographs. A telephoto-flat drawing opens into 3D; each camera stop reveals a real facade or rooftop, with an info card for venues that are visible in those photos. Lettering and language editions sit on a separate overlay. The score is fully synthesised on the beat grid.

Start at [`skills/open-data-place-short/SKILL.md`](skills/open-data-place-short/SKILL.md) (the pipeline). You do not have to install or flatten anything first: open the repo in Claude Code and ask it to start from that file. Read [CREDITS.md](CREDITS.md) and [LICENSING.md](LICENSING.md) before you copy or publish anything.

**For agents:** the skills here are nested (`skills/research/…`, `skills/visual-and-render/…`, `skills/sound-and-packaging/…`) and are **not auto-loaded** by any skill loader. Either work inside this clone and open each skill by the path the master flow links to, or copy the leaf folders as in [Install the skills](#install-the-skills). Begin research (steps 1–2) immediately; stop only at the master flow’s three documented interviews.

## Prerequisites

- Python 3.9+ with the packages in `requirements.txt` (`pip install -r requirements.txt`)
- Node 18+, and `npm i three@0.170.0 playwright@1.60.0` in the episode work directory
- ffmpeg on your `PATH`, or set `FFMPEG`
- Chromium via Playwright (`npx playwright install chromium`). Set `CHROME` if you need a specific binary
- Fonts used on this film, all under the SIL Open Font Licence: Inter, Anton, Dela Gothic One, Noto Sans CJK JP, and Noto Sans CJK TC, installed on the machine that renders. They are not in this repo. Check with `python3 skills/visual-and-render/look-and-style/scripts/check_fonts.py` (lists what is missing, exits non-zero if anything is); download and install steps for macOS and Linux, from Google Fonts and the official Noto CJK release, are in [look-and-style → Install and check the fonts](skills/visual-and-render/look-and-style/SKILL.md#install-and-check-the-fonts)
- The PLATEAU Shibuya-ku dataset (not included here) if you are reproducing this scene. Step 1 fetches only the meshes it needs; set `PLATEAU_ZIP_URL` from the CKAN resource first ([open-city-model](skills/research/open-city-model/SKILL.md))
- Network access to a public Overpass (OpenStreetMap) server for names and crossings. The script tries several mirrors with retries; if all are busy, the first stills can still be made without it, but OSM is required before you publish ([open-city-model → If Overpass is down](skills/research/open-city-model/SKILL.md#if-overpass-is-down))
- For the illusion engine templates and this film’s six ad-board cut-outs, the upstream simcraft skill (MIT):

```
git clone --depth 1 https://github.com/dotslashsimran/simcraft
# templates live at simcraft/skills/video/perspective-illusion/templates/
# cut-outs used on this film: .../templates/cutouts/{cat,onigiri,sneaker,can,nigiri,mecha}.png
```

See [CREDITS.md](CREDITS.md) for licence terms. On this film the six ad boards used simcraft’s sample cut-outs (MIT, Copyright (c) 2026 Simran Sachdeva); those PNGs are not in this repo. The [scene-and-render Quick start](skills/visual-and-render/scene-and-render/SKILL.md#quick-start) copies them into `work/cutouts/` with the MIT notice. For a new film, make your own at the same paths.

Optional images that are also not shipped: the five venue-card illustration tiles (`$PROJ/work/gen/food_*.png`, 1024×1024). Generate them with any image tool after the cards interview — [venue-cards → Make the illustration tiles](skills/sound-and-packaging/venue-cards/SKILL.md#make-the-illustration-tiles). The page runs without them.


## Install the skills

You can skip this section and work inside the clone: tell Claude Code to start from `skills/open-data-place-short/SKILL.md` and it will open the other skills by their paths. Nothing is auto-loaded that way, so the agent has to follow the links in the master flow.

Agent skill loaders look for `<skills folder>/<name>/SKILL.md`. The category folders in this episode (`skills/research/open-city-model/` and so on) will not be discovered on their own. To make them loadable as skills, copy each **leaf** folder, keeping the folder name:

```
# examples
cp -R skills/open-data-place-short ~/.claude/skills/open-data-place-short
cp -R skills/research/open-city-model ~/.claude/skills/open-city-model
cp -R skills/research/source-and-licence ~/.claude/skills/source-and-licence
cp -R skills/visual-and-render/perspective-illusion ~/.claude/skills/perspective-illusion
cp -R skills/visual-and-render/scene-and-render ~/.claude/skills/scene-and-render
cp -R skills/visual-and-render/look-and-style ~/.claude/skills/look-and-style
cp -R skills/sound-and-packaging/venue-cards ~/.claude/skills/venue-cards
cp -R skills/sound-and-packaging/rhythm-and-sound ~/.claude/skills/rhythm-and-sound
cp -R skills/sound-and-packaging/picture-and-sound ~/.claude/skills/picture-and-sound
cp -R skills/qa-and-publish ~/.claude/skills/qa-and-publish
```

After a copy, use `$EPISODE` (this folder) for every script and template path. Relative links such as `../../research/...` only work inside this tree, not in a flattened `~/.claude/skills/` copy.

## Check your install

From `skills/research/open-city-model/`:

```
python3 scripts/local_frame.py --origin 35.65951,139.70048 --axis lat-lon-h 35.66000 139.70100
# expected: 46.980 54.486

python3 scripts/parse_citygml_buildings.py scripts/fixtures/one_building.gml \
  --origin 35.65951,139.70048 --axis lat-lon-h --radius 260 -o /tmp/one_bldg.json
# expected: 1 buildings

python3 scripts/parse_citygml_roads.py scripts/fixtures/roads.gml \
  --origin 35.65951,139.70048 --axis lat-lon-h --radius 90 -o /tmp/roads.json
# expected: 2 road polygons

python3 scripts/overpass_extract.py --origin 35.65950,139.70050 --radius 90 --dry-run
# expected: prints the Overpass query (and the mirror order on stderr), does not hit the network
```

Fonts, from this episode folder:

```
python3 skills/visual-and-render/look-and-style/scripts/check_fonts.py
# expected: five "ok" lines, "All 5 families found.", exit 0
# a MISSING line and exit 1 means: see look-and-style → Install and check the fonts
```

## How we ran it

| Step | Skill | What had to be true before the next step |
|---|---|---|
| 1 | [open-city-model](skills/research/open-city-model/SKILL.md) | Heights, footprints and kerb lines were measured in metres and labelled as model-derived |
| 2 | [source-and-licence](skills/research/source-and-licence/SKILL.md) | Every on-screen fact had a source; unsourced items stayed in `GAPS.md`; every image had a licence row |
| 3 | [perspective-illusion](skills/visual-and-render/perspective-illusion/SKILL.md) and [rhythm-and-sound](skills/sound-and-packaging/rhythm-and-sound/SKILL.md) Step 1 | Tempo, loop length and the number of stops were asked and written into `out/TIMING.md`; storyboard and camera keys were written on that beat grid: flat, open, corner pair, then a hold |
| 4 | [scene-and-render](skills/visual-and-render/scene-and-render/SKILL.md) and [look-and-style](skills/visual-and-render/look-and-style/SKILL.md) | Stills of every key passed the look and the quality bar; a clean picture plate (no lettering) was rendered |
| 5 | [venue-cards](skills/sound-and-packaging/venue-cards/SKILL.md), then [rhythm-and-sound](skills/sound-and-packaging/rhythm-and-sound/SKILL.md), then [picture-and-sound](skills/sound-and-packaging/picture-and-sound/SKILL.md) | Card decisions and score decisions were asked (or “use defaults”); every cue time traced to `show.js`; captions, cards, title, watermark and score sat on the beat grid, inside the centre 4:5; the audio seam was clean and the edition measured −14 LUFS |
| 6 | [qa-and-publish](skills/qa-and-publish/SKILL.md) | Loop seam, freezes, blinks, typography, facts and credits all passed |

Research steps 1 and 2 overlapped on this film (a first source pass, then a PLATEAU extract and a second fact pass).

## Skills

**Pipeline** — the end-to-end order, hand-offs and gates for this short.

- [`skills/open-data-place-short`](skills/open-data-place-short/SKILL.md) — Start here.

**Research** — official open data, measured dimensions, verified facts, photos and licences.

- [`open-city-model`](skills/research/open-city-model/SKILL.md) — Finding the PLATEAU CityGML extract and measuring heights, footprints and roads in metres.
- [`source-and-licence`](skills/research/source-and-licence/SKILL.md) — Source cards, fact/gap files, Commons and official-photo licences, and mapping venues to camera stops.

**Visual & render** — the telephoto illusion, the illustrated look, the real-scale scene, and the 9:16 plate.

- [`perspective-illusion`](skills/visual-and-render/perspective-illusion/SKILL.md) — Level-camera rig, shot vocabulary and look (based on simcraft, MIT).
- [`look-and-style`](skills/visual-and-render/look-and-style/SKILL.md) — Palette, lighting, ink edges, facade painting, crowd and typography, as this film used them.
- [`scene-and-render`](skills/visual-and-render/scene-and-render/SKILL.md) — Building the Three.js city from measured data and rendering the picture plate.

**Sound & packaging** — the beat-synced score, title card, info cards, watermark, safe area and editions.

- [`venue-cards`](skills/sound-and-packaging/venue-cards/SKILL.md) — Ask how the cards should be done, then choose venues, write copy, and place pins, outlines and cards. Defaults reproduce this film's cards (base edition).
- [`rhythm-and-sound`](skills/sound-and-packaging/rhythm-and-sound/SKILL.md) — Starts by asking how the music and sound should be done (tempo and loop length when the camera keys are written, the rest after the cards), then design the beat grid, map moves, holds and cards to beats, layer synthesised effects, keep the loop seam clean, set loudness and check sync. Defaults reproduce this film's score bit for bit.
- [`picture-and-sound`](skills/sound-and-packaging/picture-and-sound/SKILL.md) — Overlays, locales, rendering the soundtrack with `synth_score.py`, and the mux into editions.

**QA & publish** — checks on the finished file, and the credit lines the licences require.

- [`qa-and-publish`](skills/qa-and-publish/SKILL.md) — Loop, freeze, blink, typography, facts and credits.

## Credits and licences

Third-party provenance — especially the simcraft **perspective-illusion** skill, MIT Licence, Copyright (c) 2026 Simran Sachdeva — is recorded in [CREDITS.md](CREDITS.md). The MIT text for those files is in `skills/visual-and-render/perspective-illusion/LICENSE`.

Original writing and scripts are under the MIT Licence, Copyright (c) 2026 indiehack in. The full text is in the repository root [`LICENSE`](../../LICENSE). Third-party and data terms — especially the simcraft files and PLATEAU / OSM / Commons — are recorded in [LICENSING.md](LICENSING.md) and are not relicensed.

This repo includes the Shibuya scene source (`scene.html`, `city.js`, `paint.js`, `crowd.js`, `show.js`) but does not include city-model files, maps, photographs, or the upstream sample cut-outs. Those keep their own terms.

## What the film used

- Local origin 35.65951° N, 139.70048° E; scene axis bearing 322° (from Hachiko Square toward Center-gai); x right, −z forward, metres
- Building footprints, `measuredHeight`, and sidewalk polygons from PLATEAU Shibuya-ku FY2025 CityGML (CRS EPSG:6697; attribute survey year 2021). After filters, 344 buildings were written into `scene_data.json` (348 parsed inside 260 m, minus 4 footprints smaller than 6 m²; no further distance filter). `city.js` then draws those with scene-frame z ≤ 96 m and height ≤ 120 m (306 of the 344 in the film’s data)
- Zebra centre-lines from OpenStreetMap crossing ways; stripe widths estimated from photographs
- 36 s seamless loop, 120 BPM (18 bars), camera keys and card hits on a 500 ms beat grid; fully synthesised score, normalised to −14 LUFS at the mux
- Five venue cards, held about 3.5–4 s each
- Facades painted in code from dated 2024–2026 photographs. Official venue photos were reference-only. Food tiles were generated illustrations, not official photos
- Picture plate rendered once; lettering and editions came from `locales/<lang>.json` overlaid afterwards
