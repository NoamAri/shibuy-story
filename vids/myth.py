"""Ad 2: "Myth or fact?" quiz in a hand-drawn notebook style."""
RATE = "+6%"
END_HOLD = 1.8
LEAD = {}
SCENES = [
    ("intro", [("Myth or fact? Three things about your throat.", 0.35)]),
    ("q1", [("One. Your throat cleans itself.", 1.3), ("Fact!", 0.25),
            ("Sticky mucus and tiny hairs called cilia sweep out dust, all day long.", 0.4)]),
    ("q2", [("Two. So it never needs a hand.", 1.3), ("Myth.", 0.25),
            ("Dry air, long flights and long days slow that cleaning down.", 0.4)]),
    ("q3", [("Three. Gargling is only for when you're sick.", 1.3), ("Myth.", 0.25),
            ("In Japan, gargling when you get home is an everyday habit. It's called oo-guy.", 0.4)]),
    ("product", [("That's the idea behind Shibui. A twenty-second daily rinse with sea salt, green tea and mint.", 0.35)]),
    ("cta", [("How many did you get right? Tell us in the comments.", 0.3)]),
]
DISPLAY = {"oo-guy": "ugai", "twenty-second": "20-second"}
