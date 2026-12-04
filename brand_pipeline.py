"""shibui brand film: narration -> timed scenes -> render -> music + sound design -> final MP4.
    python brand_pipeline.py                 # full run
    python brand_pipeline.py --skip-tts      # reuse audio_brand/*.mp3
    python brand_pipeline.py --skip-render   # reuse rendered scenes
    BRAND_LANG=he python brand_pipeline.py   # Hebrew version (default: English)
Output: "shibui brand film.mp4" (English) or "shibui brand film (HE).mp4"
Needs brand/img/ (run python brand/prep_assets.py once)."""
import asyncio, json, math, os, subprocess, sys, pathlib
import numpy as np, soundfile as sf
LANG = os.environ.get("BRAND_LANG", "en")
if LANG == "he":
    from script_brand import SCENES
else:
    from script_brand_en import SCENES

HERE = pathlib.Path(__file__).parent.resolve()
DEFAULTS = {"he": ("he-IL-HilaNeural", "-12%", "-3Hz"), "en": ("en-GB-SoniaNeural", "-12%", "-3Hz")}
VOICE = os.environ.get("BRAND_VOICE", DEFAULTS[LANG][0])
RATE = os.environ.get("BRAND_RATE", DEFAULTS[LANG][1]); PITCH = os.environ.get("BRAND_PITCH", DEFAULTS[LANG][2])
SUF = "" if LANG == "he" else "_en"
AUD = HERE / f"audio_brand{SUF}"; AUD.mkdir(exist_ok=True)
SR = 24000; TAIL = 0.8
LEAD = {"open": 2.2, "ritual": 0.9, "end": 1.2}   # seconds of picture before the first word
END_HOLD = 3.0
FPS = 30
OUT = HERE / ("shibui brand film (HE).mp4" if LANG == "he" else "shibui brand film.mp4")
TIMF, CAPF, SCD = f"timings_brand{SUF}.json", f"captions_brand{SUF}.json", f"scenes_brand{SUF}"


async def tts():
    import edge_tts
    proxy = os.environ.get("HTTPS_PROXY") or None
    for name, sents in SCENES:
        for i, (h, _, _) in enumerate(sents):
            mp3 = AUD / f"{name}_{i}.mp3"
            if mp3.exists() and mp3.stat().st_size > 0:
                continue
            tmp = mp3.with_suffix(".part")
            for attempt in range(5):   # the speech service sometimes drops the connection
                try:
                    await edge_tts.Communicate(h, VOICE, rate=RATE, pitch=PITCH, proxy=proxy).save(str(tmp))
                    break
                except Exception as e:
                    print("retry", mp3.name, type(e).__name__, flush=True); await asyncio.sleep(2 + attempt * 2)
            else:
                raise SystemExit(f"TTS failed for {mp3.name}")
            tmp.replace(mp3)   # only complete files get the .mp3 name
            print("tts", mp3.name, flush=True)


def load(mp3):
    af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def assemble():
    tim, caps = {}, {"_lang": LANG}
    for name, sents in SCENES:
        lead = LEAD.get(name, 0.6)
        chunks = [np.zeros(int(lead * SR), np.float32)]; t = lead; cues = []; durs = []
        for i, (h, _, pause) in enumerate(sents):
            a = load(AUD / f"{name}_{i}.mp3")
            cues.append(round(t, 3)); durs.append(round(len(a) / SR, 3))
            chunks += [a, np.zeros(int(pause * SR), np.float32)]; t += len(a) / SR + pause
        chunks.append(np.zeros(int(TAIL * SR), np.float32)); t += TAIL
        sf.write(AUD / f"{name}.wav", np.concatenate(chunks), SR)
        tim[name] = {"duration": round(t, 3), "cues": cues, "durs": durs}
        caps[name] = [c for _, c, _ in sents]
    json.dump(tim, open(HERE / TIMF, "w"), indent=1)
    json.dump(caps, open(HERE / CAPF, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("narration", round(sum(v["duration"] for v in tim.values()), 1), "s", flush=True)
    return tim


def run(cmd, env=None):
    print("+", " ".join(str(c) for c in cmd[:3]), "...", flush=True)
    subprocess.run(cmd, check=True, env=env, cwd=HERE)


def main():
    if "--skip-tts" not in sys.argv:
        asyncio.run(tts())
    tim = assemble(); order = list(tim.keys())
    if "--timings-only" in sys.argv:
        return
    env = dict(os.environ, TIMINGS=TIMF, SCENES_JS="scenes_brand.js", OUTDIR=SCD, CAPTIONS=CAPF)
    if "--skip-render" not in sys.argv:
        run([sys.executable, str(HERE / "render.py"), "render"], env)
    # voice track, padded to the exact frame length of every scene
    parts = []
    for n in order:
        a, _ = sf.read(AUD / f"{n}.wav", dtype="float32")
        d = tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)
        target = int(round(math.ceil(d * FPS) / FPS * SR))
        parts.append(np.pad(a, (0, max(0, target - len(a))))[:target])
    sf.write(AUD / "voice_full.wav", np.concatenate(parts), SR)
    run([sys.executable, str(HERE / "music.py"), str(HERE / TIMF), str(AUD / "music.wav")])
    run([sys.executable, str(HERE / "sfx_brand.py"), str(HERE / TIMF), str(AUD / "sfx.wav")])
    (HERE / f"concat_brand{SUF}.txt").write_text("".join(f"file '{SCD}/{n}.mp4'\n" for n in order))
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(HERE / f"concat_brand{SUF}.txt"), "-c", "copy", str(HERE / f"video_brand{SUF}.mp4")])
    # soft, warm voice: gentle highpass, low-mid warmth, tamed presence and sibilance, small room
    voice = ("[0:a]aresample=48000,highpass=f=85,equalizer=f=220:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=-2,"
             "equalizer=f=7000:t=q:w=1.5:g=-4,lowpass=f=11500,acompressor=threshold=-22dB:ratio=2.2:attack=15:release=250,"
             "aecho=0.86:0.55:45|95|150:0.09|0.055|0.03,loudnorm=I=-16:TP=-1.5:LRA=11,asplit=2[v][vk];")
    music = "[1:a]aresample=48000,loudnorm=I=-28:TP=-6:LRA=15[m];[m][vk]sidechaincompress=threshold=0.04:ratio=3:attack=80:release=900[md];"
    sfx = "[2:a]aresample=48000,volume=1.0[s];"
    flt = voice + music + sfx + "[v][md][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95[out]"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(AUD / "voice_full.wav"), "-i", str(AUD / "music.wav"), "-i", str(AUD / "sfx.wav"),
         "-filter_complex", flt, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", str(AUD / "mix.m4a")])
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / f"video_brand{SUF}.mp4"), "-i", str(AUD / "mix.m4a"), "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-c:a", "copy", "-movflags", "+faststart", str(OUT)])
    print("Done:", OUT.name, flush=True)


if __name__ == "__main__":
    main()
