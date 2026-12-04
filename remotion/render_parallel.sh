#!/usr/bin/env bash
# Render in N separate browser processes, one frame at a time each (parallel tabs in one browser corrupt frames here),
# then join the parts and add the audio. Usage: COMP=Science ./render_parallel.sh [N]
set -euo pipefail
cd "$(dirname "$0")"
N=${1:-4}
COMP=${COMP:-ComeHome}
if [ "$COMP" = Science ]; then TJ=./src/sci/data/timings.json; HOLD=2.0; AUD=public/mix_sci.m4a; OUT=out/science.mp4
elif [ "$COMP" = ComeHome ]; then TJ=./src/data/timings.json; HOLD=2.5; AUD=public/mix.m4a; OUT=out/come-home.mp4
else S=$(echo "$COMP" | tr 'A-Z' 'a-z'); TJ=./src/v/$S/data/timings.json; HOLD=$(node -e "console.log(require('./src/v/$S/data/meta.json').endHold)"); AUD=public/v_$S.m4a; OUT=out/$S.mp4; fi
TOTAL=$(node -e "const t=require('$TJ');let s=0;const k=Object.keys(t);k.forEach((n,i)=>{s+=Math.ceil((t[n].duration+(i===k.length-1?$HOLD:0))*30)});console.log(s)")
P=out/parts_$COMP; mkdir -p $P; rm -f $P/*.mp4
per=$(( (TOTAL + N - 1) / N ))
for i in $(seq 0 $((N-1))); do
  a=$((i*per)); b=$(( (i+1)*per - 1 )); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  npx remotion render $COMP $P/p$i.mp4 --frames=$a-$b --concurrency=1 --muted --crf=16 --log=error &
done
wait
for i in $(seq 0 $((N-1))); do echo "file 'parts_$COMP/p$i.mp4'"; done > out/parts_$COMP.txt
ffmpeg -y -v error -f concat -safe 0 -i out/parts_$COMP.txt -i $AUD -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a copy -movflags +faststart $OUT
echo "done $TOTAL frames"
