---
name: open-data-place-short
description: Use when reproducing or following the pipeline of the Shibuya Crossing Short — research from official open city data, a real-scale telephoto-to-3D scene, the illustrated look, beat-synced cards and score, then QA and credits. The venue-cards step starts by asking the user how the cards should be done.
---

# How we made the Shibuya Crossing Short

## The film, in one paragraph

A level camera on a very long lens flattens Shibuya Scramble Crossing, built at true scale from official open city data, into what looks like a flat drawing. Then it dolly-zooms open, and swings to corner views that start flat and turn 3D. Each stop is a real facade or rooftop, held long enough to read, and drawn from dated photographs. When a facade hides a venue that is identifiable in those photos, an info card gives location and contact copied from official pages. Lettering and language editions sit on a separate overlay. The score is synthesised on the same beat grid. The short is 9:16, 1080×1920, 30 fps, and a 36-second seamless loop.

This file is the pipeline. It does not repeat every procedure. Follow the skill named in each step, then come back for the hand-off and the gate.

## Quick start

```
# EPISODE = this episodes/shibuya-crossing folder (absolute path)
# PROJ    = your project folder for this film
export EPISODE=/absolute/path/to/episodes/shibuya-crossing
export PROJ=/absolute/path/to/shibuya-short
mkdir -p $PROJ/{research/assets,research/raw,work/stills,work/locales,work/audio,work/chunks,out}
cd $PROJ

# 1–2. Research pack and measurements (see those skills for the commands)
#      research/ ended up with claims.md FACTS.md sources.md GAPS.md
#      STATUS.md scene-inventory.md venues.md assets/MANIFEST.csv
#      and measured JSON (buildings, roads) plus a plan-check image.

# 3. Camera keys and storyboard in out/STORYBOARD.md (this film's keys live in show.js)

# 4. Scene + plate (see scene-and-render, perspective-illusion and CREDITS)
cd $PROJ/work
printf '{"type":"module"}' > package.json && npm i three@0.170.0 playwright@1.60.0
# Node resolves "playwright" from the *script file's* directory, so copy the
# scripts and the scene page into work/ and run them as ./ rather than from $EPISODE:
cp $EPISODE/skills/visual-and-render/scene-and-render/scripts/*.{mjs,sh} $PROJ/work/
cp $EPISODE/skills/visual-and-render/scene-and-render/scene/{scene.html,city.js,paint.js,crowd.js,show.js} $PROJ/work/
cp $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/compose_overlay.mjs $PROJ/work/
# tags.json is required by prep_scene.py --tags (copy the worked-example map):
cp $EPISODE/skills/research/open-city-model/references/tags.example.json $PROJ/work/tags.json
# Picture-only stills and the plate use --ui=0 / render_chunks (no lettering).
# Do not copy locale.json or run compose yet — that waits for the interview in 5a.
# build scene_data.json from the measured files (pass --tags tags.json), then stills, then:
bash ./render_chunks.sh 0 2 &  bash ./render_chunks.sh 1 2 &
wait
ls chunks/c_*.mp4 | sort | sed "s/.*/file '&'/" > chunks.txt
ffmpeg -f concat -safe 0 -i chunks.txt -c copy base.mp4
# picture only, no lettering

# 5a. STOP. Run the venue-cards interview
#     ($EPISODE/skills/sound-and-packaging/venue-cards/SKILL.md, Step 0).
#     Ask the questions in one message and wait for the user's answers, or
#     for "use defaults". In a headless run, stop; do not assume defaults.
#     Write the answers into the venue-stop table before you copy a locale
#     or run compose.
# 5b. Score and editions (after 5a)
python3 $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/synth_score.py \
  $EPISODE/skills/sound-and-packaging/picture-and-sound/templates/score-cues.json \
  audio/track.wav
# If the user chose the defaults, you may now copy the filled locale templates:
# cp $EPISODE/skills/sound-and-packaging/picture-and-sound/templates/locale.json locales/en.json
node ./compose_overlay.mjs en
# -> ../out/shibuya-scramble_en.mp4  (compose writes next to work/, in $PROJ/out)

# 6. Check
python3 $EPISODE/skills/qa-and-publish/scripts/qc_loop.py ../out/shibuya-scramble_en.mp4 stills/blink.png 30
```

Fix stills and a half-size preview before a full-quality plate. Set `FFMPEG` and `CHROME` if those binaries are not the defaults.

## Stage order

### 1. Find open data and measure — [open-city-model](../research/open-city-model/SKILL.md)

The site was already chosen (Shibuya Scramble Crossing). This step found Japan Project PLATEAU coverage, extracted the four 1 km meshes around the crossing, and measured buildings and kerbs in metres.

Hand-off: local-metre building and road JSON, a plan-check image, a short results note (CRS, licence, survey year, what the model does not contain).

**Gate:** every number used in the build is labelled (measured / model-derived / estimated / unknown). Heights and kerb lines come from the official model where it has them, not from a guess.

### 2. Verify facts, photos, licences — [source-and-licence](../research/source-and-licence/SKILL.md)

Hand-off: the research pack listed in Quick start. Every downloaded image has a `MANIFEST.csv` row. Each camera stop names its source photograph.

**Gate:** nothing unsourced is written as fact. Conflicts stay in `GAPS.md` or are narrowed. Official venue photos are not used on screen unless you have permission; this film used generated illustrations on the cards and painted facades from openly licensed photographs.

On this film, steps 1 and 2 overlapped: a first source pass, then the PLATEAU extract, then a second fact pass that closed several gaps.

### 3. Camera stops and storyboard — [perspective-illusion](../visual-and-render/perspective-illusion/SKILL.md)

Hand-off: `out/STORYBOARD.md` (one-sentence story, axis, beat grid, shot table) and camera keys in the shot-object format. Use the template in [picture-and-sound/templates/storyboard.md](../sound-and-packaging/picture-and-sound/templates/storyboard.md) and the stop table in [source-and-licence/templates/camera-stops.md](../research/source-and-licence/templates/camera-stops.md).

**Gate:** every move ends on a reveal. Each corner view starts telephoto-flat and opens. The first yaw turns toward a side the first hero does not cover. Venue cards on this film were held about 3.5–4 s; treat that as a floor.

### 4. Build the scene, match the look, render the plate — [scene-and-render](../visual-and-render/scene-and-render/SKILL.md) and [look-and-style](../visual-and-render/look-and-style/SKILL.md)

Paint facades, set lights and apply the ink / two-tone post pass using the look-and-style rules (palette, early-afternoon sun, typography-only signs, no photo superimposed on a wall). Then render.

Hand-off: a `scene.html` page that fulfils [the page contract](../visual-and-render/scene-and-render/references/page-contract.md), stills at every key, a preview, then `base.mp4` — the shared picture, no titles, no cards, no sound.

**Gate:** the quality bars in the perspective-illusion and look-and-style skills, checked on stills, pass before the full plate. Facades of hero buildings match the dated photos well enough to recognise, and a telephoto still reads as a flat drawing.

### 5. Venue cards (interview first), then lettering, score, editions — [venue-cards](../sound-and-packaging/venue-cards/SKILL.md) then [picture-and-sound](../sound-and-packaging/picture-and-sound/SKILL.md)

Before writing any card copy, copying a locale file, or editing `VENUES`, read `$EPISODE/skills/sound-and-packaging/venue-cards/SKILL.md` Step 0 and **ask the user how they want the cards done**, in one message, then wait. In a headless run, stop; never assume “use defaults”. The questions and this film’s default answers are:

1. What kinds of spots? *Default: restaurants and one rooftop viewpoint, identifiable in a dated photo from the stop.*
2. How many cards? *Default: five cards, five holds, at four camera positions.*
3. Which fields? *Default: name, name2, tag, address, hours, phone, note, mini-map, illustration. Phone is data in `VENUES[].tel`.*
4. Which language(s)? *Default: English and Traditional Chinese, each a locale file.*
5. Card style, colour, position? *Default: cream `#f6efe2`, ink shadow, 872×452 at x 44, y 1040; outline `#ffc531`, accent `#e8432a`.*
6. Illustration source? *Default: generated tiles (prompts in venue-cards/templates/tile-prompts.md), not official food photos.*
7. Pin and yellow outline? *Default: on.*
8. Timing / hold length? *Default: 380 ms in, about 3.5–4 s on screen, 260 ms out, on the 500 ms beat grid.*
9. Do they already have venues or stops in mind? *Default: no — choose from the research pack using the visibility rule.*
10. Re-read official pages today, or start from the film’s 2026-11-10 copy? *Default: start from that copy, then re-read official pages before publishing (hours change).*
11. End list, header progress dots, and end-card credits on or off? *Default: all on.*
12. Which edition? *Default: base (hook caption at 0.15 s, no frame-0 hook card).*

If the user says “use defaults”, apply those answers, write them into the venue-stop table, and reproduce this film’s cards (except the end credits, which add the OSM line the published film missed). Then build.

Then add captions, the hook, the watermark, the synthesised score and the language editions in picture-and-sound, using the card times you just locked.

Hand-off: a filled venue-stop table, `locales/<lang>.json`, `audio/track.wav`, and one or more edition files in `out/`.

**Gate:** the interview (or an explicit “use defaults”) is written down. The hook is readable early. The base English and Traditional Chinese editions start the hook caption at 0.15 s; a title card that is already complete at frame 0 was used on channel editions only. Captions, cards, credits, logos that must survive a crop, and the main subject sit in the centre 4:5 of the 9:16 frame (at 1080×1920, y 285–1635). Cues land on the beat grid. Another language is a new locale file, not a re-render of the plate.

### 6. QA and publish notes — [qa-and-publish](../qa-and-publish/SKILL.md)

Hand-off: a short QA note, on-screen credits that match the data licences, and a fact check of every line that will be published.

**Gate:** loop seam, freezes and blinks are acceptable; typography fits; every claim still matches `FACTS.md`; credits name the city model and any OSM or photo sources, and mark data as edited where it was edited.

## What this pipeline does not include

- It does not choose a new place. This repo is the method used on the Shibuya short.
- It does not ship city-model files, fonts, brand marks, or upstream scene templates.
- It does not describe channel-specific bumpers or upload rules. Add those as an edition if you have them.
