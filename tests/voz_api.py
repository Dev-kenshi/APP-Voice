"""Run from root with python -m unittest discover -s tests -p voz_api.py"""
import os, unittest
from unittest.mock import AsyncMock,patch
from fastapi.testclient import TestClient
import httpx
from app import app
class TestVoice(unittest.TestCase):
    @patch.dict(os.environ,{},clear=True)
    def test_voice(self):
        client=TestClient(app)
        path='/api/v1/transcriptions'
        self.assertEqual(client.post(path).status_code,503)
        os.environ.update(OPENAI_API_KEY='dummy',VOZ_IMPORT_TOKEN='z'*32)
        self.assertTrue(client.get('/api/v1/capabilities').json()['transcription'])
        self.assertEqual(client.post(path).status_code,401)
        client.headers['Authorization']='Bearer '+'z'*32
        self.assertEqual(client.post(path).status_code,415)
        client.headers['Content-Type']='audio/wav'
        self.assertEqual(client.post(path).status_code,400)
        self.assertEqual(client.post(path,content=b'z'*4000001).status_code,413)
        with patch('httpx.AsyncClient.post',new_callable=AsyncMock) as mock:
            mock.return_value=httpx.Response(200,json={'text':'teste'},request=httpx.Request('POST','https://example.org'))
            r=client.post(path,content=b'example')
            self.assertEqual(r.json(),{'text':'teste'})
            self.assertEqual(r.headers['cache-control'],'no-store')
            mock.return_value=httpx.Response(429)
            self.assertEqual(client.post(path,content=b'example').status_code,429)
