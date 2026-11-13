---
name: look-and-style
description: Use when painting facades, setting lights, or matching the Shibuya Crossing Short's (or a film made the same way) illustrated look — palette, ink edges, typography, crowd, and the "flat drawing then 3D" post pass.
---

# Look and style

## What this step does, in one paragraph

The picture should read as a flat drawing that can open into a real-scale city, not as a photograph or a photoreal render. This skill writes down the look the Shibuya Crossing Short actually used: the colours, the early-afternoon light, the ink and two-tone post pass, how facades were painted from dated photos (and never had those photos pasted on), the typography-only signs, the stylised crowd, and the motion that keeps a hold readable. Exact hex values, type sizes and the default theme are in [references/palette-and-type.md](references/palette-and-type.md). The camera rig itself is in [perspective-illusion](../perspective-illusion/SKILL.md); the city build is in [scene-and-render](../scene-and-render/SKILL.md).

## The "flat drawing, then 3D" read

Four things work together. Leave one out and the opening trick weakens.

1. **A level telephoto.** At `fov` about 2–3° the whole crossing collapses into one elevation — floors, signs and crowds stack into a single drawing. The camera is never tilted; elevation is a lens shift. Then a dolly zoom opens (`fov` about 38–42°, `W` shrinks) and the same buildings have depth. Corner views start long-lens-flat again and open the same way.
2. **Painted surfaces, not photos.** Walls, road and ads are canvas textures drawn in metres, or toon-shaded meshes. There is no photograph composited onto a facade.
3. **Ink around flat colour.** A post pass finds edges from depth jumps, normal corners and colour differences, and draws them in ink `#161a2e`. Shade is one cool step down, with optional hatching, not soft photographic shadow.
4. **Holds that breathe.** Drift keys (a slight `W` squeeze and a few degrees of yaw) keep a stop alive while the viewer looks. Venue cards on this film were held about 3.5–4 s; treat that as a floor. That matches the place rule: each rotation stop is a real, findable angle, and the camera moves slowly enough to read it.

## Palette and lighting

Use the tables in [palette-and-type.md](references/palette-and-type.md). The shared tokens live in `city.js` as `C`:

`#4a505f` road, `#c9c6bd` pavement, `#e6e2d8` kerb, `#22304d` / `#35507a` glass, `#e8432a` red, `#ffc531` yellow, `#f6efe2` cream, `#1b2440` navy, `#2f7d55` green, `#f4f1ea` off-white, `#b9bdc9` steel, `#2a2f42` dark, `#8d93a6` pole, plus ink `#161a2e` in the post pass and the UI.

Lighting, as written in `scene.html`: early-afternoon sun from the left and behind the camera (south-south-west on the real plan). Ambient `#ffffff` at 1.62; directional sun `#FFF1DA` at 1.62, position `(-98, 88, 52)`, target `(0, 0, -12)`. The sky shader is a clear autumn-afternoon gradient — pale warm horizon, cobalt zenith, soft clouds locked to view direction so they do not swim when the camera yaws. Tone mapping is off; colour space is sRGB.

## Line and edge treatment

The illustration pass in `scene.html` renders four buffers — lit colour, normals plus depth, flat albedo, and a sun/shadow mask — then composites:

- Edge width shrinks a little with distance (`mix(1.75, 1.3, …)` from 6 m to 40 m). Colour-difference lines fade before they crowd on a long lens (they drop out once a pixel covers more than about 9–20 cm).
- Edges also fire on an absolute depth jump, so far silhouettes still read when the lens is long.
- Lit surfaces keep their canvas colour. Shade is one clear cool multiply, about `rgb(0.66, 0.69, 0.90)`, where the surface falls below a toon threshold (a lower threshold on roofs and ground than on walls). A graze term suppresses that shade on surfaces seen edge-on, so silhouettes stay clean.
- Diagonal hatch strokes, about 24 cm apart in world units, sit in the cast-shadow side of that shade and fade when they would alias.
- Far haze (`rgb(0.74, 0.80, 0.92)`) is anchored to world distance, not to the screen.
- Ink is mixed in at full strength on the sky silhouette and at 0.92 on surfaces. A light vignette and a mild contrast curve finish the frame.

Meshes marked `noink` skip the outline; self-lit ad panels are treated as fully lit so their pictures do not pick up the two-tone shade.

## Facade painting (`paint.js`)

Hero walls are canvas textures drawn in metres from the bottom-left of the wall (`heroPainters`). Dated photographs (2024–2026 on this film) were the **reference** for floor bands, sign stacks, window lettering and colours, closely enough to recognise the building at that stop. The photographs were not traced, not composited, and not superimposed on the mesh. Wikimedia Commons files were reference only; if you later trace or composite a CC BY or CC BY-SA photo, its credit and share-alike terms apply.

How a hero face was built, in practice:

- Fill the wall with a flat body colour, then a window grid in metres that matches the photo's floor rhythm.
- Paint the fascia and sign bands as rectangles of colour, and set names in plain type (Dela Gothic One / Noto Sans CJK). No brand logos, no official artwork.
- Only the five featured venues, the building names (QFRONT, MAGNET, 渋谷西村, 大盛堂書店, and so on) and station-facing signs carry real names. Advertising screens and rooftop boards use made-up brands (`SIGN_WORDS` plus invented marks such as "NEKO PAY"). Chains that were visible but not featured (for example a 7F sign on the same tower) stayed typography-only texture, not a card.
- Seats behind glass were suggested with simple dark figure marks (`people()`), not with photographs of interiors.
- Neighbour buildings share a few generic window-tile types. Rooftop tanks, sign frames and AC units were modelled because corner views look down on them.

Compare a still of each venue stop with its source photo before you render the plate. The photo is also the proof that the stop is a real, findable place.

## Crowd

The crowd is a looped, instanced figure, not a scan or a sprite sheet. Each person is a handful of toon-shaded parts (legs, arms, torso, optional long coat, head, hair, bag) with a short palette of coats, pants, hair and skin. About 330 walkers use the five zebra centre-lines plus pavement approaches; 120 more stroll the avenues; people stand around Hachiko, at the corners, and on the MAG8 deck. Motion is a function of time in the 36 s loop: a walk cycle, a small bob, and a scale-down to zero at the ends of a path. Keep the figures lean — on a software renderer they dominate the triangle cost.

## Signage and typography

Two layers, two jobs:

- **In the city:** type is part of the drawing. Real names in plain type, made-up ads, no logos. Facade fonts are Noto Sans CJK JP (and TC as a fallback) and Dela Gothic One, typically weight 900, sized in metres. On this film the six advertising boards used simcraft's sample cut-outs (MIT, Copyright (c) 2026 Simran Sachdeva), composed in code; those PNGs are not in this repo. For a new film, make your own.
- **On the overlay:** Inter for body, Anton for display and captions, Dela Gothic One for numbers and badges, Noto Sans CJK JP under all of them. Sizes and the default theme are in [palette-and-type.md](references/palette-and-type.md). A locale file can override theme, layout and font faces; another language is a new JSON file, not a new look.

The five families — Inter, Anton, Dela Gothic One, Noto Sans CJK JP and Noto Sans CJK TC — are all under the SIL Open Font Licence. They are not shipped in this repo; install them on the machine that renders (stills, plate and overlay).

### Install and check the fonts

Check first; it lists what is missing and exits non-zero if anything is:

```
python3 $EPISODE/skills/visual-and-render/look-and-style/scripts/check_fonts.py
# expected when ready: five "ok" lines and "All 5 families found." (exit 0)
```

Install only what it reports as missing, from the official OFL sources: the [Google Fonts repository](https://github.com/google/fonts) for Inter, Anton and Dela Gothic One, and the [Noto CJK release](https://github.com/notofonts/noto-cjk/releases) (Sans 2.004) for Noto Sans CJK JP and TC. The CJK zips are about 95 MB each. Note that “Noto Sans JP” from Google Fonts is a different family name; the film’s font stacks ask for **Noto Sans CJK JP / TC**.

```
# User font folder: macOS (Darwin) ~/Library/Fonts, Linux ~/.local/share/fonts
case "$(uname -s)" in
  Darwin) FONT_DIR="$HOME/Library/Fonts" ;;
  Linux)  FONT_DIR="$HOME/.local/share/fonts" ;;
  *)      echo "macOS or Linux only; install the five families by hand" >&2; false ;;
esac &&
mkdir -p "$FONT_DIR" && cd "$(mktemp -d)"
GF=https://github.com/google/fonts/raw/main/ofl
curl -fL -o "$FONT_DIR/Inter[opsz,wght].ttf"        "$GF/inter/Inter%5Bopsz,wght%5D.ttf"
curl -fL -o "$FONT_DIR/Inter-Italic[opsz,wght].ttf" "$GF/inter/Inter-Italic%5Bopsz,wght%5D.ttf"
curl -fL -o "$FONT_DIR/Anton-Regular.ttf"           "$GF/anton/Anton-Regular.ttf"
curl -fL -o "$FONT_DIR/DelaGothicOne-Regular.ttf"   "$GF/delagothicone/DelaGothicOne-Regular.ttf"
NOTO=https://github.com/notofonts/noto-cjk/releases/download/Sans2.004
curl -fLO "$NOTO/06_NotoSansCJKjp.zip" && unzip -o -j 06_NotoSansCJKjp.zip '*.otf' -d "$FONT_DIR"
curl -fLO "$NOTO/09_NotoSansCJKtc.zip" && unzip -o -j 09_NotoSansCJKtc.zip '*.otf' -d "$FONT_DIR"
fc-cache -f "$FONT_DIR" 2>/dev/null || true   # Linux (and macOS with Homebrew fontconfig)
python3 $EPISODE/skills/visual-and-render/look-and-style/scripts/check_fonts.py
```

Alternatives that install the same families:

- **macOS, Homebrew:** `brew install --cask font-anton font-dela-gothic-one font-noto-sans-cjk-jp font-noto-sans-cjk-tc`, plus Inter from the Google Fonts lines above (the `font-inter` cask may register under a different family name — the check will tell you).
- **Debian / Ubuntu:** `sudo apt install fonts-noto-cjk` provides Noto Sans CJK JP and TC; then fetch Inter, Anton and Dela Gothic One as above and run `fc-cache -f`.

Restart any running Chromium after installing. On macOS without Homebrew fontconfig, the check falls back to `system_profiler` (slow, but no install needed). Picture-only `--ui=0` stills still render with a missing font, but facade lettering and the overlay fall back to another face — do not render the plate or an edition until the check passes.

## Motion feel

All camera parameters run through one Fritsch–Carlson monotone cubic; interpolate `W` and `fov` in log space. Holds get a drift key so they do not freeze. Graphics use a smoothstep fade and a back-out entrance (overshoot constant 1.9): cards take 380 ms in and 260 ms out, scale from 0.9, and slide up 220 px. Captions take 320 / 220 ms. The pin badge pulses once per 500 ms beat. Details of card timing belong to [venue-cards](../../sound-and-packaging/venue-cards/SKILL.md).

## Do / don't

**Do**

- Paint facades in code from a dated, licence-recorded photo of the same side of the same building.
- Keep a level camera; open and flatten with `fov` and `W`, not a tilt.
- Hold each findable stop long enough to look (about 3.5–4 s on this film).
- Use the shared palette tokens so the city, the ink and the cards belong to one drawing.
- Keep ads invented and logos off the walls.

**Don't**

- Paste or project a photograph onto a facade, even a Commons photo you have credited.
- Use official venue or food photos as wall textures or as card tiles unless you have permission.
- Soften the look into photoreal lighting, bloom, or tone mapping that fights the ink pass.
- Fill every window with real brand marks.
- Rush the yaw. The point of the stop is that a viewer can find that place.

## Checklist

- [ ] A still at `fov` ~2 reads as a flat drawing; the open still of the same axis has readable depth
- [ ] Hero facades are recognisable next to their dated source photos, with no photo composited on the wall
- [ ] Ink edges, two-tone shade and hatch match a frame of this film closely enough to sit in the same family
- [ ] Sun direction and sky still read as early afternoon
- [ ] Signs are typography-only; made-up ads are not real brands
- [ ] Crowd reads as stylised figures, not photoreal people
- [ ] Fonts in the overlay are the SIL OFL families above (or a locale-documented substitute)
- [ ] Holds breathe; no stop is a frozen still except the intentional first-frame hook of a channel edition

## Hand-off

Give stills at every key, with this look applied, back to [scene-and-render](../scene-and-render/SKILL.md) before the full plate is spent. Card colours, pins and type follow this palette but are built in [venue-cards](../../sound-and-packaging/venue-cards/SKILL.md).
