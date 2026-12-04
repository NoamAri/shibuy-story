"""shibui science explainer (9:16, ~50 s): what your throat does all day, why gargling helps, what is in Shibui.
Each line: (text_for_tts, pause_after). Captions are built word by word from the voice's own word timings.
Facts and sources (keep claims about plain-water gargling, not about the product):
- ~11,000 L of air a day: resting adult, ~7-8 L/min (American Lung Association).
- Cilia beat about 10-15 times a second (mucociliary clearance reviews).
- Satomura et al., Am J Prev Med 2005: 387 healthy adults, plain water gargling 3x/day, ~36% fewer URTIs (HR 0.60).
- Ectoine: first described 1985 (Galinski & Trueper) in salt-loving bacteria; a compatible solute that holds water."""

SCENES = [
    ("hook", [
        ("You breathe about eleven thousand liters of air a day.", 0.25),
        ("That's roughly seventy bathtubs.", 0.5),
    ]),
    ("air", [
        ("And it's not just air.", 0.2),
        ("Dust. Pollen. Smoke. Tiny bits of the city.", 0.45),
    ]),
    ("defense", [
        ("Luckily, your throat has a cleaning crew.", 0.15),
        ("A sticky layer of mucus catches the mess,", 0.1),
        ("and tiny hairs called cilia sweep it away, up to fifteen times a second.", 0.4),
    ]),
    ("problem", [
        ("But dry air, long flights and long days slow the crew down.", 0.5),
    ]),
    ("japan", [
        ("In Japan, people gargle when they get home. It's called oo-guy.", 0.25),
        ("In one study, people who gargled plain water caught about a third fewer colds.", 0.45),
    ]),
    ("product", [
        ("Shibui turns that habit into a daily ritual.", 0.2),
        ("Sea salt to rinse. Green tea and mint to refresh.", 0.15),
        ("And ectoin, a molecule salt-loving microbes use to hold on to water.", 0.4),
    ]),
    ("ritual", [
        ("Pour. Gargle for twenty seconds. Breathe.", 0.5),
    ]),
    ("cta", [
        ("Shibui. A shower for your throat.", 0.3),
        ("Join the waitlist.", 0.3),
    ]),
]
# how a spoken word should be written in the captions
DISPLAY = {"oo-guy": "ugai", "Oo-guy": "Ugai", "eleven": "11,000", "thousand": "", "seventy": "70", "fifteen": "15", "twenty": "20", "three": "3"}
