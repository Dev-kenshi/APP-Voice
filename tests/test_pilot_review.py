"""Only enabled previews may expose pilot routes; never in Vercel production."""
import importlib
import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient


class PilotReviewTest(unittest.TestCase):
    def client(self, *, study="1", english="1", ocr="0", env="preview"):
        with patch.dict(os.environ, {
            "VOZ_STUDY_HUB": study, "VOZ_WORK_ENGLISH": english,
            "VOZ_STUDY_OCR": ocr, "VERCEL_ENV": env,
        }):
            module = importlib.reload(importlib.import_module("app"))
        client = TestClient(module.app)
        self.addCleanup(client.close)
        return client

    def test_production_with_all_flags_on_still_hides_pilots(self):
        client = self.client(env="production", ocr="1")
        for path in ("/pilotos.html", "/central-estudos.html", "/work-english.html",
                     "/study-handoff.html", "/api/v1/study-hub/capabilities",
                     "/api/v1/work-english/missions", "/_study-ocr/worker.min.js"):
            with self.subTest(path=path):
                self.assertEqual(client.get(path).status_code, 404)
        self.assertEqual(client.get("/").status_code, 200)

    def test_preview_lists_each_enabled_pilot_only(self):
        for study, english in (("1", "0"), ("0", "1"), ("1", "1")):
            with self.subTest(study=study, english=english):
                client = self.client(study=study, english=english)
                page = client.get("/pilotos.html")
                self.assertEqual(page.status_code, 200)
                self.assertEqual(page.headers["x-robots-tag"], "noindex, nofollow")
                self.assertEqual("href=\"/?entrada=central-estudos\"" in page.text, study == "1")
                self.assertEqual("href=\"/?entrada=trabalho\"" in page.text, english == "1")
                self.assertEqual(client.get("/pilotos.css").status_code, 200)
                self.assertEqual(client.get("/_study-ocr/worker.min.js").status_code, 404)

    def test_marketing_build_does_not_offer_an_ocr_or_pilot_route(self):
        client = self.client(study="0", english="0", ocr="1", env="")
        self.assertEqual(client.get("/pilotos.html").status_code, 404)
        self.assertEqual(client.get("/_study-ocr/tesseract-core-lstm.wasm.js").status_code, 404)
        self.assertEqual(client.get("/holograma.html").status_code, 200)


if __name__ == "__main__":
    unittest.main()
