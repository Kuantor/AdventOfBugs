"""24 bugs. `code` is a complete program: tests/test_snippets.py runs each one and compares its output with the right option."""
from typing import Literal

from pydantic import BaseModel, model_validator

Lang = Literal["Python", "JavaScript", "TypeScript", "SQL", "React", "FastAPI"]


class Bug(BaseModel):
    lang: Lang
    title: str
    code: str
    options: list[str]
    answer: int
    why: str
    fix: str

    @model_validator(mode="after")
    def answer_exists(self):
        if not 0 <= self.answer < len(self.options) or len(set(self.options)) != len(self.options):
            raise ValueError(f"bad options in {self.title!r}")
        return self


def bug(lang, title, code, options, answer, why, fix):
    return Bug(lang=lang, title=title, code=code.strip("\n"), options=options, answer=answer, why=why, fix=fix)


BUGS: list[Bug] = [
    bug("Python", "The bottomless sack", """
def pack(gift, sack=[]):
    sack.append(gift)
    return sack

pack("lego")
print(pack("kitten"))
""", ["['kitten']", "['lego', 'kitten']", "['lego']", "TypeError"], 1,
        "A default value is created once, when Python reads the def line. Every call shares the same sack, and the lego is still in it.",
        "Use sack=None, then inside: if sack is None: sack = []."),
    bug("JavaScript", "Sleighs by weight", """
const weights = [100, 9, 25];
weights.sort();
console.log(weights.join(" "));
""", ["9 25 100", "100 9 25", "100 25 9", "25 9 100"], 2,
        "Without a compare function, sort() turns numbers into strings. In a dictionary, \"100\" comes before \"25\", and \"25\" before \"9\".",
        "weights.sort((a, b) => a - b)"),
    bug("Python", "The missing comma", """
gifts = [
    "doll",
    "train"
    "book",
]
print(len(gifts))
""", ["3", "1", "SyntaxError", "2"], 3,
        "There is no comma after \"train\", and Python silently glues two neighbouring strings together. Somebody is getting a \"trainbook\".",
        "Put a comma after every item, the last one included. The ruff linter can catch this."),
    bug("SQL", "Modest Mary", """
CREATE TABLE letters (child TEXT, wish TEXT);
INSERT INTO letters VALUES
  ('Oscar', 'kitten'), ('Mary', NULL), ('Dennis', 'coal');

SELECT COUNT(*) FROM letters WHERE wish <> 'coal';
""", ["2", "1", "3", "0"], 1,
        "Mary asked for nothing, so her wish is NULL. NULL <> 'coal' is not true, it is \"unknown\", and her row quietly disappears.",
        "WHERE wish IS DISTINCT FROM 'coal', or add OR wish IS NULL."),
    bug("JavaScript", "Christmas has moved", """
const christmas = new Date(2026, 12, 25);
console.log(christmas.getFullYear());
""", ["2026", "NaN", "RangeError", "2027"], 3,
        "JavaScript counts months from zero, so December is 11. Month 12 is not an error: it is January of the next year.",
        "new Date(2026, 11, 25)"),
    bug("Python", "One single gift", """
gifts = ("kitten")
print(len(gifts))
""", ["6", "1", "TypeError", "0"], 0,
        "The comma makes a tuple, not the brackets. This is just a string in brackets, and it has six letters.",
        'gifts = ("kitten",)'),
    bug("TypeScript", "Santa's safe", """
class Safe {
  private pin = 2512;
}

const safe = new Safe();
console.log(safe["pin"]);
""", ["undefined", "Error: pin is private", "2512", "null"], 2,
        "In TypeScript, private exists only for the type checker. At run time it is an ordinary field, and the compiler allows access with square brackets on purpose.",
        "For a field that is really private, use JavaScript's own: #pin = 2512."),
    bug("Python", "Seats in the sleigh", """
sleigh = [["-"] * 3] * 2
sleigh[0][0] = "elf"
print(sleigh[1])
""", ["['-', '-', '-']", "['elf', '-', '-']", "['elf', 'elf', 'elf']", "IndexError"], 1,
        "Multiplying the outer list copies the reference, not the row. Both rows are the same list, so one elf sits in two places.",
        'sleigh = [["-"] * 3 for _ in range(2)]'),
    bug("JavaScript", "Five candies, give or take two", """
const candies = "5";
console.log(candies + 2, candies - 2);
""", ["7 3", "52 3", "52 NaN", "TypeError"], 1,
        "Plus joins when one side is a string, so you get \"52\". Strings have no minus, so JavaScript turns \"5\" into a number and does the maths.",
        "Convert at the door: const candies = Number(input.value)."),
    bug("Python", "The nice list, sorted", """
names = ["Oscar", "Mary", "Dennis"].sort()
print(names)
""", ["['Dennis', 'Mary', 'Oscar']", "['Oscar', 'Mary', 'Dennis']", "AttributeError", "None"], 3,
        "sort() changes the list in place and returns None. The sorted list did exist, but nobody kept it.",
        'names = sorted(["Oscar", "Mary", "Dennis"])'),
    bug("FastAPI", "The latest gift", """
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/gifts/{name}")
def one(name: str):
    return f"looking for: {name}"

@app.get("/gifts/latest")
def latest():
    return "the latest: kitten"

print(TestClient(app).get("/gifts/latest").json())
""", ["the latest: kitten", "404 Not Found", "looking for: latest", "An error at startup"], 2,
        "FastAPI tries routes from top to bottom and takes the first match. {name} matches anything, even \"latest\".",
        "Declare the fixed path /gifts/latest above /gifts/{name}."),
    bug("JavaScript", "One Christmas tree", """
console.log("🎄".length);
""", ["1", "2", "4", "0"], 1,
        "length counts 16-bit UTF-16 units, not characters. The tree does not fit into one unit, so it takes two.",
        '[..."🎄"].length gives 1. For combined emoji, use Intl.Segmenter.'),
    bug("Python", "Taking out the coal", """
sack = ["coal", "coal", "candy"]
for item in sack:
    if item == "coal":
        sack.remove(item)
print(sack)
""", ["['candy']", "['coal', 'coal', 'candy']", "['coal', 'candy']", "RuntimeError"], 2,
        "After a removal everything shifts left, but the loop moves on. The second piece of coal slid into first place and was skipped.",
        'sack = [item for item in sack if item != "coal"]'),
    bug("SQL", "Half a cake", """
SELECT 1 / 2 AS cake;
""", ["0.5", "1", "NULL", "0"], 3,
        "An integer divided by an integer stays an integer, and the fraction is lost. SQLite and PostgreSQL both do this; MySQL returns 0.5000.",
        "SELECT 1.0 / 2"),
    bug("React", "Has Timmy been nice?", """
function Child({ name, isNice }: { name: string; isNice: boolean }) {
  return <p>{name}: {isNice}</p>;
}

show(<Child name="Timmy" isNice={true} />);
""", ["<p>Timmy: true</p>", "<p>Timmy: 1</p>", "<p>Timmy: </p>", "Error: cannot render a boolean"], 2,
        "React draws nothing for true, false, null and undefined. That is why {condition && <Thing />} works, and why Timmy is still waiting for an answer.",
        '{isNice ? "nice" : "under review"}'),
    bug("Python", "The elves count twice", """
gifts = (g for g in ["kitten", "lego", "train"])
print(len(list(gifts)), len(list(gifts)))
""", ["3 3", "3 0", "0 0", "TypeError"], 1,
        "A generator can be used only once. The first list() took everything, and the second one found an empty sack.",
        "If you need it more than once, make it a list: square brackets instead of round ones."),
    bug("JavaScript", "Santa came back empty-handed", """
function deliver() {
  return
  {
    gift: "kitten"
  }
}
console.log(deliver());
""", ["{ gift: 'kitten' }", "undefined", "SyntaxError", "null"], 1,
        "When a new line follows return, JavaScript adds a semicolon there by itself. The function has already left, and the kitten stays on the doorstep.",
        "Keep the brace on the same line: return {"),
    bug("Python", "Fair rounding", """
print(round(2.5), round(3.5))
""", ["2 4", "3 4", "2 3", "3 3"], 0,
        "Exactly in the middle, Python rounds to the even neighbour. This is banker's rounding: over many sums, the error does not lean to one side.",
        "For money, use decimal and name the rule yourself, such as ROUND_HALF_UP."),
    bug("JavaScript", "Candies per child", """
const plan = ["1", "2", "3"].map(parseInt);
console.log(plan.join(" "));
""", ["1 2 3", "1 NaN NaN", "NaN NaN NaN", "1 1 1"], 1,
        "map passes the value and its index, and parseInt reads the second argument as the number base. So it runs parseInt(\"2\", 1) and parseInt(\"3\", 2), and neither makes sense.",
        '["1", "2", "3"].map(Number)'),
    bug("TypeScript", "Only strings, I promise", """
const names: string[] = ["Oscar"];
const anything: (string | number)[] = names;
anything.push(24);

console.log(typeof names[1]);
""", ["string", "undefined", "number", "A compile error"], 2,
        "Both variables hold the same array. TypeScript lets you view a string[] as a wider type, and a number climbed in through that window.",
        "Take the wider type as read-only: readonly (string | number)[]. Then push does not compile."),
    bug("Python", "Who may see Santa", """
answer = "no"
if answer == "yes" or "maybe":
    print("come in")
else:
    print("see you next year")
""", ["come in", "see you next year", "SyntaxError", "nothing"], 0,
        'Python reads this as (answer == "yes") or "maybe". A non-empty string is always true, so everybody gets in.',
        'if answer in ("yes", "maybe"):'),
    bug("SQL", "Children without gifts", """
CREATE TABLE kids (id INT, name TEXT);
CREATE TABLE gifts (kid_id INT, item TEXT, year INT);
INSERT INTO kids VALUES (1, 'Oscar'), (2, 'Mary');
INSERT INTO gifts VALUES (1, 'kitten', 2026);

SELECT COUNT(*) FROM kids
LEFT JOIN gifts ON gifts.kid_id = kids.id
WHERE gifts.year = 2026;
""", ["2", "0", "1", "3"], 2,
        "LEFT JOIN kept Mary with an empty gift, and WHERE threw her out again, because NULL = 2026 is not true. The LEFT JOIN became a plain JOIN.",
        "Move the condition: ON gifts.kid_id = kids.id AND gifts.year = 2026."),
    bug("JavaScript", "Looking for NaN", """
const sack = [NaN];
console.log(sack.includes(NaN), sack.indexOf(NaN));
""", ["true 0", "false -1", "true -1", "false 0"], 2,
        "NaN is not equal to itself. indexOf compares with ===, so it finds nothing. includes uses a different comparison and does see NaN.",
        "To find its position: sack.findIndex(Number.isNaN)."),
    bug("JavaScript", "Rudolph's double", """
const rudolph = { name: "Rudolph", nose: { color: "red" } };
const clone = { ...rudolph };

clone.name = "Clone";
clone.nose.color = "blue";
console.log(rudolph.name, rudolph.nose.color);
""", ["Rudolph red", "Clone blue", "Clone red", "Rudolph blue"], 3,
        "The three dots copy only the top level. Each reindeer has his own name, but they share one nose.",
        "structuredClone(rudolph), or { ...rudolph, nose: { ...rudolph.nose } }."),
]
