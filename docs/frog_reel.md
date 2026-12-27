# Shibui reel: "The Frog" (Blender cartoon, 9:16, ~35 s)

## Idea
In English, a hoarse, scratchy voice is "a frog in your throat". The reel takes the idiom literally: a small, cute frog shows up during Mika's long day, grows with every throat-drying moment, and has moved in by evening. At home she does the Japanese gargle ritual with Shibui, and the frog hops out into the sink, because it turns out it loved the shower.

The brand line "A shower for your throat" becomes the punchline instead of a slogan bolted on at the end.

## Story (voice: Sonia)
| Beat | Line | Picture |
|---|---|---|
| Hook | "Ever get a frog in your throat? Mika did." | Mika opens her mouth on a call and goes **RIBBIT!** A tiny frog pops up from behind her laptop. |
| Day | "It showed up around coffee number three. Then came the freezing air con. And a two-hour call." | Coffee cups stack up, the air con blows snow, the headset goes on, the clock spins. With each one the frog hops closer and grows. |
| Evening | "By evening, it had moved in." | Home. The frog rides on her head with a little suitcase. Mika's eyes are tired. |
| Ritual | "So Mika did what people in Japan do when they get home." | Close-up: two pumps of Shibui, water pours into the cup. |
| Gargle | "She gargled. Sea salt, green tea and mint, for twenty seconds." | Head back, eyes closed, bubbles. Salt, tea leaf and mint pop up one by one. |
| Payoff | "And the frog? Turns out it loved the shower." | The frog hops into the sink, puts on a pink shower cap and relaxes under the tap. Mika hums. |
| End | "Shibui. A shower for your throat." | Wide shot, the cream end card rises: ensō logo, wordmark, tagline, "Join the waitlist". |

## Why it should work
- **Hook in the first second:** a person croaking is a surprise, and it stops the scroll with no text needed.
- **Instantly relatable:** coffee, air con and long calls are the real things that dry out a throat, shown as a running gag.
- **The product solves the story:** the ritual is the turning point, and the frog leaving is the visual payoff.
- **Shareable character:** the frog can return in a series (the frog on a flight, the frog at a concert, the frog in winter).
- **Works on mute:** big word-by-word captions and comic sound words.

## Claims
The reel says nothing about colds, infections or prevention. A "frog in your throat" is an everyday comfort feeling, and Shibui is shown as a daily gargle ritual. The ingredient line only names what is in the bottle.

## How it is made
| Step | File |
|---|---|
| Script and timing | `vids/frog.py`, then `python vpipe.py frog` (TTS, music and SFX mix, timings) |
| 3D animation | `blender/frog_reel.py`: everything is modeled, shaded and keyed in code. It uses cel shading with ink outlines, and the animation is locked to the voice timings. Renders headless with EEVEE at 24 fps. |
| Sound | `vids/frog_audio.py`: pizzicato and marimba score, plus cartoon foley (ribbits, boings, pump, pour, gargle, tap) on the animation beats |
| Captions and end card | `remotion/src/v/frog/Frog.tsx`: layered over the Blender render |

Render commands:

```
~/.venv-blender/bin/python blender/frog_reel.py stills 30,300,600            # quick check
PCT=75 SAMPLES=4 ~/.venv-blender/bin/python blender/frog_reel.py anim 1 849  # all frames, ~6 s each on CPU
```
