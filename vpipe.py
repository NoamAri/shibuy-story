"""Shared pipeline for the vids/ ads: voice (edge-tts, word timings) -> timings/words json -> music + sfx -> mix,
then copies the data into the Remotion project (remotion/src/v/<slug>/data, remotion/public/v_<slug>.m4a).
    python vpipe.py survived [--timings-only]
A script is vids/<slug>.py (SCENES, DISPLAY, RATE, END_HOLD, LEAD); its sound is vids/<slug>_audio.py."""
import asyncio, importlib.util, json, math, os, shutil, subprocess, sys, pathlib
import numpy as np, soundfile as sf

HERE = pathlib.Path(__file__).parent.resolve()
SLUG = sys.argv[1]
spec = importlib.util.spec_from_file_location(SLUG, HERE / "vids" / f"{SLUG}.py"); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
VOICE = getattr(S, "VOICE", "en-GB-SoniaNeural"); RATE = getattr(S, "RATE", "+8%"); PITCH = getattr(S, "PITCH", "+0Hz")
END_HOLD = getattr(S, "END_HOLD", 2.0); LEAD = getattr(S, "LEAD", {}); DEFAULT_LEAD = 0.2; TAIL = 0.2
OUT = HERE / "build" / SLUG; TTS = OUT / "tts"; TTS.mkdir(parents=True, exist_ok=True)
SR = 24000; FPS = 30


async def tts():
    import edge_tts
    proxy = os.environ.get("HTTPS_PROXY") or None
    for name, lines in S.SCENES:
        for i, (h, _) in enumerate(lines):
            if not h:
                continue
            mp3 = TTS / f"{name}_{i}.mp3"; wj = TTS / f"{name}_{i}.words.json"
            key = TTS / f"{name}_{i}.txt"
            if mp3.exists() and wj.exists() and key.exists() and key.read_text() == f"{h}|{RATE}|{VOICE}":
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
            mp3.write_bytes(bytes(audio)); wj.write_text(json.dumps(words)); key.write_text(f"{h}|{RATE}|{VOICE}")
            print("tts", mp3.name, [w["w"] for w in words], flush=True)


def load(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    thr = np.abs(a).max() * 10 ** (-50 / 20)
    nz = np.where(np.abs(a) > thr)[0]
    s, e = max(0, nz[0] - int(.01 * SR)), min(len(a), nz[-1] + int(.03 * SR))
    return a[s:e], s / SR


def assemble():
    tim, words = {}, {}
    for name, lines in S.SCENES:
        voiced = any(h for h, _ in lines)
        lead = LEAD.get(name, DEFAULT_LEAD) if voiced else 0
        chunks = [np.zeros(int(lead * SR), np.float32)]; t = lead; cues = []; durs = []; ws = []
        for i, (h, pause) in enumerate(lines):
            if h:
                a, cut = load(TTS / f"{name}_{i}.mp3")
                for w in json.loads((TTS / f"{name}_{i}.words.json").read_text()):
                    txt = S.DISPLAY.get(w["w"], w["w"])
                    if txt:
                        ws.append({"w": txt, "t": round(t + w["t"] - cut, 3), "d": round(w["d"], 3), "line": i})
            else:
                a = np.zeros(0, np.float32)
            cues.append(round(t, 3)); durs.append(round(len(a) / SR, 3))
            chunks += [a, np.zeros(int(pause * SR), np.float32)]; t += len(a) / SR + pause
        if voiced:
            chunks.append(np.zeros(int(TAIL * SR), np.float32)); t += TAIL
        sf.write(OUT / f"{name}.wav", np.concatenate(chunks), SR)
        tim[name] = {"duration": round(t, 3), "cues": cues, "durs": durs}
        words[name] = ws
    json.dump(tim, open(OUT / "timings.json", "w"), indent=1)
    json.dump(words, open(OUT / "words.json", "w"), indent=1)
    total = sum(math.ceil((v["duration"] + (END_HOLD if i == len(tim) - 1 else 0)) * FPS) for i, v in enumerate(tim.values())) / FPS
    print("total", round(total, 2), "s", {k: v["duration"] for k, v in tim.items()}, flush=True)
    return tim


def run(cmd):
    subprocess.run(cmd, check=True, cwd=HERE)


def main():
    asyncio.run(tts())
    tim = assemble(); order = list(tim.keys())
    dst = HERE / "remotion" / "src" / "v" / SLUG / "data"; dst.mkdir(parents=True, exist_ok=True)
    shutil.copy(OUT / "timings.json", dst / "timings.json"); shutil.copy(OUT / "words.json", dst / "words.json")
    json.dump({"endHold": END_HOLD}, open(dst / "meta.json", "w"))
    if "--timings-only" in sys.argv:
        return
    parts = []
    for n in order:
        a, _ = sf.read(OUT / f"{n}.wav", dtype="float32")
        d = tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)
        target = int(round(math.ceil(d * FPS) / FPS * SR))
        parts.append(np.pad(a, (0, max(0, target - len(a))))[:target])
    voice = np.concatenate(parts); sf.write(OUT / "voice_full.wav", voice, SR)
    run([sys.executable, str(HERE / "vids" / f"{SLUG}_audio.py"), str(OUT), str(END_HOLD)])
    if np.abs(voice).max() > 0:
        v = ("[0:a]aresample=48000,highpass=f=85,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3500:t=q:w=1.2:g=1,"
             "equalizer=f=7000:t=q:w=1.5:g=-3,acompressor=threshold=-20dB:ratio=3:attack=8:release=150,"
             "loudnorm=I=-14:TP=-1.5:LRA=7,asplit=2[v][vk];")
        mu = "[1:a]aresample=48000,loudnorm=I=-23:TP=-3:LRA=9[m];[m][vk]sidechaincompress=threshold=0.05:ratio=3:attack=40:release=400[md];"
        flt = v + mu + "[2:a]aresample=48000[s];[v][md][s]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.2:LRA=8,alimiter=limit=0.93[out]"
    else:  # no voice: music and sound design carry it
        flt = "[1:a]aresample=48000,loudnorm=I=-19:TP=-3:LRA=9[m];[2:a]aresample=48000[s];[m][s]amix=inputs=2:normalize=0:duration=longest,atrim=0:%.3f,loudnorm=I=-14:TP=-1.2:LRA=10,alimiter=limit=0.93[out]" % (len(voice) / SR)
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT / "voice_full.wav"), "-i", str(OUT / "music.wav"), "-i", str(OUT / "sfx.wav"),
         "-filter_complex", flt, "-map", "[out]", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", str(OUT / "mix.m4a")])
    shutil.copy(OUT / "mix.m4a", HERE / "remotion" / "public" / f"v_{SLUG}.m4a")
    print("Done:", OUT / "mix.m4a", flush=True)


if __name__ == "__main__":
    main()
