"""shibui "Come home" film (9:16, ~35 s). A calm, human story: a woman's day, coming home, the 20-second ritual, a breath.
Each line: (text_for_tts, on_screen, pause_after). TTS spells the name as it sounds. No medical claims."""

SCENES = [
    ("hook", [
        ("The kindest twenty seconds of your day.", "The kindest twenty seconds|of your day.", 0.9),
    ]),
    ("day", [
        ("All day, you breathe the world in.", "All day, you breathe|the world in.", 0.25),
        ("Morning trains. Office air. Long conversations.", "", 0.6),
    ]),
    ("home", [
        ("Then you come home.", "Then you come home.", 0.9),
    ]),
    ("pour", [
        ("Pour a little.", "Pour a little.", 0.4),
    ]),
    ("gargle", [
        ("Gargle, for twenty seconds.", "Gargle for 20 seconds.", 0.5),
        ("And let the day go.", "Let the day go.", 0.6),
    ]),
    ("breathe", [
        ("Now, breathe.", "Now, breathe.", 1.3),
    ]),
    ("product", [
        ("shee-boo-ee.", "", 0.35),
        ("A daily rinse for your throat.", "A daily rinse for your throat.", 0.3),
        ("Gentle, alcohol free, and made for every day.", "Gentle · Alcohol free · Every day", 0.6),
    ]),
    ("end", [
        ("Come home to your breath.", "Come home to your breath.", 0.4),
        ("Join the waitlist.", "Join the waitlist.", 0.3),
    ]),
]
