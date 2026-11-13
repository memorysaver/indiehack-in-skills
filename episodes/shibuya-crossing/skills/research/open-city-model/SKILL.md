---
name: open-city-model
description: Use when finding official open 3D city models (CityGML, 3D Tiles, and similar), checking licence and CRS, and measuring building heights, footprints and road widths in metres for a place short.
---

# Open city model

## The job, in one paragraph

Find an official 3D or survey dataset that covers the exact site, read its licence and coordinate system, pull only the tiles you need, and turn building footprints, heights and road polygons into a local metre frame you can build from. Label every number as model-derived, estimated, or unknown. Do not invent dimensions.

## Quick start

**Where files live** (the same layout in every skill of this episode; the master flow creates it):

```
$PROJ/research/       step 1 commands run here: measured JSON, RESULTS.md, plan_check.png, osm_names.json
$PROJ/research/raw/   downloads: plateau_zip_url.txt, extract/ (PLATEAU meshes), overpass.json
$PROJ/work/           scene and render commands run here: tags.json, scene_data.json, stills/, chunks/, locales/
$PROJ/out/            TIMING.md, STORYBOARD.md, finished editions
```

```
# EPISODE = this episodes/shibuya-crossing folder, PROJ = your project (absolute paths)
OCM=$EPISODE/skills/research/open-city-model/scripts
mkdir -p $PROJ/research/raw $PROJ/work/stills && cd $PROJ/research

# After you know the origin (lat,lon) and the dataset's axis order (often lat-lon-h):
python3 $OCM/local_frame.py --origin 35.65951,139.70048 --axis lat-lon-h 35.66000 139.70100
# expected: 46.980 54.486

# Set PLATEAU_ZIP_URL from the CityGML resource of the CKAN record before the
# extract line (method and the URL read on 2026-11-13: references/open-3d-data.md):
export PLATEAU_ZIP_URL=$(curl -s 'https://www.geospatial.jp/ckan/api/3/action/package_show?id=plateau-13113-shibuya-ku-2025' \
  | python3 -c "import json,sys; print(next(r['url'] for r in json.load(sys.stdin)['result']['resources'] if r['url'].endswith('_citygml_1_op.zip')))")
echo "$PLATEAU_ZIP_URL" | tee raw/plateau_zip_url.txt   # must end in 13113_shibuya-ku_pref_2025_citygml_1_op.zip
# Pull only the four 1 km meshes and the codelists — not the appearance texture
# folders (about 400 MB by HTTP Range; rerun the line if the connection drops):
python3 $OCM/extract_citygml_zip.py "$PLATEAU_ZIP_URL" \
  --glob 'udx/bldg/533935[89][56]_bldg_6697_op.gml' \
  --glob 'udx/tran/533935[89][56]_tran_6697_op.gml' \
  --glob 'codelists/*' --dest raw/extract/

# Parse CityGML 2.0 extracts near that origin
python3 $OCM/parse_citygml_buildings.py raw/extract/udx/bldg/*.gml \
  --origin 35.65951,139.70048 --axis lat-lon-h --radius 260 -o buildings_near.json
python3 $OCM/parse_citygml_roads.py raw/extract/udx/tran/*.gml \
  --origin 35.65951,139.70048 --axis lat-lon-h --radius 90 \
  --codelists raw/extract/codelists -o tran_lod3_near.json
# (--furniture raw/extract/udx/frn/*.gml --furniture-output furniture_near.json
# needs a frn/ glob in the extract; this film's extract had no street furniture
# within 143 m, so the flag is omitted here.)

# Plan numbers and a check image (model-derived, not a field survey).
# Arms are measured on the carriageway piece the arm line lies on; the NW
# arm is Center-gai at 318° (its ~4 m mouth). --kerb-grow 0.06 matches how the
# film measured kerb gaps; --tags / --label-point name the sidewalks so the
# named pairs print. tags.json is the worked-example map (copied here first).
cp $EPISODE/skills/research/open-city-model/references/tags.example.json ../work/tags.json
python3 $OCM/measure_plan.py \
  --buildings buildings_near.json --roads tran_lod3_near.json \
  --origin 35.65951,139.70048 \
  --arms 'W:277,N:14,NW:318,E:94.5,S:190' --distances 30,40,50 \
  --kerb-grow 0.06 --tags ../work/tags.json \
  --label-point 'hachiko:35.6590597,139.7006279' \
  --report RESULTS.md --plan plan_check.png -o plan_measures.json
# Compare with references/expected-measures.md: junction 3,926.6 m², islands
# 39.4 and 111.5 m², the seven named kerb gaps, and the arm widths.

# ---- scene data: from $PROJ/work (Overpass not needed) ----
cd $PROJ/work
# tags.json (this film's seven hero footprints, references/hero-buildings.md)
# was copied above. For this film the worked-example map is enough; it does
# not need Overpass.
# Rotate into the scene frame: -z looks along a compass bearing.
# Default is no distance filter (344 = 348 parsed − 4 footprints < 6 m²).
# Needs only the two PLATEAU JSON files and tags.json — not overpass.json.
python3 $OCM/prep_scene.py ../research/buildings_near.json ../research/tran_lod3_near.json \
  --origin 35.65951,139.70048 --bearing 322 --tags tags.json \
  -o scene_data.json --plan stills/plan_scene.png
# scene_data.json is all scene.html loads: --ui=0 stills can start now
# (scene-and-render). Run the OSM block below as soon as Overpass answers.

# ---- OpenStreetMap: from $PROJ/research (ODbL) ----
cd $PROJ/research
# Tries public mirrors in order, with retry/backoff; see "OpenStreetMap / Overpass" below.
python3 $OCM/overpass_extract.py --origin 35.65950,139.70050 --radius 90 -o raw/overpass.json
# Point-in-polygon of OSM named ways and POI nodes; check the tags in
# ../work/tags.json against these names (for a new place, build tags.json from this file):
python3 $OCM/match_osm_names.py buildings_near.json raw/overpass.json -o osm_names.json
# Crossing ways and signals in the scene frame, as a reference for hand-setting
# crossings and masts. The page does not read osm_scene.json; this film's
# crossings are hand-set in paint.js — see
# ../../visual-and-render/scene-and-render/references/crossing-estimates.md
python3 $OCM/osm_to_scene.py raw/overpass.json \
  --origin 35.65951,139.70048 --bearing 322 \
  -o osm_scene.json --scene ../work/scene_data.json --plan ../work/stills/plan_zoom.png
```

Large official zips need not be downloaded whole. `extract_citygml_zip.py` can list entries and pull selected meshes by HTTP Range, which is how the worked example took four 1 km meshes out of a 650 MB Japan PLATEAU zip. A `*53393596_bldg*` glob also matches the appearance texture folder — use the `.gml` patterns in Quick start, and always extract `codelists/` as well.

`$PLATEAU_ZIP_URL` is not set for you. The Quick start reads it from the CKAN API (`package_show` on `plateau-13113-shibuya-ku-2025`, the resource whose URL ends in `13113_shibuya-ku_pref_2025_citygml_1_op.zip`). By hand: open the CKAN dataset page in [references/open-3d-data.md](references/open-3d-data.md), click the **CityGML（v5）** resource and copy its download URL. Keep the value in `research/raw/plateau_zip_url.txt`. The CDN path can change; if a saved URL returns 404, read it from the CKAN resource again.

### OpenStreetMap / Overpass

`overpass_extract.py` pulls OpenStreetMap ways and nodes around the origin (ODbL — credit [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright); a published derivative database must itself be under ODbL; treat tags as secondary). Public Overpass servers are shared and are often busy, so the script:

- **Tries mirrors in order:** `https://overpass-api.de/api/interpreter`, then `https://overpass.kumi.systems/api/interpreter`, `https://overpass.private.coffee/api/interpreter` and `https://maps.mail.ru/osm/tools/overpass/api/interpreter` (public instances listed on the [OSM wiki](https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances)). `--endpoint URL` puts another interpreter first; add `--only-endpoint` to use only that one.
- **Identifies itself** with the User-Agent `indiehack-in-skills/open-city-model (https://github.com/memorysaver/indiehack-in-skills; https://indiehack.in)`, as the operators ask of scripts.
- **Retries with backoff** on SSL/TLS EOF, timeouts, connection errors, HTTP 429 and 5xx (502/503/504), non-JSON answers and Overpass "runtime error" remarks: `--retries` attempts per mirror (default 3), waiting `--backoff` seconds (default 5) and doubling, or the server's `Retry-After` when it sends one. Then it moves to the next mirror. A 400 (bad query) stops at once.
- **Exits 2** if every mirror fails, without writing a partial `overpass.json`. `--dry-run` prints the query (and, on stderr, the endpoint order) and never touches the network.

Do not hammer the servers: one run of the script is already up to twelve requests. If it fails, wait a few minutes and run it again.

### If Overpass is down

Overpass does not block the first stills of **this** film. `prep_scene.py` reads only `buildings_near.json`, `tran_lod3_near.json` and `tags.json`; `scene.html` loads only `scene_data.json`; and the crossing lines and signal masts used on screen are hand-set in the shipped `paint.js` / `city.js` (see [crossing-estimates.md](../../visual-and-render/scene-and-render/references/crossing-estimates.md)). So when Overpass is temporarily unavailable:

1. Copy `references/tags.example.json` to `tags.json` (the seven gml:ids this film tagged, from the FY2025 extract) and run `prep_scene.py` as above.
2. Go on to `--ui=0` stills in [scene-and-render](../../visual-and-render/scene-and-render/SKILL.md). Write "OSM pending" in your results note.
3. Retry `overpass_extract.py` later, then run `match_osm_names.py` and `osm_to_scene.py`.

OSM is still **required before any published edition**: the name check of the tagged heroes (`osm_names.json` against `tags.json`), the crossing derivative (`osm_scene.json`, under ODbL if you publish it) behind the hand-set crossings, and the `© OpenStreetMap contributors` / ODbL credit on the end card and in the description. A new place, or a newer PLATEAU release with different gml:ids, also needs OSM to build `tags.json` in the first place.

## Step 1: Find a dataset that actually covers the site

How to search, what to record, and a worked Japan PLATEAU path are in [references/open-3d-data.md](references/open-3d-data.md). For any candidate, write down:

- Portal and dataset name, year, and update date
- Format (CityGML 2.0 or 3.0, 3D Tiles, and so on) and level of detail
- CRS and **axis order** (read `srsName` and file names; do not guess)
- Licence, required credit line, and whether edited data must be marked
- Whether the *exact* site is inside the tiles (a city-wide dataset can still miss the block)
- What is *not* in the model (the worked example’s PLATEAU extract had no street furniture within 143 m of the crossing)

Prefer an official national or city 3D model for heights and kerbs. Use OpenStreetMap for names, POIs, crossing centre-lines and signal nodes, then match names to nameless model footprints by point-in-polygon. Government ortho or plan tiles help you check the plan, but only if you used them; the worked example recommended national plan tiles and then built from the city model plus OSM crossings.

## Step 2: Extract and measure

These parsers target **CityGML 2.0** building and transportation modules, as used on the PLATEAU extract. CityGML 3.0 uses different namespaces and is not handled here.

- Buildings: `lod0RoofEdge` or `lod0FootPrint`, `measuredHeight`, storeys, lod1/lod2 elevation ranges. Skip a Building nested inside a BuildingPart so a part is not also counted as a building. Buildings whose geometry lives only on parts, with no lod0 ring of their own, are dropped; the parser prints a skipped count. The official model often has **no names** — match OSM later with `match_osm_names.py`.
- Roads: lod3 `TrafficArea` / `AuxiliaryTrafficArea` polygons. Function codes (carriageway, sidewalk, island) come from the dataset’s codelists; the defaults 1000/1020/2000/3000 are the PLATEAU set and may differ elsewhere.
- Local frame: equirectangular metres around your origin, x east, y north. Error is negligible inside about 300 m. For a larger area, use the dataset’s official projected CRS instead.
- Kerb-to-kerb gaps are shortest distances between sidewalk polygons, **not** painted-crosswalk lengths; say whether they are raw or grown (`--kerb-grow`). Carriageway width is a cross-section of the road union at a distance along each arm, taken on the piece the arm line lies on; name the road on that piece (OSM) so a cut through a neighbouring street is caught. Name sidewalk components (`--tags`, `--label-point`) rather than quoting bare indices.
- If lod2 roof height and `measuredHeight` disagree, report both. If two shops sit in one footprint, say so.

`prep_scene.py` treats heights and storeys ≤ 0 or ≥ 9999 (including PLATEAU’s −9999 height and 9999 storeys sentinels) as missing. Height falls back to a positive LOD1 z-span, otherwise 0 (unknown, no invented vertical extent); missing storeys become 0. It warns with counts for retained buildings and each fallback. `city.js` also guards impossible heights.

Self-check: `python3 -B scripts/test_prep_scene.py`.

## Step 3: Rotate into the camera axis

`prep_scene.py` maps east/north into a scene frame where **−z looks along a chosen bearing** and x is to the right, in metres. The worked example used bearing 322° (Hachiko Square toward Center-gai). That file is what the Three.js scene reads.

## Quality bar

- [ ] Licence and required credit are copied from the official policy, not from memory
- [ ] CRS and axis order come from the files
- [ ] Every length or height is labelled (model-derived / estimated / unknown)
- [ ] A plan-check image exists and the hero buildings sit where the photos say they should
- [ ] Gaps in the model (furniture, lane paint, merged footprints) are written down, not filled with invention

## Hand-off

Give the measured JSON, plan image, and results note to [scene-and-render](../../visual-and-render/scene-and-render/SKILL.md). Give licence and credit wording to [source-and-licence](../source-and-licence/SKILL.md) and [qa-and-publish](../../qa-and-publish/SKILL.md).
