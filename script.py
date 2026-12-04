"""Narration script: list of scenes, each a list of sentences.
Each sentence: (text, pause_after_seconds)."""

SCENES = [
    ("persimmon", [
        ("Bite into an unripe persimmon, and your whole mouth puckers.", 0.35),
        ("It's dry. Bitter. Astringent.", 0.45),
        ("In Japanese, that taste has a name: shibui.", 0.6),
        ("Which makes it strange that the very same word is also one of the highest compliments you can pay to a work of art.", 0.3),
    ]),
    ("meaning", [
        ("Over the centuries, shibui drifted from the tongue to the eye.", 0.35),
        ("It came to describe a quiet kind of beauty. Simple, but not plain. Restrained. Natural.", 0.35),
        ("Something that doesn't grab your attention, but rewards it, slowly, the longer you look.", 0.5),
        ("It's a hard idea to pin down in words. So instead of defining it, let's meet a man who lived it.", 0.3),
    ]),
    ("birth", [
        ("In seventeen fifty-eight, in a busy port town on the Sea of Japan, a boy named Yamamoto Eizo was born into a wealthy family.", 0.3),
        ("He was the eldest son. The heir.", 0.4),
        ("At around eighteen, he walked away from all of it, and became a Zen monk.", 0.45),
        ("He took the name Ryokan Taigu. Ryokan: good, and broad-hearted. Taigu: the great fool.", 0.3),
    ]),
    ("road", [
        ("He trained for more than a decade under a Zen master named Kokusen, far from home.", 0.35),
        ("When his teacher died, Ryokan didn't take a position. He took to the road, a wandering monk with a begging bowl.", 0.3),
    ]),
    ("hut", [
        ("Years later, he came home, and settled in a tiny hut on Mount Kugami.", 0.3),
        ("It was called Gogo-an: the hut of five measures, named for the daily ration of rice once given to a monk who lived there before him.", 0.35),
        ("For about twenty years, this was his whole life.", 0.35),
        ("Each morning, he walked down to the villages to beg. He meditated. He studied old poetry. And he wrote.", 0.3),
        ("About firewood. About snow. About rain on the roof at night.", 0.6),
        ("Enough to light a fire: the wind brings it, in fallen leaves.", 0.3),
    ]),
    ("kite", [
        ("Often, he forgot to beg at all, because he was busy playing with the village children.", 0.3),
        ("Bouncing a cloth ball. Playing hide and seek.", 0.45),
        ("Once, a child asked him to write something on a sheet of paper, to make a kite.", 0.35),
        ("Ryokan often refused adults who asked for his calligraphy. For the child, he gladly wrote four characters: tenjo taifu. Above in the sky, a great wind.", 0.4),
        ("That sheet still exists today. It seems the kite was never made.", 0.3),
    ]),
    ("thief", [
        ("There's a story that a thief once broke into the hut, and found almost nothing to take.", 0.35),
        ("Ryokan let him have what there was. Then he wrote:", 0.6),
        ("The one thing the thief left: the moon, framed in my window.", 0.3),
    ]),
    ("brush", [
        ("His calligraphy looks, at first glance, almost careless. Thin lines. Uneven. Almost childlike.", 0.35),
        ("Yet people sought it out in his own lifetime, and they still do.", 0.35),
        ("The novelist Natsume Soseki admired its pure, innocent elegance.", 0.3),
    ]),
    ("essence", [
        ("So what does a poor monk have to do with the taste of an unripe persimmon?", 0.5),
        ("Shibui isn't decoration, and it isn't perfection. It's what remains when nothing is trying too hard.", 0.4),
        ("A few strokes of ink. A hut. A bowl. A day spent playing ball.", 0.4),
        ("Quiet, unpolished, and deeper than it first appears.", 0.45),
        ("Ryokan never wrote about shibui. He simply lived it.", 0.3),
    ]),
    ("farewell", [
        ("In his final years, a young nun named Teishin cared for him, and they exchanged poems.", 0.35),
        ("She recorded the verse remembered as his farewell:", 0.7),
        ("First its back, then its face: a maple leaf, falling.", 0.8),
        ("Nothing hidden. Nothing performed.", 0.9),
        ("Shibui.", 0.3),
    ]),
]

# word -> custom IPA (Kokoro / misaki phoneme set)
PRON = {
    "Ryokan": "ɹjˈoʊkɑːn",
    "shibui": "ʃɪbˈuːi",
    "Shibui": "ʃɪbˈuːi",
    "Taigu": "tˈaɪɡuː",
    "Gogo-an": "ɡoʊɡˈoʊ ɑːn",
    "Kugami": "kuːɡˈɑːmi",
    "Kokusen": "kˈoʊkuːsɛn",
    "Eizo": "ˈeɪzoʊ",
    "Teishin": "tˈeɪʃiːn",
    "Natsume": "nɑːtsˈuːmeɪ",
    "Soseki": "sˈoʊsɛki",
    "tenjo": "tˈɛndʒoʊ",
    "taifu": "tˈaɪfuː",
    "Yamamoto": "jɑːmɑːmˈoʊtoʊ",
}
