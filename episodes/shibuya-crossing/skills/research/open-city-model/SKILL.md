---
name: open-city-model
description: Use when finding official open 3D city models (CityGML, 3D Tiles, and similar), checking licence and CRS, and measuring building heights, footprints and road widths in metres for a place short.
---

# Open city model

## The job, in one paragraph

Find an official 3D or survey dataset that covers the exact site, read its licence and coordinate system, pull only the tiles you need, and turn building footprints, heights and road polygons into a local metre frame you can build from. Label every number as model-derived, estimated, or unknown. Do not invent dimensions.

## Quick start

```
# Run these from a project directory, with EPISODE pointing at this episode
# folder. Scripts live at $EPISODE/skills/research/open-city-model/scripts.
# After you know the origin (lat,lon) and the dataset's axis order (often lat-lon-h):
python3 $EPISODE/skills/research/open-city-model/scripts/local_frame.py \
  --origin 35.65951,139.70048 --axis lat-lon-h 35.66000 139.70100
# expected: 46.980 54.486

# Copy the CityGML zip URL from the CKAN resource. Pull only the four 1 km
# meshes and the codelists — not the appearance texture folders:
python3 $EPISODE/skills/research/open-city-model/scripts/extract_citygml_zip.py \
  "$PLATEAU_ZIP_URL" \
  --glob 'udx/bldg/533935[89][56]_bldg_6697_op.gml' \
  --glob 'udx/tran/533935[89][56]_tran_6697_op.gml' \
  --glob 'codelists/*' --dest extract/

# Parse CityGML 2.0 extracts near that origin
python3 $EPISODE/skills/research/open-city-model/scripts/parse_citygml_buildings.py extract/udx/bldg/*.gml \
  --origin 35.65951,139.70048 --axis lat-lon-h --radius 260 -o buildings_near.json
python3 $EPISODE/skills/research/open-city-model/scripts/parse_citygml_roads.py extract/udx/tran/*.gml \
  --origin 35.65951,139.70048 --axis lat-lon-h --radius 90 \
  --codelists extract/codelists -o tran_lod3_near.json \
  --furniture extract/udx/frn/*.gml --furniture-output furniture_near.json
# The extract step in this package does not pull frn/ meshes, so that flag
# writes 0 objects unless you add the furniture glob yourself. This film's
# extract had no street furniture within 143 m; you may omit the flag.

# Plan numbers and a check image (model-derived, not a field survey).
# Arms include Center-gai (NW). Bearings used on the film sat in
# W 275–279, N 13–15, NW 299–308, E 94–95, S 180–199.
python3 $EPISODE/skills/research/open-city-model/scripts/measure_plan.py \
  --buildings buildings_near.json --roads tran_lod3_near.json \
  --origin 35.65951,139.70048 \
  --arms 'W:277,N:14,NW:303,E:94.5,S:190' --distances 30,40,50 \
  --report RESULTS.md --plan plan_check.png -o plan_measures.json
# Compare with references/expected-measures.md (junction ≈ 3,927 m², islands 39.4 and 111.5 m², labeled kerb gaps).

# Names: point-in-polygon of OSM named ways and POI nodes (ODbL)
python3 $EPISODE/skills/research/open-city-model/scripts/overpass_extract.py \
  --origin 35.65950,139.70050 --radius 90 -o overpass.json
python3 $EPISODE/skills/research/open-city-model/scripts/match_osm_names.py \
  buildings_near.json overpass.json -o osm_names.json
# Fill a tags file (see references/hero-buildings.md). A worked-example map:
# cp $EPISODE/skills/research/open-city-model/references/tags.example.json tags.json

# Rotate into the scene frame: -z looks along a compass bearing.
# Default is no distance filter (344 = 348 parsed − 4 footprints < 6 m²).
python3 $EPISODE/skills/research/open-city-model/scripts/prep_scene.py buildings_near.json tran_lod3_near.json \
  --origin 35.65951,139.70048 --bearing 322 --tags tags.json \
  -o scene_data.json --plan plan_scene.png

# Crossing ways and signals into the same frame (ODbL). Hand-set estimates:
# see ../../visual-and-render/scene-and-render/references/crossing-estimates.md
python3 $EPISODE/skills/research/open-city-model/scripts/osm_to_scene.py overpass.json \
  --origin 35.65951,139.70048 --bearing 322 \
  -o osm_scene.json --scene scene_data.json --plan stills/plan_zoom.png
```

Large official zips need not be downloaded whole. `extract_citygml_zip.py` can list entries and pull selected meshes by HTTP Range, which is how the worked example took four 1 km meshes out of a 650 MB Japan PLATEAU zip. A `*53393596_bldg*` glob also matches the appearance texture folder — use the `.gml` patterns in Quick start, and always extract `codelists/` as well. `overpass_extract.py` pulls OpenStreetMap ways and nodes around the origin (ODbL — credit [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright); a published derivative database must itself be under ODbL; treat tags as secondary).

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
- Kerb-to-kerb gaps are shortest distances between sidewalk polygons, **not** painted-crosswalk lengths. Carriageway width is a cross-section of the road union at a distance along each arm.
- If lod2 roof height and `measuredHeight` disagree, report both. If two shops sit in one footprint, say so.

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
