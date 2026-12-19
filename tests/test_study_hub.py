"""Verify opt-in isolation and the first-party study hub manifest."""
import importlib
import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient


class StudyHubContract(unittest.TestCase):
    def client(self, enabled):
        with patch.dict(os.environ, {"VOZ_STUDY_HUB": str(int(enabled))}):
            module = importlib.reload(importlib.import_module("app"))
        client = TestClient(module.app)
        self.addCleanup(client.close)
        return client

    def test_default_stays_dark_and_does_not_redirect_home(self):
        client = self.client(False)
        self.assertEqual(client.get("/?entrada=central-estudos", follow_redirects=False).status_code, 200)
        for url in ("/central-estudos.html", "/central-estudos-core.js", "/central-estudos-modelos.js", "/api/v1/study-hub/capabilities"):
            with self.subTest(url=url):
                self.assertEqual(client.get(url).status_code, 404)

    def test_opt_in_routes_and_policy(self):
        client = self.client(True)
        jump = client.get("/?entrada=central-estudos", follow_redirects=False)
        self.assertEqual((jump.status_code, jump.headers["location"]), (307, "/central-estudos.html"))
        self.assertEqual(client.get("/", follow_redirects=False).status_code, 200)
        page = client.get("/central-estudos.html")
        self.assertEqual(page.status_code, 200)
        self.assertIn("connect-src 'none'", page.headers["content-security-policy"])
        self.assertEqual(page.headers["cache-control"], "no-store")
        self.assertIn("microphone=()", page.headers["permissions-policy"])
        self.assertEqual(page.headers["x-robots-tag"], "noindex, nofollow")
        for name in ("central-estudos.js", "central-estudos-core.js", "central-estudos-modelos.js", "central-estudos.css"):
            self.assertEqual(client.get("/" + name).status_code, 200)

    def test_manifest_lists_local_export_and_planned_without_activating_them(self):
        client = self.client(True)
        response = client.get("/api/v1/study-hub/capabilities")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["cache-control"], "no-store")
        payload = response.json()
        self.assertEqual(payload["schema_version"], 1)
        plugins = {row["id"]: row for row in payload["plugins"]}
        self.assertEqual(len(plugins), len(payload["plugins"]))
        for key in ("assistant", "bring-your-own-key", "notion-sync", "spotify", "mail-reminders", "push-notifications"):
            self.assertEqual(plugins[key]["state"], "planned")
            self.assertEqual(plugins[key]["permission"], "future_opt_in")
        for key in ("notion", "obsidian", "calendar"):
            self.assertEqual(plugins[key]["state"], "export")
        self.assertEqual(plugins["study-plan"]["state"], "local")
        self.assertEqual(plugins["study-templates"]["state"], "local")
        for row in payload["plugins"]:
            self.assertEqual(set(row), {"id", "label", "state", "permission"})
        self.assertEqual(client.post("/api/v1/study-hub/assistant").status_code, 404)


if __name__ == "__main__":
    unittest.main()
