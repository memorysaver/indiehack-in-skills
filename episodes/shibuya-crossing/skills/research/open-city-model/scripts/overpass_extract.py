#!/usr/bin/env python3
"""Fetch an OpenStreetMap Overpass extract around an origin (ODbL — credit contributors).

The query matches the one used on the Shibuya film: highways, buildings, traffic
signals, and amenity/tourism/historic/memorial nodes in a radius.

  python3 overpass_extract.py --origin 35.65950,139.70050 --radius 90 --dry-run
  python3 overpass_extract.py --origin 35.65950,139.70050 --radius 90 -o overpass.json

Public Overpass servers are shared and often busy. This script:

- tries a list of public mirrors in order (see MIRRORS below). --endpoint URL is
  tried first, then the rest of the list; add --only-endpoint to use just that URL;
- sends a User-Agent that names this skill pack, as the Overpass operators ask;
- retries each mirror with exponential backoff on TLS/SSL EOF, timeouts,
  connection errors, HTTP 429 and 5xx, and Overpass "runtime error" remarks,
  honouring Retry-After when the server sends it; then moves to the next mirror.

--dry-run prints the query and exits without touching the network.

If every mirror fails, the script exits with status 2. That does not block the
first stills of this film: prep_scene.py builds scene_data.json from the PLATEAU
JSON plus references/tags.example.json. OSM is still required before you publish
(name check, crossing derivative, ODbL credit). See the open-city-model skill.
"""
from __future__ import annotations

import argparse
import email.utils
import json
import random
import sys
import time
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

# Well-known public Overpass API instances, in the order tried.
# Listed on https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances
# Each has its own usage policy; keep requests small and do not loop on them.
MIRRORS = [
    "https://overpass-api.de/api/interpreter",  # FOSSGIS main instance
    "https://overpass.kumi.systems/api/interpreter",  # Kumi Systems
    "https://overpass.private.coffee/api/interpreter",  # Private.coffee
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",  # VK Maps
]

USER_AGENT = (
    "indiehack-in-skills/open-city-model "
    "(https://github.com/memorysaver/indiehack-in-skills; https://indiehack.in)"
)

RETRY_STATUS = {429, 500, 502, 503, 504}
MAX_RETRY_AFTER = 300.0  # seconds; a longer wait means "try another mirror"


def endpoint_order(first: str | None, only: bool) -> list[str]:
    if only:
        if not first:
            raise SystemExit("--only-endpoint needs --endpoint URL")
        return [first]
    order = [first] if first else []
    return order + [m for m in MIRRORS if m != first]


def retry_after_seconds(value: str | None) -> float | None:
    """Parse a Retry-After header: delta-seconds or an HTTP date."""
    if not value:
        return None
    value = value.strip()
    try:
        return max(0.0, float(value))
    except ValueError:
        pass
    try:
        when = email.utils.parsedate_to_datetime(value)
    except (TypeError, ValueError):
        return None
    if when is None:
        return None
    return max(0.0, when.timestamp() - time.time())


def backoff_seconds(attempt: int, base: float) -> float:
    """Exponential backoff with jitter: base, 2·base, 4·base… capped at 60 s."""
    return min(60.0, base * (2 ** attempt)) * (0.75 + 0.5 * random.random())


class Transient(Exception):
    """A failure worth retrying (busy server, network trouble)."""

    def __init__(self, msg: str, wait: float | None = None):
        super().__init__(msg)
        self.wait = wait


def fetch_once(session, url: str, query: str, timeout: float) -> dict:
    import requests

    try:
        r = session.post(url, data={"data": query}, timeout=(20, timeout))
    except (requests.exceptions.SSLError, requests.exceptions.Timeout, requests.exceptions.ConnectionError,
            requests.exceptions.ChunkedEncodingError) as e:
        raise Transient(f"{type(e).__name__}: {e}") from e
    if r.status_code in RETRY_STATUS:
        raise Transient(f"HTTP {r.status_code}", retry_after_seconds(r.headers.get("Retry-After")))
    if r.status_code != 200:
        # 400 = the query itself is wrong; another mirror will not help.
        raise SystemExit(f"{url}: HTTP {r.status_code}\n{r.text[:800]}")
    try:
        data = r.json()
    except ValueError as e:
        # Busy servers sometimes answer 200 with an HTML error page.
        raise Transient(f"not JSON ({r.headers.get('Content-Type', '?')}): {r.text[:200]!r}") from e
    remark = str(data.get("remark") or "")
    if "runtime error" in remark.lower() or "timed out" in remark.lower():
        raise Transient(f"Overpass remark: {remark[:200]}")
    if not isinstance(data.get("elements"), list):
        raise Transient("JSON without an 'elements' list")
    return data


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--origin", required=True, help="lat,lon")
    p.add_argument("--radius", type=float, default=90, help="metres for ways and signals")
    p.add_argument("--poi-radius", type=float, default=120, help="metres for amenity and similar nodes")
    p.add_argument("--endpoint", default=None,
                   help=f"Overpass interpreter URL to try first (default: {MIRRORS[0]}, then the other mirrors)")
    p.add_argument("--only-endpoint", action="store_true",
                   help="use only --endpoint; do not fall through to the mirror list")
    p.add_argument("--retries", type=int, default=3, help="attempts per endpoint before moving on (default 3)")
    p.add_argument("--backoff", type=float, default=5.0, help="first backoff in seconds; doubles each retry (default 5)")
    p.add_argument("--timeout", type=float, default=180, help="read timeout per request in seconds (default 180)")
    p.add_argument("--dry-run", action="store_true", help="print the query and exit; no network")
    p.add_argument("-o", "--output", type=Path, default=Path("overpass.json"))
    args = p.parse_args(argv)
    lat, lon = parse_origin(args.origin)
    q = QUERY.format(radius=int(args.radius), poi=int(args.poi_radius), lat=lat, lon=lon)
    order = endpoint_order(args.endpoint, args.only_endpoint)
    if args.dry_run:
        print(q)
        print("# endpoints, in order: " + ", ".join(order), file=sys.stderr)
        return 0
    try:
        import requests
    except ImportError:
        raise SystemExit("overpass_extract.py needs requests (see requirements.txt)")

    session = requests.Session()
    session.headers.update({"User-Agent": USER_AGENT, "Accept": "application/json"})
    tries = max(1, args.retries)
    for url in order:
        for attempt in range(tries):
            print(f"[{url}] attempt {attempt + 1}/{tries}", file=sys.stderr)
            try:
                data = fetch_once(session, url, q, args.timeout)
            except Transient as e:
                print(f"  transient failure: {e}", file=sys.stderr)
                if attempt + 1 >= tries:
                    break
                wait = e.wait if e.wait is not None else backoff_seconds(attempt, args.backoff)
                if wait > MAX_RETRY_AFTER:
                    print(f"  server asks to wait {wait:.0f} s; trying the next mirror", file=sys.stderr)
                    break
                print(f"  waiting {wait:.1f} s", file=sys.stderr)
                time.sleep(wait)
                continue
            tmp = args.output.with_name(args.output.name + ".part")
            tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            tmp.replace(args.output)
            print(f"{len(data['elements'])} elements -> {args.output} (from {url})")
            print("Licence: OpenStreetMap, ODbL. Credit © OpenStreetMap contributors "
                  "(https://www.openstreetmap.org/copyright).")
            return 0
        print(f"  giving up on {url}", file=sys.stderr)

    print(
        "All Overpass endpoints failed. Try again later or pass --endpoint with another public instance.\n"
        "This does not block first stills: run prep_scene.py with references/tags.example.json "
        "(see the open-city-model skill, 'If Overpass is down'). OSM is still required before publishing.",
        file=sys.stderr,
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
