#!/usr/bin/env bash
# Render in N separate browser processes, one frame at a time each (parallel tabs in one browser corrupt frames here),
# then join the parts and add the audio. Usage: ./render_parallel.sh [N]
set -euo pipefail
cd "$(dirname "$0")"
N=${1:-4}
TOTAL=$(node -e "const t=require('./src/data/timings.json');let s=0;const k=Object.keys(t);k.forEach((n,i)=>{s+=Math.ceil((t[n].duration+(i===k.length-1?2.5:0))*30)});console.log(s)")
mkdir -p out/parts; rm -f out/parts/*.mp4
per=$(( (TOTAL + N - 1) / N ))
for i in $(seq 0 $((N-1))); do
  a=$((i*per)); b=$(( (i+1)*per - 1 )); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  npx remotion render ComeHome out/parts/p$i.mp4 --frames=$a-$b --concurrency=1 --muted --crf=16 --log=error &
done
wait
for i in $(seq 0 $((N-1))); do echo "file 'parts/p$i.mp4'"; done > out/parts.txt
ffmpeg -y -v error -f concat -safe 0 -i out/parts.txt -i public/mix.m4a -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a copy -movflags +faststart out/come-home.mp4
echo "done $TOTAL frames"
