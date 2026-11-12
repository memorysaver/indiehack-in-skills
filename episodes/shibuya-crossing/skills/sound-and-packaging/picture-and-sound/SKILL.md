---
name: picture-and-sound
description: Use when adding the Shibuya Crossing Short's (or a film made the same way) beat-synced captions, title card, watermark, 4:5 safe area, synthesised soundtrack, and language editions as overlays on the shared picture plate. For restaurant and stop cards, use the venue-cards skill first (it starts with an interview).
---

# Picture and sound

## What this step does, in one paragraph

The 3D plate is already finished. On top of it, a lettering layer draws beat captions, a hook (at 0.15 s on the base editions; a hook card already complete at frame 0 was used on channel editions only), and the info cards built in [venue-cards](../venue-cards/SKILL.md). A fully synthesised soundtrack shares the same 120 BPM grid — whooshes on camera moves, a drop when the picture opens, a soft pop when each card arrives. Another language or another hook is a new locale file, not a new plate.

## Quick start

```
cd work
# EPISODE = the episodes/shibuya-crossing folder (absolute path)

# STOP. Finish the venue-cards interview (../venue-cards/SKILL.md, Step 0)
# and write the answers into the venue-stop table before you copy a locale
# or run compose. In a headless run, stop; do not assume "use defaults".

python3 $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/synth_score.py \
  $EPISODE/skills/sound-and-packaging/picture-and-sound/templates/score-cues.json \
  audio/track.wav

# Copy the overlay script into work/ so Playwright resolves:
cp $EPISODE/skills/sound-and-packaging/picture-and-sound/scripts/compose_overlay.mjs .
# Locale file (filled after the interview) → transparent overlay → mux onto base.mp4
# The page contract is scene.html?uionly=1&lang=<lang>
# (see ../../visual-and-render/scene-and-render/references/page-contract.md)
node ./compose_overlay.mjs en
# -> ../out/shibuya-scramble_en.mp4
```

Copy [templates/locale.json](templates/locale.json) (English) or [templates/zh-TW.json](templates/zh-TW.json) to `work/locales/<lang>.json` and translate the values. Phone numbers and cue times stay in code; they are data, not copy. A second edition can `"extends"` a base locale and override only the hook, captions, type and watermark.

## Beat grid (this film)

- 36 s loop, 120 BPM, 18 bars, 500 ms per beat
- Bar 1: flat picture, bed only, a stylised pedestrian-signal chirp, a riser
- 2.0 s: the drop — the picture opens
- Cards at 7.0, 11.0, 17.5, 21.5, 27.5 s (pop + bell, rising pitch)
- Axis turns and roof move get a whoosh
- 32.5 s: return to the flat picture, an impact, five bells as the pins land
- The score is folded at the loop point so the seam is quiet
- No sampled libraries and no licensed tracks: everything is synthesised in `synth_score.py`

Cue lists for a rerun are in [templates/score-cues.json](templates/score-cues.json).

## Title, cards, watermark, safe area

- **The hook.** The base English and Traditional Chinese editions start the hook caption at 0.15 s; they do **not** already show a finished title card at frame 0. A hook card that is fully on screen at frame 0 was added for channel editions only (`hook` in the locale file). Whichever you use must be readable as a still.
- **Captions** sit on the beats that explain the move: “is this a flat drawing?”, “push in, it has depth”, “turn, shops hide in the walls”, and so on. Wording lives in the locale file.
- **Venue cards.** Do not design these here. Follow [venue-cards](../venue-cards/SKILL.md), starting with the interview. If the user says “use defaults”, reproduce this film’s five cards. That skill covers how a venue is chosen, the copy formula, the 872×452 layout inside the centre 4:5, the pin and outline, timing, the mini-map, illustration tiles, and the fact-check fields.
- **Watermark.** A small mark can sit in the header and again on the card, placed so cropping either one still leaves a mark on the main picture. Use your own artwork. The header strip sits at y 150 and is outside the 4:5 band; a mark that only lives there will be cropped.
- **Centre 4:5.** The short is 9:16 (1080×1920), but captions, cards, credits, logos that must survive a crop, and the main subject stay inside the vertical band **y 285–1635**. That is the area a 4:5 feed crop keeps. Building outlines may peek a few pixels past it; type must not. The header strip and progress dots at y 150 are above the band and are cropped.

A storyboard template, matching this film’s table, is in [templates/storyboard.md](templates/storyboard.md).

## Editions

The plate is rendered once with `?ui=0`. Lettering is drawn at 1080×1920 on a transparent page (`?uionly=1&lang=…`) and overlaid in RGB, then the soundtrack is added and loudness-normalised. Changing language does not re-render the city.

On this film, one locale was English and another was Traditional Chinese; a later edition file could change only the hook, colours and watermark. Optional end bumpers belong in an edition, not in the shared plate. This repo does not include brand marks or bumper clips.

After a translation, watch the cards: type shrinks to 58% before it is squeezed, and a long line can still overflow.

## Quality bar

- [ ] The hook is readable as a still (frame 0 for editions that use a hook card; 0.15 s for the base editions)
- [ ] Every caption and card lands on the beat grid
- [ ] Type, cards and watermarks sit in the centre 4:5
- [ ] Hours, phones and addresses still match `FACTS.md` (venue-cards fact-check)
- [ ] The loop’s audio seam is clean
- [ ] A second language is produced from a locale file alone

## Hand-off

Cards, locale venue blocks and `VENUES` times should already have come from [venue-cards](../venue-cards/SKILL.md). Give each edition file to [qa-and-publish](../../qa-and-publish/SKILL.md).
