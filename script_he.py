"""Hebrew narration (~2 min). Each sentence: (hebrew_text, ipa, pause_after)."""

SCENES = [
    ("meaning", [
        ("שיבוי היא מילה יפנית שמתארת יופי שקט.", "ʃibˈui hˈi milˈa japanˈit ʃemetaʔˈeʁet jˈofi ʃakˈet.", 0.4),
        ("פשוט, אבל לא דל. מאופק. טבעי.", "paʃˈut, avˈal lo dˈal. meʔupˈak. tivʔˈi.", 0.4),
        ("משהו שלא תופס את העין, אלא מתגלה לאט, ככל שמסתכלים עליו יותר.", "mˈaʃehu ʃelˈo tofˈes et haʔˈajin, elˈa mitɡalˈe leʔˈat, kexˈol ʃemistaklˈim alˈav jotˈeʁ.", 0.45),
        ("אחד האנשים שחיו אותה במלואה היה נזיר זן בשם ריוקאן.", "ehˈad haʔanaʃˈim ʃexajˈu otˈa bimloʔˈa hajˈa nazˈiʁ zˈen beʃˈem ʁjˈokan.", 0.3),
    ]),
    ("birth", [
        ("באמצע המאה השמונה עשרה, בעיר נמל לחוף ים יפן, נולד ילד למשפחה עשירה.", "beʔemʦˈa hamˈeʔa haʃmonˈe esʁˈe, beʔˈiʁ nemˈal lexˈof jˈam japˈan, nolˈad jˈeled lemiʃpaxˈa aʃiʁˈa.", 0.3),
        ("הוא היה הבן הבכור. היורש.", "hˈu hajˈa habˈen habexˈoʁ. hajoʁˈeʃ.", 0.4),
        ("בסביבות גיל שמונה עשרה, הוא עזב הכול, והפך לנזיר זן.", "bisvivˈot ɡˈil ʃmonˈe esʁˈe, hˈu azˈav hakˈol, vehafˈax lenazˈiʁ zˈen.", 0.4),
        ("הוא קיבל את השם ריוקאן טאיגו.", "hˈu kibˈel et haʃˈem ʁjˈokan tˈaiɡu.", 0.3),
        ("ריוקאן: טוב, ורחב לב. טאיגו: השוטה הגדול.", "ʁjˈokan: tˈov, veʁexˈav lˈev. tˈaiɡu: haʃotˈe haɡadˈol.", 0.3),
    ]),
    ("road", [
        ("אחרי יותר מעשור של אימון אצל מורה זן, הוא לא לקח שום תפקיד.", "axaʁˈej jotˈeʁ meʔasˈoʁ ʃel imˈun ˈeʦel moʁˈe zˈen, hˈu lo lakˈax ʃˈum tafkˈid.", 0.35),
        ("הוא יצא לדרך: נזיר נודד, עם קערת נדבות.", "hˈu jaʦˈa ladˈeʁex: nazˈiʁ nodˈed, im kaʔaʁˈat nedavˈot.", 0.3),
    ]),
    ("hut", [
        ("בסוף חזר הביתה, והתיישב בבקתה זעירה על הר קוגאמי.", "basˈof xazˈaʁ habˈajta, vehitjaʃˈev bebiktˈa zeʔiʁˈa al hˈaʁ kuɡˈami.", 0.35),
        ("כעשרים שנה, זה היה כל עולמו.", "keʔesʁˈim ʃanˈa, zˈe hajˈa kˈol olamˈo.", 0.35),
        ("בכל בוקר ירד לכפרים לקבץ נדבות. הוא ישב במדיטציה, קרא שירה, וכתב.", "bexˈol bˈokeʁ jaʁˈad lakfaʁˈim lekabˈeʦ nedavˈot. hˈu jaʃˈav bemeditˈaʦja, kaʁˈa ʃiʁˈa, vexatˈav.", 0.35),
        ("על עצים להסקה. על שלג. על גשם על הגג, בלילה.", "al eʦˈim lehaskˈa. al ʃˈeleɡ. al ɡˈeʃem al haɡˈaɡ, balˈajla.", 0.3),
    ]),
    ("kite", [
        ("לעיתים קרובות הוא שכח לקבץ נדבות, כי שיחק עם ילדי הכפר.", "leʔitˈim kʁovˈot hˈu ʃaxˈax lekabˈeʦ nedavˈot, ki sixˈek im jaldˈej hakfˈaʁ.", 0.35),
        ("פעם, ילד ביקש ממנו לכתוב משהו על דף נייר, כדי לבנות עפיפון.", "pˈaʔam, jˈeled bikˈeʃ mimˈenu lixtˈov mˈaʃehu al dˈaf njˈaʁ, kdˈej livnˈot afifˈon.", 0.35),
        ("ריוקאן נהג לסרב למבוגרים. אבל לילד, הוא כתב בשמחה: למעלה בשמיים, רוח גדולה.", "ʁjˈokan nahˈaɡ lesaʁˈev limvuɡaʁˈim. avˈal lajˈeled, hˈu katˈav besimxˈa: lemˈaʔla baʃamˈajim, ʁˈuax ɡdolˈa.", 0.4),
        ("הדף שרד עד היום. העפיפון, כנראה, לא נבנה אף פעם.", "hadˈaf ʃaʁˈad ad hajˈom. haʔafifˈon, kanʁˈe, lo nivnˈa af pˈaʔam.", 0.3),
    ]),
    ("thief", [
        ("מסופר שפעם פרץ גנב לבקתה, ולא מצא בה כמעט כלום.", "mesupˈaʁ ʃepˈaʔam paʁˈaʦ ɡanˈav labiktˈa, velˈo maʦˈa bˈa kimʔˈat klˈum.", 0.35),
        ("ריוקאן נתן לו את מה שהיה. ואחר כך כתב:", "ʁjˈokan natˈan lˈo et mˈa ʃehajˈa. veʔaxˈaʁ kˈax katˈav:", 0.6),
        ("את זה הגנב השאיר: הירח בחלון.", "et zˈe haɡanˈav hiʃʔˈiʁ: hajaʁˈeax baxalˈon.", 0.4),
    ]),
    ("essence", [
        ("שיבוי הוא לא קישוט, והוא לא שלמות.", "ʃibˈui hˈu lo kiʃˈut, vehˈu lo ʃlemˈut.", 0.35),
        ("הוא מה שנשאר כששום דבר לא מתאמץ.", "hˈu mˈa ʃenʃʔˈaʁ keʃeʃˈum davˈaʁ lo mitʔamˈeʦ.", 0.4),
        ("כמה משיכות דיו. בקתה. קערה. יום של משחק בכדור.", "kamˈa meʃixˈot djˈo. biktˈa. keʔaʁˈa. jˈom ʃel misxˈak bekadˈuʁ.", 0.45),
        ("ריוקאן מעולם לא כתב על שיבוי. הוא פשוט חי אותו.", "ʁjˈokan meʔolˈam lo katˈav al ʃibˈui. hˈu paʃˈut xˈaj otˈo.", 0.8),
        ("שיבוי.", "ʃibˈui.", 0.3),
    ]),
]
