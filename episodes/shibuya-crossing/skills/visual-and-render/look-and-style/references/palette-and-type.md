# Palette, type and motion (this film)

Values below are copied from the shipped scene source: `city.js` (`C`), `scene.html` (lights and post pass), `show.js` (`THEME`, `LAYOUT`, drawing sizes), `paint.js` (facade fonts) and the locale templates (`fonts`, `captionSize`). They are not redesigned here.

## Scene palette (`city.js` `C`)

| Token | Hex | Used for |
|---|---|---|
| road | `#4a505f` | Asphalt fill on the ground plane (`paintGround`) |
| walk | `#c9c6bd` | Pavement tile base |
| kerb | `#e6e2d8` | Kerb extrusion |
| glass | `#22304d` | Window glass (`GL` in `paint.js`) |
| glass2 | `#35507a` | Window lintel / darker glass (`GL2`) |
| red | `#e8432a` | Accent on signs, cones, card badges |
| yellow | `#ffc531` | Highlight, taxis, some fascia |
| cream | `#f6efe2` | Card fill, some lettering panels |
| navy | `#1b2440` | Dark fascia, MAGNET top bar, dark coats |
| green | `#2f7d55` | Nishimura bands, some shop fascia |
| white | `#f4f1ea` | Off-white lettering and shop interiors |
| steel | `#b9bdc9` | Steel / parapet |
| dark | `#2a2f42` | Ground-floor shop bases, floor lines |
| pole | `#8d93a6` | Signal poles, some parapets |

Other colours that appear in the same files, not in `C`:

| Hex | Where |
|---|---|
| `#161a2e` | Ink: post-pass line colour, UI `THEME.ink`, outline under-stroke |
| `#FFF1DA` | Sun (`DirectionalLight`) |
| `#ffffff` | Ambient light; caption first line; badge type |
| `#f1eee6` | Zebra / lane paint on the road (`WHITE` in `paintGround`) |
| `#f3d99a` | Warm interior glow behind hero glass (`WARM`) |
| `#4a5070` | UI tag colour; some facade grids |
| `#d9d2c2` | Card rule |
| `#59607a` | Mini-map background |
| `#e9e4d6` | Mini-map neighbour buildings |
| `#f4ebdd` | Illustration-tile background |
| `#ffd23f` | A slightly paler yellow used on some painted signs (not the UI highlight) |

Crowd coats (`crowd.js`): `#1b2440`, `#22232c`, `#3a3f55`, `#6b7086`, `#c9b89a`, `#8a6f4d`, `#f4f1ea`, `#5a6b4a`, `#7a2f3a`, `#2f5d8a`, `#d9d6cf`, `#e8432a`, `#ffc531`, `#3a7bd5`, `#e77fa3`, `#19b5a5` (weighted toward dark navy and grey). Pants, hair and skin are shorter lists in the same file.

## Lights (`scene.html`)

- Time of day, as written in the page: early-afternoon sun from the left and behind the camera, south-south-west in the real plan.
- Ambient: `#ffffff`, intensity `1.62`.
- Directional sun: `#FFF1DA`, intensity `1.62`, position `(-98, 88, 52)`, target `(0, 0, -12)`.
- Shadows: `PCFShadowMap`, map 4096 (query `sm` can lower it), camera box about 105–110 m, `bias -0.0008`, `normalBias 0.06`.
- Renderer: `NoToneMapping`, `SRGBColorSpace`, `antialias: false` (the illustration pass supplies the edges).
- Toon shading: `MeshToonMaterial` with a two-stop gradient map from `#a8acc4` to white, nearest-filtered.

## Sky (post-pass shader)

Commented in the shader as a clear autumn-afternoon sky, looked up by view direction (clouds stay put in the world):

- Horizon `#edcc9e` (vec3 `.93, .80, .62`)
- Low `#80bce6` (`.50, .74, .90`)
- Mid `#2875db` (`.16, .46, .86`)
- Zenith `#1242b3` (`.07, .26, .70`)
- Cloud tint mixes `#fffafd`-ish white (`.99–1.0, .98, .93`) toward a warm edge (`.99, .86, .76`)

Hex values in this sky block are conversions of the shader's `vec3` (×255, rounded). The source of truth is the shader.

## UI theme and layout (`show.js`)

Default `THEME` (a locale may override any key):

```
ink        #161a2e
card       #f6efe2
accent     #e8432a
highlight  #ffc531
rule       #d9d2c2
tag        #4a5070
name2      #e8432a
captionFill  ["#ffffff", "#ffc531"]
outline    #ffc531
noteBg     #ffc531
noteFg     #161a2e
headerBg   rgba(22,26,46,.86)
headerFg   #ffffff
headerSub  #ffc531
dotOff     rgba(22,26,46,.7)
cardRadius 34
cardEdge   0
cardShadow true
tileBg     #f4ebdd
tileTilt   -0.035
hookStyle  "sticker"
captionTilt -0.02
weightBody 700
```

Default `LAYOUT` (1080×1920):

```
headerY 150   headerX 40   headerW 600   dotsX 690
captionY 300  hookY 330    lowCaptionY 1190
cardY 1040    endY 1030    creditsY 1530
```

The centre 4:5 band of the 9:16 frame is **y 285–1635**. Captions, venue cards, the end list and credits sit in that band. The header strip and progress dots sit at **y 150** (the bar is 80 px tall, from 110 to 190), above the band — a 4:5 crop keeps the cards and captions and drops the header. That is what the code does, not a later redesign.

## Type sizes and fonts

Facade lettering (`paint.js`): `"Noto Sans CJK JP", "Noto Sans CJK TC", sans-serif` for body; `"Dela Gothic One", "Noto Sans CJK JP", sans-serif` for display. If a display string contains Han characters, the body CJK family is used instead (`fontFor`). Weights are typically 900. Sizes are in **metres** on the wall.

Overlay lettering (locale `fonts`, this film):

| Role | Family stack |
|---|---|
| body, native | `"Inter", "Noto Sans CJK JP", sans-serif` |
| display, caption | `"Anton", "Noto Sans CJK JP", sans-serif` |
| num | `"Dela Gothic One", "Noto Sans CJK JP", sans-serif` |

All five families (Inter, Anton, Dela Gothic One, Noto Sans CJK JP, Noto Sans CJK TC) are under the SIL Open Font Licence, as listed in the episode README. They are not bundled in this repo; install them on the machine that renders. Install steps and the check command (`scripts/check_fonts.py`) are in [look-and-style, “Install and check the fonts”](../SKILL.md#install-and-check-the-fonts).

| Element | Size (px) | Weight | Notes |
|---|---|---|---|
| Caption line 1 / line 2 | 84 / 128 (`captionSize`) | 900 | Anton; white then yellow; ink stroke ~0.2× size; tilt −0.02 rad; shrinks if wider than 940 px |
| Header title / sub | 30 / 25 | 900 / 700 | Inter |
| Progress dots | 30 | (num font) | Radius 26, +4 on pop |
| Card tag | 29 | 700 | `#4a5070` |
| Card name | 70 | 900 | Anton, ink |
| Card second line | 31 | 900 | Native / CJK, accent red |
| Address, hours | 28 | 700 | |
| Phone | 50 | 900 | Dela Gothic One; the number is data in `VENUES[].tel` |
| Note | 25 | 700 | On a yellow pill, ink type |
| End-list name / phone | 33 / 31 | 900 | Phone in accent red |
| End CTA | 34 | 900 | |
| Credits | 22 | 700 | White with 6 px ink stroke |
| Card badge | radius 26, type 1.25×r | num font | Accent fill, ink ring, white type |
| Facade pin badge | radius 36 (enters with back-out) | | Pulses a 38–64 px ring once per 500 ms beat |

Type that does not fit shrinks to **58%** of its design size, then is clipped to `maxW`.

## Motion

- Camera parameters are interpolated with one Fritsch–Carlson monotone cubic across the key list. `W` and `fov` are interpolated in log space. The camera is never tilted: elevation is done by raising the camera and shifting the lens (`el`). See [perspective-illusion](../perspective-illusion/SKILL.md).
- Holds breathe: each open shot has a drift key (`W` multiplied by about 0.93–0.97, a few degrees of yaw) so the frame does not freeze while the card is up.
- Easing used on graphics: `sm` (smoothstep `t*t*(3-2*t)`) for fades; `backOut` with overshoot constant `c = 1.9` for card and badge entrance.
- Venue card: 380 ms in, 260 ms out; the panel scales from 0.9 to 1.0 and slides up 220 px as it enters.
- Captions: 320 ms in, 220 ms out, scale 0.86→1.0, slide 46 px.

Optional theme / layout / font keys that `show.js` already honours, unused by the default locale files: `layout.pinMinY` (only if set does a pin jump to the side when it would sit above that y), `layout.headerTextX` / `headerTextR`, `theme.nameSize`, `nameTrack`, `telSize`, `telWeight`, `captionTrack`, `headerTrack`, `ctaItalic`, and `fonts.header`. This film used `pin: "left"` on two venues instead of `pinMinY`.
