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
# science explainer
cp $FS/inter/files/inter-latin-{600,700,800}-normal.woff2 public/fonts/
cp $FS/noto-serif-jp/files/noto-serif-jp-119-400-normal.woff2 public/fonts/
cp $FS/fredoka/files/fredoka-latin-{600,700}-normal.woff2 public/fonts/
mkdir -p src/sci/data
[ -f $R/timings_sci.json ] && cp $R/timings_sci.json src/sci/data/timings.json && cp $R/words_sci.json src/sci/data/words.json && cp $R/audio_sci/mix.m4a public/mix_sci.m4a
echo synced sci
