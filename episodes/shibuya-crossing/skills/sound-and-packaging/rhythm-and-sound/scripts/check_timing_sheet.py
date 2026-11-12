#!/usr/bin/env python3
# Copyright (c) 2026 indiehack in
# SPDX-License-Identifier: MIT
"""Refuse to go on until the rhythm-and-sound interview is written down.

Run it right before synth_score.py:

  python3 check_timing_sheet.py "$PROJ/out/TIMING.md" && python3 synth_score.py ...

Exits 0 only if the timing sheet exists and its "Score decisions" block has
"Asked on" and "Answered by" filled and an answer in every question row.
"Use defaults" is a valid answer; a blank is not.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path


def problems(text: str) -> list[str]:
    if "## Score decisions" not in text:
        return ['no "## Score decisions" block']
    block = text.split("## Score decisions", 1)[1].split("\n## ", 1)[0]
    out = []
    if "____" in block:
        out.append('"Asked on" / "Answered by" still blank')
    rows = [r.split("|") for r in block.splitlines() if re.match(r"\|\s*\d+\s*\|", r)]
    if len(rows) < 8:
        out.append(f"expected at least 8 question rows, found {len(rows)}")
    for r in rows:
        if len(r) < 5 or not r[3].strip():
            out.append(f"question {r[1].strip()} has no answer")
    return out


def main(argv=None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if len(argv) != 1:
        print("usage: python3 check_timing_sheet.py <path/to/TIMING.md>", file=sys.stderr)
        return 2
    path = Path(argv[0])
    if not path.is_file():
        print(f"STOP: no timing sheet at {path}. Run the rhythm-and-sound interview (Step 0) and record it there first.", file=sys.stderr)
        return 1
    found = problems(path.read_text(encoding="utf-8"))
    if found:
        print(f"STOP: Score decisions in {path} are not filled in:", file=sys.stderr)
        for p in found:
            print("  - " + p, file=sys.stderr)
        print("Ask the rhythm-and-sound interview (Step 0) and write the answers first. In a headless run, stop here.", file=sys.stderr)
        return 1
    print(f"ok: score decisions recorded in {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
