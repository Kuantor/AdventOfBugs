"""Runs every snippet for real: the right option must be exactly what the program prints."""
import os
import sqlite3
import subprocess
import sys
from pathlib import Path

import pytest

from backend.bugs import BUGS

FRONTEND = Path(__file__).parent.parent / "frontend"
ENV = {**os.environ, "PYTHONUTF8": "1"}


def run(cmd, cwd=None):
    r = subprocess.run(cmd, capture_output=True, encoding="utf-8", timeout=60, env=ENV, cwd=cwd)
    assert r.returncode == 0, r.stdout + r.stderr
    return r.stdout.strip()


def output(bug, tmp_path):
    if bug.lang == "SQL":
        *setup, query = [s for s in bug.code.split(";") if s.strip()]
        with sqlite3.connect(":memory:") as db:
            for s in setup:
                db.execute(s)
            return str(db.execute(query).fetchone()[0])
    if bug.lang == "React":
        return run(["node", "tools/render.mjs", bug.code], cwd=FRONTEND)
    suffix = {"Python": ".py", "FastAPI": ".py", "JavaScript": ".js", "TypeScript": ".ts"}[bug.lang]
    file = tmp_path / f"snippet{suffix}"
    file.write_text(bug.code, encoding="utf-8")
    if bug.lang == "TypeScript":  # the claim is also that the compiler accepts it
        run(["node", str(FRONTEND / "node_modules/typescript/bin/tsc"), "--noEmit", "--strict", "--target", "es2022", str(file)], cwd=tmp_path)
    return run([sys.executable if suffix == ".py" else "node", str(file)])


@pytest.mark.parametrize("bug", BUGS, ids=[f"{i:02}-{b.lang}" for i, b in enumerate(BUGS, 1)])
def test_right_option_is_the_real_output(bug, tmp_path):
    assert output(bug, tmp_path) == bug.options[bug.answer]
