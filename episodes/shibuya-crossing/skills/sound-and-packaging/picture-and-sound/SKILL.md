---
name: picture-and-sound
description: Use when adding the Shibuya Crossing Short's (or a film made the same way) beat-synced captions, title card, watermark, 4:5 safe area and language editions as overlays on the shared picture plate, rendering the soundtrack with synth_score.py, and muxing picture, lettering and sound into edition files. For restaurant and stop cards, use the venue-cards skill first; for designing the score (beat grid, sound layers, seam, loudness, sync), use the rhythm-and-sound skill first. Both start with an interview.
---

# Picture and sound

## What this step does, in one paragraph

The 3D plate is already finished. On top of it, a lettering layer draws beat captions, a hook (at 0.15 s on the base editions; a hook card already complete at frame 0 was used on channel editions only), and the info cards built in [venue-cards](../venue-cards/SKILL.md). A fully synthesised soundtrack shares the same 120 BPM grid; it is designed in [rhythm-and-sound](../rhythm-and-sound/SKILL.md) and rendered here with `synth_score.py`. Another language or another hook is a new locale file, not a new plate.

## Quick start

Each shell block ends at a STOP. Do not run past it. In a headless run, stop at the first STOP; do not assume "use defaults" unless the user has already chosen this film's defaults (then record them as the user's choice).

```
# EPISODE = the episodes/shibuya-crossing folder (absolute path); PROJ = the project folder
cd $PROJ/work
# Copy the overlay script into work/ so Playwright resolves:
cp $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/compose_overlay.mjs .
```

**STOP. Finish the venue-cards interview** ([../venue-cards/SKILL.md](../venue-cards/SKILL.md), Step 0) and write the answers into the venue-stop table before you copy a locale or run compose.

**STOP. Finish the rhythm-and-sound interview** ([../rhythm-and-sound/SKILL.md](../rhythm-and-sound/SKILL.md), Step 0) after the card times are locked. Write every answer into the "Score decisions" block of `$PROJ/out/TIMING.md`, fill the timing sheet, then:

```
cd $PROJ/work
cp $EPISODE/skills/sound-and-packaging/picture-and-sound/templates/score-cues.json score-cues.json
# edit score-cues.json from the timing sheet; leave it as is only for "use defaults"
```

**After the interview is written into the timing sheet** — the guard refuses to synthesise until `$PROJ/out/TIMING.md` has every "Score decisions" answer filled:

```
cd $PROJ/work
python3 $EPISODE/skills/sound-and-packaging/rhythm-and-sound/scripts/check_timing_sheet.py "$PROJ/out/TIMING.md" && \
python3 $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/synth_score.py \
  score-cues.json audio/track.wav

# Locale file (filled after the venue-cards interview) → transparent overlay → mux onto base.mp4
# The page contract is scene.html?uionly=1&lang=<lang>
# (see ../../visual-and-render/scene-and-render/references/page-contract.md)
node ./compose_overlay.mjs en
# -> ../out/shibuya-scramble_en.mp4
```

**Trials before the full edition** (all from `$PROJ/work`; defaults stay a full-length edition from t = 0 with the score; the length is `LOOP` in `work/show.js`, 36 s on this film):

```
# Picture + lettering, no score yet (does not need synth_score.py / STOP 5b):
node ./compose_overlay.mjs en --no-audio
# One segment, e.g. the 17.5 s L'Occitane card, without rendering 0..17 s of plate:
START=17 END=21 bash ./render_chunks.sh 0 1          # plate chunks c_17..c_20 only
for i in 17 18 19 20; do echo "file 'chunks/c_$i.mp4'"; done > seg.txt
ffmpeg -f concat -safe 0 -i seg.txt -c copy base_17-21.mp4
node ./compose_overlay.mjs zh-TW --from=17 --duration=4 --base=base_17-21.mp4 --base-start=17 --no-audio
# -> ../out/shibuya-scramble_zh-TW_17-21s.mp4  (overlay cached as overlays/zh-TW_17-21s.mov)
```

| Flag | Meaning |
|---|---|
| `--from=S` | Film second where the output starts (default 0). The lettering is drawn from film time S, and the score is read from S. |
| `--duration=D` | Seconds to output (default: the rest of the loop after `--from`). |
| `--loop=L` | Film length in seconds. Default: read from `LOOP` in `work/show.js` (36 s on this film; 36 if unreadable). `--from` + `--duration` must fit inside it. Set it only to override `show.js`. |
| `--base=F` / `--base-start=B` | Plate file, and the film second at which it starts (default `base.mp4` from 0). A segment plate from `render_chunks.sh` starts at `START`. |
| `--no-audio` | No audio input and no audio track: picture and lettering only. A finished edition keeps the score. |
| `--audio=F` | Score file (default `audio/track.wav`). Without `--no-audio`, a missing score stops the mux with a clear message. |

A segment writes its own overlay and output names (`<lang>_<S>-<E>s`), so it never replaces the full edition. Chunks rendered for a segment are named by film second and are reused by the full plate.

Copy [templates/locale.json](templates/locale.json) (English) or [templates/zh-TW.json](templates/zh-TW.json) to `work/locales/<lang>.json` and translate the values. Phone numbers and cue times stay in code; they are data, not copy. A second edition can `"extends"` a base locale and override only the hook, captions, type and watermark.

## Soundtrack

How the score is designed — the interview, choosing BPM and loop length, mapping moves, holds and cards to bars and beats, the sound layers, the seam, loudness and the sync check — is in [rhythm-and-sound](../rhythm-and-sound/SKILL.md). This skill only renders and muxes it.

Recap of this film, for orientation: a 36 s loop at 120 BPM (18 bars, 500 ms beats), the drop at 2.0 s, card pops at 7.0, 11.0, 17.5, 21.5 and 27.5 s, the return impact at 32.5 s and five pin bells after it. Those times are in [templates/score-cues.json](templates/score-cues.json); the full picture-to-beat sheet is the worked example in [rhythm-and-sound/templates/timing-sheet.md](../rhythm-and-sound/templates/timing-sheet.md).

**Running the synth.** Only after the rhythm-and-sound interview is recorded (every "Score decisions" answer in `$PROJ/out/TIMING.md`; `check_timing_sheet.py` checks it). Then `python3 scripts/synth_score.py <cues.json> <out.wav>` writes a 44.1 kHz, 16-bit stereo WAV of exactly the loop length. It needs Python 3 and numpy and takes a few seconds. With the unedited film cue file it reproduces the published track bit for bit (see rhythm-and-sound, "The two scripts"). Loudness is set at the mux below, not in the synth.

## Title, cards, watermark, safe area

- **The hook.** The base English and Traditional Chinese editions start the hook caption at 0.15 s; they do **not** already show a finished title card at frame 0. A hook card that is fully on screen at frame 0 was added for channel editions only (`hook` in the locale file). Whichever you use must be readable as a still.
- **Captions** sit on the beats that explain the move: “is this a flat drawing?”, “push in, it has depth”, “turn, shops hide in the walls”, and so on. Wording lives in the locale file.
- **Venue cards.** Do not design these here. Follow [venue-cards](../venue-cards/SKILL.md), starting with the interview. If the user says “use defaults”, reproduce this film’s five cards. That skill covers how a venue is chosen, the copy formula, the 872×452 layout inside the centre 4:5, the pin and outline, timing, the mini-map, illustration tiles, and the fact-check fields.
- **Watermark.** A small mark can sit in the header and again on the card, placed so cropping either one still leaves a mark on the main picture. Use your own artwork. The header strip sits at y 150 and is outside the 4:5 band; a mark that only lives there will be cropped.
- **Centre 4:5.** The short is 9:16 (1080×1920), but captions, cards, credits, logos that must survive a crop, and the main subject stay inside the vertical band **y 285–1635**. That is the area a 4:5 feed crop keeps. Building outlines may peek a few pixels past it; type must not. The header strip and progress dots at y 150 are above the band and are cropped.

A storyboard template, matching this film’s table, is in [templates/storyboard.md](templates/storyboard.md).

## Editions

The plate is rendered once with `?ui=0`. Lettering is drawn at 1080×1920 on a transparent page (`?uionly=1&lang=…`) and overlaid in RGB, then the soundtrack is added and loudness-normalised (`loudnorm=I=-14:TP=-1.5:LRA=11`, resampled to 48 kHz, AAC 256 kb/s; targets and measurements are in [rhythm-and-sound](../rhythm-and-sound/SKILL.md)). Changing language does not re-render the city.

On this film, one locale was English and another was Traditional Chinese; a later edition file could change only the hook, colours and watermark. Optional end bumpers belong in an edition, not in the shared plate. This repo does not include brand marks or bumper clips.

After a translation, watch the cards: type shrinks to 58% before it is squeezed, and a long line can still overflow.

## Quality bar

- [ ] The hook is readable as a still (frame 0 for editions that use a hook card; 0.15 s for the base editions)
- [ ] Every caption and card lands on the beat grid
- [ ] The rhythm-and-sound interview was asked (or the user chose the defaults), every answer is in `$PROJ/out/TIMING.md`, and `audio/track.wav` was rendered from the cue file written from it
- [ ] Type, cards and watermarks sit in the centre 4:5
- [ ] Hours, phones and addresses still match `FACTS.md` (venue-cards fact-check)
- [ ] The loop’s audio seam is clean and the edition measures −14 LUFS (checks in [rhythm-and-sound/references/checks.md](../rhythm-and-sound/references/checks.md))
- [ ] A second language is produced from a locale file alone

## Hand-off

Cards, locale venue blocks and `VENUES` times should already have come from [venue-cards](../venue-cards/SKILL.md). `$PROJ/out/TIMING.md`, `score-cues.json` and `audio/track.wav` should already have come from [rhythm-and-sound](../rhythm-and-sound/SKILL.md). Give each edition file to [qa-and-publish](../../qa-and-publish/SKILL.md).
