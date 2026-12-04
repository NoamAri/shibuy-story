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
