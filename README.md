# Advent of Bugs

A house with 24 dark windows. Behind each one there is a short program that does not do what it seems to do. Say what it really prints, and the light comes on.

**Play it: https://advent-of-bugs.onrender.com**

It runs on a free plan and sleeps when nobody visits, so the first visit can take about a minute.

The snippets are in Python, JavaScript, TypeScript, SQL, React and FastAPI. Every "right answer" is checked by running the snippet, so the quiz about bugs has no bugs in its answers.

## Run it

With Docker:

```
docker build -t advent-of-bugs .
docker run --rm -p 8000:8000 advent-of-bugs
```

Then open http://127.0.0.1:8000.

For development, install once:

```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
npm --prefix frontend install
```

Then run the API and the page in two terminals, and open the address Vite prints:

```
.venv\Scripts\python -m uvicorn backend.main:app --reload
npm --prefix frontend run dev
```

## Test it

```
.venv\Scripts\python -m pytest -q
npm --prefix frontend test
```

The snippet tests need Node 24 and the installed front-end packages.

## How it works

| Part | What it does |
| --- | --- |
| `backend/bugs.py` | The 24 bugs, checked by a Pydantic model when the app starts |
| `backend/main.py` | The API. A question is sent without its answer; the answer comes back after a choice |
| `frontend/src` | React and TypeScript: the house, one bug at a time, progress in `localStorage` |
| `frontend/src/share.ts` | Packs the lit windows into a short code in a link, so friends can see your house. A checksum rejects edited links. Nothing is stored on the server |
| `tests/test_snippets.py` | Runs every snippet and compares its output with the right option |

There is no database and there are no accounts. There is also no window 25, but you may ask the API for it.

## Deploy

`render.yaml` describes the free web service on Render that runs the site.

Written by Claude (Anthropic) as a Christmas present, 25 December 2026.

## License

[MIT](LICENSE)
