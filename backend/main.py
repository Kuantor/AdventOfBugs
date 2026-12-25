"""The API gives a door's question without its answer; the answer comes back only after a choice."""
from pathlib import Path as FilePath
from typing import Annotated

from fastapi import FastAPI, HTTPException, Path
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from .bugs import BUGS, Bug, Lang

app = FastAPI(title="Advent of Bugs", description="24 windows, one bug behind each. There is no window 25, but do try.")


class Door(BaseModel):
    number: int
    lang: Lang


class Question(Door):
    title: str
    code: str
    options: list[str]


class Choice(BaseModel):
    choice: int


class Verdict(BaseModel):
    correct: bool
    answer: int
    why: str
    fix: str


Number = Annotated[int, Path(description="Window number, 1–24")]


def find(number: int) -> Bug:
    if number == 25:
        raise HTTPException(418, "There is no window 25. It is Christmas, and I am a teapot. Go and drink some tea.")
    if not 1 <= number <= len(BUGS):
        raise HTTPException(404, "Not even Santa has this window.")
    return BUGS[number - 1]


@app.get("/api/doors")
def doors() -> list[Door]:
    return [Door(number=i, lang=b.lang) for i, b in enumerate(BUGS, 1)]


@app.get("/api/doors/{number}")
def question(number: Number) -> Question:
    b = find(number)
    return Question(number=number, lang=b.lang, title=b.title, code=b.code, options=b.options)


@app.post("/api/doors/{number}/answer")
def answer(number: Number, body: Choice) -> Verdict:
    b = find(number)
    if not 0 <= body.choice < len(b.options):
        raise HTTPException(422, "No such option. The elves checked twice.")
    return Verdict(correct=body.choice == b.answer, answer=b.answer, why=b.why, fix=b.fix)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ho-ho-ho"}


DIST = FilePath(__file__).parent.parent / "frontend" / "dist"
if DIST.is_dir():
    app.mount("/", StaticFiles(directory=DIST, html=True), name="site")
