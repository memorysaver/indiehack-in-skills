#!/usr/bin/env python3
"""Project an Overpass extract into the scene frame (ODbL).

Writes osm_scene.json with:

- cross: footway=crossing ways as polylines in scene metres
- signals: traffic_signals nodes as [x, z]
- poi: named or tagged nodes as [[x, z], name, tags]

This is a conversion step only. The film then *hand-set* five walking
centre-lines (with photo-estimated widths) and ten signal-mast positions;
those estimated numbers live in references/crossing-estimates.md and must
be labelled as estimated, not as surveyed measurements. A published copy
of this JSON is a derivative database under ODbL: keep it under ODbL and
credit © OpenStreetMap contributors (https://www.openstreetmap.org/copyright).

Example:
  python3 osm_to_scene.py overpass.json --origin 35.65951,139.70048 --bearing 322 \
      -o osm_scene.json --plan stills/plan_zoom.png --scene scene_data.json
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from local_frame import parse_origin, to_xy
from prep_scene import _sc


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("overpass", type=Path, help="Overpass JSON")
    p.add_argument("--origin", required=True, help="lat,lon of the scene origin")
    p.add_argument("--bearing", type=float, required=True, help="compass degrees; -z looks this way")
    p.add_argument("-o", "--output", type=Path, default=Path("osm_scene.json"))
    p.add_argument("--scene", type=Path, default=None, help="optional scene_data.json, drawn under the plan")
    p.add_argument("--plan", type=Path, default=None, help="optional plan PNG in the scene frame")
    args = p.parse_args(argv)

    lat0, lon0 = parse_origin(args.origin)
    sb, cb = math.sin(math.radians(args.bearing)), math.cos(math.radians(args.bearing))

    def sc(lat, lon):
        e, n = to_xy(lat, lon, lat0, lon0)
        return _sc(e, n, sb, cb)

    osm = json.loads(args.overpass.read_text(encoding="utf-8"))
    out = {"cross": [], "signals": [], "poi": [], "licence": "OpenStreetMap, ODbL. © OpenStreetMap contributors. https://www.openstreetmap.org/copyright"}
    for el in osm.get("elements", []):
        t = el.get("tags") or {}
        if el.get("type") == "way" and t.get("highway") == "footway" and t.get("footway") == "crossing" and el.get("geometry"):
            pts = [sc(g["lat"], g["lon"]) for g in el["geometry"]]
            out["cross"].append({"id": el["id"], "pts": pts})
        elif el.get("type") == "node" and "lat" in el:
            pt = sc(el["lat"], el["lon"])
            if t.get("highway") == "traffic_signals":
                out["signals"].append(list(pt))
            elif t:
                nm = t.get("name") or t.get("amenity") or t.get("tourism") or t.get("historic") or ""
                keep = {k: v for k, v in t.items() if k in ("amenity", "tourism", "historic", "railway", "highway", "name")}
                out["poi"].append([list(pt), nm, keep])

    args.output.write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    print(f"cross {len(out['cross'])}  signals {len(out['signals'])}  poi {len(out['poi'])} -> {args.output}")
    print("Licence: derived from OpenStreetMap, ODbL. Credit © OpenStreetMap contributors <https://www.openstreetmap.org/copyright>.")

    if args.plan:
        from PIL import Image, ImageDraw

        S, W = 11, 1500
        im = Image.new("RGB", (W, W), "white")
        d = ImageDraw.Draw(im)
        P = lambda x, z: (W / 2 + x * S, W / 2 + (z + 5) * S)
        if args.scene and args.scene.is_file():
            d0 = json.loads(args.scene.read_text(encoding="utf-8"))
            for w in d0.get("road", []):
                d.polygon([P(*p) for p in w["o"]], fill="#d4d4d4")
            for w in d0.get("walk", []):
                d.polygon([P(*p) for p in w["o"]], fill="#a8dca8")
                for h in w.get("h") or []:
                    d.polygon([P(*p) for p in h], fill="#d4d4d4")
            for w in d0.get("island", []):
                d.polygon([P(*p) for p in w["o"]], fill="#9090ff")
            for b in d0.get("buildings", []):
                d.polygon([P(*p) for p in b["fp"]], outline="black", fill="#ffe2b8" if b.get("tag") else "#f4f4f4")
                d.text(P(*b["c"]), f'{b.get("tag") or b.get("id","")[:4]} {b.get("h",0):.0f}', fill="black")
        for c in out["cross"]:
            if len(c["pts"]) >= 2:
                d.line([P(*p) for p in c["pts"]], fill="red", width=3)
        for s in out["signals"]:
            d.ellipse([P(s[0] - 0.6, s[1] - 0.6), P(s[0] + 0.6, s[1] + 0.6)], fill="red")
        im.save(args.plan)
        print("wrote", args.plan)
    return 0


if __name__ == "__main__":
    sys.exit(main())
