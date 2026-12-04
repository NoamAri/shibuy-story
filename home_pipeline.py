"""shibui "Come home" film (Reels / Stories, 1080x1920, ~35 s).
    python home_pipeline.py                # full run
    python home_pipeline.py --skip-tts     # reuse audio_home/*.mp3
    python home_pipeline.py --timings-only # narration timings only
Output: "shibui - Come home (Reels 9x16).mp4". Needs brand/img/ (python brand/prep_assets.py)."""
import asyncio, json, math, os, subprocess, sys, pathlib
import numpy as np, soundfile as sf
from home_script import SCENES

HERE = pathlib.Path(__file__).parent.resolve()
VOICE = os.environ.get("AD_VOICE", "en-GB-SoniaNeural")
RATE = os.environ.get("AD_RATE", "-10%"); PITCH = os.environ.get("AD_PITCH", "-3Hz")
AUD = HERE / "audio_home"; AUD.mkdir(exist_ok=True)
SR = 24000; FPS = 30
LEAD = {"hook": 0.6, "home": 1.2, "pour": 0.5, "gargle": 0.3, "breathe": 0.6, "product": 0.9, "end": 0.9}; DEFAULT_LEAD = 0.35; TAIL = 0.35
END_HOLD = 2.5
STAGE = "1080x1920"
OUT = HERE / "shibui - Come home (Reels 9x16).mp4"


async def tts():
    import edge_tts
    proxy = os.environ.get("HTTPS_PROXY") or None
    for name, lines in SCENES:
        for i, (h, _, _) in enumerate(lines):
            mp3 = AUD / f"{name}_{i}.mp3"
            if mp3.exists() and mp3.stat().st_size > 0:
                continue
            tmp = mp3.with_suffix(".part")
            for attempt in range(5):
                try:
                    await edge_tts.Communicate(h, VOICE, rate=RATE, pitch=PITCH, proxy=proxy).save(str(tmp)); break
                except Exception as e:
                    print("retry", mp3.name, type(e).__name__, flush=True); await asyncio.sleep(2 + 2 * attempt)
            else:
                raise SystemExit(f"TTS failed for {mp3.name}")
            tmp.replace(mp3); print("tts", mp3.name, flush=True)


def load(mp3):
    af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def assemble():
    tim, caps = {}, {"_lang": "en"}
    for name, lines in SCENES:
        lead = LEAD.get(name, DEFAULT_LEAD)
        chunks = [np.zeros(int(lead * SR), np.float32)]; t = lead; cues = []; durs = []
        for i, (h, _, pause) in enumerate(lines):
            a = load(AUD / f"{name}_{i}.mp3")
            cues.append(round(t, 3)); durs.append(round(len(a) / SR, 3))
            chunks += [a, np.zeros(int(pause * SR), np.float32)]; t += len(a) / SR + pause
        chunks.append(np.zeros(int(TAIL * SR), np.float32)); t += TAIL
        sf.write(AUD / f"{name}.wav", np.concatenate(chunks), SR)
        tim[name] = {"duration": round(t, 3), "cues": cues, "durs": durs}
        caps[name] = [c for _, c, _ in lines]
    json.dump(tim, open(HERE / "timings_home.json", "w"), indent=1)
    json.dump(caps, open(HERE / "captions_home.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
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
    env = dict(os.environ, TIMINGS="timings_home.json", SCENES_JS="kit_9x16.js,scenes_home.js", OUTDIR="scenes_home", CAPTIONS="captions_home.json",
               STAGE=STAGE, END_HOLD=str(END_HOLD))
    if "--skip-render" not in sys.argv:
        run([sys.executable, str(HERE / "render.py"), "render"], env)
    parts = []
    for n in order:
        a, _ = sf.read(AUD / f"{n}.wav", dtype="float32")
        d = tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)
        target = int(round(math.ceil(d * FPS) / FPS * SR))
        parts.append(np.pad(a, (0, max(0, target - len(a))))[:target])
    sf.write(AUD / "voice_full.wav", np.concatenate(parts), SR)
    run([sys.executable, str(HERE / "home_music.py"), str(HERE / "timings_home.json"), str(AUD / "music.wav"), str(END_HOLD)])
    run([sys.executable, str(HERE / "sfx_home.py"), str(HERE / "timings_home.json"), str(AUD / "sfx.wav"), str(END_HOLD)])
    (HERE / "concat_home.txt").write_text("".join(f"file 'scenes_home/{n}.mp4'\n" for n in order))
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(HERE / "concat_home.txt"), "-c", "copy", str(HERE / "video_home.mp4")])
    voice = ("[0:a]aresample=48000,highpass=f=85,equalizer=f=220:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=-1.5,"
             "equalizer=f=7000:t=q:w=1.5:g=-3.5,lowpass=f=12000,acompressor=threshold=-22dB:ratio=2.5:attack=10:release=200,"
             "aecho=0.88:0.5:40|85:0.07|0.04,loudnorm=I=-15:TP=-1.5:LRA=9,asplit=2[v][vk];")
    music = "[1:a]aresample=48000,loudnorm=I=-24:TP=-4:LRA=11[m];[m][vk]sidechaincompress=threshold=0.05:ratio=2.5:attack=60:release=600[md];"
    flt = voice + music + "[2:a]aresample=48000[s];[v][md][s]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.2:LRA=9,alimiter=limit=0.93[out]"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(AUD / "voice_full.wav"), "-i", str(AUD / "music.wav"), "-i", str(AUD / "sfx.wav"),
         "-filter_complex", flt, "-map", "[out]", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", str(AUD / "mix.m4a")])
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "video_home.mp4"), "-i", str(AUD / "mix.m4a"), "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-c:a", "copy", "-movflags", "+faststart", str(OUT)])
    print("Done:", OUT.name, flush=True)


if __name__ == "__main__":
    main()
