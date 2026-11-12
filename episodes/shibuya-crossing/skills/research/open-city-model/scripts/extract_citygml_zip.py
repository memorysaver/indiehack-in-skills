#!/usr/bin/env python3
"""List or extract selected entries from a local or remote CityGML zip.

The Shibuya film did not download the 650 MB PLATEAU zip whole. It listed
entries, then pulled four meshes (bldg + tran, plus some frn/ubld) with
HTTP Range requests via the remotezip library.

Examples:
  python3 extract_citygml_zip.py --list https://example.example/citygml.zip
  # Copy the CityGML zip URL from the CKAN resource, then pull only the
  # CityGML files and codelists (not the appearance texture folders):
  python3 extract_citygml_zip.py https://example.example/citygml.zip \
      --glob 'udx/bldg/533935[89][56]_bldg_6697_op.gml' \
      --glob 'udx/tran/533935[89][56]_tran_6697_op.gml' \
      --glob 'codelists/*' --dest extract/
"""
from __future__ import annotations

import argparse
import fnmatch
import sys
from pathlib import Path
from zipfile import ZipFile


def _open(src: str):
    path = Path(src)
    if path.is_file():
        return ZipFile(path)
    try:
        from remotezip import RemoteZip
    except ImportError:
        raise SystemExit("remote zip URLs need the remotezip package (see requirements.txt)")
    return RemoteZip(src)


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("src", help="local zip path or https URL")
    p.add_argument("--list", action="store_true", help="print entry names and sizes, then exit")
    p.add_argument("--glob", action="append", default=[], help="extract entries matching this pattern (repeatable)")
    p.add_argument("--dest", type=Path, default=Path("extract"))
    p.add_argument("--namelist", type=Path, default=None, help="optional file to write the full entry list")
    args = p.parse_args(argv)
    z = _open(args.src)
    names = z.infolist()
    if args.namelist:
        args.namelist.write_text("\n".join(f"{i.file_size}\t{i.filename}" for i in names) + "\n", encoding="utf-8")
    if args.list or not args.glob:
        for i in names:
            print(f"{i.file_size:12d}  {i.filename}")
        if not args.glob:
            return 0
    dest_root = args.dest.resolve()
    dest_root.mkdir(parents=True, exist_ok=True)
    n = 0
    for i in names:
        if not any(fnmatch.fnmatch(i.filename, g) for g in args.glob):
            continue
        dest = (args.dest / i.filename).resolve()
        try:
            dest.relative_to(dest_root)
        except ValueError:
            raise SystemExit(f"refusing zip entry that escapes dest: {i.filename}")
        dest.parent.mkdir(parents=True, exist_ok=True)
        if i.is_dir() or i.filename.endswith("/"):
            dest.mkdir(parents=True, exist_ok=True)
            continue
        with z.open(i) as src, open(dest, "wb") as out:
            while True:
                chunk = src.read(1024 * 1024)
                if not chunk:
                    break
                out.write(chunk)
        n += 1
        print("extracted", i.filename, i.file_size)
    print(f"{n} files -> {args.dest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
