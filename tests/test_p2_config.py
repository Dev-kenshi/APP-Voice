import os, re, unittest
from unittest.mock import patch
from pathlib import Path
from fastapi.testclient import TestClient
from services.arena_supabase import config
import app

class Config(unittest.TestCase):
    def test_public_key_type(self):
        for key,allowed in [('sb_secret_other',False),('sb_publishable_sample',True),
                            ('x.eyJyb2xlIjoiYW5vbiJ9.x',True),('x.eyJyb2xlIjoic2VydmljZV9yb2xlIn0.x',False),
                            ('x.!!!.x',False)]:
            with self.subTest(allowed=allowed),patch.dict(os.environ, clear=True,
                    SUPABASE_URL='https://test.supabase.co', SUPABASE_SECRET_KEY='sb_secret_test',
                    SUPABASE_PUBLISHABLE_KEY=key):
                self.assertEqual(bool(config()),allowed)

    def test_navigation(self):
        links=re.findall(r'class="item" href="\./#([^"]+)"',Path('apps/web/rotas.html').read_text())
        self.assertEqual(len(links),195)
        self.assertEqual(len(set(links)),195)
        with TestClient(app.app,follow_redirects=False) as client:
            for key in links:
                response=client.get('/'+key)
                self.assertEqual(response.status_code,307,key)
                self.assertEqual(response.headers['location'],'/#'+key)
            for path in ('/','/rotas.html','/arena.html','/ilhas.html'):
                self.assertEqual(client.get(path).status_code,200)
