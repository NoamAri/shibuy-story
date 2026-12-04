#!/usr/bin/env bash
# QA a rendered video: duration/frames, frame-to-frame jumps (mean abs diff > 10 on a 135x240 gray copy), loudness.
# Usage: ./qa.sh out/survived.mp4
f=$1
ffprobe -v error -show_entries format=duration:stream=nb_frames -of compact=p=0 "$f" | tr '\n' ' '; echo
ffmpeg -v error -i "$f" -vf scale=135:240,format=gray -f rawvideo - | python3 -c "
import sys,numpy as np
a=np.frombuffer(sys.stdin.buffer.read(),np.uint8).reshape(-1,240,135).astype(float)
d=np.abs(np.diff(a,axis=0)).mean(axis=(1,2)); idx=np.where(d>10)[0]
runs=[];
for i in idx:
    if runs and i-runs[-1][-1]<=1: runs[-1].append(i)
    else: runs.append([i])
print('frames',len(a),'max diff',round(d.max(),1),'| spikes:',' '.join(f'{r[0]+1}-{r[-1]+1}({max(d[r]):.0f})' for r in runs) or 'none')
single=[r for r in runs if len(r)==1 and d[r[0]]>25]
print('isolated hard jumps:', [r[0]+1 for r in single] or 'none')"
ffmpeg -hide_banner -i "$f" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
