"""shibui science explainer: voice with word timings -> timings/captions json -> music + sfx -> mix.
Video is rendered by Remotion (remotion/, composition "Science").
    python sci_pipeline.py              # tts (cached), timings, music, sfx, mix -> audio_sci/mix.m4a
    python sci_pipeline.py --timings-only"""
import asyncio, json, math, os, subprocess, sys, pathlib
import numpy as np, soundfile as sf
from sci_script import SCENES, DISPLAY

HERE = pathlib.Path(__file__).parent.resolve()
VOICE = os.environ.get("SCI_VOICE", "en-GB-SoniaNeural")
RATE = os.environ.get("SCI_RATE", "+8%"); PITCH = os.environ.get("SCI_PITCH", "+0Hz")
AUD = HERE / "audio_sci"; AUD.mkdir(exist_ok=True)
SR = 24000; FPS = 30
LEAD = {"hook": 0.25}; DEFAULT_LEAD = 0.2; TAIL = 0.2
END_HOLD = 2.0


async def tts():
    import edge_tts
    proxy = os.environ.get("HTTPS_PROXY") or None
    for name, lines in SCENES:
        for i, (h, _) in enumerate(lines):
            mp3 = AUD / f"{name}_{i}.mp3"; wj = AUD / f"{name}_{i}.words.json"
            if mp3.exists() and wj.exists():
                continue
            for attempt in range(5):
                try:
                    c = edge_tts.Communicate(h, VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary", proxy=proxy)
                    audio = bytearray(); words = []
                    async for ch in c.stream():
                        if ch["type"] == "audio":
                            audio += ch["data"]
                        elif ch["type"] == "WordBoundary":
                            words.append({"w": ch["text"], "t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7})
                    break
                except Exception as e:
                    print("retry", mp3.name, type(e).__name__, flush=True); await asyncio.sleep(2 + 2 * attempt)
            else:
                raise SystemExit(f"TTS failed for {mp3.name}")
            mp3.write_bytes(bytes(audio)); wj.write_text(json.dumps(words)); print("tts", mp3.name, len(words), "words", flush=True)


def load(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    thr = np.abs(a).max() * 10 ** (-50 / 20)
    nz = np.where(np.abs(a) > thr)[0]
    s, e = max(0, nz[0] - int(.01 * SR)), min(len(a), nz[-1] + int(.03 * SR))
    return a[s:e], s / SR


def assemble():
    tim, words = {}, {}
    for name, lines in SCENES:
        lead = LEAD.get(name, DEFAULT_LEAD)
        chunks = [np.zeros(int(lead * SR), np.float32)]; t = lead; cues = []; durs = []; ws = []
        for i, (h, pause) in enumerate(lines):
            a, cut = load(AUD / f"{name}_{i}.mp3")
            for w in json.loads((AUD / f"{name}_{i}.words.json").read_text()):
                txt = DISPLAY.get(w["w"], w["w"])
                if txt:
                    ws.append({"w": txt, "t": round(t + w["t"] - cut, 3), "d": round(w["d"], 3), "line": i})
            cues.append(round(t, 3)); durs.append(round(len(a) / SR, 3))
            chunks += [a, np.zeros(int(pause * SR), np.float32)]; t += len(a) / SR + pause
        chunks.append(np.zeros(int(TAIL * SR), np.float32)); t += TAIL
        sf.write(AUD / f"{name}.wav", np.concatenate(chunks), SR)
        tim[name] = {"duration": round(t, 3), "cues": cues, "durs": durs}
        words[name] = ws
    json.dump(tim, open(HERE / "timings_sci.json", "w"), indent=1)
    json.dump(words, open(HERE / "words_sci.json", "w"), indent=1)
    print("narration", round(sum(v["duration"] for v in tim.values()), 1), "s", flush=True)
    return tim


def run(cmd):
    print("+", " ".join(str(c) for c in cmd[:3]), "...", flush=True)
    subprocess.run(cmd, check=True, cwd=HERE)


def main():
    asyncio.run(tts())
    tim = assemble(); order = list(tim.keys())
    if "--timings-only" in sys.argv:
        return
    parts = []
    for n in order:
        a, _ = sf.read(AUD / f"{n}.wav", dtype="float32")
        d = tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)
        target = int(round(math.ceil(d * FPS) / FPS * SR))
        parts.append(np.pad(a, (0, max(0, target - len(a))))[:target])
    sf.write(AUD / "voice_full.wav", np.concatenate(parts), SR)
    run([sys.executable, str(HERE / "sci_music.py"), str(HERE / "timings_sci.json"), str(AUD / "music.wav"), str(END_HOLD)])
    run([sys.executable, str(HERE / "sfx_sci.py"), str(HERE / "timings_sci.json"), str(HERE / "words_sci.json"), str(AUD / "sfx.wav"), str(END_HOLD)])
    voice = ("[0:a]aresample=48000,highpass=f=85,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3500:t=q:w=1.2:g=1,"
             "equalizer=f=7000:t=q:w=1.5:g=-3,acompressor=threshold=-20dB:ratio=3:attack=8:release=150,"
             "loudnorm=I=-14:TP=-1.5:LRA=7,asplit=2[v][vk];")
    music = "[1:a]aresample=48000,loudnorm=I=-23:TP=-3:LRA=9[m];[m][vk]sidechaincompress=threshold=0.05:ratio=3:attack=40:release=400[md];"
    flt = voice + music + "[2:a]aresample=48000[s];[v][md][s]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.2:LRA=8,alimiter=limit=0.93[out]"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(AUD / "voice_full.wav"), "-i", str(AUD / "music.wav"), "-i", str(AUD / "sfx.wav"),
         "-filter_complex", flt, "-map", "[out]", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", str(AUD / "mix.m4a")])
    print("Done: audio_sci/mix.m4a", flush=True)


if __name__ == "__main__":
    main()
