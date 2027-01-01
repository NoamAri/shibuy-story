# Shibui reel 1: "Duet" (28 s, 9:16, free to make)

**Idea:** a TikTok-style duet, but both singers are the same woman. Two screens, same night, perfectly in sync, humming one tune. She does one thing differently on one side, and the next morning the duet falls apart.

"Duet" works twice: it is the format people already know, and it is her voice, which is what the product is about.

## Layout
- Canvas 1080x1920. Two halves side by side, each 540x960 (a normal 9:16 clip), across the middle. Text above, captions below.
- Each half only needs 540x960, so the fast 576x1024 setting is enough. No need for 720p.
- As her day gets better, the right half grows and squeezes the left half into a sliver.

## Story
| Time | Left: skips it | Right: rinses | Sound | Text |
|---|---|---|---|---|
| 0-3 s | Leaves work, train home. Healthy, pleasantly tired | **The same clip** | Both hum the same tune | Same woman. Same night. |
| 3-5 s | Opens her front door | **The same clip** | Still in sync | |
| 5-10 s | Walks past the bathroom, drops into bed | Stops. Pours, gargles, smiles | The hum splits: left fades, right bubbles | One small difference. |
| 10-12 s | Light off | Light off, same moment | Silence | |
| 12-15 s | 7:00. Tries to hum: a croak. Red nose, tissue | 7:00. Big stretch, hums | The duet is broken | |
| 15-23 s | In bed all day, only the light moves | "Wait!" and the train doors reopen; meets a dog; sings on a stage | Right sings alone, music grows | |
| 23-26 s | Evening. She looks across the line | She slides the bottle **across the line**. Left catches it | One soft glass sound | |
| 26-28 s | Both rinse, in sync again. The line disappears | | Both hum together | Shibui. A shower for your throat. |

The first five seconds are one clip shown twice. Viewers hunt for the difference, which keeps them watching, and it costs us nothing.

The bottle crossing the line is the moment people will share.

## Clips to make: 15
Both sides: 1 leaves work, 2 train, 3 front door.
Left: 4 into bed, 5 asleep, 6 bad morning, 7 day in bed (10 s), 8 looks across and catches.
Right: 9 rinse, 10 asleep, 11 good morning, 12 train doors, 13 dog, 14 stage, 15 slides the bottle.
The ending reuses clip 9 on both sides. About 4 tries each, so roughly 60 renders.

## Free tools
| Job | Tool | Licence |
|---|---|---|
| Pictures of her, same face in every scene | FLUX.2 klein 4B | Apache 2.0, commercial use allowed |
| Video from those pictures | LTX-2.5 (4-bit, for Mac) | Free under $10M yearly revenue. **Must say it is AI-made** |
| App that runs it | Phosphene (open source, can be driven by Claude Code) | MIT |
| Split screen, text, bottle, music, sound, logo | Our own pipeline (ffmpeg, Remotion, Python) | Ours |
| Backup for hard shots | Google Flow in the browser | Check the free plan's terms before paid ads |

The bottle and label are always added by us from the real product. AI video garbles labels.
The voice used so far comes from an unofficial route to Microsoft's voices. Before paid ads, replace it with a licensed or local voice, or use only humming and text.

## Steps, with a stop after each one
1. **Mac check.** `mac/check_my_mac.sh`
2. **Cast her.** 8 women, pick one. Nothing is animated before this.
3. **One moving test:** her on the train, 5 seconds. If it is not clearly better than the Blender version, stop.
4. **All 15 start pictures** as a storyboard. Fix the story here, where changes are cheap.
5. **Render the clips,** overnight if needed.
6. **Edit** with sound and text. Check for jumps, readability and loudness.

## Rules
- She is healthy on the train. The first difference shows in the morning.
- The sick side is shown, but no words say Shibui prevents or cures anything. She rinses at the end and we do not show her getting better from it. Sick next to healthy can still be read as a health claim, so get it checked before paid ads.
- Put "Made with AI" in the caption and switch on the platform's AI label.
- Shibui feeling: calm, warm, real materials, small smiles.
