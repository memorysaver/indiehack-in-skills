#!/bin/bash
# Render the shared picture plate (no lettering) in 1-second chunks so an
# interrupted run resumes where it stopped.
# usage: bash render_chunks.sh <worker> <workers>     e.g. two shells: "0 2" and "1 2"
# Copy this script and render_portrait.mjs into the work directory (see the
# pipeline skill), or set WORK= to that directory and RENDERER= to the
# renderer path. Set FFMPEG, CHROME as needed. DUR is the film length in
# whole seconds; by default it is read from LOOP in ./show.js (36000 ms = 36 s
# on this film), falling back to 36. Set DUR only to override that.
#
# A trial segment instead of the whole film: START and END are film seconds
# (default START=0, END=DUR). Chunks are named by film second (c_17.mp4 is
# 17–18 s), so a segment rendered now is reused by the full plate later.
#   START=17 END=21 bash render_chunks.sh 0 1     # the 17.5 s venue card only
set -euo pipefail
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
cd "${WORK:-$PWD}"
if [ ! -f scene.html ]; then
  echo "run this from the work directory that contains scene.html (or set WORK=)" >&2
  exit 1
fi
LOOP_MS=$(sed -n 's/^export const LOOP *= *\([0-9][0-9]*\).*/\1/p' show.js | head -n 1)
if [ -z "${DUR:-}" ] && [ -n "$LOOP_MS" ]; then
  if [ $((LOOP_MS % 1000)) -ne 0 ]; then
    echo "LOOP in show.js is $LOOP_MS ms; chunks are whole seconds, so use a whole-second loop or set DUR" >&2
    exit 1
  fi
  DUR=$((LOOP_MS / 1000))
fi
W=${1:-0}; NW=${2:-1}; DUR=${DUR:-36}; START=${START:-0}; END=${END:-$DUR}
if ! [[ "$START" =~ ^[0-9]+$ && "$END" =~ ^[0-9]+$ ]] || [ "$START" -ge "$END" ] || [ "$END" -gt "$DUR" ]; then
  echo "START and END are whole seconds with 0 <= START < END <= DUR ($DUR); got START=$START END=$END" >&2
  exit 1
fi
RENDERER=${RENDERER:-$SCRIPT_DIR/render_portrait.mjs}
mkdir -p chunks
for i in $(seq "$START" $((END - 1))); do
  [ $((i % NW)) -eq "$W" ] || continue
  f=chunks/c_$(printf %02d $i).mp4
  [ -f "$f" ] && continue
  for try in 1 2 3; do
    node "$RENDERER" scene.html chunks/tmp_$i.mp4 --ui=0 --from=$i --to=$((i+1)) --mink=4 --maxk=8 --shutter=.5 --step=4 >> chunks/log_$W.txt 2>&1 \
      && mv chunks/tmp_$i.mp4 "$f" && break
    sleep 2
  done
done
echo "WORKER $W DONE ($START-$END s)" >> chunks/log_$W.txt
