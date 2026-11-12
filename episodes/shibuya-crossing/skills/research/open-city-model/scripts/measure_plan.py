#!/usr/bin/env python3
"""Measure plan numbers from local-metre building and road JSON.

Computes, and labels as model-derived rather than a field survey:

- union area of junction / carriageway polygons
- shortest kerb-to-kerb gaps between sidewalk components
- carriageway width across named arms at given distances from the origin
- a plan-check PNG

Method (matches the worked example):

- Function codes default to sidewalk 2000/2020, carriageway 1000/1020,
  junction 1020, islands 3000. Override with the --*-codes flags.
- Each class is unary-unioned first, then split into components, so
  touching fragments of one corner become one sidewalk.
- Sidewalks are kept by *minimum distance* to the origin (not centroid).
- Kerb gaps are pairwise shortest distances; distances under --min-gap
  (default 0.05 m) are ignored as residual contact, not a street.
- Junction area is the union of 1020 components that come within
  --junction-radius metres of the origin (default 25).
- Islands are unioned, then split, then filtered by distance to origin.
- Kerb gaps are sidewalk-to-sidewalk, not painted-crosswalk lengths.

Example (this film; bearings are the OSM arm ranges used on the worked example):
  python3 measure_plan.py --buildings buildings_near.json --roads tran_lod3_near.json \
      --origin 35.65951,139.70048 \
      --arms 'W:277,N:14,NW:303,E:94.5,S:190' --distances 30,40,50 \
      --report RESULTS.md --plan plan_check.png
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).resolve().parent))
from local_frame import parse_origin, to_xy


def _poly_xy(pts):
    # pts may be [x,y] or [x,y,z]
    ring = [(p[0], p[1]) for p in pts]
    if len(ring) >= 2 and ring[0] == ring[-1]:
        ring = ring[:-1]
    if len(ring) < 3:
        return None
    p = Polygon(ring)
    if not p.is_valid:
        p = p.buffer(0)
    return p if not p.is_empty else None


def _codes(spec: str) -> set[str]:
    return {c.strip() for c in spec.split(",") if c.strip()}


def _parse_arms(spec: str) -> dict[str, float]:
    arms = {}
    for part in spec.split(","):
        name, bearing = part.split(":", 1)
        arms[name.strip()] = float(bearing)
    return arms


def _components(geoms, buf=0.0):
    """Union a list of polygons, then return non-empty polygon components."""
    if not geoms:
        return []
    u = unary_union(geoms)
    if buf:
        u = u.buffer(buf, join_style=2).buffer(-buf, join_style=2)
    if u.is_empty:
        return []
    if u.geom_type == "MultiPolygon":
        parts = list(u.geoms)
    elif u.geom_type == "Polygon":
        parts = [u]
    elif u.geom_type == "GeometryCollection":
        parts = [g for g in u.geoms if g.geom_type in ("Polygon", "MultiPolygon")]
        parts = _components(parts)
    else:
        parts = []
    out = []
    for g in parts:
        if g.geom_type == "MultiPolygon":
            out.extend([x for x in g.geoms if not x.is_empty and x.area > 0])
        elif not g.is_empty and g.area > 0:
            out.append(g)
    return out


def _near(parts, radius: float) -> list:
    origin = Point(0, 0)
    return [g for g in parts if g.distance(origin) <= radius]


def carriageway_width(union, bearing_deg: float, dist: float) -> float | None:
    """Width of the carriageway union along a line perpendicular to the arm, at dist metres from the origin."""
    rad = math.radians(bearing_deg)
    # arm direction (compass: 0 north, 90 east)
    ux, uy = math.sin(rad), math.cos(rad)
    px, py = -uy, ux  # perpendicular
    cx, cy = ux * dist, uy * dist
    line = LineString([(cx - px * 200, cy - py * 200), (cx + px * 200, cy + py * 200)])
    hit = union.intersection(line)
    if hit.is_empty:
        return None
    if hit.geom_type == "MultiLineString":
        length = max(g.length for g in hit.geoms)
    else:
        length = hit.length
    return round(length, 1)


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--buildings", type=Path, help="JSON from parse_citygml_buildings.py")
    p.add_argument("--roads", type=Path, required=True, help="JSON from parse_citygml_roads.py")
    p.add_argument("--origin", default="", help="lat,lon; needed to draw building footprints (stored as lat,lon) on the plan")
    p.add_argument("--walk-codes", default="2000,2020")
    p.add_argument("--road-codes", default="1000,1020")
    p.add_argument("--junction-codes", default="1020")
    p.add_argument("--island-codes", default="3000")
    p.add_argument("--arms", default="", help="name:bearing_deg comma list, bearings clockwise from north")
    p.add_argument("--distances", default="30,40,50")
    p.add_argument("--gap-radius", type=float, default=80, help="keep sidewalk components whose minimum distance to the origin is at most this (m)")
    p.add_argument("--junction-radius", type=float, default=25, help="keep junction components that come this close to the origin (m)")
    p.add_argument("--island-radius", type=float, default=80, help="keep island components whose minimum distance to the origin is at most this (m)")
    p.add_argument("--min-gap", type=float, default=0.05, help="ignore kerb gaps shorter than this (m); residual contact after union")
    p.add_argument("--report", type=Path, default=None)
    p.add_argument("--plan", type=Path, default=None)
    p.add_argument("-o", "--output", type=Path, default=Path("plan_measures.json"))
    args = p.parse_args(argv)

    roads = json.loads(args.roads.read_text(encoding="utf-8"))
    groups = {
        "walk": _codes(args.walk_codes),
        "road": _codes(args.road_codes),
        "junction": _codes(args.junction_codes),
        "island": _codes(args.island_codes),
    }
    raw = {k: [] for k in groups}
    for row in roads:
        poly = _poly_xy(row["pts"])
        if poly is None:
            continue
        for k, codes in groups.items():
            if row.get("code") in codes:
                raw[k].append(poly)

    walk = _near(_components(raw["walk"]), args.gap_radius)
    islands = _near(_components(raw["island"]), args.island_radius)
    junction_parts = _near(_components(raw["junction"]), args.junction_radius)
    road_parts = _components(raw["road"])

    report = {
        "label": "model-derived, not a field survey",
        "kerb_gaps_m": [],
        "arm_widths_m": {},
        "islands": [],
    }

    if junction_parts:
        junc = unary_union(junction_parts)
        report["junction_area_m2"] = round(junc.area, 1)
        report["junction_component_areas_m2"] = sorted(round(g.area, 1) for g in junction_parts)
        minx, miny, maxx, maxy = junc.bounds
        report["junction_bounds_m"] = [round(minx, 1), round(miny, 1), round(maxx, 1), round(maxy, 1)]
    if road_parts:
        road_u = unary_union(road_parts)
        report["road_area_m2"] = round(road_u.area, 1)
    else:
        road_u = None

    origin = Point(0, 0)
    gaps = []
    for i, a in enumerate(walk):
        for j, b in enumerate(walk[i + 1 :], start=i + 1):
            d = a.distance(b)
            if d < args.min_gap:
                continue
            gaps.append({"a": i, "b": j, "m": round(d, 1)})
    gaps.sort(key=lambda g: g["m"])
    report["kerb_gaps_m"] = gaps
    report["sidewalk_components"] = len(walk)

    if args.arms and road_u is not None:
        arms = _parse_arms(args.arms)
        dists = [float(x) for x in args.distances.split(",") if x.strip()]
        for name, bearing in arms.items():
            report["arm_widths_m"][name] = {
                str(int(d) if d.is_integer() else d): carriageway_width(road_u, bearing, d) for d in dists
            }

    for i, poly in enumerate(islands):
        c = poly.centroid
        report["islands"].append(
            {
                "i": i,
                "area_m2": round(poly.area, 1),
                "c": [round(c.x, 1), round(c.y, 1)],
                "dist_m": round(poly.distance(origin), 1),
            }
        )
    report["islands"].sort(key=lambda r: r["area_m2"], reverse=True)

    if args.buildings:
        bldgs = json.loads(args.buildings.read_text(encoding="utf-8"))
        report["building_count"] = len(bldgs)
        key = []
        for b in bldgs:
            h = b.get("measuredHeight")
            try:
                h = float(h) if h is not None else None
            except ValueError:
                h = None
            top = None
            if b.get("lod2_zmax") is not None and b.get("lod1_zmin") is not None:
                top = round(b["lod2_zmax"] - b["lod1_zmin"], 1)
            key.append(
                {
                    "id": b.get("id"),
                    "name": b.get("name"),
                    "measuredHeight_m": h,
                    "lod2_top_m": top,
                    "storeys": f'{b.get("storeysAbove") or "?"}F/B{b.get("storeysBelow") or "?"}',
                    "c": [b.get("cx"), b.get("cy")],
                    "area_fp_m2": b.get("area_fp"),
                }
            )
        key.sort(key=lambda r: (r["c"][0] or 0) ** 2 + (r["c"][1] or 0) ** 2)
        report["buildings_by_distance"] = key[:25]

    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {args.output}")
    print("junction_area_m2", report.get("junction_area_m2"))
    print("kerb_gaps_m", [g["m"] for g in report["kerb_gaps_m"][:12]])
    print("islands", [(i["area_m2"], i["c"]) for i in report["islands"]])

    if args.plan:
        from PIL import Image, ImageDraw

        scale, size = 4, 1400
        im = Image.new("RGB", (size, size), "white")
        d = ImageDraw.Draw(im)

        def P(x, y):
            return size / 2 + x * scale, size / 2 - y * scale  # y north is up on the page

        def draw_polys(items, fill, outline=None):
            for poly in items:
                geoms = list(poly.geoms) if poly.geom_type == "MultiPolygon" else [poly]
                for g in geoms:
                    d.polygon([P(*c) for c in g.exterior.coords], fill=fill, outline=outline)

        if road_parts:
            draw_polys(road_parts, "#cccccc")
        if walk:
            draw_polys(walk, "#9fd89f")
        if islands:
            draw_polys(islands, "#8888ff")
        if args.buildings:
            origin_ll = parse_origin(args.origin) if args.origin else None
            for b in json.loads(args.buildings.read_text(encoding="utf-8")):
                ring = []
                fp = b.get("footprint") or []
                if fp and origin_ll is not None:
                    lat0, lon0 = origin_ll
                    ring = [to_xy(lat, lon, lat0, lon0) for lat, lon in fp]
                if len(ring) >= 3:
                    d.polygon([P(*c) for c in ring], outline="black", fill="#ffd9a0")
                cx, cy = b.get("cx"), b.get("cy")
                if cx is not None and cy is not None:
                    label = (b.get("name") or b.get("tag") or "")[:12]
                    d.text(P(cx, cy), f"{label} {b.get('measuredHeight') or ''}".strip(), fill="black")
        for g in range(-160, 161, 20):
            d.line([P(g, -170), P(g, 170)], fill="#e0e0ff")
            d.line([P(-170, g), P(170, g)], fill="#e0e0ff")
        d.line([P(-3, 0), P(3, 0)], fill="red", width=2)
        d.line([P(0, -3), P(0, 3)], fill="red", width=2)
        im.save(args.plan)
        print(f"wrote {args.plan}")

    if args.report:
        lines = [
            "# Plan measures (model-derived, not a field survey)",
            "",
            f"- Road polygons: {args.roads}",
            f"- Junction area (components within {args.junction_radius:g} m): {report.get('junction_area_m2', 'n/a')} m²",
            f"- Building count: {report.get('building_count', 'n/a')}",
            "",
            "## Shortest kerb-to-kerb gaps (sidewalk component to sidewalk component)",
            "",
        ]
        for g in report["kerb_gaps_m"][:16]:
            lines.append(f"- sidewalk {g['a']} ↔ {g['b']}: {g['m']} m")
        if report["arm_widths_m"]:
            lines += ["", "## Carriageway width by arm (m)", ""]
            for name, widths in report["arm_widths_m"].items():
                bits = ", ".join(f"{d} m → {w}" for d, w in widths.items())
                lines.append(f"- {name}: {bits}")
        if report["islands"]:
            lines += ["", "## Islands", ""]
            for isl in report["islands"]:
                lines.append(f"- {isl['area_m2']} m² at ({isl['c'][0]}, {isl['c'][1]})")
        args.report.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"wrote {args.report}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
