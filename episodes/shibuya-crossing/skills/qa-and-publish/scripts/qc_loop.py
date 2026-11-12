#!/usr/bin/env python3
"""QC for a finished portrait film: frame count, freezes, loop seam, blink heatmap.

The blink section (the sign-flip heatmap on near-still frames, the constants
2.5, 18, 0.05 and 0.1, and the red overlay) is adapted from blink_map.py in
simcraft (https://github.com/dotslashsimran/simcraft), MIT License,
Copyright (c) 2026 Simran Sachdeva. See
skills/visual-and-render/perspective-illusion/LICENSE. This script adds
freeze and loop-seam checks and uses a portrait analysis size.

  python3 qc_loop.py film.mp4 blink.png [fps]
  # uses $FFMPEG if set, otherwise ffmpeg
"""
from __future__ import annotations

import subprocess
import sys

import numpy as np
from PIL import Image


def main(argv=None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if len(argv) < 2:
        print("usage: python3 qc_loop.py <video.mp4> <blink.png> [fps]", file=sys.stderr)
        return 2
    vid, out = argv[0], argv[1]
    fps = float(argv[2]) if len(argv) > 2 else 30.0
    W, H = 360, 640
    ff = __import__("os").environ.get("FFMPEG") or "ffmpeg"
    proc = subprocess.run(
        [ff, "-loglevel", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"],
        capture_output=True,
    )
    if proc.returncode != 0 or not proc.stdout:
        err = (proc.stderr or b"").decode("utf-8", "replace").strip() or "empty decode"
        print(f"ffmpeg failed to decode {vid}: {err}", file=sys.stderr)
        return 1
    raw = proc.stdout
    n = len(raw) // (W * H)
    if n < 3 or len(raw) != n * W * H:
        print(f"could not reshape decoded frames from {vid} (got {len(raw)} bytes at {W}x{H})", file=sys.stderr)
        return 1
    f = np.frombuffer(raw, np.uint8).reshape(n, H, W).astype(np.float32)
    glob = np.abs(f[1:] - f[:-1]).mean(axis=(1, 2))
    print("frames:", len(f), " duration:", round(len(f) / fps, 3), "s")
    print(
        "frozen pairs (mean diff < 0.02):",
        int((glob < 0.02).sum()),
        " min/median/max frame diff:",
        round(float(glob.min()), 3),
        round(float(np.median(glob)), 3),
        round(float(glob.max()), 2),
    )
    seam = float(np.abs(f[0] - f[-1]).mean())
    print(
        "loop seam: |last - first| =",
        round(seam, 3),
        " vs neighbours at start:",
        round(float(glob[0]), 3),
        " at end:",
        round(float(glob[-1]), 3),
    )
    a = f[2:] - f[1:-1]
    b = f[1:-1] - f[:-2]
    flk = np.minimum(np.abs(a), np.abs(b)) * (np.sign(a) != np.sign(b))
    still = glob[1:] < 2.5
    heat = (flk[still] > 18).mean(0) if still.any() else np.zeros((H, W))
    print("still frames:", int(still.sum()), " pixels blinking >5% of still frames:", int((heat > 0.05).sum()), "of", W * H)
    per = (flk > 18).mean((1, 2)) * 100
    order = np.argsort(-(per * still))
    for i in order[:6]:
        if not still[i]:
            continue
        print(f"  t={(i + 1) / fps:.2f}s blink%={per[i]:.2f}")
    base = f[int(np.argmax(still)) + 1] if still.any() else f[0]
    rgb = np.stack([base] * 3, -1) * 0.6
    hm = np.clip(heat / 0.1, 0, 1)
    rgb[..., 0] = np.maximum(rgb[..., 0], hm * 255)
    rgb[..., 1] *= 1 - hm * 0.7
    Image.fromarray(rgb.astype(np.uint8)).save(out)
    print("wrote", out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
