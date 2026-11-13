---
name: perspective-illusion
description: Use when staging the Shibuya Crossing Short's (or a film made the same way) level-camera telephoto illusion — a real-scale scene that reads as a flat drawing, then dolly-zooms open, then swings to corner views that start flat and turn 3D.
---

# Perspective illusion

This skill’s camera, look, render contract and recommended templates come from simcraft `skills/video/perspective-illusion` by Simran Sachdeva, [MIT Licence](LICENSE), Copyright (c) 2026. Canonical copy: https://github.com/dotslashsimran/simcraft/blob/main/skills/video/perspective-illusion/SKILL.md

What follows is that method as this film used it: a 9:16, 36-second loop, a portrait renderer, and camera stops that open onto real, photographed facades. HTML scene templates and sample cut-outs are **not** in this repo; get the templates from the upstream tree. Do not copy another artist’s artwork.

## The style, in one paragraph

A level camera on a very long lens (about 2° from hundreds of metres away) flattens a deep scene into what looks like a flat drawing. Then it dolly-zooms: the lens widens while the camera moves in, so the subject stays the same size but the space behind it stretches open. The camera also swings round to corner views. Each one starts flat and opens into 3D. Everything is drawn as clean ink line art with flat two-tone shading, hatched cast shadows and a painted sky, and the whole thing loops seamlessly.

## Quick start

```
# EPISODE = this episodes/shibuya-crossing folder (absolute path)
# PROJ = your project folder; scene work happens in $PROJ/work (as in every skill here)
cd $PROJ
git clone https://github.com/dotslashsimran/simcraft
export SIMCRAFT=$PWD/simcraft
mkdir -p work/stills && cd work
printf '{"type":"module"}' > package.json && npm i three@0.170.0 playwright@1.60.0
npx playwright install chromium   # the browser build this playwright version expects
cp -r $SIMCRAFT/skills/video/perspective-illusion/templates/* .
# That copy includes templates/cutouts/. On this film the six ad boards used
# those samples (MIT, Copyright (c) 2026 Simran Sachdeva). This repo does not
# ship them. For a new film, replace or remove that folder and use your own
# art; do not leave the samples in place by accident.
# This film started from scramble_night.html for the engine (camera rig, post pass, renderMany),
# stripped the night extras, and replaced the scene section with the measured city.
# The resulting page is shipped in scene-and-render/scene/. Honour
# scene-and-render/references/page-contract.md. For a new place you can still
# start from scramble_night.html and replace the scene section.
cp $EPISODE/skills/visual-and-render/scene-and-render/scene/{scene.html,city.js,paint.js,crowd.js,show.js} .
cp $EPISODE/skills/visual-and-render/scene-and-render/scripts/*.{mjs,sh} .

# work/scene_data.json must already exist: open-city-model's prep_scene.py
# writes it (see that skill, or the scene-and-render Quick start).
# Stills at key times (run the copied scripts from work/, where node_modules lives).
# --ui=0 = picture only: no locale file is needed. Copy a locale only after
# the venue-cards interview (STOP 5a in the master flow).
node ./still.mjs scene.html keys --ui=0 --t=0,1500,3000,4000,5000,6000,7000,10000,11000,14000,15500,16500,17500,20500,21500,24500,26000,26500,27500,30500,32500,35500
node ./render_portrait.mjs scene.html preview.mp4 --preview --ui=0
```

Inspect and fix the stills and the preview before you render the full plate. This is a QA check, not an extra user interview: do not stop to ask for approval unless the viewer asked to approve the preview. Set `$FFMPEG` if ffmpeg is not on the PATH. See [scene-and-render](../scene-and-render/SKILL.md) for the chunked 36 s plate.

## Templates (upstream)

Start from the template closest to the scene. Keep its camera rig, timeline, post pass and render hooks, and replace only the scene section (everything between `// ---------- kit` and `// ---------- cameras`).

| Template | Scene | Renderer |
|---|---|---|
| `street.html`, `street_plus.html` | Day street with poles, cones, a crossing and a red sky. `street_plus` adds detail and corner views. | `render_smooth.mjs` |
| `market.html`, `market_real.html` | A supermarket aisle, drawn and realistic. | `render_smooth.mjs` (`market.html`: `render.mjs`) |
| `scramble_night.html` | A big crossing at night in the rain, with a walking crowd, wet reflections and ad screens. It has every speed-up. | `render_fast.mjs` (this film: the portrait `render_portrait.mjs`) |

For a crossing, `scramble_night.html` is the best base for the engine, because it is the only one with the fast renderer hooks. This film used a day, illustrated look, not the night-rain extras.

## Step 1: Build a scene that can fool the eye

The place needs these (and on this film they were taken from the research pack, not invented):

- **One long axis.** Lay the scene out along −z, with the camera looking down it. This film used bearing 322°, from Hachiko Square toward Center-gai, so the long diagonal crossing runs along the lens.
- **Repeated things at different depths.** Poles, signs, screens, zebra bars, people. On a long lens they stack into one plane.
- **Real-world scale in metres.** People about 1.7 m, storeys about 3.2 m, and the measured building heights and kerb lines from [open-city-model](../../research/open-city-model/SKILL.md).
- **Detail where the corner views look.** Sides, backs of signs, rooftops, kerbs, ground. Flat views hide sloppiness; corner views expose it.
- **Make every detail part of one surface**, or keep separate surfaces at least 0.4 m apart. From hundreds of metres away, surfaces a few centimetres apart flicker.

The upstream skill also describes “swap objects” that change from a row to a diagonal while the view is flat. This film did not rely on that trick; the reveals were real facades opening at a new yaw.

## Step 2: Choreograph the camera

The camera is never tilted. It stays level so verticals stay vertical. Each shot is a plain object:

`{ x, y, zf, W, fov, H, el, yaw, lay, cs, nr }`

| Key | Meaning |
|---|---|
| `x`, `y` | Side position and height of the framed point (m) |
| `zf`, `W` | The focus plane, and the width framed there (m). Keeping `W` while changing `fov` is the dolly zoom. |
| `fov` | Horizontal lens angle. About 2° is flat, 25 to 90° is deep. |
| `H` | Lens shift: where the framed point sits (−1 bottom, 0 middle, 1 top). |
| `el` | Look down by raising the camera and shifting the lens, never by tilting. |
| `yaw` | Swing round the focus point for corner views. |
| `lay`, `cs` | Swap-object layout and scale (unused on this film). |
| `nr` | How far in front of the focus the near plane sits (m). Added on this film. |

Shot vocabulary that works, and what this film used:

| Shot | Settings | This film |
|---|---|---|
| Flat | `fov` about 2, `H` 0. The whole scene reads as one elevation. | Opening and return: `fov` 2, `el` 28°, width 62 m |
| Deep / dolly-zoom | Widen to 25–90° while holding `W`, camera moves in. | Opened to `fov` 60, just over head height |
| Corner view | A pair: telephoto first (`fov` about 3–4), then the same view wide (`fov` 25–45), `yaw` as needed. | `fov` 3 then 36–42; yaws onto Nishimura, QFRONT, the Ekimae sign stack, MAGNET roof |
| High | Camera up, medium or long lens. | Roof reveal, `el` 20–24° |

**Loop structure on this film (36 s, 120 BPM, 18 bars, keys on a 500 ms beat):** flat → push open → re-flatten at a new yaw → open onto venue 1, then 2 → whip to a second axis, flatten, open onto venues 3 and 4 (same facade, push up a floor) → flatten on the roof, open onto venue 5 → return to the opening flat, with pins. The loop ends on the shot it starts on.

**Timing.** All parameters run through one monotone cubic (Fritsch–Carlson) curve over the key times. Interpolate `W` and `fov` in log space. Add tiny “drift” shots (`W` × about 0.96) so holds breathe instead of freezing. Venue cards on this film were held about 3.5–4 s. The first corner view should turn toward a side the first hero does not cover; this film yawed toward the parlour block before the stacked-sign tower.

The worked camera table is in [scene-and-render/references/camera-keys.md](../scene-and-render/references/camera-keys.md).

Before you write keys, ask the user tempo and loop length with the number of stops, and lay out the beat grid: [rhythm-and-sound](../../sound-and-packaging/rhythm-and-sound/SKILL.md), Step 1.

## Step 3: The look

The page renders four passes: colour, normals with depth, flat colour (no lighting), and a sun-only shadow mask. A final shader combines them.

- **Ink lines** where depth (second difference), normals or flat colour change. Fade colour lines where one pixel covers many metres.
- **Two-tone shading.** Light versus shade, with no gradients.
- **Hatch only cast shadows,** with hatching anchored in world space (never screen space).
- **Paint the sky by view direction,** not screen position.
- **Palette.** A small set of flat colours plus one accent. This film used navy ink, cream, vermilion and yellow.
- **Light.** One low, hard sun so main subjects stay lit and throw readable shadows.
- **Signs and ads.** Draw all text in code with real fonts. On this film the six ad boards used simcraft's sample cut-outs (MIT, Copyright (c) 2026 Simran Sachdeva), composed in code with made-up brands. Real venue and building names were set in plain type, without logos. This repo does not bundle those PNGs; for a new film, make your own.

Night rain, wet-ground reflections and bloom are in the upstream `reference.md`. This film did not use them.

## Step 4: Detail passes

First versions look empty. Check stills after each pass.

1. **Forms.** Main masses at true scale, the long axis, and the camera timeline. The flat shot must really read flat.
2. **Structure.** Kerbs, poles, signs, window frames, rooftop tanks — listed from the photographs before they were built. Crossing paint on this film was one ground texture, not stacked planes.
3. **Corner-view audit.** For each wide corner still, fill whatever looks bare.
4. **Light and shadow.** Every main form gets a readable shadow.
5. **Life (optional).** This film had a walking crowd during the all-walk green, wrapping during a fast camera move, a whole number of step cycles per loop.
6. **Polish.** Palette, line weight, sky. Then a blink check on the final.

Density: from the flat telephoto shot, the frame should feel full edge to edge.

## The quality bar

Before any full render, check stills at every key time against this list.

- [ ] The flat shot reads as a flat drawing. Nothing gives away the depth.
- [ ] Every move ends on a reveal that matches a dated photo.
- [ ] Corner views start flat and open up, and the first one turns away from the first hero.
- [ ] Lines are crisp, with no double lines, no ink on glowing faces, and no noise on far textures.
- [ ] Two-tone shading is clear on every main form; hatching appears only in cast shadows.
- [ ] Text is legible and spelled right, in real fonts. Made-up brands on ads; real names only where the research pack allows them.
- [ ] The loop seam is invisible (frame 0 equals the last frame) and nothing pops.
- [ ] On the final, the blink-map count is low, and what blinks is intended motion.

## Render hooks

Any scene page works with the renderers if it provides:

| Hook | What it does |
|---|---|
| `#frame` | The canvas that gets screenshotted. |
| `window.READY` | Set once assets and fonts are loaded. |
| `window.render(ms)` | Draws the frame at time `ms`. |
| `window.probe(ms)` | Returns screen positions of a few world points, used to size the motion blur. |
| `window.setJitter(x, y)` | Sub-pixel lens offset. |
| `window.renderMany([[ms, jx, jy], ...])` | Averages several renders in one call (needed for the fast / portrait renderer). |
| `?scale=.5` | Renders at half size. |
| `?ui=0` | This film: picture only, no lettering (the shared plate). |

Everything animated must be a pure function of `ms`, periodic in the loop length.

## Blinking, glitches, pitfalls

| Cause | Fix |
|---|---|
| Anything in screen space (hatching, haze by camera distance) | Anchor it to the world or to view direction. |
| Surfaces a few cm apart | Merge them, or keep them 0.4 m or more apart. |
| Overlapping coplanar planes (road markings) | Paint markings onto one plane. |
| Sub-pixel detail | Jitter anti-aliasing, and fade dense lines by metres per pixel. |
| One render per frame | Never do this in finals. |
| A `//` comment on a one-line statement | It swallows the rest of the line. Use `/* */`. |
| `ffmpeg -stream_loop ... -c copy` | Some players stop early. Re-encode instead. |

Copy the technique, never another artist’s artwork.
