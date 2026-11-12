#!/usr/bin/env python3
"""Local metre frame around a lat/lon origin (equirectangular).

This is the approximation used to measure a few hundred metres of a
place: x is east, y is north, in metres. Error is negligible inside
about 300 m; for a larger area, reproject with the dataset's official
projected CRS instead.

Axis order in many CityGML files (for example Japan EPSG:6697) is
latitude, longitude, height. Pass --axis lat-lon-h or lon-lat-h to
match the file's srsName, do not guess.

Examples:
  python3 local_frame.py --origin 35.65951,139.70048 --axis lat-lon-h 35.66000 139.70100
  python3 local_frame.py --origin 35.65951,139.70048 --reverse -- 12.3 -8.1
"""
from __future__ import annotations

import argparse
import math
import sys

R_EARTH = 6371008.8  # mean earth radius in metres (same constant as the worked example)


def parse_origin(text: str) -> tuple[float, float]:
    parts = [p.strip() for p in text.split(",")]
    if len(parts) != 2:
        raise ValueError("origin must be lat,lon")
    return float(parts[0]), float(parts[1])


def to_xy(lat: float, lon: float, lat0: float, lon0: float) -> tuple[float, float]:
    x = (lon - lon0) * math.cos(math.radians(lat0)) * math.pi / 180 * R_EARTH
    y = (lat - lat0) * math.pi / 180 * R_EARTH
    return x, y


def from_xy(x: float, y: float, lat0: float, lon0: float) -> tuple[float, float]:
    lat = y / (math.pi / 180 * R_EARTH) + lat0
    lon = x / (math.cos(math.radians(lat0)) * math.pi / 180 * R_EARTH) + lon0
    return lat, lon


def pair_from_axis(a: float, b: float, axis: str) -> tuple[float, float]:
    if axis == "lat-lon-h":
        return a, b
    if axis == "lon-lat-h":
        return b, a
    raise ValueError(f"unknown axis order: {axis}")


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--origin", required=True, help="lat,lon of the local origin")
    p.add_argument("--axis", default="lat-lon-h", choices=("lat-lon-h", "lon-lat-h"))
    p.add_argument("--reverse", action="store_true", help="convert local x y (east, north, m) back to lat lon")
    p.add_argument("coords", nargs="+", help="lat lon  or, with --reverse, x y")
    args = p.parse_args(argv)
    lat0, lon0 = parse_origin(args.origin)
    if len(args.coords) != 2:
        p.error("pass exactly two numbers")
    a, b = float(args.coords[0]), float(args.coords[1])
    if args.reverse:
        lat, lon = from_xy(a, b, lat0, lon0)
        print(f"{lat:.8f} {lon:.8f}")
    else:
        lat, lon = pair_from_axis(a, b, args.axis)
        x, y = to_xy(lat, lon, lat0, lon0)
        print(f"{x:.3f} {y:.3f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
