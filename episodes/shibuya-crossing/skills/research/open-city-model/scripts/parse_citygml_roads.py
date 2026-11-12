#!/usr/bin/env python3
"""Parse CityGML 2.0 transportation (and optional city furniture) near an origin.

Writes one JSON of lod3 TrafficArea / AuxiliaryTrafficArea polygons in a local
metre frame, plus a furniture JSON if --furniture GML files are given.

Function codes are looked up in CityGML codelist XML files when --codelists
points at that folder (the worked example used TrafficArea_function,
AuxiliaryTrafficArea_function, CityFurniture_function).

Example:
  python3 parse_citygml_roads.py extract/udx/tran/*.gml \
      --origin 35.65951,139.70048 --axis lat-lon-h --radius 90 \
      --codelists extract/codelists -o tran_lod3_near.json \
      --furniture extract/udx/frn/*.gml --furniture-output furniture_near.json
"""
from __future__ import annotations

import argparse
import glob
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

from lxml import etree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from local_frame import parse_origin, pair_from_axis, to_xy

G = "{http://www.opengis.net/gml}"
T = "{http://www.opengis.net/citygml/transportation/2.0}"
F = "{http://www.opengis.net/citygml/cityfurniture/2.0}"


def _codes(folder: Path, name: str) -> dict[str, str]:
    path = folder / f"{name}.xml"
    if not path.is_file():
        return {}
    text = path.read_text(encoding="utf-8")
    return {b: a for a, b in re.findall(r"<gml:description>([^<]*)</gml:description>\s*<gml:name>([^<]*)</gml:name>", text)}


def _xyh(vals, axis, lat0, lon0):
    out = []
    for i in range(0, len(vals), 3):
        lat, lon = pair_from_axis(vals[i], vals[i + 1], axis)
        x, y = to_xy(lat, lon, lat0, lon0)
        h = vals[i + 2] if i + 2 < len(vals) else 0.0
        out.append((x, y, h))
    return out


def _polys(el, lod, axis, lat0, lon0):
    out = []
    for ms in el.iter(T + lod + "MultiSurface"):
        for pl in ms.iter(G + "posList"):
            if pl.text:
                v = list(map(float, pl.text.split()))
                out.append(_xyh(v, axis, lat0, lon0))
    return out


def _area(p):
    return 0.5 * abs(sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p))))


def _expand(patterns):
    files = []
    for pattern in patterns:
        matched = sorted(glob.glob(pattern)) or ([pattern] if Path(pattern).is_file() else [])
        files.extend(matched)
    return files


def parse_roads(files, lat0, lon0, axis, radius, lod, ta, au):
    res = []
    for f in files:
        for ev, el in etree.iterparse(f, events=("end",), tag=(T + "TrafficArea", T + "AuxiliaryTrafficArea")):
            fn = el.findtext(T + "function")
            kind = "TA" if el.tag.endswith("}TrafficArea") else "AUX"
            ps = _polys(el, lod, axis, lat0, lon0)
            keep = [p for p in ps if min(math.hypot(x, y) for x, y, z in p) < radius]
            for p in keep:
                res.append(
                    dict(
                        file=Path(f).name,
                        kind=kind,
                        code=fn,
                        label=(ta if kind == "TA" else au).get(fn, fn),
                        area=round(_area(p), 1),
                        z=round(sum(q[2] for q in p) / len(p), 2),
                        pts=[(round(x, 2), round(y, 2), round(z, 2)) for x, y, z in p],
                    )
                )
            el.clear()
    return res


def parse_furniture(files, lat0, lon0, axis, radius, cf):
    fr = []
    for f in files:
        for ev, el in etree.iterparse(f, events=("end",), tag=F + "CityFurniture"):
            fn = el.findtext(F + "function")
            pts = []
            for pl in el.iter(G + "posList"):
                if pl.text:
                    pts.extend(_xyh(list(map(float, pl.text.split())), axis, lat0, lon0))
            for node in el.iter(G + "pos"):
                if node.text:
                    v = list(map(float, node.text.split()))
                    pts.extend(_xyh(v + [0] * (3 - len(v)), axis, lat0, lon0))
            if pts:
                cx = sum(p[0] for p in pts) / len(pts)
                cy = sum(p[1] for p in pts) / len(pts)
                if math.hypot(cx, cy) < radius:
                    zs = [p[2] for p in pts]
                    fr.append(
                        dict(
                            code=fn,
                            label=cf.get(fn, fn),
                            x=round(cx, 1),
                            y=round(cy, 1),
                            zmin=round(min(zs), 2),
                            zmax=round(max(zs), 2),
                            h=round(max(zs) - min(zs), 2),
                            id=el.get(G + "id"),
                        )
                    )
            el.clear()
    return fr


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("gml", nargs="+", help="CityGML transportation files or globs")
    p.add_argument("--origin", required=True, help="lat,lon of the local origin")
    p.add_argument("--axis", default="lat-lon-h", choices=("lat-lon-h", "lon-lat-h"))
    p.add_argument("--radius", type=float, default=90)
    p.add_argument("--lod", default="lod3", help="MultiSurface prefix, default lod3")
    p.add_argument("--codelists", type=Path, default=None)
    p.add_argument("-o", "--output", default="tran_lod3_near.json")
    p.add_argument("--furniture", nargs="*", default=[])
    p.add_argument("--furniture-output", default="furniture_near.json")
    args = p.parse_args(argv)
    lat0, lon0 = parse_origin(args.origin)
    ta = au = cf = {}
    if args.codelists:
        ta = _codes(args.codelists, "TrafficArea_function")
        au = _codes(args.codelists, "AuxiliaryTrafficArea_function")
        cf = _codes(args.codelists, "CityFurniture_function")
    files = _expand(args.gml)
    if not files:
        p.error("no transportation GML files matched")
    res = parse_roads(files, lat0, lon0, args.axis, args.radius, args.lod, ta, au)
    Path(args.output).write_text(json.dumps(res, ensure_ascii=False), encoding="utf-8")
    counts = Counter(r["label"] for r in res)
    areas = Counter()
    for r in res:
        areas[r["label"]] += r["area"]
    print(f"{len(res)} road polygons -> {args.output}")
    for k, n in counts.most_common():
        print(f"  {k}: {n}  area {round(areas[k])} m2")
    if args.furniture:
        fr = parse_furniture(_expand(args.furniture), lat0, lon0, args.axis, args.radius, cf)
        Path(args.furniture_output).write_text(json.dumps(fr, ensure_ascii=False), encoding="utf-8")
        print(f"{len(fr)} furniture objects -> {args.furniture_output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
