#!/usr/bin/env python3
"""Rotate measured buildings and roads into a scene frame: -z looks along a bearing.

Origin is lat,lon (degrees). Input building JSON comes from parse_citygml_buildings.py
(footprints as lat,lon). Road JSON comes from parse_citygml_roads.py (pts already in
local east,north metres). Output is metres, x to the right of the look direction.

Example (this film):
  python3 prep_scene.py buildings_near.json tran_lod3_near.json \
      --origin 35.65951,139.70048 --bearing 322 --tags tags.json \
      -o scene_data.json --plan plan_scene.png

Buildings with a footprint area under 6 m² are dropped. There is no distance
filter by default (the worked example kept 344 of 348 parsed buildings:
four footprints were smaller than 6 m²). Pass --max-dist N to drop buildings
whose scene-centroid is farther than N metres.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from local_frame import parse_origin, to_xy

try:
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
except ImportError:
    Polygon = unary_union = None  # type: ignore


def _load_tags(path: Path) -> dict[str, str]:
    """Map a building gml:id (or 8-character prefix) to a short tag.

    The file may be either { "bldg_…": "qfront", ... } or
    { "bldg_…": { "tag": "qfront", "name": "QFRONT" }, ... }.
    """
    data = json.loads(path.read_text(encoding="utf-8"))
    out = {}
    for k, v in data.items():
        tag = v if isinstance(v, str) else (v.get("tag") or "")
        if tag:
            out[k] = tag
            if k.startswith("bldg_") and len(k) > 13:
                out[k[5:13]] = tag
    return out


def _sc(e, n, sb, cb):
    # x = right of the look direction, z = -forward
    return (round(e * cb - n * sb, 2), round(-(e * sb + n * cb), 2))


def _positive_measure(value):
    """Reject missing values and PLATEAU unknown-value sentinels."""
    try:
        value = float(value)
    except (TypeError, ValueError):
        return None
    return value if math.isfinite(value) and 0 < value < 9999 else None


def _shape(ring, holes=None):
    if Polygon is None:
        raise SystemExit("prep_scene.py needs shapely (see requirements.txt)")
    P = Polygon(ring)
    if not P.is_valid:
        P = P.buffer(0)
    if P.is_empty:
        return None
    if P.geom_type == "MultiPolygon":
        P = max(P.geoms, key=lambda g: g.area)
    if holes:
        # holes already applied when we union; this path is for a single polygon
        pass
    return P.simplify(0.25)


def _uni(tr, codes, sb, cb, buf=0.06, simp=0.12, minarea=3):
    ps = []
    for t in tr:
        if t.get("code") not in codes:
            continue
        ring = [_sc(x, y, sb, cb) for x, y, *rest in t["pts"]]
        p = Polygon(ring)
        if not p.is_valid:
            p = p.buffer(0)
        if not p.is_empty:
            ps.append(p.buffer(buf, join_style=2))
    if not ps:
        return []
    u = unary_union(ps).buffer(-buf, join_style=2).simplify(simp)
    gs = list(u.geoms) if u.geom_type == "MultiPolygon" else [u]
    res = []
    for g in gs:
        if g.area < minarea:
            continue
        res.append(
            {
                "o": [[round(x, 2), round(y, 2)] for x, y in list(g.exterior.coords)[:-1]],
                "h": [
                    [[round(x, 2), round(y, 2)] for x, y in list(r.coords)[:-1]]
                    for r in g.interiors
                    if Polygon(r).area > 2
                ],
                "a": round(g.area),
            }
        )
    return res


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("buildings", type=Path, help="JSON from parse_citygml_buildings.py")
    p.add_argument("roads", type=Path, help="JSON from parse_citygml_roads.py")
    p.add_argument("--origin", required=True, help="lat,lon of the local origin")
    p.add_argument("--bearing", type=float, required=True, help="compass degrees; -z looks this way")
    p.add_argument("--walk-codes", default="2000,2020")
    p.add_argument("--island-codes", default="3000")
    p.add_argument("--road-codes", default="1000,1020")
    p.add_argument("--max-dist", type=float, default=None, help="drop buildings whose scene centroid is farther than this (m); default is no limit")
    p.add_argument("--tags", type=Path, default=None, help="JSON map of gml:id (or 8-character id prefix) to a short tag, e.g. qfront")
    p.add_argument("--min-area", type=float, default=6, help="drop footprints smaller than this (m²)")
    p.add_argument("-o", "--output", type=Path, default=Path("scene_data.json"))
    p.add_argument("--plan", type=Path, default=None)
    args = p.parse_args(argv)
    if Polygon is None:
        raise SystemExit("prep_scene.py needs shapely (see requirements.txt)")

    lat0, lon0 = parse_origin(args.origin)
    sb, cb = math.sin(math.radians(args.bearing)), math.cos(math.radians(args.bearing))
    tags = _load_tags(args.tags) if args.tags else {}
    out = {"bearing": args.bearing, "origin": [lat0, lon0], "buildings": [], "walk": [], "island": [], "road": []}
    missing_heights = missing_storeys = lod1_fallbacks = zero_fallbacks = 0

    for b in json.loads(args.buildings.read_text(encoding="utf-8")):
        fp = [_sc(*to_xy(la, lo, lat0, lon0), sb, cb) for la, lo in b["footprint"]]
        if fp and fp[0] == fp[-1]:
            fp = fp[:-1]
        P = _shape(fp)
        if P is None or P.area < args.min_area:
            continue
        c = P.centroid
        if args.max_dist is not None and math.hypot(c.x, c.y) > args.max_dist:
            continue
        h = _positive_measure(b.get("measuredHeight"))
        if h is None:
            missing_heights += 1
            zmin, zmax = b.get("lod1_zmin"), b.get("lod1_zmax")
            h = _positive_measure(zmax - zmin) if zmin is not None and zmax is not None else None
            if h is None:
                h = 0  # Unknown height: no invented vertical extent.
                zero_fallbacks += 1
            else:
                lod1_fallbacks += 1
        st = _positive_measure(b.get("storeysAbove"))
        if st is None:
            missing_storeys += 1
            st = 0
        top = (b["lod2_zmax"] - b["lod2_zmin"]) if b.get("lod2_zmax") is not None and b.get("lod2_zmin") is not None else h
        gid = b.get("id") or ""
        short = gid[5:13] if gid.startswith("bldg_") and len(gid) >= 13 else gid
        tag = tags.get(gid) or tags.get(short) or ""
        out["buildings"].append(
            {
                "id": short or gid,
                "gml": gid,
                "tag": tag,
                "name": b.get("name"),
                "h": round(h, 1),
                "top": round(top, 1),
                "st": int(st),
                "c": [round(c.x, 1), round(c.y, 1)],
                "fp": [[round(x, 2), round(y, 2)] for x, y in list(P.exterior.coords)[:-1]],
            }
        )

    if missing_heights or missing_storeys:
        print(
            f"WARNING: retained buildings: {missing_heights} heights treated as missing "
            f"(fallback used: {lod1_fallbacks} LOD1 z-spans, {zero_fallbacks} zero heights); "
            f"{missing_storeys} storeys treated as missing (fallback used: 0).",
            file=sys.stderr,
        )

    tr = json.loads(args.roads.read_text(encoding="utf-8"))
    codes = lambda s: set(c.strip() for c in s.split(",") if c.strip())
    out["walk"] = _uni(tr, codes(args.walk_codes), sb, cb)
    out["island"] = _uni(tr, codes(args.island_codes), sb, cb, minarea=1)
    out["road"] = _uni(tr, codes(args.road_codes), sb, cb)
    args.output.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    print("buildings", len(out["buildings"]), "walk", [w["a"] for w in out["walk"]], "road", [w["a"] for w in out["road"]])
    for b in out["buildings"]:
        if b["tag"]:
            print(b["tag"], b["id"], b["h"], b["c"])

    if args.plan:
        from PIL import Image, ImageDraw

        S, W = 4, 1400
        im = Image.new("RGB", (W, W), "white")
        d = ImageDraw.Draw(im)
        P = lambda x, z: (W / 2 + x * S, W / 2 + z * S)
        for w in out["road"]:
            d.polygon([P(*p) for p in w["o"]], fill="#cccccc")
        for w in out["walk"]:
            d.polygon([P(*p) for p in w["o"]], fill="#9fd89f")
            for h in w["h"]:
                d.polygon([P(*p) for p in h], fill="#cccccc")
        for w in out["island"]:
            d.polygon([P(*p) for p in w["o"]], fill="#8888ff")
        for b in out["buildings"]:
            d.polygon([P(*p) for p in b["fp"]], outline="black", fill="#ffd9a0" if b.get("tag") else None)
            if b.get("tag"):
                d.text(P(*b["c"]), f'{b["tag"]} {b["h"]:.0f}', fill="black")
        for g in range(-160, 161, 20):
            d.line([P(g, -170), P(g, 170)], fill="#e0e0ff")
            d.line([P(-170, g), P(170, g)], fill="#e0e0ff")
        d.line([P(-3, 0), P(3, 0)], fill="red", width=2)
        d.line([P(0, -3), P(0, 3)], fill="red", width=2)
        im.save(args.plan)
        print("wrote", args.plan)
    return 0


if __name__ == "__main__":
    sys.exit(main())
