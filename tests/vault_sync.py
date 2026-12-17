"""Run with python -m unittest discover -s tests -p vault_sync.py. No network."""
import json
import os
import secrets
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

from fastapi.testclient import TestClient


class VaultSyncTest(unittest.TestCase):
    def test_two_devices(self):
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {'VOZ_HOME': folder}):
            from services.api import server
            # Never reuse the production store if this module is already loaded.
            with patch.object(server, 'folder', server.Path(folder)):
                with server.db() as connection:
                    connection.executescript(server.root.joinpath('database/schema.sql').read_text())
                self.exercise(server)

    def exercise(self, server):
        def device():
            return TestClient(server.app, base_url='https://testserver', headers={'X-Voz':'1'})
        data={'user':'Student'+secrets.token_hex(6),'password':secrets.token_hex(24),'adult':True}
        def login(c):
            r=c.post('/api/login',json=data)
            self.assertEqual(r.status_code,200)
            return {k:r.json()[k] for k in ('version','client')}
        with device() as a,device() as b:
            self.assertEqual(a.post('/api/register',json=data).status_code,200)
            x,y=login(a),login(b)
            self.assertEqual(x['version'],y['version'])
            self.assertNotEqual(x['client'],y['client'])
            self.assertNotIn('profile',a.post('/api/sync',json=x).json())
            self.assertEqual(a.post('/api/sync',json=y).status_code,409)
            first={'xp':22,'atlas':{'current':4,'classes':{'4':{'session':{'pos':2}}}}}
            r=a.post('/api/save',json={**x,'profile':first})
            self.assertEqual(r.status_code,200)
            x['version']=r.json()['version']
            stale=b.post('/api/save',json={**y,'profile':{'xp':12}})
            self.assertEqual(stale.status_code,409)
            loaded=b.post('/api/sync',json=y).json()
            self.assertEqual(loaded['profile'],first)
            self.assertEqual(loaded['version'],x['version'])
            y['version']=loaded['version']
            def write(params):
                client,token,xp=params
                return client.post('/api/save',json={**token,'profile':{'xp':xp}})
            with ThreadPoolExecutor(max_workers=2) as pool:
                results=list(pool.map(write,[(a,x,23),(b,y,24)]))
            self.assertEqual(sorted(r.status_code for r in results),[200,409])
            winner=23 if results[0].status_code==200 else 24
            for c,t in ((a,x),(b,y)):
                self.assertEqual(c.post('/api/sync',json=t).json()['profile'],{'xp':winner})
            self.assertEqual(a.post('/api/delete',json={'client':y['client']}).status_code,409)
            self.assertEqual(a.post('/api/logout',json={'client':x['client']}).status_code,200)
            self.assertEqual(a.post('/api/sync',json=x).status_code,401)
            self.assertEqual(b.post('/api/sync',json=y).json()['profile'],{'xp':winner})
