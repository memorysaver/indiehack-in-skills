# Expected plan numbers (worked example)

Use this to check a `measure_plan.py` run on the Shibuya PLATEAU extract. All figures are **model-derived**, not a field survey, edited from MLIT Project PLATEAU, Shibuya City 3D city model (FY2025). Credit: 出典：国土交通省 Project PLATEAU 渋谷区 3D都市モデル（2025年度）を加工して作成.

After unioning each function class and splitting it into components, you should see:

- **Junction (code 1020) components within 25 m of the origin:** two pieces, about 2,753 m² and 1,174 m². **Union ≈ 3,927 m².** Bounds about x −44.1…51.2, y −67.9…28.8 (local east, north, metres). That union includes the long southern bus/taxi apron down to y ≈ −68.
- **Islands (code 3000) near Hachiko:** 39.4 m² at (9.6, −51.1) and 111.5 m² at (11.8, −40.7).
- **Buildings parsed** inside a 260 m radius: 348. After dropping footprints smaller than 6 m², **344** go into the scene. There is no further distance filter.

## Labeled kerb-to-kerb gaps

The script prints every pairwise sidewalk-component gap (skipping contacts under 0.05 m). The film then labeled these specific pairs:

| Pair | Shortest gap |
|---|---|
| E leg (MAGNET ↔ Hachiko) | 15.4 m |
| W leg (NW block ↔ 渋谷駅前ビル) | 15.8 m |
| S leg (駅前ビル ↔ Hachiko) | 28.0 m |
| Diagonal NW-corner ↔ Hachiko | 42.1 m |
| Diagonal MAGNET ↔ 駅前ビル | 43.3 m |
| QFRONT corner ↔ 駅前ビル | 22.1 m |
| QFRONT corner ↔ Hachiko | 31.3 m |

Caveats, which also belong in a results note:

- For the N leg, the global minimum (about 14.3 m) falls about 60 m up Jingu-dori. Use the arm cross-sections below instead.
- For Center-gai, the minimum (about 3.9 m) falls inside the pedestrian street and does not describe the mouth.

## Carriageway width at 30 / 40 / 50 m

Measured on the 1000+1020 union, along a line perpendicular to the arm. The OSM bearings used on the film sat in these ranges: W 275–279°, N 13–15°, NW 299–308°, E 94–95°, S 180–199°. Widths move a little if you pick a different heading inside the range. Center-gai was taken as the pedestrian mouth (about 4 m), not a wide carriageway slice.

| Arm | 30 m | 40 m | 50 m | Note |
|---|---|---|---|---|
| W Dogenzaka | 17.1 | 16.1 | 16.6 | |
| N Jingu-dori | 14.9 | 14.7 | 14.6 | |
| NW Center-gai | 4.5 | 4.2 | 3.9 | pedestrian mouth |
| E | 15.6 | 7.4 (noisy) | 21.1 (noisy) | |
| S | 29.2 | 32.4 | 17.8 | apron |
