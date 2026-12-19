"""Exercise the workplace-English endpoints on the real FastAPI application."""
import importlib.util
import json
import os
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
API = "/api/v1/work-english"
CRITERIA = ("number", "explanation", "next_step")
SOLUTIONS = {
    "closing-baseline": ("b", "a", "c"),
    "closing-practice": ("c", "b", "a"),
    "closing-transfer": ("a", "c", "b"),
}
MISSIONS = tuple(SOLUTIONS)


class WorkplaceEnglishContract(unittest.TestCase):
    @staticmethod
    def create_app(enabled):
        spec = importlib.util.spec_from_file_location("work_english_test_app", ROOT / "app.py")
        module = importlib.util.module_from_spec(spec)
        with patch.dict(os.environ, {"VOZ_WORK_ENGLISH": "1" if enabled else ""}):
            spec.loader.exec_module(module)
        return module.app

    @classmethod
    def setUpClass(cls):
        cls.app = cls.create_app(True)

    def setUp(self):
        self.client = TestClient(self.app)
        self.addCleanup(self.client.close)

    def test_list_public_missions_without_answers(self):
        reply = self.client.get(f"{API}/missions")
        self.assertEqual(reply.status_code, 200)
        self.assertEqual(set(reply.json()), {"missions"})
        missions = reply.json()["missions"]
        self.assertEqual(len(missions), 3)
        self.assertCountEqual([mission["id"] for mission in missions], MISSIONS)
        for mission in missions:
            self.assertEqual(set(mission), {"id", "title", "brief", "phase", "questions"})
            self.assertCountEqual([question["key"] for question in mission["questions"]], CRITERIA)
            for question in mission["questions"]:
                self.assertEqual(set(question), {"key", "label", "options"})
                self.assertCountEqual([choice["id"] for choice in question["options"]], ("a", "b", "c"))
                self.assertTrue(all(set(choice) == {"id", "label"} for choice in question["options"]))
        public = json.loads((ROOT / "apps/web/work-english-content.json").read_text(encoding="utf-8"))
        self.assertEqual(public, reply.json())
        for path in ("/work-english-content.json", "/work_english_keys.json", "/apps/web/work_english_keys.json"):
            self.assertEqual(self.client.get(path).status_code, 404)

    def test_campaign_entry_only_when_enabled(self):
        with TestClient(self.create_app(False)) as disabled:
            for path in ("/work-english.html", "/work-english.css", "/work-english.js", f"{API}/missions"):
                self.assertEqual(disabled.get(path).status_code, 404)
            self.assertEqual(disabled.post(f"{API}/attempts", json={}).status_code, 404)
            self.assertEqual(disabled.get("/?entrada=trabalho", follow_redirects=False).status_code, 200)
        redirect = self.client.get("/?entrada=trabalho", follow_redirects=False)
        self.assertEqual(redirect.status_code, 307)
        self.assertEqual(redirect.headers["Location"], "/work-english.html")
        self.assertEqual(redirect.headers["Cache-Control"], "no-store")
        page = self.client.get(redirect.headers["Location"])
        self.assertEqual(page.status_code, 200)
        self.assertEqual(page.headers["Cache-Control"], "no-store")
        self.assertEqual(page.headers["X-Robots-Tag"], "noindex, nofollow")
        self.assertIn("connect-src 'self'", page.headers["Content-Security-Policy"])
        self.assertIn("microphone=()", page.headers["Permissions-Policy"])
        self.assertEqual(self.client.get("/", follow_redirects=False).status_code, 200)

    def test_score_three_criteria_per_mission_and_repeat_without_persistence(self):
        for mission_id in MISSIONS:
            with self.subTest(mission=mission_id):
                right = dict(zip(CRITERIA, SOLUTIONS[mission_id]))
                wrong = {criterion: next(option for option in "abc" if option != right[criterion])
                         for criterion in CRITERIA}
                # All-correct, one incorrect at a time, all incorrect, and a clean repeat.
                samples = [(right, [True, True, True])]
                for idx, criterion in enumerate(CRITERIA):
                    expected = [index != idx for index in range(3)]
                    samples.append(({**right, criterion: wrong[criterion]}, expected))
                samples.extend([(wrong, [False, False, False]), samples[0]])
                prior = None
                for answers, expected in samples:
                    result = self.client.post(f"{API}/attempts", json={"mission_id": mission_id, "answers": answers})
                    self.assertEqual(result.status_code, 200)
                    self.assertEqual(result.headers["Cache-Control"], "no-store")
                    score = result.json()
                    self.assertEqual(set(score), {"correct_count", "total", "criteria"})
                    self.assertEqual((score["correct_count"], score["total"]), (sum(expected), 3))
                    self.assertEqual([item["key"] for item in score["criteria"]], list(CRITERIA))
                    self.assertEqual([item["correct"] for item in score["criteria"]], expected)
                    for item in score["criteria"]:
                        self.assertEqual(set(item), {"key", "correct", "feedback"})
                        self.assertTrue(item["feedback"].strip())
                    if all(expected):
                        if prior is not None:
                            self.assertEqual(score, prior)
                        prior = score

    def test_malformed_and_oversized_payloads_are_rejected_without_echo(self):
        endpoint = f"{API}/attempts"
        valid = {"mission_id": MISSIONS[0], "answers": dict.fromkeys(CRITERIA, "a")}
        sentinel = "synthetic-do-not-echo"
        samples = [
            ({"content": b"not JSON", "headers": {"Content-Type": "application/json"}}, 422),
            ({"content": b"[]", "headers": {"Content-Type": "application/json"}}, 422),
            ({"content": b"{}", "headers": {"Content-Type": "text/plain"}}, 415),
            ({"content": b" " * 1025, "headers": {"Content-Type": "application/json"}}, 413),
            ({"json": {**valid, "mission_id": sentinel}}, 404),
            ({"json": {**valid, "name": sentinel}}, 422),
            ({"json": {**valid, "answers": {"number": "a"}}}, 422),
            ({"json": {**valid, "answers": {**valid["answers"], "name": sentinel}}}, 422),
            ({"json": {**valid, "answers": {**valid["answers"], "number": sentinel}}}, 422),
            ({"json": {**valid, "answers": {**valid["answers"], "number": 1}}}, 422),
        ]
        for kwargs, status in samples:
            with self.subTest(kwargs=kwargs, status=status):
                rejected = self.client.post(endpoint, **kwargs)
                self.assertEqual(rejected.status_code, status)
                self.assertNotIn(sentinel, rejected.text)
                self.assertEqual(set(rejected.json()), {"detail"})
