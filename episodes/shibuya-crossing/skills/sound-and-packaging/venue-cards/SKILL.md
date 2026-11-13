---
name: venue-cards
description: Use when adding restaurant or spot intro cards and stop pins to a film made the same way as the Shibuya Crossing Short. Before building any cards, ask the user how they want the cards done (the interview below). If they say "use defaults", reproduce the Shibuya cards.
---

# Venue cards

## What this step does, in one paragraph

Each camera stop that reveals a real, findable place can carry an info card: a number, a short tag, the name, where it is, how to reach it, a mini-map, and a small illustration, with a yellow outline and a numbered pin stuck to the facade. This skill is how those cards were made on the Shibuya Crossing Short — how a venue was chosen, how the copy was written, where every element sat in the 1080×1920 frame, how the pin tracked the building, and how the card entered and left on the beat grid. Captions, the soundtrack and the overlay mux stay in [picture-and-sound](../picture-and-sound/SKILL.md). Colours and type follow [look-and-style](../../visual-and-render/look-and-style/SKILL.md).

**Do not write copy, draw tiles, copy a locale file, or edit `VENUES` in `show.js` until the interview below has been answered** (or the user has said "use defaults").

## Step 0 — Ask how the cards should be done

Ask **all of the questions below in one message**, then wait for the reply. Put the answers in the "Card decisions" block at the top of [templates/venue-stop-table.md](templates/venue-stop-table.md). Then fill one row per card and write the locale copy.

If the user says **"use defaults"** (or "same as Shibuya", or "just do what the film did"), apply the default after each question, write those defaults into the table, and go on. Do not skip the write-down. "Use defaults" reproduces this film's cards, except the end credits: new editions add the OpenStreetMap line the published film missed (see [qa-and-publish](../../qa-and-publish/SKILL.md)).

If they already answered some of the questions in the conversation, confirm those answers and only ask what is still open. Do not invent a style they did not pick.

**In a non-interactive or headless run, stop.** Never assume "use defaults" just to keep going. The one exception: the user has already said to reproduce this film with its defaults, the supplied base edition (「用預設」 at this STOP, or once for the whole run) — then apply the defaults below and record them as the user's choice. `VENUES` in `show.js` already holds this film's five cards.

1. **What kinds of spots should the cards feature?** Restaurants, landmarks, viewpoints, local legends, or a mix?
   *Default (this film): restaurants and one rooftop viewpoint — places whose frontage, sign or window is identifiable in a dated photograph from that camera stop.*

2. **How many cards, and at how many camera positions?**
   *Default: five cards, five holds, at four camera positions (L'Occitane and USHIHACHI share the Ekimae facade and are shown as two consecutive holds).*

3. **Which fields should each card show?** Name, second line, tag, address, hours, phone, note, mini-map, illustration — any of these can be off.
   *Default: verified fields only. Phone numbers live in code (`VENUES[].tel`), not in the locale file. Empty address, hours, phone and note values are hidden.*

4. **Which language or languages?**
   *Default: English and Traditional Chinese, each a locale file. The picture plate is not re-rendered.*

5. **Card style, colour and position?**
   *Default: cream panel `#f6efe2` with ink `#161a2e` offset "print" shadow, 34 px corners, no left accent edge; 872×452 px at x 44, y 1040, inside the centre 4:5 band (y 285–1635). Facade outline `#ffc531`, badge and accent `#e8432a`. Full theme in [palette-and-type.md](../../visual-and-render/look-and-style/references/palette-and-type.md).*

6. **Illustration source?** None, the user's own artwork, or generated.
   *Default: generated illustration tiles, using [templates/tile-prompts.md](templates/tile-prompts.md), not official food photos. Check the image generator's terms before publishing, and keep the prompts. This repo does not ship the tiles; make them with the steps in [Make the illustration tiles](#make-the-illustration-tiles) at the paths in `VENUES[].img` (this film: `gen/food_parfait.png`, `gen/food_coffee.png`, `gen/food_cafe.png`, `gen/food_yakiniku.png`, `gen/food_rooftop.png`).*

7. **Numbered pin and yellow facade outline on or off?**
   *Default: on. The outline tracks the venue's floor band in screen space; the pin is numbered and pulses once per 500 ms beat. Turning them off needs a small code change; see below.*

8. **Timing and hold length?**
   *Default: enter in 380 ms (back-out), stay on screen about 3.5–4 s, exit in 260 ms. Times sit on the 500 ms beat grid and start when the open shot of that stop begins, so the camera is already slow and the place is readable.*

9. **Do they already have venues or stops in mind?**
   *Default: no — choose from the research pack using the visibility rule in the next section.*

10. **Re-read official pages today, or start from the supplied default copy?**
    *Default: start from that copy when reproducing this film, then re-read official pages before publishing. Hours change.*

11. **Should the end list, the header progress dots, and the end-card credits appear?**
    *Default: all on.*

12. **Which edition is this?** Base, or a channel edition with a hook card already complete at frame 0?
    *Default: base (hook caption at 0.15 s, no frame-0 hook card).*

### What each non-default answer changes

The shipped `show.js` is written for this film's five cards and the default fields. A locale can override `theme` and `layout` (see [palette-and-type.md](../../visual-and-render/look-and-style/references/palette-and-type.md) and the optional keys below). These answers need code edits, not just a locale change:

| Answer | What to edit |
|---|---|
| A different number of cards (Q2) | `VENUES` in `show.js`; `endCard()` panel height (`56 + n*74 + ~100`) and rule loop `i < n-1` (it is `i < 4` today); `header()` dots (`dotsX + i*70`); locale `venues` keys; `card_hits` and `pin_bells` in `score-cues.json`. New stops also need `SHOTS` / `KEYS` in `show.js` and `anchors.rect` entries in `city.js`. |
| Turning a field off (Q3) | `card()` always draws the icon, the note pill, the mini-map and the tile today. Guard each block on a missing / empty value (an empty string still draws a stub). |
| A different card x position (Q5) | `CX = 44` is a constant in `card()` and `endCard()`. `layout.cardY` can already be set from the locale. |
| Pin or outline off (Q7) | There is no flag. Guard the outline / leader / badge block in `card()` (and the end-card pins) on a venue field or theme flag you add. |
| End list, dots or credits off (Q11) | Guard `endCard()`, the dots loop in `header()`, and the credits draw. |
| A hook-card edition (Q12) | Add a `hook` object to the locale; no code change. |

Optional locale / theme keys that already exist in `show.js` but are unused by the default files: `layout.pinMinY` (only if set does a pin jump to the side when it would sit above that y — this film used `pin: "left"` on L'Occitane and USHIHACHI instead, and did not set `pinMinY`), `layout.headerTextX` / `headerTextR`, `theme.nameSize`, `nameTrack`, `telSize`, `telWeight`, `captionTrack`, `headerTrack`, `ctaItalic`, and `fonts.header`.

## Choosing a venue for a camera stop

A place goes on a card only if all of these are true (the research pack's rule, used on this film):

- It is **visible from that stop**: its frontage, sign or window is on a building that faces the camera axis.
- It is **identifiable in a dated photograph** of the same side of the same building. The photo is the proof that a viewer can find the place. Famous rooms that overlook the crossing but have no readable frontage from the lens were dropped.
- It is **findable**: a real address (and, on this film, a phone number) copied from an official page, with the date you read the page.
- Hours and other facts are **verified** from official pages, or the conflict is narrowed and only the agreed part goes on the card (see fact-check below).
- Imagery is **licence-safe**: no official venue or food photos on screen without permission; no contacting the restaurant for a quote or a picture unless the user has already decided to do that themselves.

This film's shortlist had eight candidates. Five became heroes. A MAGNET-floor café was reserved because no photo in the pack confirmed it. Other chains on the same facades stayed as typography on the wall, not as cards. A rooftop lounge was used as a viewpoint card, not a food card.

The place rule for the camera still applies: each rotation stop should introduce a strong angle or a special spot; at that angle you show a real findable place; you rotate slowly so people can look. The card is the label for that place, not a substitute for the hold.

## Copy formula and length

Wording lives in `locales/<lang>.json` under `venues.<id>`. Phones and cue times stay in `show.js` (`VENUES`). A second language is a new JSON file. Use [templates/card-copy.md](templates/card-copy.md).

| Field | Role, as used on this film | Design size | Longest English / Traditional Chinese string actually used |
|---|---|---|---|
| `tag` | One line of context (founding year, a view, "same building, 4F and 5F") | 29 px, weight 700, colour `#4a5070` | 38 / 19 characters |
| `name` | The name a viewer would look for | 70 px Anton, weight 900 | 17 / 11 |
| `name2` | A gloss: English subtitle, Japanese name, or floor | 31 px, weight 900, accent red | 30 / 30 |
| `addr` | Street address and floor | 28 px, weight 700, pin icon | 44 / 37 |
| `hours` | Opening hours; include last order or weekend exceptions when the official page states them | 28 px, clock icon | 35 / 26 |
| `tel` | Phone, in `VENUES[].tel`, not in the locale | 50 px Dela Gothic One | 12 for the verified `03-…` numbers |
| `note` | One qualifier (last order, cashless, price of entry, "no reservations") | 25 px on a yellow pill | 44 / 22 |
| `short` | End-card list name | 33 px | 32 / 22 |

There is no hard character cap in the renderer. Type shrinks to 58% of the design size and is then squeezed horizontally to the column width (`maxWidth`, `RW` ≈ 538 px on the default card). Stay at or under the lengths above or the line will squeeze. After a translation, watch every card.

Copy rules used on this film:

- Names and hours are facts, not slogans. If two official pages disagree, write the conflict in `GAPS.md` and put only the agreed part on the card. (Nishimura: the card carries 2F parlour hours only. As of the 2026-11-13 re-read the official store page lists a single 1F fruit-shop hours line, 9:30–21:00, no longer a conflict; it stays off the card because the card is the parlour.)
- Do not claim a view that only third-party listings mention. The L'Occitane crossing-view sentence was left off; the card says the sign faces the crossing, which the photo shows.
- Record the date the official page was read (this film: 2026-11-10).

## Card layout (1080×1920, centre 4:5 is y 285–1635)

Coordinates are in the overlay canvas, copied from `show.js`. The card's local origin is the top-left of the 872×452 panel after the entrance slide has settled (`CX = 44`, `CY = cardY = 1040`).

```
Full frame 1080 × 1920
Centre 4:5 band          y 285–1635
Header strip + dots      y 150 (bar 80 px, y 110–190) — above the 4:5 band; a 4:5 crop drops it
Caption (default / hook) y 300 / 330
Low caption              y 1190
Venue card panel         x 44, y 1040, 872 × 452, radius 34
  Offset shadow          +10, +12, ink fill, then a 5 px ink stroke on the cream panel
  Illustration tile      centre (150, 104) in card space, 250 × 250, rotated -0.035 rad,
                         ink back-plate offset +6,+8, crop 40 px from each edge of the source image
  Mini-map               x 26, y 248, 252 × 180, 4 px ink frame
  Type column            x 306, width RW = 538
    badge + tag          badge at (332, 46) r=26; tag at x+64, y 47
    name                 y 122
    name2                y 180
    rule                 y 208, 3 px, colour `#d9d2c2`
    address + pin icon   y 246
    phone + tel icon     y 304–306
    hours + clock icon   y 362
    note pill            y 392, height 40, `#ffc531`
End list panel           x 44, y 1030, 872 × 470
Credits                  y 1530, inside the 4:5 band
```

If the venue has `pin: "left"` (L'Occitane and USHIHACHI on this film), the badge moves to the left side of the outline instead of the top. A locale may also set `layout.pinMinY`; only then does a pin whose top would sit above that y move to the side automatically. The default layout does not set `pinMinY`. Type, the card, the end list and credits must stay in y 285–1635. The outline may peek a few pixels past the band; type must not.

Channel watermarks, when used, were drawn both in the header and on the card so a 4:5 crop still left a mark. This repo does not ship brand marks.

## Numbered pin and yellow outline

The outline does **not** project the raw CityGML solid. It projects a hand-set polygon, stored in world metres on `world.anchors.rect[<venue id>]`, and recomputed every frame through the current camera.

How the polygon is built in `city.js`:

- Hero buildings are tagged in the scene data (`qfront`, `nwblock`, `ekimae`, `magnet`, …). The tag is also `VENUES[].bld`, which the mini-map uses.
- `rectOn(edge, t0, t1, y0, y1, out = 0.3)` walks a painted face from metre `t0` to `t1` (left to right as seen from outside), from height `y0` to `y1`, and pushes the corners 0.3 m out along the face normal so the line sits off the wall. It returns four `Vector3`s, winding bottom-left, bottom-right, top-right, top-left.
- This film's rectangles:
  - Nishimura: south face of `nwblock`, metres 5.2–15.4 (the parlour bay), height 0 to the building height.
  - Starbucks: south face of `qfront`, full width, height 4.6–9.4 (the 2F window band).
  - L'Occitane: east face of `ekimae`, full width, height 4.2–11.7 (2–3F).
  - USHIHACHI: the same face, height 11.7–15.6 (4F).
  - MAG8: a five-point roof polygon at deck height, not a wall rectangle.

How it is drawn in `show.js`:

- `project`: `Vector3.project(camera)` → `[(x * 0.5 + 0.5) * 1080, (-y * 0.5 + 0.5) * 1920, z]`.
- Draw only when every corner has clip `z` in `(-1, 1)`.
- Fill the polygon at 16% opacity in outline yellow `#ffc531`; stroke ink 13 px, then yellow 7 px.
- A leader runs from the bottom centre of the outline to a point on the top edge of the card, growing during the first 300 ms.
- The numbered badge sits at the top centre of the outline (or on the left side, as above), with an ink pointer. A yellow ring pulses from radius 38 to 64 once per 500 ms beat (`(ms % 500) / 500`). The badge itself enters with the same back-out easing as the card.

## Timing on the beat grid

The film is a 36 s loop at 120 BPM (18 bars, 500 ms per beat). Card times are in `VENUES[].t0` / `t1`:

| # | id | Camera keys (open → drift) | Card on (ms) | Hold on screen | Why this stop |
|---|---|---|---|---|---|
| 1 | nishi | 7000 `nishi` → 10000 `nishi2` | 7000–10750 | 3.75 s | The NW parlour bay separates as the long-lens corner opens |
| 2 | sbux | 11000 `sbux` → 14000 `sbux2` | 11000–14900 | 3.90 s | Square on to QFRONT, the Starbucks window band |
| 3 | loc | 17500 `loc` → 20500 `loc2` | 17500–21250 | 3.75 s | Ekimae east face, café on 2–3F |
| 4 | ushi | 21500 `ushi` → 24500 `ushi2` | 21500–25400 | 3.90 s | Same building, camera pushes up to 4F |
| 5 | mag8 | 27500 `mag` → 30500 `mag2` | 27500–31500 | 4.00 s | MAGNET roof deck |

Entrance: 380 ms back-out, alpha ramps in about twice as fast as the motion. Exit: 260 ms smoothstep, starting 260 ms before `t1`. The next card is allowed to meet the previous exit (Nishimura is gone by 10750, Starbucks starts at 11000). Score pops and a rising bell land on each `t0`; the score is designed in [rhythm-and-sound](../rhythm-and-sound/SKILL.md). Do not retime them independently of `t0`.

At 32.5 s the camera returns to the flat picture. From 32500–35750 the end list rises (back-out, 400 ms, delayed 300 ms) and five pins drop onto the facades, staggered 250 ms apart. Credits fade in 600 ms after the end-card start.

## Mini-map

`miniMap()` draws a plan of the measured city into the 252×180 tile:

- Background `#59607a`. Pavement polygons in `#c9c6bd`. Building footprints in `#e9e4d6`, or accent red if `b.tag` equals the venue's `bld`. Hero stroke is ink; neighbours stroke `#8d93a6`.
- The five zebra centre-lines are dashed white (the same coordinates as `CROSS` in `paint.js`).
- A yellow, ink-ringed dot marks the tagged building's footprint centroid.
- A north arrow is drawn in the top-right of the tile. The direction vector `(0.616, −0.788)` in screen space was chosen so the arrow points north in this scene frame (axis bearing 322°). It is a fixed decoration, not recomputed from the camera.
- Scale is 1.42 px per metre, with a small centre offset so the crossing sits in the tile.

The map uses the same `scene_data.json` footprints as the 3D city. Do not replace it with a screenshot from a third-party map product (licence and style would no longer match).

## Illustration tiles

- Default size on the card: 250×250 px, cream `#f4ebdd` behind the picture, ink frame, a slight counter-clockwise tilt (`-0.035` rad), popping above the card's top edge.
- The renderer crops 40 px from each edge of the source (`drawImage(..., 40, 40, width-80, height-80, ...)`), so paint past the edges.
- This film used generated tiles, not official food photos. The prompts are in [templates/tile-prompts.md](templates/tile-prompts.md). Check the generator's terms; keep a copy of whatever you run. Neighbour shops did not get tiles.
- If the interview answer is "none", leave `VENUES[].img` empty; the tile still draws the cream square. If the answer is "your own", use the user's artwork at the same paths. Do not fall back to official photos.

### Make the illustration tiles

Do this only after Step 0, and only if the answer to Q6 was "generated" or "use defaults". The page, stills and plate all run without the tiles (the card shows a plain cream square), so a missing tile never blocks the render.

Work in `$PROJ/work` (where `show.js` reads `gen/…`); every path below is relative to it:

```
cd "$PROJ/work"
mkdir -p gen
```

1. **Which files.** Five 1024×1024 PNGs, one per card, at these exact paths (they match `VENUES[].img` in `show.js`; absolute destination `$PROJ/work/gen/…`):

   | Card | Output path (in `$PROJ/work`) | Prompt in [tile-prompts.md](templates/tile-prompts.md) |
   |---|---|---|
   | 1 nishi | `gen/food_parfait.png` | 1 |
   | 2 sbux | `gen/food_coffee.png` | 4 |
   | 3 loc | `gen/food_cafe.png` | 2 |
   | 4 ushi | `gen/food_yakiniku.png` | 3 |
   | 5 mag8 | `gen/food_rooftop.png` | 5 |

2. **Run the prompts** with whatever image tool you have: image generation inside your Claude Code setup if it offers one, or any other image generator. For each tile send the **shared style** paragraph followed by that tile's prompt, ask for a square 1024×1024 image, and save the result as PNG at the path above. If the tool cannot make 1024×1024, make a larger square and scale it down. Keep subjects away from the edges: the renderer crops 40 px from each side.
3. **Never** use, trace or paste official venue or food photographs, and do not put logos or brand marks in a tile.
4. **Keep the record.** Write `gen/PROMPTS.md` with the tool you used, the date, the exact prompts you ran (including any changes), and a link to that generator's terms of use. Check those terms allow publishing before you put the film out.
5. **Check the files**, still in `$PROJ/work` (Pillow is in `requirements.txt`):

   ```
   python3 -c "import sys; from PIL import Image; bad=[p for p in sys.argv[1:] if Image.open(p).size!=(1024,1024)]; print('bad sizes:', bad or 'none'); sys.exit(1 if bad else 0)" \
     gen/food_parfait.png gen/food_coffee.png gen/food_cafe.png gen/food_yakiniku.png gen/food_rooftop.png
   # needs locales/en.json in place (after the interview); then look at each tile
   node ./still.mjs scene.html cards --lang=en --t=8000,12000,18500,22500,28500
   ```

   A missing or misnamed tile is not an error; the card just shows a blank cream square, so look at the stills.

## Fact-check fields

For every fact that will appear on a card, keep a row (in `FACTS.md` / `GAPS.md`, and in the venue-stop table) with:

| Field | Value | Official source (id or URL) | Date read | Status |
|---|---|---|---|---|
| Legal / trading name |  |  |  | verified / conflict / unverified |
| Address and floor |  |  |  |  |
| Phone |  |  |  |  |
| Hours (and last order, holidays) |  |  |  |  |
| Note (price, booking, cashless, …) |  |  |  |  |
| Visibility (photo file, date, licence) |  |  |  |  |

Status meanings, as used on this film: **verified** = read from an official page on the recorded date; **conflict narrowed** = official pages disagree, only the agreed part is on the card, the rest is in `GAPS.md`; **unverified** = do not put it on the card (the unconfirmed crossing view is the example). Re-read the official pages before you publish; hours change.

## Worked example — card 1, Shibuya Nishimura Fruits Parlour

This is the first card on the film, using the defaults above.

- **Why this angle.** Camera keys `nishi` / `nishi2` (7.0–10.0 s, `fov` 38° opening from a 3° corner view). The long lens had flattened the NW block into one elevation; as it opens, the cream-and-green parlour bay separates from the bookshop and the big screen. The sign "渋谷西村 フルーツパーラー" is readable in [File:Shibuya_Crossing,_Tokyo,_20240822_0931_5358.jpg](https://commons.wikimedia.org/wiki/File:Shibuya_Crossing,_Tokyo,_20240822_0931_5358.jpg) (22 August 2024, CC BY 4.0, Jakub Hałun; reference only).
- **Why this venue.** Independent shop, on this corner since 1935, identifiable in the photo, official address and parlour hours available. It is a restaurant card, not a landmark card.
- **Facts** (copied 2026-11-10 from the official parlour pages; phone 03-3476-2002). Address: 22-2 Udagawacho, Shibuya, 2F. Hours on the card: 10:30–21:00 (Sun & hols from 10:00), last order 20:20, no reservations. 1F fruit-shop hours now agree at 9:30–21:00 (re-read 2026-11-13); they stay off the card because the card is the 2F parlour.
- **English copy** (from the locale template): tag `Fruit shop since 1910 · parfaits on 2F`; name `SHIBUYA NISHIMURA`; name2 `Fruits Parlour · 渋谷西村フルーツパーラー`; addr `22-2 Udagawacho, Shibuya · 2F`; hours `10:30–21:00 (Sun & hols from 10:00)`; note `Last order 20:20 · No reservations`; short `Shibuya Nishimura Fruits Parlour`.
- **Geometry.** Outline = `rectOn` on the south face of `nwblock`, metres 5.2–15.4, full building height, 0.3 m out. Mini-map highlights tag `nwblock`. Illustration path `gen/food_parfait.png` (generated; not shipped). Pin at the top of the outline (not `left`). Card 7000–10750 ms.

A filled row for all five cards is in [templates/venue-stop-table.md](templates/venue-stop-table.md).

## Hand-off

Give the completed venue-stop table, the locale files, and the `VENUES` entries to [rhythm-and-sound](../rhythm-and-sound/SKILL.md) (which asks how the music and sound should be done, then writes the score cues from these times) and to [picture-and-sound](../picture-and-sound/SKILL.md) for the overlay, so both share the same times. Give the fact-check rows to [qa-and-publish](../../qa-and-publish/SKILL.md).

## Checklist

- [ ] The interview was asked in one message (or the user chose the defaults), never assumed in a headless run, and the answers are written at the top of the venue-stop table
- [ ] Every card venue is visible from its stop and identifiable in a dated photo
- [ ] Hours, phones and addresses match `FACTS.md` (conflicts narrowed, unverified claims off the card)
- [ ] No official food photos; illustration source matches the interview
- [ ] Card, type and credits sit in y 285–1635; the pin is nudged if it would leave that band
- [ ] Outline tracks the hand-set floor band (or roof polygon), not a guessed box
- [ ] Holds are at least about 3.5–4 s and sit on the beat grid
- [ ] A second language is a locale file; after translation, no line overflows the column
