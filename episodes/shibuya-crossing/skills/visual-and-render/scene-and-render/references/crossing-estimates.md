# Crossing and signal estimates (worked example)

`osm_to_scene.py` projects OSM crossing ways and traffic-signal nodes into the scene frame. That output is a derivative database under the OpenStreetMap [ODbL](https://opendatacommons.org/licenses/odbl/); if you publish it, keep it under ODbL and credit [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Share-alike applies to the derived table, not just the raw Overpass file.

The film then **hand-set** five walking centre-lines and ten signal masts, looking at those OSM features and at photographs. Stripe **widths are photo-based estimates**. Do not label them as surveyed or as raw OSM geometry.

Coordinates are metres in the scene frame (origin 35.65951° N, 139.70048° E, −z along bearing 322°). `a` and `b` are the ends of the walking centre-line; `w` is the estimated stripe width in metres.

| Arm | a (x, z) | b (x, z) | width (m) |
|---|---|---|---|
| diag | 3, 21 | 5, −11 | 7.5 |
| W | −24, −10 | −10, −21 | 7 |
| S | −21, 3 | −6, 20.5 | 7 |
| E | 11, 25 | 23, 13.5 | 7 |
| N | 15, −7 | 24, 5 | 7 |

Signal masts, as `[x, z, aim_x, aim_z]` with height 6 m for the first eight and 3.4 m for the last two. Positions were placed by hand from OSM nodes and photos (PLATEAU had no street furniture within 143 m of the centre).

```
[-23.8, -15.5, 0.62, 0.78]
[-12.5, -24.5, -0.62, 0.78]
[-25.5, 4.5, 0.7, -0.7]
[-7.5, 23.2, -0.72, -0.69]
[9.5, 26.6, 0.6, -0.8]
[25.2, 12.2, -0.72, 0.69]
[26.2, 2.8, -0.75, -0.66]
[13.5, -9.4, 0.78, 0.62]
[2.2, -13.6, -0.2, 1]      # height 3.4 m
[1.2, 23.4, 0.1, -1]       # height 3.4 m
```
