#!/usr/bin/env python3
"""Parse CityGML 2.0 Building features near an origin into a local-metre JSON.

Reads lod0RoofEdge or lod0FootPrint, measuredHeight, storeys, and lod1/lod2
elevation ranges. Skips a Building feature nested inside a BuildingPart (so a
part is not also counted as a building). Buildings whose geometry lives only
on BuildingParts, with no lod0 ring of their own, are dropped and counted as
skipped_no_footprint.

This is a generalisation of the parser used on a Japan Project PLATEAU
CityGML 2.0 extract. CityGML 3.0 uses different namespaces and is not
handled here. Always record the CRS (srsName / EPSG code in the file name)
and the axis order before trusting coordinates.

Example:
  python3 parse_citygml_buildings.py extract/udx/bldg/*.gml \
      --origin 35.65951,139.70048 --axis lat-lon-h --radius 260 \
      -o buildings_near.json
"""
from __future__ import annotations

import argparse
import glob
import json
import math
import sys
from pathlib import Path

from lxml import etree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from local_frame import parse_origin, pair_from_axis, to_xy

NS = {
    "gml": "http://www.opengis.net/gml",
    "bldg": "http://www.opengis.net/citygml/building/2.0",
    "gen": "http://www.opengis.net/citygml/generics/2.0",
}
BLDG = "{http://www.opengis.net/citygml/building/2.0}Building"


def _txt(el, path):
    found = el.xpath(path, namespaces=NS)
    return found[0].text if found else None


def _poslist_latlon(text, axis):
    vals = list(map(float, text.split()))
    pts = []
    for i in range(0, len(vals), 3):
        lat, lon = pair_from_axis(vals[i], vals[i + 1], axis)
        pts.append((lat, lon, vals[i + 2] if i + 2 < len(vals) else 0.0))
    return pts


def _zs_from(el, tagname):
    zz = []
    for pl in el.iterfind(f".//bldg:{tagname}//gml:posList", NS):
        if pl.text:
            v = pl.text.split()
            zz.extend(float(v[i]) for i in range(2, len(v), 3))
    return zz


def parse_file(path: str, lat0: float, lon0: float, axis: str, radius: float) -> tuple[list[dict], dict]:
    out = []
    stats = {"skipped_nested": 0, "skipped_no_footprint": 0, "skipped_outside_radius": 0}
    for ev, el in etree.iterparse(path, events=("end",), tag=BLDG):
        parent = el.getparent()
        if parent is not None and (
            str(parent.tag).endswith("BuildingPart") or str(parent.tag).endswith("consistsOfBuildingPart")
        ):
            stats["skipped_nested"] += 1
            el.clear()
            continue
        re_ = el.find("bldg:lod0RoofEdge", NS)
        if re_ is None:
            re_ = el.find("bldg:lod0FootPrint", NS)
        fp = None
        if re_ is not None:
            pl = re_.find(".//gml:posList", NS)
            if pl is not None and pl.text:
                fp = [(lat, lon) for lat, lon, _h in _poslist_latlon(pl.text, axis)]
        if not fp:
            stats["skipped_no_footprint"] += 1
            el.clear()
            continue
        pts = [to_xy(lat, lon, lat0, lon0) for lat, lon in fp]
        cx = sum(p[0] for p in pts) / len(pts)
        cy = sum(p[1] for p in pts) / len(pts)
        if math.hypot(cx, cy) > radius:
            stats["skipped_outside_radius"] += 1
            el.clear()
            continue
        area = 0.5 * abs(sum(pts[i][0] * pts[i - 1][1] - pts[i - 1][0] * pts[i][1] for i in range(len(pts))))
        z1 = _zs_from(el, "lod1Solid")
        z2 = _zs_from(el, "lod2MultiSurface") + _zs_from(el, "lod2Solid")
        for node in el.iterfind(".//bldg:boundedBy//gml:posList", NS):
            if node.text:
                v = node.text.split()
                z2.extend(float(v[i]) for i in range(2, len(v), 3))
        gen = {
            a.get("name"): a.findtext("{http://www.opengis.net/citygml/generics/2.0}value")
            for a in el.iterfind("{http://www.opengis.net/citygml/generics/2.0}stringAttribute")
        }
        uro = {}
        for e2 in el.iter():
            if isinstance(e2.tag, str) and "uro" in e2.tag and len(e2) == 0 and e2.text and e2.text.strip():
                uro.setdefault(e2.tag.split("}")[1], e2.text.strip())
        out.append(
            dict(
                file=Path(path).name,
                id=el.get("{http://www.opengis.net/gml}id"),
                name=_txt(el, "gml:name"),
                measuredHeight=_txt(el, "bldg:measuredHeight"),
                storeysAbove=_txt(el, "bldg:storeysAboveGround"),
                storeysBelow=_txt(el, "bldg:storeysBelowGround"),
                usage=_txt(el, "bldg:usage"),
                address=" ".join(t for t in el.xpath('.//*[local-name()="LocalityName"]/text()')) or None,
                cx=round(cx, 1),
                cy=round(cy, 1),
                dist=round(math.hypot(cx, cy), 1),
                area_fp=round(area, 1),
                lod1_zmin=min(z1) if z1 else None,
                lod1_zmax=max(z1) if z1 else None,
                lod2=bool(z2),
                lod2_zmin=min(z2) if z2 else None,
                lod2_zmax=max(z2) if z2 else None,
                footprint=[(round(lat, 8), round(lon, 8)) for lat, lon in fp],
                gen=gen,
                uro=uro,
            )
        )
        el.clear()
        while el.getprevious() is not None:
            del el.getparent()[0]
    return out, stats


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("gml", nargs="+", help="CityGML building files or globs")
    p.add_argument("--origin", required=True, help="lat,lon of the local origin")
    p.add_argument("--axis", default="lat-lon-h", choices=("lat-lon-h", "lon-lat-h"))
    p.add_argument("--radius", type=float, default=260, help="keep buildings whose footprint centroid is within this many metres")
    p.add_argument("-o", "--output", default="buildings_near.json")
    args = p.parse_args(argv)
    lat0, lon0 = parse_origin(args.origin)
    files = []
    for pattern in args.gml:
        matched = sorted(glob.glob(pattern)) or ([pattern] if Path(pattern).is_file() else [])
        files.extend(matched)
    if not files:
        p.error("no GML files matched")
    out = []
    totals = {"skipped_nested": 0, "skipped_no_footprint": 0, "skipped_outside_radius": 0}
    for f in files:
        part, stats = parse_file(f, lat0, lon0, args.axis, args.radius)
        out.extend(part)
        for k in totals:
            totals[k] += stats[k]
    Path(args.output).write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    print(f"{len(out)} buildings -> {args.output}")
    print("skipped_nested", totals["skipped_nested"],
          "skipped_no_footprint", totals["skipped_no_footprint"],
          "skipped_outside_radius", totals["skipped_outside_radius"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
