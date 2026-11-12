#!/usr/bin/env python3
"""Fetch an OpenStreetMap Overpass extract around an origin (ODbL — credit contributors).

The query matches the one used on the Shibuya film: highways, buildings, traffic
signals, and amenity/tourism/historic/memorial nodes in a radius.

  python3 overpass_extract.py --origin 35.65950,139.70050 --radius 90 --dry-run
  python3 overpass_extract.py --origin 35.65950,139.70050 --radius 90 -o overpass.json
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from local_frame import parse_origin

QUERY = """[out:json];
(
  way(around:{radius},{lat},{lon})["highway"];
  way(around:{radius},{lat},{lon})["building"];
  node(around:{radius},{lat},{lon})["highway"="traffic_signals"];
  node(around:{poi},{lat},{lon})["amenity"];
  node(around:{poi},{lat},{lon})["tourism"];
  node(around:{poi},{lat},{lon})["historic"];
  node(around:{poi},{lat},{lon})["memorial"];
);
out body geom;
"""


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--origin", required=True, help="lat,lon")
    p.add_argument("--radius", type=float, default=90, help="metres for ways and signals")
    p.add_argument("--poi-radius", type=float, default=120, help="metres for amenity and similar nodes")
    p.add_argument("--endpoint", default="https://overpass-api.de/api/interpreter")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("-o", "--output", type=Path, default=Path("overpass.json"))
    args = p.parse_args(argv)
    lat, lon = parse_origin(args.origin)
    q = QUERY.format(radius=int(args.radius), poi=int(args.poi_radius), lat=lat, lon=lon)
    if args.dry_run:
        print(q)
        return 0
    try:
        import requests
    except ImportError:
        raise SystemExit("overpass_extract.py needs requests (see requirements.txt)")
    r = requests.post(args.endpoint, data={"data": q}, timeout=120)
    r.raise_for_status()
    args.output.write_text(r.text, encoding="utf-8")
    data = r.json()
    print(f"{len(data.get('elements', []))} elements -> {args.output}")
    print("Licence: OpenStreetMap, ODbL. Credit © OpenStreetMap contributors.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
