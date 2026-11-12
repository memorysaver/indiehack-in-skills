#!/bin/bash
# Render the shared picture plate (no lettering) in 1-second chunks so an
# interrupted run resumes where it stopped.
# usage: bash render_chunks.sh <worker> <workers>     e.g. two shells: "0 2" and "1 2"
# Copy this script and render_portrait.mjs into the work directory (see the
# pipeline skill), or set WORK= to that directory and RENDERER= to the
# renderer path. Set DUR (default 36), FFMPEG, CHROME as needed.
set -euo pipefail
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
cd "${WORK:-$PWD}"
if [ ! -f scene.html ]; then
  echo "run this from the work directory that contains scene.html (or set WORK=)" >&2
  exit 1
fi
W=${1:-0}; NW=${2:-1}; DUR=${DUR:-36}
RENDERER=${RENDERER:-$SCRIPT_DIR/render_portrait.mjs}
mkdir -p chunks
for i in $(seq 0 $((DUR - 1))); do
  [ $((i % NW)) -eq "$W" ] || continue
  f=chunks/c_$(printf %02d $i).mp4
  [ -f "$f" ] && continue
  for try in 1 2 3; do
    node "$RENDERER" scene.html chunks/tmp_$i.mp4 --ui=0 --from=$i --to=$((i+1)) --mink=4 --maxk=8 --shutter=.5 --step=4 >> chunks/log_$W.txt 2>&1 \
      && mv chunks/tmp_$i.mp4 "$f" && break
    sleep 2
  done
done
echo "WORKER $W DONE" >> chunks/log_$W.txt
