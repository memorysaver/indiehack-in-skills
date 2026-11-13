---
name: qa-and-publish
description: Use when checking a finished Shibuya Crossing Short (or a film made the same way) — loop seam, freeze, blink, typography, facts, credits — and writing the source credit lines the data licences require.
---

# QA and publish notes

## What this step does, in one paragraph

The edition file is treated as a finished film. You measure the loop seam, frozen frames and blink, read every on-screen line against `FACTS.md`, confirm type and watermarks sit in the centre 4:5, and put the legally required credit lines on the end card. Nothing is published from this repo; these are the checks and the wording this film used.

## Quick start

```
# From the work directory, after compose has written ../out/…
python3 $EPISODE/skills/qa-and-publish/scripts/qc_loop.py \
  ../out/shibuya-scramble_en.mp4 stills/blink.png 30
# Uses $FFMPEG if set. Optional, upstream (simcraft, MIT):
#   python3 $SIMCRAFT/skills/video/vox-explainer/scripts/motion_check.py …
# This film used qc_loop.py (freeze, seam, portrait blink heatmap).

# Still-frame the hook, each card, and the end card, then read them.
```

`qc_loop.py` prints frame count, duration, frozen pairs, the loop-seam difference versus ordinary neighbours, and a blink heatmap of pixels that flip in nearly still frames. Compare the blink count before and after a change. Judge blinking on the final, not on a preview.

The landscape `blink_map.py` from the upstream skill is also in [visual-and-render/perspective-illusion/scripts/](../visual-and-render/perspective-illusion/scripts/blink_map.py) (MIT). Its first argument is the ffmpeg binary: `python3 blink_map.py "$FFMPEG" film.mp4 blink.png`. `qc_loop.py` is the portrait, 30 fps adaptation (the blink section is derived from `blink_map.py` and keeps the MIT notice).

## Checks

- [ ] Duration is 36.0 s at 30 fps (1080 frames) for a loop edition, or 36 s plus a bumper if an edition adds one
- [ ] Almost no frozen consecutive frames (mean difference under 0.02)
- [ ] Loop seam (`|last − first|`) is in the same range as ordinary neighbouring frames
- [ ] `$PROJ/out/TIMING.md` exists with every "Score decisions" answer filled (`check_timing_sheet.py` in [rhythm-and-sound](../sound-and-packaging/rhythm-and-sound/SKILL.md) passes)
- [ ] Audio: the seam has no click or level jump, and the edition measures about −14 LUFS, ≤ −1.5 dBTP, 48 kHz (see [rhythm-and-sound checks](../sound-and-packaging/rhythm-and-sound/references/checks.md))
- [ ] Blink heatmap is low; leftover blink is intended motion (crowd, screens)
- [ ] The hook is a readable still (frame 0 on channel editions that use a hook card; 0.15 s on the base editions)
- [ ] Type, cards and watermarks sit in y 285–1635 at 1080×1920
- [ ] Every name, address, hour, phone and caption still matches `FACTS.md`. If a source conflict was never closed, the on-screen line stays narrow
- [ ] Generated illustrations are not labelled as official photos
- [ ] Credits match the data licences (below); the end card has the PLATEAU line and `© OpenStreetMap contributors`, ODbL

On this film, a later copy pass also checked published descriptions against official pages and narrowed lines that overstated hours or house rules. Do the same for any text that will go out with the film.

## Credit lines this film used

Wording has to follow the dataset policy. This is what the film should have carried, and what a reproduction should put on the end card:

- Buildings and roads: edited from MLIT Project PLATEAU, Shibuya City 3D city model (FY2025). Japanese form: 「出典：国土交通省 Project PLATEAU 渋谷区 3D都市モデル（2025年度）を加工して作成」. The policy requires credit and an “edited” mark. Do not imply that the government or the municipality endorses the film; check the current PDL 1.0 / site policy.
- Crossing markings: [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL). A published derivative database (the Overpass extract, `osm_scene.json`, a crossing table) must itself be distributed under ODbL. **History:** the shipped English, Traditional Chinese and indiehack end cards listed PLATEAU only. OSM appeared in one published description, not on the end card. That was a miss. The published film will not be re-edited; add the OSM credit to the description (below) and to the end card of any new reproduction.
- Venue details: official websites, date-stamped (2026-11-10), with “check before you go”.
- Card illustrations: generated (check the generator’s terms); soundtrack: synthesised. No sample-library credit.

A fill-in sheet is in [templates/credits.md](templates/credits.md). For any new reproduction, the end card must read `© OpenStreetMap contributors` with the ODbL ([openstreetmap.org/copyright](https://www.openstreetmap.org/copyright)) as well as the PLATEAU line; the `end.credits` lists in `picture-and-sound/templates/locale.json` and `zh-TW.json` are that template. This does not change the already-published film, which was not recut.

## Description text

Put the data-licence credits in the published description as well as on the end card. For this film, use a line like:

> Buildings and roads: edited from MLIT Project PLATEAU, Shibuya City 3D city model (FY2025). Crossing lines: © OpenStreetMap contributors (https://www.openstreetmap.org/copyright), ODbL. Venue details from official websites, November 2026 — check before you go.

Japanese / on-screen form for PLATEAU: 「出典：国土交通省 Project PLATEAU 渋谷区 3D都市モデル（2025年度）を加工して作成」.

The already-published upload will not be re-cut. If you later edit only its description, add the OSM line there. New uploads should carry it in both the description and the end card.

## What this skill does not do

It does not upload the film or ship brand bumpers. Channel-specific description copy beyond the credit lines above is outside this repository.
