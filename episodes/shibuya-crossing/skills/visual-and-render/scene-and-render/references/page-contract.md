# Page contract

The Node scripts in this skill set only *drive* a page. They do not draw the city or the lettering. This film’s five page files are shipped in [`../scene/`](../scene/) (`scene.html`, `city.js`, `paint.js`, `crowd.js`, `show.js`). `scene.html` is derived from the upstream simcraft `scramble_night.html` engine (MIT, Copyright (c) 2026 Simran Sachdeva; keep the notice). You can use those files, or write your own pages that honour this contract.

This document describes the hooks, query parameters and data shapes those files implement, so a renderer or a replacement page can stay compatible.

## Files and roles

| File | Role |
|---|---|
| `work/scene.html` | The 1080×1920 page. Loads Three.js, `scene_data.json`, builds the city, places the camera, optionally draws lettering. Shipped as `scene/scene.html`. |
| `work/city.js` | Extrudes measured buildings, sidewalks, islands and the painted road plane. Looks up heroes by `tag`. Shipped as `scene/city.js`. |
| `work/paint.js` | Canvas facades, the ground plan (zebra crossings, lane marks), made-up ad boards. Exports `CROSS` estimates (see [crossing-estimates.md](crossing-estimates.md)). Optional `work/cutouts/*.png` (your own art only). Shipped as `scene/paint.js`. |
| `work/crowd.js` | Crossing pedestrians and queued vehicles, ticked each frame. Shipped as `scene/crowd.js`. |
| `work/show.js` | Shot table, key times, venue-card windows, locale loading, lettering. Optional `work/gen/food_*.png` for card tiles. Shipped as `scene/show.js`. |
| `work/locales/<lang>.json` | Every word on screen. See the locale schema below and the templates in picture-and-sound. |
| `work/scene_data.json` | Measured city in the scene frame, from `prep_scene.py`. Not shipped (PDL 1.0 / ODbL source data). |

## Query parameters

Read from `location.search` on `scene.html`:

| Param | Default | Meaning |
|---|---|---|
| `ui` | (on) | `ui=0` draws the picture only — the shared plate, no lettering. The page then does not call `makeUI` or fetch a locale, so `ui=0` works with no `locales/` folder (before the venue-cards interview). |
| `uionly` | off | `uionly=1` draws only the lettering on a transparent page, for one language. Used by `compose_overlay.mjs`. |
| `scale` | `1` | Multiplier for the WebGL back-buffer. Preview can use `0.5`; the lettering pass on this film used `0.25` while screenshotting a 1080×1920 UI canvas. |
| `sm` | `4096` | Shadow-map size. Preview can lower this. |
| `lang` | `en` | Locale file `locales/<lang>.json`. |

## Render hooks the Node scripts call

The page must set `window.READY = true` when it can draw, and implement the hooks the Node scripts actually call (required, not optional):

| Hook | Role |
|---|---|
| `#frame` | The 1080×1920 element `still.mjs` screenshots. |
| `window.render(ms)` | Draw the wrapped loop time, in milliseconds. |
| `window.probe(ms)` | Return screen positions of a few world points; `render_portrait.mjs` waits for this and will time out after 120 s if it is missing. |
| `window.setJitter(x, y)` | Sub-pixel lens offset. |
| `window.renderMany([[ms, jx, jy], ...])` | Average several jittered / motion-blurred renders in one call. The argument is a list of triples, not `(t0, t1, step, onFrame)`. |

`still.mjs` and `render_portrait.mjs` load `scene.html?...` and call those hooks. `compose_overlay.mjs` loads `scene.html?uionly=1&lang=<lang>` and screenshots the UI canvas.

Loop length is 36,000 ms. Wrap time with `((ms % LOOP) + LOOP) % LOOP`.

## `scene_data.json` schema

```
{
  "bearing": 322.0,
  "origin": [35.65951, 139.70048],
  "buildings": [
    {
      "id": "5f7ff4f3",          // 8-character prefix of the gml uuid
      "gml": "bldg_5f7ff4f3-…",  // full gml:id
      "tag": "qfront",           // empty string if untagged; see hero-buildings.md
      "name": null,
      "h": 45.9,                 // measuredHeight, metres
      "top": 52.1,               // lod2 top minus base, metres
      "st": 8,                   // storeys above ground
      "c": [x, z],               // scene-frame centroid, metres
      "fp": [[x, z], …]          // footprint ring, metres, not closed
    }
  ],
  "walk":   [ { "o": [[x,z],…], "h": [ /* holes */ ], "a": area_m2 } ],
  "island": [ { "o": [[x,z],…], "h": [], "a": area_m2 } ],
  "road":   [ { "o": [[x,z],…], "h": [], "a": area_m2 } ]
}
```

`x` is to the right of the look direction; `−z` looks along `bearing`. On this film, 344 buildings were written into `scene_data.json` after dropping footprints smaller than 6 m²; `city.js` then draws those with scene-frame z ≤ 96 m and height ≤ 120 m (306 of the 344 in the film’s data). Hero tags: `qfront`, `magnet`, `ekimae`, `seibu`, `nwblock`, `kangin`, `marudai`.

## `show.js` exports and shapes

```
export const LOOP = 36000;   // ms
export const BEAT = 500;     // ms, 120 BPM

export const SHOTS = {
  flat: { x, y, zf, W, fov, el, yaw, nr, H? },
  …
};
// Each hold has a drift sibling (flat2, deep2, …): typically 0.93–0.97 × W
// plus a yaw or x delta. Exact values are in references/camera-keys.md.

export const KEYS = [ [time_ms, shotName], … ];   // inclusive of 0 and 36000

export const VENUES = [
  { id, n, t0, t1, img, tel, bld, pin? },
  // bld is a building tag the outline follows
  // t0/t1 are card windows in ms (this film: 7000–10750, 11000–14900,
  // 17500–21250, 21500–25400, 27500–31500)
];

export const CAPTIONS = [
  { id, t0, t1, pos },   // pos: "hook" | "top" | "low"
];

export function makeUI({ canvas, cam, THREE, world, LOOP, lang }): { draw, ready }
```

`makeUI` loads `./locales/${lang}.json` (and follows `extends`), loads `fontFaces` and `logos`, and exposes `ready` (a promise) plus `draw(ms)`. `scene.html` waits for `ready` before it sets `READY`, so every mode except `ui=0` needs that locale file; with `ui=0` (and no `uionly`) the page uses a no-op UI instead and never loads one.

Phone numbers and cue times live in `show.js`, not in the locale file.

## Locale schema

A locale file may include:

| Key | Role |
|---|---|
| `lang` | BCP 47 tag |
| `extends` | Another locale id to merge from. A channel edition is a small file that states only what differs. |
| `fonts` | `{ body, display, caption, num, native }` CSS font-family strings |
| `fontFaces` | `[{ family, src, weight, style }]` loaded with `FontFace` |
| `captionSize` | `[small, large]` pixel sizes |
| `header` | `{ title, sub }` |
| `mapLabel` | Mini-map label |
| `captions` | `{ hook, push, turn, dogenzaka, roof, end }` each `[line1, line2]` |
| `venues` | Five keys `nishi`, `sbux`, `loc`, `ushi`, `mag8`, each `{ tag, name, name2, addr, hours, note, short }` |
| `end` | `{ cta, credits[] }` |
| `theme` | Overrides the default palette (ink, card, accent, highlight, rule, tag, name2, captionFill, outline, noteBg, noteFg, headerBg, headerFg, headerSub, dotOff, cardRadius, cardEdge, cardShadow, tileBg, tileTilt, hookStyle, captionTilt, weightBody) |
| `layout` | Overrides default placement (see geometry below) |
| `logos` or `logo` | Watermark(s): `{ src, x, y, w, h, … }` drawn every frame |
| `hook` | Optional card that is already fully on screen at frame 0. The **base** English and Traditional Chinese editions did **not** use this; their hook *caption* starts at 0.15 s. The frame-0 hook card was added for channel editions only. |

## Lettering geometry (1080×1920 defaults)

```
LAYOUT = {
  headerY: 150, headerX: 40, headerW: 600, dotsX: 690,
  captionY: 300, hookY: 330, lowCaptionY: 1190,
  cardY: 1040, endY: 1030, creditsY: 1530
}
```

Type that does not fit shrinks down to **58%** of its size before it is squeezed (`max(size * 0.58, size * maxW / width)`). The centre 4:5 safe band is y **285–1635**. Credits sit at `creditsY` 1530, which is inside that band.

End-card and venue-card panels are 872 px wide; the venue card top is `cardY` (1040) plus an entrance slide.
