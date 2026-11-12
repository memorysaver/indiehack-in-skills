#!/usr/bin/env python3
"""Match named OpenStreetMap ways and POI nodes into city-model footprints.

Official models often have no building names. This script takes the building
JSON from parse_citygml_buildings.py (footprints as lat,lon) and an Overpass
extract, and writes a gml:id → name table by point-in-polygon.

- A named building way is matched if its polygon (or its centroid, if the
  way is not a closed ring) falls inside a footprint.
- A named POI node (or a node with an address) is matched if the point
  falls inside a footprint.
- One footprint can collect several names; they are kept as a list.

The output is a JSON object keyed by gml:id. Values are objects with
`osm_names`, `osm_ids`, and an optional `tag` left blank for you to fill
(or pass a --tags-out starting point). Licence: any published derivative
of the OSM extract must be under ODbL; credit © OpenStreetMap contributors
(https://www.openstreetmap.org/copyright).

Example:
  python3 match_osm_names.py buildings_near.json overpass.json -o osm_names.json
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from shapely.geometry import Point, Polygon



def _poly(fp):
    ring = [(p[0], p[1]) for p in fp]
    if len(ring) >= 2 and ring[0] == ring[-1]:
        ring = ring[:-1]
    if len(ring) < 3:
        return None
    p = Polygon(ring)
    if not p.is_valid:
        p = p.buffer(0)
    return None if p.is_empty else p


def _way_polygon(el):
    geom = el.get("geometry") or []
    pts = [(g["lat"], g["lon"]) for g in geom if "lat" in g and "lon" in g]
    return _poly(pts)


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("buildings", type=Path, help="JSON from parse_citygml_buildings.py")
    p.add_argument("overpass", type=Path, help="Overpass JSON (ODbL)")
    p.add_argument("-o", "--output", type=Path, default=Path("osm_names.json"))
    args = p.parse_args(argv)

    buildings = json.loads(args.buildings.read_text(encoding="utf-8"))
    osm = json.loads(args.overpass.read_text(encoding="utf-8"))
    items = []
    for b in buildings:
        poly = _poly(b.get("footprint") or [])
        if poly is None:
            continue
        items.append({"id": b.get("id"), "poly": poly, "names": [], "osm_ids": []})

    def add(hit, name, oid, kind):
        if not name:
            return
        rec = f"{name} ({kind})" if kind else name
        if rec not in hit["names"]:
            hit["names"].append(rec)
        if oid not in hit["osm_ids"]:
            hit["osm_ids"].append(oid)

    for el in osm.get("elements", []):
        tags = el.get("tags") or {}
        name = tags.get("name") or tags.get("name:en") or tags.get("name:ja")
        if not name:
            continue
        oid = f'{el.get("type")}/{el.get("id")}'
        if el.get("type") == "way":
            poly = _way_polygon(el)
            kind = "building" if "building" in tags else "way"
            if poly is not None and not poly.is_empty:
                c = poly.centroid
                # footprints are stored as (lat, lon), so shapely x=lat, y=lon
                pt = Point(c.x, c.y)
                for hit in items:
                    if hit["poly"].covers(pt) or hit["poly"].intersects(poly):
                        # require the way centroid to sit in the footprint, to avoid
                        # long highways painting every building they touch
                        if hit["poly"].covers(pt):
                            add(hit, name, oid, kind)
                            break
            else:
                geom = el.get("geometry") or []
                if not geom:
                    continue
                mid = geom[len(geom) // 2]
                pt = Point(mid["lat"], mid["lon"])
                for hit in items:
                    if hit["poly"].covers(pt):
                        add(hit, name, oid, kind)
                        break
        elif el.get("type") == "node" and "lat" in el:
            pt = Point(el["lat"], el["lon"])
            kind = tags.get("amenity") or tags.get("shop") or tags.get("tourism") or tags.get("office") or "node"
            for hit in items:
                if hit["poly"].covers(pt):
                    add(hit, name, oid, kind)
                    break

    out = {}
    n = 0
    for hit in items:
        if not hit["names"]:
            continue
        n += 1
        out[hit["id"]] = {"osm_names": hit["names"], "osm_ids": hit["osm_ids"], "tag": ""}
    args.output.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{n} named footprints -> {args.output}")
    print("Licence: derived from OpenStreetMap, ODbL. Credit © OpenStreetMap contributors <https://www.openstreetmap.org/copyright>.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
