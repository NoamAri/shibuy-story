"""shibui Instagram ad (9:16, ~30 s). Each line: (text_for_tts, on_screen, pause_after).
The on-screen text is the design (the ad must work with sound off); it is drawn by scenes_ad.js.
The name is written plainly ("Shibui"): Sonia then says shi-BOO-ee, stress on the middle syllable, as in Japanese. Spelling it "shee-boo-ee" made her stress the first syllable. No medical claims."""

SCENES = [
    ("hook", [
        ("You wash your hands.", "You wash your hands.", 0.12),
        ("Your face.", "Your face.", 0.08),
        ("Your hair.", "Your hair.", 0.45),
        ("But your throat?", "But your throat?", 0.6),
    ]),
    ("air", [
        ("Every day, it breathes the city in.", "Every day, it breathes the city in.", 0.15),
        ("Dust. Dry air. Crowded trains. Long flights.", "", 0.45),
    ]),
    ("japan", [
        ("In Japan, people gargle every time they come home.", "In Japan, you gargle every time you come home.", 0.5),
    ]),
    ("reveal", [
        ("Meet Shibui.", "Meet shibui.", 0.25),
        ("A daily rinse, for your throat.", "A daily rinse for your throat.", 0.45),
    ]),
    ("ritual", [
        ("Pour.", "Pour.", 0.2),
        ("Gargle, for twenty seconds.", "Gargle 20 seconds.", 0.25),
        ("Spit.", "Spit.", 0.2),
        ("Breathe.", "Breathe.", 0.5),
    ]),
    ("clean", [
        ("No alcohol. No sting. Just clean.", "", 0.5),
    ]),
    ("cta", [
        ("A shower for your throat.", "A shower for your throat.", 0.35),
        ("Join the waitlist.", "Join the waitlist.", 0.3),
    ]),
]
