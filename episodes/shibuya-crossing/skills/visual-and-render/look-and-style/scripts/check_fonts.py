#!/usr/bin/env python3
"""Check that the five font families this film uses are installed.

  python3 check_fonts.py            # exit 0 if all five are found, 1 if any is missing
  python3 check_fonts.py --family "Inter" --family "Anton"   # check others instead

Families (all SIL Open Font Licence): Inter, Anton, Dela Gothic One,
Noto Sans CJK JP, Noto Sans CJK TC. The renderer (Chromium) finds fonts through
fontconfig on Linux, so `fc-list` is the source of truth there. On macOS, `fc-list`
is used if it is installed (Homebrew fontconfig); otherwise the script asks
`system_profiler SPFontsDataType`. Exit 2 means neither tool was available.

No third-party packages are needed.
"""
from __future__ import annotations

import argparse
import platform
import shutil
import subprocess
import sys

FAMILIES = ["Inter", "Anton", "Dela Gothic One", "Noto Sans CJK JP", "Noto Sans CJK TC"]


def families_fc_list() -> set[str]:
    out = subprocess.run(["fc-list", ":", "family"], capture_output=True, text=True, check=True).stdout
    names = set()
    for line in out.splitlines():
        # One line per face; localised names are comma-separated.
        for name in line.split(","):
            name = name.strip().replace("\\-", "-")
            if name:
                names.add(name)
    return names


def families_macos() -> set[str]:
    out = subprocess.run(["system_profiler", "SPFontsDataType"], capture_output=True, text=True, check=True).stdout
    names = set()
    for line in out.splitlines():
        line = line.strip()
        if line.startswith("Family:"):
            names.add(line.split(":", 1)[1].strip())
    return names


def installed_families() -> tuple[set[str] | None, str]:
    if shutil.which("fc-list"):
        return families_fc_list(), "fc-list"
    if platform.system() == "Darwin" and shutil.which("system_profiler"):
        return families_macos(), "system_profiler"
    return None, ""


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--family", action="append", help="family to check (repeatable); default: this film's five")
    args = p.parse_args(argv)
    wanted = args.family or FAMILIES
    have, how = installed_families()
    if have is None:
        print("Cannot list fonts: install fontconfig (fc-list), or run on macOS with system_profiler.", file=sys.stderr)
        return 2
    have_cf = {h.casefold() for h in have}
    missing = [f for f in wanted if f.casefold() not in have_cf]
    for f in wanted:
        print(f"{'ok     ' if f not in missing else 'MISSING'}  {f}")
    print(f"(checked with {how})")
    if missing:
        print(f"{len(missing)} of {len(wanted)} missing: {', '.join(missing)}. "
              "Install steps: look-and-style SKILL.md, 'Install and check the fonts'.", file=sys.stderr)
        return 1
    print(f"All {len(wanted)} families found.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
