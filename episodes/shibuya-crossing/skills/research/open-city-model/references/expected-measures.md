# Expected plan numbers (worked example)

Use this to check a `measure_plan.py` run on the Shibuya PLATEAU extract. All figures are **model-derived**, not a field survey, edited from MLIT Project PLATEAU, Shibuya City 3D city model (FY2025). Credit: 出典：国土交通省 Project PLATEAU 渋谷区 3D都市モデル（2025年度）を加工して作成.

Data checked: `13113_shibuya-ku_pref_2025_citygml_1_op.zip` as published on the CKAN record on 2026-11-13 (CKAN `metadata_modified` 2026-04-03), four 1 km meshes, origin 35.65951, 139.70048. The numbers below were re-measured on that extract with the command below on 2026-11-13; they are not hand-entered.

## The command

Run from `$PROJ/research` (see the open-city-model Quick start for where files live):

```
python3 $EPISODE/skills/research/open-city-model/scripts/measure_plan.py \
  --buildings buildings_near.json --roads tran_lod3_near.json \
  --origin 35.65951,139.70048 \
  --arms 'W:277,N:14,NW:318,E:94.5,S:190' --distances 30,40,50 \
  --kerb-grow 0.06 --tags ../work/tags.json \
  --label-point 'hachiko:35.6590597,139.7006279' \
  --report RESULTS.md --plan plan_check.png -o plan_measures.json
```

- `--kerb-grow 0.06` grows every sidewalk by 0.06 m before measuring, the same buffer `prep_scene.py` uses when it unions sidewalks for the scene. The film's labelled kerb gaps were measured that way. Without the flag you get the raw model gap, which is 0.12 m larger (it rounds about 0.1 m higher).
- `--tags` (the worked-example `tags.json`) and `--label-point` name the sidewalk components, so the named pairs below print directly instead of as bare indices. The Hachiko point is OpenStreetMap node 597685675 (忠犬ハチ公像), © OpenStreetMap contributors, ODbL.
- `--arms` takes the **piece of carriageway the arm line actually lies on** (`--arm-pick nearest`, the default). The script prints a note if that piece is more than 3 m off the arm line.

## Junction, islands, buildings

- **Junction (code 1020) components within 25 m of the origin:** two pieces, 2,752.7 m² and 1,173.8 m². **Union 3,926.6 m²** (≈ 3,927 m²). Bounds about x −44.1…51.2, y −67.9…28.8 (local east, north, metres). That union includes the long southern bus/taxi apron down to y ≈ −68.
- **Islands (code 3000) near Hachiko:** 39.4 m² at (9.6, −51.1) and 111.5 m² at (11.8, −40.7).
- **Buildings parsed** inside a 260 m radius: 348. After dropping footprints smaller than 6 m², **344** go into the scene. There is no further distance filter.

## Labelled kerb-to-kerb gaps

Sidewalk components (the script numbers them 0–10 within 80 m; names from the flags above): 0 = `ekimae` (渋谷駅前ビル corner), 1 = `kangin/nwblock` (NW block corner), 2 = `qfront/seibu` (QFRONT corner), 5 = `hachiko` (Hachiko square), 7 = `magnet` (MAGNET corner), 8 = `marudai`. Components 3, 4, 6, 9, 10 are small or distant pieces.

| Pair (as named on the film) | Components | Film value, `--kerb-grow 0.06` | Raw model gap (no flag) |
|---|---|---|---|
| E leg (MAGNET ↔ Hachiko) | 7 ↔ 5 | 15.4 m | 15.5 m |
| W leg (NW block ↔ 渋谷駅前ビル) | 1 ↔ 0 | 15.8 m | 15.9 m |
| S leg (駅前ビル ↔ Hachiko) | 0 ↔ 5 | 28.0 m | 28.1 m |
| Diagonal NW-corner ↔ Hachiko | 1 ↔ 5 | 42.1 m | 42.2 m |
| Diagonal MAGNET ↔ 駅前ビル | 7 ↔ 0 | 43.3 m | 43.4 m |
| QFRONT corner ↔ 駅前ビル | 2 ↔ 0 | 22.1 m | 22.2 m |
| QFRONT corner ↔ Hachiko | 2 ↔ 5 | 31.3 m | 31.4 m |

Caveats, which also belong in a results note:

- For the N leg, the global minimum (14.3 m grown, 14.4 m raw; `qfront/seibu ↔ marudai`) falls about 60 m up Jingu-dori. Use the arm cross-sections below instead.
- For Center-gai, the minimum (3.9 m grown, 4.0 m raw; `kangin/nwblock ↔ qfront/seibu`) falls inside the pedestrian street and does not describe the mouth.
- Kerb gaps are sidewalk to sidewalk, not painted-crosswalk lengths.

## Carriageway width at 30 / 40 / 50 m

Measured on the 1000+1020 union, along a line perpendicular to the arm through a point 30, 40 and 50 m from the origin, keeping the piece that point lies on. The road on each arm was identified with OSM way names (Overpass extract, 2026-11-13).

| Arm | Bearing | Road on that piece (OSM) | 30 m | 40 m | 50 m | Note |
|---|---|---|---|---|---|---|
| W | 277° | 道玄坂 Dogenzaka | 16.8 | 15.9 | 16.8 | |
| N | 14° | 神宮通り Jingu-dori | 15.0 | 14.8 | 14.6 | the arm line runs 1.5–1.8 m beside the piece measured (no piece contains the point) |
| NW | 318° | 渋谷センター街 Center-gai | 4.4 | 4.2 | 4.1 | the narrow carriageway-coded strip of the pedestrian street, i.e. the mouth |
| E | 94.5° | 旧大山街道 | 15.6 | 15.6 | 15.9 | |
| S | 190° | 神宮通り with the bus/taxi apron | 32.7 | 32.2 | 31.7 | apron included |

How much the widths move with the heading (the same method):

- W: 275–279° gives 16.8 / 15.9–16.0 / 16.8.
- NW (Center-gai): 317–320° gives 4.4–4.5 / 4.2 / 4.1 with the arm line inside the strip. At 303° the line hits 道玄坂 instead (18–20 m), so 303° does not measure Center-gai.
- S: 180–199° gives 32.6–33.7 / 32.0–33.1 / 31.5–32.6.
- E: 94–95° gives 15.6 / 15.6 / 15.9.
- N: 13–15° gives 15.0 / 14.8 / 14.6.

These widths are **not read by `city.js`**; the scene builds from the polygons, not from this table. They belong in the results note, labelled model-derived.

### What changed from the earlier table

An earlier version of this file listed W 17.1 / 16.1 / 16.6, N 14.9 / 14.7 / 14.6, NW 4.5 / 4.2 / 3.9 (at a stated 303°), E 15.6 / 7.4 / 21.1 (marked noisy), S 29.2 / 32.4 / 17.8, and kerb gaps without saying they were grown by 0.06 m. A re-run on 2026-11-13 could not reproduce several of those. The cause was in the script and the write-up:

- `measure_plan.py` took the **longest** piece of a 400 m cut line. At E 50 m that is a different road 29 m off the arm (47.9 m); the piece on the arm is 15.9 m. The script now takes the piece on the arm (`--arm-pick longest` keeps the old behaviour for comparison).
- At 303° the arm line meets 道玄坂 first. The old Center-gai values match the narrow strip that lies 7–12 m to the side at 303°, and on the line at 317–320°. The bearing is now 318°, and the 50 m value is 4.1 m (3.9 m is the Center-gai kerb minimum, not a 50 m section).
- The kerb gaps reconcile exactly once the 0.06 m grow is applied, now `--kerb-grow 0.06`.
- The old W (17.1 / 16.1 / 16.6) and S (29.2 / 32.4 / 17.8) values could not be reproduced at any heading in the earlier documented ranges, with either piece rule, on this extract. They are replaced by the measured values above.
