# Ryōkan & Shibui: Hebrew explainer video (handoff)

> בעברית בקצרה: התיקייה הזו מכילה את כל הפרויקט. ב־Claude Code כתבו: "קרא את HANDOFF.md והמשך". הפקודה `python hila_pipeline.py` מייצרת את הסרטון עם הקול "הילה".

## Goal
A ~2 minute Hebrew explainer video about the Zen monk Ryōkan (1758 to 1831) and the Japanese word shibui (渋い).
Style: flat illustrated explainer, Kurzgesagt-like but calmer and more mature, earth tones and pastels.
Narration: a pleasant Israeli female voice with a natural Israeli accent. Target voice: Microsoft `he-IL-HilaNeural` (via `edge-tts`).
This could not be done in the previous environment because outbound network was blocked. On a normal computer it should just work.

## What the user asked for and rejected (keep these)
- Hebrew, about 2 minutes. An earlier English 4:14 version was too long.
- No persimmon segment.
- Do not open with "a word that is hard to translate / define". Open directly with what shibui means.
- Accented synthetic voices (Kokoro speaking Hebrew from IPA) were rejected. The voice must sound like a native Israeli woman.
- Hebrew captions at the bottom are currently on. The haiku in the thief scene is shown large in-scene instead of as a caption.
- User preferences: concise communication, no em-dashes, clean visuals, mobile-readable.

## Setup (once)
- Python 3.10+, ffmpeg on PATH, Node.js with npm
- `npm install`  (fonts via @fontsource)
- `pip install -r requirements.txt`
- `python -m playwright install chromium`  (or set CHROME_PATH to a local Chrome)

## Run
`python hila_pipeline.py`
1. Generates one mp3 per sentence with Hila into `audio_hila/` (script text in `script_he.py`).
2. Trims and assembles per-scene narration, writes `timings_hila.json` (sentence cues and durations).
3. Renders 7 scenes at 1920x1080, 30 fps (`render.py` + `engine.js` + `scenes_he.js`). About 4 to 6 minutes.
4. Builds the music bed (`music.py`), mixes voice and music with ducking, muxes the final file:
   `Ryokan Shibui Hebrew (Hila).mp4`

Useful flags: `--skip-tts` (reuse mp3s), `--skip-render`. Env: `HILA_RATE` (default `-6%`).

## Checks before calling it done
- Listen to the names: שיבוי (shibúi), ריוקאן (Ryokan), טאיגו (Taigu), קוגאמי (Kugami). If one is misread, change the spelling or add nikud in `script_he.py`, delete that sentence's mp3 in `audio_hila/`, rerun with the TTS step.
- Look at a few frames: `python render.py stills meaning:2 birth:16 thief:11` (writes to `stills/`).
- Visual timing follows `timings_hila.json` automatically. Every scene positions its animations relative to sentence cues.

## Files
- `script_he.py`: Hebrew narration per scene (text, IPA, pause). IPA was only for the old Kokoro voice.
- `captions_he.json`: captions per sentence (empty string = no caption).
- `scenes_he.js`: the 7 Hebrew scenes (meaning, birth, road, hut, kite, thief, essence). `engine.js`: drawing helpers and illustrations.
- `scenes.js` + `script.py`: the earlier English 10-scene version, for reference.
- `music.py`: generated ambient bed (in-sen scale pad and plucks).
- `make_hila.py`: standalone version of step 1 only.
- `docs/`: the two Hebrew PDFs made earlier (Shibui.pdf, Ryokan.pdf).

## Facts used (verified earlier)
Born 1758 in Izumozaki (Echigo, today Niigata) as Yamamoto Eizō, eldest son of the village headman. Became a monk around 18. From 1779 trained about 12 years under Kokusen at Entsū-ji. After Kokusen died (1791) wandered as a mendicant monk. Returned around 1796, lived about 20 years at Gogō-an on Mount Kugami. From 1826 lived at a patron's home in Shimazaki, cared for by the nun Teishin. Died 1831. Kite story (天上大風) and thief haiku (盗人に取り残されし窓の月) are traditional anecdotes; the Hebrew haiku translations are our own.
