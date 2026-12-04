"""Make the Hebrew narration with Microsoft's Israeli voice "Hila".
Run on your own computer (needs internet):
    pip install edge-tts
    python make_hila.py
It creates hila_narration.zip next to this file. Upload that zip to the chat.
"""
import asyncio, zipfile, pathlib
import edge_tts

VOICE = "he-IL-HilaNeural"
RATE = "-6%"
SENTENCES = [
    ("meaning_0", "שיבוי היא מילה יפנית שמתארת יופי שקט."),
    ("meaning_1", "פשוט, אבל לא דל. מאופק. טבעי."),
    ("meaning_2", "משהו שלא תופס את העין, אלא מתגלה לאט, ככל שמסתכלים עליו יותר."),
    ("meaning_3", "אחד האנשים שחיו אותה במלואה היה נזיר זן בשם ריוקאן."),
    ("birth_0", "באמצע המאה השמונה עשרה, בעיר נמל לחוף ים יפן, נולד ילד למשפחה עשירה."),
    ("birth_1", "הוא היה הבן הבכור. היורש."),
    ("birth_2", "בסביבות גיל שמונה עשרה, הוא עזב הכול, והפך לנזיר זן."),
    ("birth_3", "הוא קיבל את השם ריוקאן טאיגו."),
    ("birth_4", "ריוקאן: טוב, ורחב לב. טאיגו: השוטה הגדול."),
    ("road_0", "אחרי יותר מעשור של אימון אצל מורה זן, הוא לא לקח שום תפקיד."),
    ("road_1", "הוא יצא לדרך: נזיר נודד, עם קערת נדבות."),
    ("hut_0", "בסוף חזר הביתה, והתיישב בבקתה זעירה על הר קוגאמי."),
    ("hut_1", "כעשרים שנה, זה היה כל עולמו."),
    ("hut_2", "בכל בוקר ירד לכפרים לקבץ נדבות. הוא ישב במדיטציה, קרא שירה, וכתב."),
    ("hut_3", "על עצים להסקה. על שלג. על גשם על הגג, בלילה."),
    ("kite_0", "לעיתים קרובות הוא שכח לקבץ נדבות, כי שיחק עם ילדי הכפר."),
    ("kite_1", "פעם, ילד ביקש ממנו לכתוב משהו על דף נייר, כדי לבנות עפיפון."),
    ("kite_2", "ריוקאן נהג לסרב למבוגרים. אבל לילד, הוא כתב בשמחה: למעלה בשמיים, רוח גדולה."),
    ("kite_3", "הדף שרד עד היום. העפיפון, כנראה, לא נבנה אף פעם."),
    ("thief_0", "מסופר שפעם פרץ גנב לבקתה, ולא מצא בה כמעט כלום."),
    ("thief_1", "ריוקאן נתן לו את מה שהיה. ואחר כך כתב:"),
    ("thief_2", "את זה הגנב השאיר: הירח בחלון."),
    ("essence_0", "שיבוי הוא לא קישוט, והוא לא שלמות."),
    ("essence_1", "הוא מה שנשאר כששום דבר לא מתאמץ."),
    ("essence_2", "כמה משיכות דיו. בקתה. קערה. יום של משחק בכדור."),
    ("essence_3", "ריוקאן מעולם לא כתב על שיבוי. הוא פשוט חי אותו."),
    ("essence_4", "שיבוי."),
]

async def main():
    out = pathlib.Path("hila_narration"); out.mkdir(exist_ok=True)
    for key, text in SENTENCES:
        await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(out / f"{key}.mp3"))
        print("ok", key)
    with zipfile.ZipFile("hila_narration.zip", "w") as z:
        for f in sorted(out.glob("*.mp3")):
            z.write(f, f.name)
    print("Done: hila_narration.zip")

asyncio.run(main())
