"""Ad 1: "Things your throat survived today". Kinetic typography, bold colour blocks, a receipt pay-off."""
RATE = "+10%"
END_HOLD = 1.6
LEAD = {"open": 0.2}
SCENES = [
    ("open", [("Things your throat survived today.", 0.3)]),
    ("coffee", [("Three coffees.", 0.12)]),
    ("ac", [("Eight hours of office air con.", 0.12)]),
    ("meeting", [("A meeting where you did all the talking.", 0.12)]),
    ("commute", [("The commute home.", 0.12)]),
    ("gym", [("The gym.", 0.12)]),
    ("dinner", [("And one very loud dinner.", 0.35)]),
    ("receipt", [("It handled all of it, without a word.", 0.35)]),
    ("give", [("So give it twenty seconds back.", 0.3)]),
    ("product", [("Shibui. A daily throat rinse with sea salt, green tea and mint.", 0.3)]),
    ("cta", [("Shibui. A shower for your throat.", 0.3)]),
]
DISPLAY = {"twenty": "20", "Eight": "8", "Three": "3"}
