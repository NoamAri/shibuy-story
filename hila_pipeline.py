"""One command: Hila narration -> timed scenes -> render -> music -> final MP4.
    python hila_pipeline.py              # full run
    python hila_pipeline.py --skip-tts   # reuse audio_hila/*.mp3
Output: "Ryokan Shibui Hebrew (Hila).mp4" """
import asyncio, json, math, os, subprocess, sys, pathlib
import numpy as np, soundfile as sf
from script_he import SCENES

HERE = pathlib.Path(__file__).parent.resolve()
VOICE = os.environ.get("HILA_VOICE", "he-IL-HilaNeural"); RATE = os.environ.get("HILA_RATE", "-6%")
AUD = HERE / "audio_hila"; AUD.mkdir(exist_ok=True)
SR = 24000; LEAD, TAIL = 0.7, 0.9
OUT = HERE / "Ryokan Shibui Hebrew (Hila).mp4"


async def tts():
    import edge_tts
    for name, sents in SCENES:
        for i, (h, _, _) in enumerate(sents):
            mp3 = AUD / f"{name}_{i}.mp3"
            if mp3.exists() and mp3.stat().st_size > 0:
                continue
            await edge_tts.Communicate(h, VOICE, rate=RATE, proxy=os.environ.get("HTTPS_PROXY") or None).save(str(mp3))
            print("tts", mp3.name, flush=True)


def load(mp3):
    af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def assemble():
    tim = {}
    for name, sents in SCENES:
        chunks = [np.zeros(int(LEAD * SR), np.float32)]; t = LEAD; cues = []; durs = []
        for i, (h, _, pause) in enumerate(sents):
            a = load(AUD / f"{name}_{i}.mp3")
            cues.append(round(t, 3)); durs.append(round(len(a) / SR, 3))
            chunks += [a, np.zeros(int(pause * SR), np.float32)]; t += len(a) / SR + pause
        chunks.append(np.zeros(int(TAIL * SR), np.float32)); t += TAIL
        sf.write(AUD / f"{name}.wav", np.concatenate(chunks), SR)
        tim[name] = {"duration": round(t, 3), "cues": cues, "durs": durs}
    json.dump(tim, open(HERE / "timings_hila.json", "w"), indent=1)
    print("narration", round(sum(v["duration"] for v in tim.values()), 1), "s")
    return tim


def run(cmd, env=None):
    print("+", " ".join(cmd[:4]), "...", flush=True)
    subprocess.run(cmd, check=True, env=env, cwd=HERE)


def main():
    if "--skip-tts" not in sys.argv:
        asyncio.run(tts())
    tim = assemble(); order = list(tim.keys())
    env = dict(os.environ, TIMINGS="timings_hila.json", SCENES_JS="scenes_he.js", OUTDIR="scenes_hila", CAPTIONS="captions_he.json")
    if "--skip-render" not in sys.argv:
        run([sys.executable, str(HERE / "render.py"), "render"], env)
    parts = []
    for n in order:
        a, _ = sf.read(AUD / f"{n}.wav", dtype="float32")
        d = tim[n]["duration"] + (3.0 if n == order[-1] else 0)
        target = int(round(math.ceil(d * 30) / 30 * SR))
        parts.append(np.pad(a, (0, max(0, target - len(a))))[:target])
    sf.write(AUD / "voice_full.wav", np.concatenate(parts), SR)
    run([sys.executable, str(HERE / "music.py"), str(HERE / "timings_hila.json"), str(AUD / "music.wav")])
    (HERE / "concat_hila.txt").write_text("".join(f"file 'scenes_hila/{n}.mp4'\n" for n in order))
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(HERE / "concat_hila.txt"), "-c", "copy", str(HERE / "video_hila.mp4")])
    flt = ("[0:a]aresample=48000,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=200,"
           "aecho=0.88:0.5:35|70:0.06|0.03,loudnorm=I=-16:TP=-1.5:LRA=11,asplit=2[v][vk];"
           "[1:a]aresample=48000,loudnorm=I=-29:TP=-6:LRA=15[m];[m][vk]sidechaincompress=threshold=0.04:ratio=3:attack=80:release=900[md];"
           "[v][md]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[out]")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(AUD / "voice_full.wav"), "-i", str(AUD / "music.wav"), "-filter_complex", flt, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", str(AUD / "mix.m4a")])
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "video_hila.mp4"), "-i", str(AUD / "mix.m4a"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "copy", "-movflags", "+faststart", str(OUT)])
    print("Done:", OUT.name)


if __name__ == "__main__":
    main()
