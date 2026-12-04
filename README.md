# shibuy-story

A ~2 minute Hebrew explainer video about the Zen monk Ryōkan (1758 to 1831) and the Japanese word shibui (渋い), narrated by Microsoft's Israeli voice "Hila".

Start with [HANDOFF.md](HANDOFF.md): goals, user preferences, setup and how to run.

Quick run (after setup):

```
npm install
pip install -r requirements.txt
python -m playwright install chromium
python hila_pipeline.py
```

Output: `Ryokan Shibui Hebrew (Hila).mp4`

## shibui brand film

A ~1:51 brand film for **shibui** (English by default; `BRAND_LANG=he` for Hebrew), a daily throat rinse. It combines the Ryōkan / shibui story, the Japanese ugai habit, the product photos (relabelled with the shibui mark) and the ensō-and-water logo (direction 03 in `docs/Shibui.pdf`).

```
python brand/prep_assets.py     # once: relabels the bottle photos, crops the ingredient circles into brand/img/
python brand_pipeline.py        # narration (Ava in English, Hila in Hebrew) -> scenes -> music + sound design -> "shibui brand film.mp4"
```

Files: `script_brand_en.py` / `script_brand.py` (English / Hebrew narration and captions), `scenes_brand.js` (8 scenes), `sfx_brand.py` (synthesized sound design), `brand/logo.svg` (the mark as a vector).
Narration wording avoids medical claims on purpose (no "prevents", "protects" or "kills germs").

## shibui Instagram ad (Reels / Stories, 9:16)

A ~38 s vertical ad focused on the product and the idea: "You wash your hands. Your face. Your hair. But your throat?"
Built for sound-off viewing (every line is on screen) and for the Reels safe area (key content between y 250 and 1500).

```
python ad_pipeline.py     # Sonia voice -> 1080x1920 scenes -> beat-driven music + sound design -> "shibui ad (Reels 9x16).mp4"
```

Files: `ad_script.py` (lines), `kit_9x16.js` (shared 9:16 brand kit: palette, enso mark, bottle, cup), `scenes_ad.js` (7 scenes), `ad_music.py` (92 BPM bed), `sfx_ad.py`, `synth.py` (shared synth kit).
`render.py` now takes `STAGE=WxH` and `END_HOLD` so the same engine renders any aspect ratio.

## shibui "Come home" film (Reels / Stories, 9:16)

A ~43 s calm, human story told as warm editorial illustration: a woman's day (the train), coming home,
the 20-second ritual at the mirror, a breath in the window light, then the real product photos and the brand lockup.
Line: "The kindest twenty seconds of your day." / "Come home to your breath."

```
python home_pipeline.py   # Sonia voice -> illustrated scenes -> felt-piano bed + foley -> "shibui - Come home (Reels 9x16).mp4"
```

Files: `home_script.py`, `scenes_home.js` (8 scenes and the `person()` character rig: side view, IK arms, walk cycle,
breathing, blinks), `home_music.py` (66 BPM, no drums), `sfx_home.py` (birds, train, door, keys, water, gargle, breath).
`render.py` accepts a comma-separated `SCENES_JS` (kit first).

### Remotion version (`remotion/`)

The same "Come home" film rebuilt in Remotion (React): spring motion, per-word blur-in text, depth layers with
out-of-focus foreground branches, a train whip-pan, enso iris reveals, warm light leaks, animated film grain,
secondary motion on the character (hair, breath), a 3D product card with focus pull and ingredient chips.

```
python home_pipeline.py --skip-render      # voice, music, sfx -> audio_home/mix.m4a (and timings)
cd remotion && npm install && ./sync_assets.sh
CHROME_PATH=/opt/pw-browsers/chromium npx remotion render ComeHome out/come-home.mp4   # or: npx remotion studio
```
Remotion is free for individuals and companies up to 3 people; larger companies need a Remotion company license.
