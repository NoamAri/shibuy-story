#!/usr/bin/env bash
# Render blender/frog_reel.py in short batches (fresh process each), resuming after crashes.
# Usage: blender/render_chunks.sh FIRST LAST [CHUNK]
cd "$(dirname "$0")/.."
A=$1; B=$2; C=${3:-30}; PY=/home/user/.venv-blender/bin/python; stuck=0
while :; do
  m=""; for f in $(seq $A $B); do [ -f blender/frog_frames/f$(printf %04d $f).png ] || { m=$f; break; }; done
  [ -z "$m" ] && { echo "all frames done"; exit 0; }
  e=$(( m + C - 1 )); [ $e -gt $B ] && e=$B
  before=$(ls blender/frog_frames | wc -l)
  echo "chunk $m-$e"; PCT=${PCT:-75} SAMPLES=${SAMPLES:-4} $PY blender/frog_reel.py anim $m $e > /tmp/claude-0/s/535740935556/scratchpad/chunk.log 2>&1 || echo "  exit $? at $(ls blender/frog_frames | sort | tail -1)"
  after=$(ls blender/frog_frames | wc -l)
  if [ $after -eq $before ]; then stuck=$((stuck+1)); [ $stuck -ge 3 ] && { echo "no progress at frame $m"; exit 1; }; else stuck=0; fi
done
