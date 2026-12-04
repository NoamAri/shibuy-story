"""shibui brand film, English narration. Each sentence: (text_for_tts, caption, pause_after).
TTS text spells names the way they should sound (Shibui is written plainly: Sonia says shi-BOO-ee, as in Japanese; ugai = oo-guy, Ryokan = ree-oh-kahn).
Captions stay correctly spelled. Empty caption = the line is shown as on-screen typography instead.
Wording avoids medical claims (no "prevents", "protects", "kills germs")."""

SCENES = [
    ("open", [
        ("Shibui.", "", 1.0),
        ("Quiet beauty. Simple... subtle... deep.", "", 0.7),
    ]),
    ("monk", [
        ("Two hundred years ago, in Japan, there lived a Zen monk named Ree-oh-kahn.", "Two hundred years ago, in Japan, there lived a Zen monk named Ryōkan.", 0.6),
        ("A small hut on a mountain. One bowl. And silence.", "A small hut on a mountain. One bowl. And silence.", 0.7),
        ("He needed almost nothing. And in that, he found everything.", "He needed almost nothing. And in that, he found everything.", 0.8),
    ]),
    ("noise", [
        ("Today, our world is full of noise.", "Today, our world is full of noise.", 0.5),
        ("Trains. Offices. Classrooms. Dry, crowded air.", "Trains. Offices. Classrooms. Dry, crowded air.", 0.5),
        ("And we carry all of it home with us.", "And we carry all of it home with us.", 0.7),
    ]),
    ("ugai", [
        ("In Japan, children learn a simple habit.", "In Japan, children learn a simple habit.", 0.5),
        ("When they come home, they wash their hands, and gargle.", "When they come home, they wash their hands, and gargle.", 0.5),
        ("It's called, oo-guy.", "It's called ugai.", 0.7),
        ("A small moment of clean, between the outside world and home.", "A small moment of clean, between the outside world and home.", 0.8),
    ]),
    ("product", [
        ("Shibui is a daily throat rinse, inspired by this ritual.", "Shibui is a daily throat rinse, inspired by this ritual.", 0.6),
        ("No alcohol. No sting. Gentle enough for the whole family.", "No alcohol. No sting. Gentle enough for the whole family.", 0.6),
        ("A glass bottle, and a glass cup you use again and again.", "A glass bottle, and a glass cup you use again and again.", 0.7),
    ]),
    ("ritual", [
        ("Pour.", "Pour.", 0.6),
        ("Gargle, for twenty seconds.", "Gargle, for twenty seconds.", 0.7),
        ("Spit.", "Spit.", 0.6),
        ("And breathe.", "And breathe.", 0.9),
    ]),
    ("blends", [
        ("Five natural blends, now in development.", "Five natural blends, now in development.", 0.5),
        ("Sea salt. Green tea. Mint and xylitol. Ectoin. And citrus.", "Sea salt. Green tea. Mint and xylitol. Ectoin. And citrus.", 0.6),
        ("And you will choose which one comes first.", "And you will choose which one comes first.", 0.8),
    ]),
    ("end", [
        ("Twenty seconds of quiet. Every day.", "", 0.7),
        ("Join the waitlist for our very first batch.", "", 0.8),
        ("Shibui.", "", 0.4),
    ]),
]
