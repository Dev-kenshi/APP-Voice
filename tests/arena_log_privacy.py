"""GAME-195: captura registros locais durante uma sessão com dados sintéticos."""
import io
import logging
from contextlib import redirect_stderr, redirect_stdout
from unittest.mock import patch

from test_arena import TestArena


def check():
    out = io.StringIO()
    logs = logging.StreamHandler(out)
    root = logging.getLogger()
    old_level = root.level
    case = TestArena()
    markers = ("escolha-sintetica-A", "escolha-sintetica-B")
    try:
        root.addHandler(logs)
        root.setLevel(logging.INFO)
        with redirect_stdout(out), redirect_stderr(out):
            case.setUp()
            deck = [dict(prompt=f"Questão sintética {i}", options=list(markers), answer=1,
                         explanation="Explicação sintética") for i in range(5)]
            with patch("services.arena.deck", return_value=deck):
                case.iniciar()
            p, q = case.cred
            case.ok(0, "answer", **p, round=1, choice=0)
            case.ok(1, "answer", **q, round=1, choice=1)
            final = case.ok(0, "state", **p)
            assert final["feedback"][-1]["choices"] == list(markers)
            case.ok(0, "leave", **p)
    finally:
        case.doCleanups()
        root.removeHandler(logs)
        root.setLevel(old_level)
    observed = out.getvalue()
    assert observed.count("POST http://testserver/api/arena") >= 7, "captura vazia"
    assert not any(s in observed for s in (*markers, p["token"], q["token"]))
    return True
