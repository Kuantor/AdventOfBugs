import pytest
from fastapi.testclient import TestClient

from backend.bugs import BUGS
from backend.main import app

client = TestClient(app)


def test_there_are_24_doors():
    assert [d["number"] for d in client.get("/api/doors").json()] == list(range(1, 25))


@pytest.mark.parametrize("n", range(1, 25))
def test_question_does_not_leak_the_answer(n):
    r = client.get(f"/api/doors/{n}")
    assert r.status_code == 200
    assert set(r.json()) == {"number", "lang", "title", "code", "options"}


@pytest.mark.parametrize("n", range(1, 25))
def test_only_the_right_choice_is_correct(n):
    bug = BUGS[n - 1]
    got = [client.post(f"/api/doors/{n}/answer", json={"choice": i}).json()["correct"] for i in range(len(bug.options))]
    assert got == [i == bug.answer for i in range(len(bug.options))]


@pytest.mark.parametrize("n, status", [(0, 404), (-1, 404), (25, 418), (26, 404), ("kitten", 422)])
def test_wrong_doors(n, status):
    assert client.get(f"/api/doors/{n}").status_code == status


@pytest.mark.parametrize("body", [{"choice": 4}, {"choice": -1}, {"choice": "kitten"}, {}])
def test_wrong_choices(body):
    assert client.post("/api/doors/1/answer", json=body).status_code == 422
