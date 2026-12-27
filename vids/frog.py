"""Blender cartoon reel: "The Frog". The idiom "a frog in your throat", taken literally.
Mika's long day grows a little frog; at home she does the Japanese gargle ritual with Shibui,
and it turns out the frog loves the shower."""
RATE = "+4%"
END_HOLD = 1.8
LEAD = {"hook": 2.1}  # the ribbit gag plays before the first line
SCENES = [
    ("hook", [("Ever get a frog in your throat?", 0.3), ("Mika did.", 0.5)]),
    ("day", [("It showed up around coffee number three.", 0.35), ("Then came the freezing air con.", 0.35), ("And a two-hour call.", 0.7)]),
    ("evening", [("By evening, it had moved in.", 0.8)]),
    ("japan", [("So Mika did what people in Japan do when they get home.", 0.3)]),
    ("gargle", [("She gargled.", 1.4)]),
    ("ingredients", [("Sea salt, green tea and mint, for twenty seconds.", 0.6)]),
    ("frog", [("And the frog?", 0.3), ("Turns out it loved the shower.", 0.9)]),
    ("cta", [("Shibui. A shower for your throat.", 0.4)]),
]
DISPLAY = {"twenty": "20", "two-hour": "two-hour"}
