#!/usr/bin/env bash
# Copy what the Remotion project needs from the main pipeline: fonts, photos, grain, timings, captions and the audio mix.
# Run after `python home_pipeline.py` (which writes timings_home.json, captions_home.json and audio_home/mix.m4a).
set -euo pipefail
cd "$(dirname "$0")"
R=..
FS=$R/node_modules/@fontsource
cp $FS/cormorant-garamond/files/cormorant-garamond-latin-{300,400,500}-normal.woff2 $FS/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2 public/fonts/
cp $FS/inter/files/inter-latin-{400,500}-normal.woff2 public/fonts/
cp $R/brand/img/*.jpg public/img/
cp $R/grain.png public/
cp $R/timings_home.json src/data/timings.json
cp $R/captions_home.json src/data/captions.json
cp $R/audio_home/mix.m4a public/mix.m4a
echo synced
