# Finding open 3D city data

## A method that was actually used

The worked example did not start from a global catalogue. It listed claims (official name, geometry in metres, heights, coordinates), searched official geospatial and city portals, then fetched and read the surviving pages. The dataset that satisfied the build was Japan **Project PLATEAU**, published via the G空間情報センター CKAN portal.

Do the same for a new place:

1. Search official language first: the national mapping agency, the city or ward GIS portal, a government “3D city model” or “open data” programme, and the infrastructure ministry if there is one.
2. Prefer primary pages (the dataset record, the site policy, the download) over blogs and news.
3. Confirm the *exact site* is in the tiles. Read mesh indexes or a map preview. A national programme can still have no model on your block.
4. Record format, LOD, CRS, axis order, survey year versus publication year, and the licence line you must put on screen.
5. Download only what you need. CityGML zips are often hundreds of megabytes; a Range request on listed entries is enough when you know the mesh IDs.
6. If nothing official exists for the site, stop. Do not scale a 3D scene from screenshots alone and call it measured.

## Worked example: Japan Project PLATEAU (Shibuya, FY2025)

- Dataset page (CKAN): https://www.geospatial.jp/ckan/dataset/plateau-13113-shibuya-ku-2025
- Programme and policy: https://www.mlit.go.jp/plateau/ and site policy §3, https://www.mlit.go.jp/plateau/site-policy/
- Licence, as read from that policy: 公共データ利用規約 **PDL 1.0**, stated as compatible with **CC BY 4.0**. Copyright of the open 3D city model rests with the municipality. Credit is required, and edited data must be marked as edited. Example credit used on the film: 「出典：国土交通省 Project PLATEAU 渋谷区 3D都市モデル（2025年度）を加工して作成」.
- Files: CityGML v5 / CityGML 2.0 modules, also offered as 3D Tiles / MVT. The build used **CityGML**, not 3D Tiles, and not the PLATEAU SDK (mentioned on the portal, not used).
- CRS: **EPSG:6697** (JGD2011 lat/lon + T.P. height, metres). Axis order in the GML is latitude, longitude, height. The `_6697_` token appears in file names and in `srsName`.
- Zip used: `13113_shibuya-ku_pref_2025_citygml_1_op.zip` (about 649 MB). **How to get its full URL (`$PLATEAU_ZIP_URL`):**
  - *By hand:* open the dataset page above, click the resource named **CityGML（v5）**, and copy the download URL shown there (it ends in `13113_shibuya-ku_pref_2025_citygml_1_op.zip`).
  - *By the CKAN API* (`package_show`, no key needed):

    ```
    curl -s 'https://www.geospatial.jp/ckan/api/3/action/package_show?id=plateau-13113-shibuya-ku-2025' \
      | python3 -c "import json,sys; print(next(r['url'] for r in json.load(sys.stdin)['result']['resources'] if r['url'].endswith('_citygml_1_op.zip')))"
    ```

  - Read on 2026-11-13 (CKAN `metadata_modified` 2026-04-03), that resource was `https://assets.cms.plateau.reearth.io/assets/48/e684f3-fb86-44d4-b7e3-a3d72d54582d/13113_shibuya-ku_pref_2025_citygml_1_op.zip`. The CDN path can change when the record is updated; if that URL returns 404, read the current one from the CKAN resource again. Pulling the four meshes plus `codelists/` by HTTP Range transfers roughly 400 MB and took about 3 minutes on one test connection.
  - Meshes: four 1 km meshes around the crossing (`53393585`, `53393586`, `53393595`, `53393596`) were pulled by HTTP Range. The crossing sits in `53393596`, near its south-west corner, which is why four meshes were required for a 200 m radius.
- Buildings: LOD0/1/2; `uro:surveyYear` = 2021; LOD2 geometry source = 公共測量成果; LOD1 height type = median from point cloud. Publication year and survey year are not the same thing — keep both.
- Roads: transportation LOD3.0. Furniture (frn) was empty within 143 m of the centre, so poles and signals came from OSM and photographs, not from PLATEAU.
- Identification: PLATEAU buildings had no `gml:name`. Names were matched by putting OSM named building ways and POI nodes into the footprints. One corner block was a single 24.1 m, 4-storey solid for more than one shop; that merge was recorded, not split by guesswork.
- Local frame origin: 35.65951 N, 139.70048 E. An earlier OSM-only frame used a point about 1.8 m away; the difference was treated as negligible.

## OpenStreetMap, used as secondary

Overpass around the origin for highways, buildings, traffic signals, and amenities. CRS is WGS84. Licence is ODbL; credit “© OpenStreetMap contributors”. Height tags on OSM buildings may have been imported from the official model — in the worked example they matched PLATEAU `measuredHeight` almost exactly, so the official values were preferred and OSM was treated as the name and crossing-line source.
