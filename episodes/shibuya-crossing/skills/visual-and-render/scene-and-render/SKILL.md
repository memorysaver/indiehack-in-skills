---
name: scene-and-render
description: Use when building the Shibuya Crossing Short's (or a film made the same way) real-scale Three.js scene from measured open data and rendering the clean 9:16 picture plate (chunked, resumable) with the perspective-illusion camera rig.
---

# Scene and render

## What this step does, in one paragraph

Measured footprints, heights and kerb polygons become a Three.js city in metres. Hero facades are painted in code from dated photos. The perspective-illusion camera rig, already in the page, plays the 36-second key list. You check stills, render a half-size preview, then a clean picture plate — no titles, no cards, no sound — in resumable one-second chunks.

## Quick start

```
# EPISODE = this episodes/shibuya-crossing folder (absolute path)
# From measured research files (see open-city-model)
# tags.json is required when you pass --tags (FileNotFoundError otherwise):
cp $EPISODE/skills/research/open-city-model/references/tags.example.json tags.json
python3 $EPISODE/skills/research/open-city-model/scripts/prep_scene.py \
  buildings_near.json tran_lod3_near.json \
  --origin 35.65951,139.70048 --bearing 322 --tags tags.json \
  -o work/scene_data.json --plan work/stills/plan_scene.png

cd work
# Copy Node scripts and the scene page into work/ so Playwright resolves
# (do not run them from the repo path while node_modules lives here):
cp $EPISODE/skills/visual-and-render/scene-and-render/scripts/*.{mjs,sh} .
cp $EPISODE/skills/visual-and-render/scene-and-render/scene/{scene.html,city.js,paint.js,crowd.js,show.js} .
# Picture-only stills and the plate use --ui=0; they do not need a locale file.
# Fill locales/ only after the venue-cards interview (see that skill, Step 0).
# Optional images, not shipped: your own work/cutouts/*.png (ad boards) and
# work/gen/food_{parfait,coffee,cafe,yakiniku,rooftop}.png (venue cards).
# This film's six ad boards used simcraft's sample cut-outs (MIT, © 2026
# Simran Sachdeva); those PNGs are not in this repo. Do not use official photos.
# The page still runs if those folders are empty.

node ./still.mjs scene.html keys --ui=0 \
  --t=0,2000,4500,7000,11000,15500,17500,21500,26000,27500,32500
node ./render_portrait.mjs scene.html preview.mp4 --preview --ui=0

# Full plate, two workers, 36 one-second chunks; a rerun skips chunks that exist
bash ./render_chunks.sh 0 2 &  bash ./render_chunks.sh 1 2 &
wait
ls chunks/c_*.mp4 | sort | sed "s/.*/file '&'/" > chunks.txt
ffmpeg -f concat -safe 0 -i chunks.txt -c copy base.mp4
```

The scripts in `scripts/` are the portrait renderer used on this film, derived from simcraft `render_fast.mjs` (MIT; see [CREDITS.md](../../../CREDITS.md)). They default to 1080×1920. They use Playwright’s Chromium unless `CHROME` is set. Do not hard-code a machine-specific browser path.

## Step 1: Load the measured city

`prep_scene.py` rotates east/north into a scene frame where **−z looks along the axis bearing** (322° on this film) and x is to the right. Buildings become extruded footprints at `measuredHeight`. Sidewalks become kerb-height meshes. Islands are low planters. The road surface is one large painted plane — zebra bars, stop lines and lane marks go on that plane, not on stacked meshes.

This film’s crossing centre-lines came from OpenStreetMap footway=crossing ways, projected into the same frame with `osm_to_scene.py` (ODbL). Five walking segments and their stripe widths were then **hand-set** from those ways and from photographs, and labelled as estimates — see [crossing-estimates.md](references/crossing-estimates.md). Signal poles and other furniture were not in the PLATEAU extract; ten masts were placed by hand from OSM nodes and photos.

Name hero buildings with a `tag` on each footprint (this film: `qfront`, `magnet`, `ekimae`, `nwblock`, `seibu`, `kangin`, `marudai` — see [hero-buildings.md](../../research/open-city-model/references/hero-buildings.md)) so the info-card outline can follow them later. Generic neighbours can share a few window-tile types. Rooftop tanks, sign frames and AC units matter because corner views look down on them.

If lod2 top and `measuredHeight` disagree, pick one and record it; this film reported both and used `measuredHeight` for the box, with lod2 informing rooftop extras.

## Step 2: Paint facades from photographs

Follow the painting, palette, lighting and ink rules in [look-and-style](../look-and-style/SKILL.md). Hero walls are canvas textures drawn in metres, from the photos named in the camera-stop table. Match floor bands, sign stacks, window lettering and colours closely enough to recognise. Do not paste official venue photos — or any photograph — onto the wall unless you have permission.

This film:

- Drew real venue and building names in plain type, without logos
- Used made-up brands on advertising screens
- Took the current state of a closed department store from October 2026 photos (logo already gone)
- Generated food illustrations later, for the overlay cards, not as facade textures

Compare a still of each venue stop with its source photo before you render the plate.

## Step 3: Stills, then preview, then the plate

1. Still frames at every camera key (and halfway through moves). Check the quality bar in [perspective-illusion](../perspective-illusion/SKILL.md).
2. A half-size 30 fps preview of the whole 36 s loop, with `?ui=0` so lettering does not hide the picture.
3. The full plate in one-second chunks (`render_chunks.sh`). An interrupted run continues where it stopped. Concatenate to `base.mp4`. This film used software rendering (SwiftShader) and took on the order of an hour for the whole loop; a GPU is faster.
4. Do not bake titles or cards into the plate. Editions are a later overlay — ask how the cards should be done in [venue-cards](../../sound-and-packaging/venue-cards/SKILL.md), ask how the music and sound should be done in [rhythm-and-sound](../../sound-and-packaging/rhythm-and-sound/SKILL.md), then compose in [picture-and-sound](../../sound-and-packaging/picture-and-sound/SKILL.md). The keys in the plate must already sit on the beat grid from rhythm-and-sound Step 1.

## Quality bar (this step)

- [ ] Plan view of `scene_data.json` matches the research plan-check image
- [ ] Hero facades are recognisable next to their dated photos
- [ ] Road markings live on one plane; no coplanar flicker
- [ ] `?ui=0` stills exist for every key
- [ ] Preview loop seam is acceptable before the full plate is spent

## Hand-off

Give `base.mp4` and the camera keys to [rhythm-and-sound](../../sound-and-packaging/rhythm-and-sound/SKILL.md) (cue times are derived from them) and [picture-and-sound](../../sound-and-packaging/picture-and-sound/SKILL.md) (overlay and mux). Give stills and the blink check to [qa-and-publish](../../qa-and-publish/SKILL.md).
