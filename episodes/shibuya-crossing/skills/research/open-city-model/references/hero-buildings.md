# Hero buildings (worked example)

These are the seven PLATEAU footprints the Shibuya Crossing Short tagged in `scene_data.json`. Names were matched by point-in-polygon of OSM named ways and POI nodes against nameless PLATEAU lod0 rings (`match_osm_names.py`), then given a short `tag` for the scene.

Numbers are **model-derived** from MLIT Project PLATEAU, Shibuya City 3D city model (FY2025), attribute survey year 2021. This table is edited from that dataset (PDL 1.0). Credit: 出典：国土交通省 Project PLATEAU 渋谷区 3D都市モデル（2025年度）を加工して作成.

Pass a JSON map of gml:id → tag to `prep_scene.py --tags`. A starter file is [tags.example.json](tags.example.json).

| Tag | OSM / local name | PLATEAU gml:id | measuredHeight (m) |
|---|---|---|---|
| `qfront` | QFRONT | `bldg_5f7ff4f3-a620-4fd0-a380-3ec46435cd27` | 45.9 |
| `magnet` | MAGNET by SHIBUYA109 | `bldg_d47d8aa9-e4f5-4599-9d9a-bc129a12d6a8` | 34.2 |
| `ekimae` | 渋谷駅前ビル | `bldg_6abf2261-478c-437a-93f4-8ba23d7b1cad` | 35.1 |
| `seibu` | Former 西武渋谷店 A館 | `bldg_46f3cd1c-4dc8-4e7e-b30f-db8c8c31f776` | 31.6 |
| `nwblock` | W/NW block (渋谷西村, 三千里薬品, and by adjacency 大盛堂?) | `bldg_e6e4de58-1a37-4345-8795-6b759771ade6` | 24.1 |
| `kangin` | 渋谷第一勧銀共同ビル (OSM name) | `bldg_5e891186-4803-48a0-9664-284f212881ac` | 37.8 |
| `marudai` | 丸大ビル (OSM name) | `bldg_85664e55-655b-4ac9-a55f-8f3d3f6bf604` | 34.6 |

`city.js` also looks up two untagged footprints by the 8-character id prefix (not a `tag`):

| Lookup in `city.js` | What it is | PLATEAU gml:id | measuredHeight (m) |
|---|---|---|---|
| `id === "aba50b67"` → `HERO.s109` | SHIBUYA109 cylinder that closes the Dogenzaka axis | `bldg_aba50b67-9267-4c80-9004-08ebfc7682d8` | 33.6 |
| `id === "84560e8a"` → `HERO.bridge` | Mark City passage over the station apron | `bldg_84560e8a-53da-47bf-a0c8-93a0e6d434b5` | 18.9 |

Notes:

- PLATEAU models the west/north-west corner as **one** 24.1 m, 4-storey footprint. The Nishimura and 三千里 OSM nodes both fall inside it. 大盛堂 (22-1) could not be separated.
- In `scene_data.json`, `id` is the 8-character prefix of the uuid (`bldg_` stripped, first eight hex characters) and `gml` holds the full gml:id.
- `city.js` is written for this extract, origin and bearing. If a newer PLATEAU release changes these gml:ids, the page will throw until the table and the hard-coded prefixes are updated.
