"""Ad 3: "You're gargling wrong" - the Japanese two-step, in manga style."""
RATE = "+6%"
END_HOLD = 1.8
LEAD = {}
SCENES = [
    ("hook", [("You've probably been gargling wrong.", 0.35)]),
    ("japan", [("In Japan, a proper gargle has two steps.", 0.15), ("And both are named after their sound.", 0.35)]),
    ("buku", [("Step one. Boo-koo, boo-koo.", 0.2), ("Swish water around your mouth, cheeks puffed. Then spit.", 0.35)]),
    ("gara", [("Step two. Gah-rah, gah-rah.", 0.2), ("Tilt your head back, look up, and gargle deep in your throat.", 0.15),
              ("About fifteen seconds. Then once more.", 0.35)]),
    ("product", [("Shibui is made for step two. Sea salt, green tea and mint.", 0.3)]),
    ("cta", [("Boo-koo boo-koo. Gah-rah gah-rah. Shibui.", 0.3)]),
]
DISPLAY = {"Boo-koo,": "buku", "boo-koo.": "buku.", "Gah-rah,": "gara", "gah-rah.": "gara.", "Boo-koo": "buku", "boo-koo": "buku",
           "Gah-rah": "gara", "gah-rah": "gara", "fifteen": "15"}
