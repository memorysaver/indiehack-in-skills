# Credits and provenance

This Short is inspired by [simcraft](https://github.com/dotslashsimran/simcraft) by Simran Sachdeva.

This skill set documents a production method for an illustrated, real-scale place short built from official open city data. Original research templates, measurement scripts, storyboard method, overlay/edition pipeline, and the synthesised-score approach in this package were written for that method.

## perspective-illusion (third-party)

The camera rig, shot vocabulary, ink / two-tone look, page render contract, recommended Three.js templates, and `blink_map.py` come from the public skill:

- Project: [simcraft](https://github.com/dotslashsimran/simcraft)
- Path: `skills/video/perspective-illusion/`
- Canonical file: https://github.com/dotslashsimran/simcraft/blob/main/skills/video/perspective-illusion/SKILL.md
- Author: Simran Sachdeva
- Licence: MIT License, Copyright (c) 2026 Simran Sachdeva

The full MIT text is in `skills/visual-and-render/perspective-illusion/LICENSE`. That notice must be kept with any copy or substantial portion of those files.

This package **does not redistribute**:

- the other simcraft HTML scene templates (`street.html`, `market.html`, and the rest)
- the sample cut-out PNGs under `templates/cutouts/`
- any artwork from other illustrators
- official venue photographs, Wikimedia Commons files, or brand logos

The worked example started from the `scramble_night.html` engine (camera rig, post pass, `renderMany` hooks), then replaced the scene section with a real-scale city built from open data. The resulting page is shipped in `skills/visual-and-render/scene-and-render/scene/scene.html` and keeps the MIT notice above. `skills/visual-and-render/scene-and-render/scripts/render_portrait.mjs` and `still.mjs` are derived from `templates/render_fast.mjs` and remain under the same MIT licence.

### Third-party art in the published film

On this film the six advertising boards (ids `cat`, `onigiri`, `sneaker`, `can`, `nigiri`, `mecha`) used the sample cut-out PNGs from simcraft `templates/cutouts/`, composed in code with made-up brands. Those images are MIT Licence, Copyright (c) 2026 Simran Sachdeva (they sit in the upstream repo under the same licence as the skill; there is no separate image licence). The published film therefore contains that artwork. This package does not bundle the PNGs. For a new film, draw or generate your own and drop them at `work/cutouts/<id>.png`. Whether a pixel-identical reproduction should reuse the upstream samples — keeping the MIT notice — is a choice for the publisher.

Copy the technique, never another artist's artwork, unless you are deliberately using those licensed samples and crediting them.

## Other simcraft-derived files

The upstream skill's quick start also calls `skills/video/vox-explainer/scripts/motion_check.py` (same repository, same MIT licence). Files in this package that are copied or adapted from simcraft, and that keep the MIT notice, are:

- `skills/visual-and-render/perspective-illusion/SKILL.md` and `reference.md` (adapted from the upstream skill text)
- `skills/visual-and-render/perspective-illusion/scripts/blink_map.py` (copy, aside from the header)
- `skills/visual-and-render/scene-and-render/scripts/render_portrait.mjs` and `still.mjs` (derived from `templates/render_fast.mjs`)
- `skills/visual-and-render/scene-and-render/scene/scene.html` (derived from `templates/scramble_night.html`: camera rig, post pass, render hooks). `city.js`, `paint.js`, `crowd.js` and `show.js` in the same folder are original (MIT, Copyright (c) 2026 indiehack in)
- `skills/qa-and-publish/scripts/qc_loop.py` (the blink section is `blink_map.py`, resized for portrait, plus freeze and seam checks)
- `skills/sound-and-packaging/picture-and-sound/scripts/compose_overlay.mjs` (reuses the local server, content types and image2pipe path from `render_fast.mjs`)

## Data licences (not bundled)

This package does not include city-model files, maps, or photographs. When you use them, follow their own terms and keep a manifest:

- Japan Project PLATEAU: site policy §3, 公共データ利用規約 PDL 1.0 (stated as compatible with CC BY 4.0). Copyright rests with the municipality. Credit is required, and edited data must be marked as edited. Do not use the data in a way that suggests the government or the municipality endorses the film; confirm against the current published terms.
- OpenStreetMap: [ODbL](https://opendatacommons.org/licenses/odbl/). Credit [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). A published derivative database (Overpass extract, crossing table, `osm_scene.json`) must itself be distributed under ODbL. The shipped film’s end cards listed PLATEAU only; OSM appeared in one published description, not on the end card. That was a miss. The published film will not be re-edited; put the OSM line in the description text (see [qa-and-publish](skills/qa-and-publish/SKILL.md#description-text)). Any new reproduction must carry `© OpenStreetMap contributors` and the ODbL on its end card — the locale templates already do.
- Wikimedia Commons: licence is **per file**, not per category. Record the file licence and credit. Facades on this film were painted from dated photos as **reference only**, never traced or composited. If you trace or composite a CC BY or CC BY-SA photo, its credit and share-alike terms apply.
- Official venue photographs: typically all rights reserved. The worked example kept them as reference only and did not put them on screen.

## What this set does not include

Brand logos, channel-edition hook copy and end bumpers are not included; add your own when making an edition. The card illustration tiles and the ad-board cut-outs are not included either: generate the tiles (venue-cards) and fetch or draw the cut-outs (scene-and-render).
