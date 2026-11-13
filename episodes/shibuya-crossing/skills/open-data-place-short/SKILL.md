---
name: open-data-place-short
description: Use when reproducing or following the pipeline of the Shibuya Crossing Short — research from official open city data, a real-scale telephoto-to-3D scene, the illustrated look, beat-synced cards and score, then QA and credits. The pipeline stops to ask the user three times: tempo and loop length with the number of stops at step 3 (rhythm-and-sound), how the cards should be done at step 5 (venue-cards), and how the music and sound should be done at step 5 (rhythm-and-sound).
---

# How we made the Shibuya Crossing Short

## The film, in one paragraph

A level camera on a very long lens flattens Shibuya Scramble Crossing, built at true scale from official open city data, into what looks like a flat drawing. Then it dolly-zooms open, and swings to corner views that start flat and turn 3D. Each stop is a real facade or rooftop, held long enough to read, and drawn from dated photographs. When a facade hides a venue that is identifiable in those photos, an info card gives location and contact copied from official pages. Lettering and language editions sit on a separate overlay. The score is synthesised on the same beat grid. The short is 9:16, 1080×1920, 30 fps, and a 36-second seamless loop.

This file is the pipeline. It does not repeat every procedure. Follow the skill named in each step, then come back for the hand-off and the gate.

## Quick start

**Start steps 1–2 (research and measurements) immediately.** They need no decision from the user. When someone asks to make or reproduce this film, set up `$PROJ` and begin step 1 in the same turn. Do not ask "shall I start?" / 「要我開始嗎？」 and do not wait for a confirmation before steps 1–2. The only places to stop and ask are the three documented interviews: tempo and loop length at step 3, the cards at step 5a, the score at step 5b.

Each of those interviews is a STOP: ask the questions in one message, wait for the answer, write it down, then run the next block. Every STOP below says what it asks and what the default is.

**Defaults.** 「用預設」 / "use defaults" means *this Shibuya film's supplied base edition*: its scene, camera, cards and score, with the OpenStreetMap line added to the end-card credits. It does not include channel-edition hook copy, logos or end bumpers. The card illustration tiles (venue-cards) and the simcraft ad-board cut-outs (scene-and-render) must be prepared separately. The result is close to the published Short but not pixel-identical. Take the defaults at a STOP only when the user has said so: at that STOP, or once up front for the whole run ("just reproduce this film with the defaults" / 「全部用預設」). Record each one as "default, chosen by the user" in the file the STOP names. In a headless run where the user has not said so, stop at the first STOP and ask; never assume the defaults on your own. There is no other interview: do not invent a fourth question or a hidden confirmation.

The skills sit in nested category folders (`skills/research/…`, `skills/visual-and-render/…`, `skills/sound-and-packaging/…`). Agent skill loaders do **not** discover them on their own. Unless they were copied leaf by leaf into `~/.claude/skills/`, open each linked `SKILL.md` by its path under `$EPISODE` when a step names it.

**Where files live** (every skill in this episode uses this layout and says which folder each command runs from):

| Folder | Holds | Commands run here |
|---|---|---|
| `$PROJ/research/` | research pack (step 2), measured JSON, `RESULTS.md`, `plan_check.png`, `osm_names.json`, `osm_scene.json` | step 1 (open-city-model) and step 2 |
| `$PROJ/research/raw/` | downloads: `plateau_zip_url.txt`, `extract/`, `overpass.json` | — |
| `$PROJ/work/` | `node_modules`, the copied scene page and scripts, `tags.json`, `scene_data.json`, `stills/`, `chunks/`, `cutouts/`, `gen/`, `locales/`, `audio/`, `score-cues.json`, `base.mp4` | steps 4–5 (`prep_scene.py`, stills, render, score, compose) and the QA check |
| `$PROJ/out/` | `TIMING.md`, `STORYBOARD.md` (if written), finished editions | — |

Scripts in `work/` read research files as `../research/…`.

```
# EPISODE = this episodes/shibuya-crossing folder (absolute path)
# PROJ    = your project folder for this film; keep it outside the clone
export EPISODE=/absolute/path/to/episodes/shibuya-crossing
export PROJ=/absolute/path/to/shibuya-short
mkdir -p $PROJ/{research/assets,research/raw,work/stills,work/locales,work/audio,work/chunks,out}

# 1–2. Research pack and measurements — run now, no confirmation needed.
cd $PROJ/research
#      Commands: $EPISODE/skills/research/open-city-model/SKILL.md (Quick start,
#      run from $PROJ/research) and $EPISODE/skills/research/source-and-licence/SKILL.md.
#      Set PLATEAU_ZIP_URL from the CityGML resource of the CKAN record before the
#      extract line — open-city-model Quick start reads it with the CKAN
#      package_show API (method: open-city-model/references/open-3d-data.md).
#      If Overpass (OSM) is busy, do not wait on it: prep_scene.py and --ui=0
#      stills run from the PLATEAU JSON + tags.example.json (open-city-model,
#      "If Overpass is down"). OSM is still required before publishing.
#      research/ ended up with claims.md FACTS.md sources.md GAPS.md
#      STATUS.md scene-inventory.md venues.md assets/MANIFEST.csv
#      and measured JSON (buildings, roads) plus a plan-check image.

# The timing sheet for the score lives at one fixed path:
cp $EPISODE/skills/sound-and-packaging/rhythm-and-sound/templates/timing-sheet.md $PROJ/out/TIMING.md
```

**STOP (step 3) — tempo, loop length and number of stops.** Ask Q3 of the rhythm-and-sound interview ($EPISODE/skills/sound-and-packaging/rhythm-and-sound/SKILL.md, Step 1) together with the number of stops, in one message, and wait.
- *Default (this film's base edition):* 120 BPM in 4/4, a 36 s loop (18 bars: 1 intro, 16 groove, 1 return), 500 ms beat, five stops.
- *If the user takes the default:* write it into Q3 and the "Grid" table of `$PROJ/out/TIMING.md`. **This film's camera keys already live in `show.js`** (`SHOTS` / `KEYS`, on that beat grid), so there are no new keys to write. Copy the shot list from `show.js` into `out/STORYBOARD.md` only if you want it on paper, and go straight to step 4.
- *If the user changes tempo, loop length or stops:* design the grid (rhythm-and-sound Step 1), then write new camera keys in `show.js` and `out/STORYBOARD.md` (perspective-illusion). Keep the loop a whole number of seconds. `LOOP` in the copied `work/show.js` is the one film length: `render_chunks.sh` (its `DUR`, and the `START`/`END` range), `render_portrait.mjs` (default `--to`) and `compose_overlay.mjs` (default `--duration`, and the range check for `--from`) all read it, so no extra flag is needed; `DUR=` / `--to=` / `--loop=` only override it. The score must match too: `bars` × 4 × `BEAT` = `LOOP`, so `synth_score.py` writes a WAV of that length.

**After the step 3 answer is written:**

```
# 4. Scene + plate (see scene-and-render, perspective-illusion and CREDITS) — all from $PROJ/work
cd $PROJ/work
printf '{"type":"module"}' > package.json && npm i three@0.170.0 playwright@1.60.0
npx playwright install chromium   # the browser build this playwright version expects
# Node resolves "playwright" from the *script file's* directory, so copy the
# scripts and the scene page into work/ and run them as ./ rather than from $EPISODE:
cp $EPISODE/skills/visual-and-render/scene-and-render/scripts/*.{mjs,sh} $PROJ/work/
cp $EPISODE/skills/visual-and-render/scene-and-render/scene/{scene.html,city.js,paint.js,crowd.js,show.js} $PROJ/work/
cp $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/compose_overlay.mjs $PROJ/work/
# tags.json is required by prep_scene.py --tags (copy the worked-example map):
cp $EPISODE/skills/research/open-city-model/references/tags.example.json tags.json
# scene_data.json from the measured files (does not need overpass.json):
python3 $EPISODE/skills/research/open-city-model/scripts/prep_scene.py \
  ../research/buildings_near.json ../research/tran_lod3_near.json \
  --origin 35.65951,139.70048 --bearing 322 --tags tags.json \
  -o scene_data.json --plan stills/plan_scene.png
# Optional ad-board cut-outs (simcraft samples, MIT) and the font check:
# see scene-and-render Quick start and look-and-style "Install and check the fonts".
# Picture-only stills and the plate use --ui=0: no locale file is needed, so
# they do not wait for the venue-cards interview.
node ./still.mjs scene.html keys --ui=0 --t=0,1500,3000,4000,5000,6000,7000,10000,11000,14000,15500,16500,17500,20500,21500,24500,26000,26500,27500,30500,32500,35500
# Optional trial of one segment before the whole plate (chunks are reused later):
#   START=17 END=21 bash ./render_chunks.sh 0 1
bash ./render_chunks.sh 0 2 &  bash ./render_chunks.sh 1 2 &
wait
ls chunks/c_*.mp4 | sort | sed "s/.*/file '&'/" > chunks.txt
ffmpeg -f concat -safe 0 -i chunks.txt -c copy base.mp4
# picture only, no lettering
```

**STOP (5a) — how the cards should be done.** Run the venue-cards interview ($EPISODE/skills/sound-and-packaging/venue-cards/SKILL.md, Step 0): twelve questions in one message, then wait. They are listed with their defaults under step 5 below.
- *Default (this film's base edition):* five cards for the five worked venues, verified fields only, English and Traditional Chinese, the film's card style and timing, generated tiles, and the supplied default copy re-read before publishing. The end credits add the OSM line the published film missed.
- *If the user takes the default:* write the defaults into the "Card decisions" block of the venue-stop table, then `cp $EPISODE/skills/sound-and-packaging/picture-and-sound/templates/locale.json $PROJ/work/locales/en.json` (and `zh-TW.json` → `locales/zh-TW.json`). `VENUES` in `show.js` already holds these five cards; there is nothing to re-time.
- Do not copy a locale or run compose before this answer is written.

**STOP (5b) — how the music and sound should be done.** Run the rhythm-and-sound interview ($EPISODE/skills/sound-and-packaging/rhythm-and-sound/SKILL.md, Step 0) after the card times are locked: eight questions in one message (Q3 is only confirmed), then wait.
- *Default (this film's base edition):* the fully synthesised F-major groove at 120 BPM, the shipped effects and ambience, −14 LUFS, no end bumper; the shipped `score-cues.json` reproduces the published track bit for bit.
- *If the user takes the default:* write every answer into the "Score decisions" block of `$PROJ/out/TIMING.md` as "default", and use `score-cues.json` unchanged. Otherwise fill the timing sheet and edit the cues. Then:

```
cd $PROJ/work
cp $EPISODE/skills/sound-and-packaging/picture-and-sound/templates/score-cues.json score-cues.json
# edit score-cues.json from the timing sheet; leave it as is only for "use defaults"
```

A picture + lettering trial does not have to wait for 5b: after 5a, `node ./compose_overlay.mjs en --no-audio` (or a segment, `--from=17 --duration=4 --no-audio`) muxes without a score. A finished edition keeps the score.

**5c. After the interview is written into the timing sheet** — score and editions. The guard refuses to synthesise until `$PROJ/out/TIMING.md` has every "Score decisions" answer filled:

```
cd $PROJ/work
python3 $EPISODE/skills/sound-and-packaging/rhythm-and-sound/scripts/check_timing_sheet.py "$PROJ/out/TIMING.md" && \
python3 $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/synth_score.py \
  score-cues.json audio/track.wav
# locales/en.json was copied (or written) at STOP 5a
node ./compose_overlay.mjs en
# -> ../out/shibuya-scramble_en.mp4  (compose writes next to work/, in $PROJ/out)

# 6. Check (from $PROJ/work)
python3 $EPISODE/skills/qa-and-publish/scripts/qc_loop.py ../out/shibuya-scramble_en.mp4 stills/blink.png 30
```

Inspect and fix the stills and a half-size preview before the full-quality plate. That is a QA check you do yourself, not a fourth interview; ask the viewer only if they asked to approve the preview. Set `FFMPEG` and `CHROME` if those binaries are not the defaults.

## Stage order

### 1. Find open data and measure — [open-city-model](../research/open-city-model/SKILL.md)

Start this step straight away; it has no interview. The site was already chosen (Shibuya Scramble Crossing). This step found Japan Project PLATEAU coverage, extracted the four 1 km meshes around the crossing, and measured buildings and kerbs in metres. OpenStreetMap names and crossings come from Overpass; if every public mirror is busy, carry on to the scene with `tags.example.json` and fetch OSM before publishing (see open-city-model, "If Overpass is down").

Hand-off: local-metre building and road JSON, a plan-check image, a short results note (CRS, licence, survey year, what the model does not contain).

**Gate:** every number used in the build is labelled (measured / model-derived / estimated / unknown). Heights and kerb lines come from the official model where it has them, not from a guess.

### 2. Verify facts, photos, licences — [source-and-licence](../research/source-and-licence/SKILL.md)

Hand-off: the research pack listed in Quick start. Every downloaded image has a `MANIFEST.csv` row. Each camera stop names its source photograph.

**Gate:** nothing unsourced is written as fact. Conflicts stay in `GAPS.md` or are narrowed. Official venue photos are not used on screen unless you have permission; this film used generated illustrations on the cards and painted facades from openly licensed photographs.

On this film, steps 1 and 2 overlapped: a first source pass, then the PLATEAU extract, then a second fact pass that closed several gaps.

### 3. Camera stops and storyboard — [perspective-illusion](../visual-and-render/perspective-illusion/SKILL.md) and [rhythm-and-sound](../sound-and-packaging/rhythm-and-sound/SKILL.md) Step 1

**STOP before writing keys.** Copy the timing sheet to `$PROJ/out/TIMING.md` and **ask the user the tempo and loop length (Q3 of the rhythm-and-sound interview) together with the number of stops**, in one message, then wait. In a headless run, stop; never assume “use defaults” (unless the user has already said to use the defaults for this film, at this STOP or up front for the whole run; then record them as the user's choice). *Default: 120 BPM in 4/4, a 36 s loop (18 bars: 1 intro, 16 groove, 1 return), 500 ms beat, five stops.* A non-default tempo or a licensed track (Q2) changes the plate, so say so when you ask. Write the answer into Q3 and the “Grid” table of `$PROJ/out/TIMING.md`, then design the grid with rhythm-and-sound Step 1 and put every key on a beat.

Hand-off: `out/STORYBOARD.md` (one-sentence story, axis, beat grid, shot table) and camera keys in the shot-object format. With the default tempo, loop and stops, this film's keys are already in `show.js` (`SHOTS` / `KEYS`); there is nothing new to write, and `out/STORYBOARD.md` is optional (a copy of that shot list). Use the template in [picture-and-sound/templates/storyboard.md](../sound-and-packaging/picture-and-sound/templates/storyboard.md) and the stop table in [source-and-licence/templates/camera-stops.md](../research/source-and-licence/templates/camera-stops.md). `$PROJ/out/TIMING.md` with Q3, the grid and the segment budget filled.

**Gate:** every move ends on a reveal. Each corner view starts telephoto-flat and opens. The first yaw turns toward a side the first hero does not cover. Venue cards on this film were held about 3.5–4 s; treat that as a floor. The user was asked tempo and loop length (or chose the defaults), and the answer is in `$PROJ/out/TIMING.md`. Every key sits on that beat grid, and the segment lengths add up to whole bars ([rhythm-and-sound](../sound-and-packaging/rhythm-and-sound/SKILL.md) Step 1).

### 4. Build the scene, match the look, render the plate — [scene-and-render](../visual-and-render/scene-and-render/SKILL.md) and [look-and-style](../visual-and-render/look-and-style/SKILL.md)

Paint facades, set lights and apply the ink / two-tone post pass using the look-and-style rules (palette, early-afternoon sun, typography-only signs, no photo superimposed on a wall). Then render.

Hand-off: a `scene.html` page that fulfils [the page contract](../visual-and-render/scene-and-render/references/page-contract.md), stills at every key, a preview, then `base.mp4` — the shared picture, no titles, no cards, no sound.

**Gate:** the quality bars in the perspective-illusion and look-and-style skills, checked on stills, pass before the full plate. Facades of hero buildings match the dated photos well enough to recognise, and a telephoto still reads as a flat drawing.

### 5. Venue cards (interview first), score design (interview first), then lettering, score, editions — [venue-cards](../sound-and-packaging/venue-cards/SKILL.md), then [rhythm-and-sound](../sound-and-packaging/rhythm-and-sound/SKILL.md), then [picture-and-sound](../sound-and-packaging/picture-and-sound/SKILL.md)

Before writing any card copy, copying a locale file, or editing `VENUES`, read `$EPISODE/skills/sound-and-packaging/venue-cards/SKILL.md` Step 0 and **ask the user how they want the cards done**, in one message, then wait. In a headless run, stop; never assume “use defaults” (unless the user has already said to use the defaults for this film, at this STOP or up front for the whole run; then record them as the user's choice). The questions and this film’s default answers are:

1. What kinds of spots? *Default: restaurants and one rooftop viewpoint, identifiable in a dated photo from the stop.*
2. How many cards? *Default: five cards, five holds, at four camera positions.*
3. Which fields? *Default: name, name2, tag, address, hours, phone, note, mini-map, illustration. Phone is data in `VENUES[].tel`.*
4. Which language(s)? *Default: English and Traditional Chinese, each a locale file.*
5. Card style, colour, position? *Default: cream `#f6efe2`, ink shadow, 872×452 at x 44, y 1040; outline `#ffc531`, accent `#e8432a`.*
6. Illustration source? *Default: generated tiles (prompts in venue-cards/templates/tile-prompts.md), not official food photos.*
7. Pin and yellow outline? *Default: on.*
8. Timing / hold length? *Default: 380 ms in, about 3.5–4 s on screen, 260 ms out, on the 500 ms beat grid.*
9. Do they already have venues or stops in mind? *Default: no — choose from the research pack using the visibility rule.*
10. Re-read official pages today, or start from the supplied default copy? *Default: start from that copy, then re-read official pages before publishing (hours change).*
11. End list, header progress dots, and end-card credits on or off? *Default: all on.*
12. Which edition? *Default: base (hook caption at 0.15 s, no frame-0 hook card).*

If the user says “use defaults”, apply those answers, write them into the venue-stop table, and reproduce this film’s cards (except the end credits, which add the OSM line the published film missed). Then build.

Once the card times are locked, read `$EPISODE/skills/sound-and-packaging/rhythm-and-sound/SKILL.md` Step 0 and **ask the user how they want the music and sound done**, in one message, then wait. In a headless run, stop; never assume “use defaults” (unless the user has already said to use the defaults for this film, at this STOP or up front for the whole run; then record them as the user's choice). Q3 (tempo and loop length) was asked at step 3: only confirm it. If other answers were already given, confirm them and ask only what is open. Answers may mix: take each stated answer and the default for the rest, and write down which is which. The questions and this film’s default answers are:

1. Music mood? *Default: a bright, light mid-tempo groove in F major on the “royal road” progression (B♭maj7–C7–Am7–Dm7); pad, e-piano, synth bass, kick / snare / clap with a pickup every fourth bar, swung 16th hats, a pentatonic bell arpeggio in the second half.*
2. Licensed or own track, or fully synthesised (changes the plate if not the default)? *Default: fully synthesised with `synth_score.py`; no samples, no licensed music.*
3. Tempo and loop length (asked at step 3; changes the plate if not the default)? *Confirm the recorded answer. Default: 120 BPM, 36 s = 18 bars (1 intro, 16 groove, 1 return), 500 ms beat.*
4. Sound-effect density? *Default: as shipped — whoosh on each move to a new shot, riser and drop, pre-riser + pop on each card entrance, end riser and impact, a bell per pin, ticks on caption entrances; nothing on drifts or card exits.*
5. Place ambience and signature sound? *Default: synthesised street murmur plus a stylised pedestrian-signal chirp in the intro and return bars.*
6. Card and pin sound? *Default: pitched pops rising C5 D5 F5 G5 A5; the same notes as pin bells, 250 ms apart.*
7. Loudness and delivery? *Default: −14 LUFS, −1.5 dBTP, LRA 11 at the mux; 48 kHz AAC 256 kb/s.*
8. End bumper with its own audio? *Default: no; a 36 s loop with no musical ending.*

If the user says “use defaults”, apply those answers, write them into the “Score decisions” block of `$PROJ/out/TIMING.md`, and use the film’s `score-cues.json` unchanged (it reproduces the published track bit for bit). Otherwise fill the timing sheet in rhythm-and-sound and write `score-cues.json` from it. Then synthesise, behind the guard (`check_timing_sheet.py "$PROJ/out/TIMING.md"`), as in the quick start.

Then add captions, the hook, the watermark, the synthesised score and the language editions in picture-and-sound, using the card times and cue file you just locked.

Hand-off: a filled venue-stop table, `$PROJ/out/TIMING.md` with every Score decision filled, `score-cues.json`, `locales/<lang>.json`, `audio/track.wav`, and one or more edition files in `out/`.

**Gate:** both interviews (or an explicit “use defaults” for each) are written down; `check_timing_sheet.py` passes on `$PROJ/out/TIMING.md`. Every cue time traces to `show.js`; the audio seam and loudness checks in rhythm-and-sound pass. The hook is readable early. The base English and Traditional Chinese editions start the hook caption at 0.15 s; a title card that is already complete at frame 0 was used on channel editions only. Captions, cards, credits, logos that must survive a crop, and the main subject sit in the centre 4:5 of the 9:16 frame (at 1080×1920, y 285–1635). Cues land on the beat grid. Another language is a new locale file, not a re-render of the plate.

### 6. QA and publish notes — [qa-and-publish](../qa-and-publish/SKILL.md)

Hand-off: a short QA note, on-screen credits that match the data licences, and a fact check of every line that will be published.

**Gate:** loop seam, freezes and blinks are acceptable; typography fits; every claim still matches `FACTS.md`; credits name the city model and any OSM or photo sources, and mark data as edited where it was edited.

## What this pipeline does not include

- It does not choose a new place. This repo is the method used on the Shibuya short.
- It does not ship city-model files, fonts, brand marks, or upstream scene templates.
- It does not describe channel-specific bumpers or upload rules. Add those as an edition if you have them.
