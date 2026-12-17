"""Run with VERCEL=1 VOZ_ARENA=1 python tests/test_public_routes.py."""
from pathlib import Path
import sys, os, re, base64, hashlib, subprocess
from fastapi.testclient import TestClient
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import app
assert not app.ARENA_ENABLED
with TestClient(app.app) as c:
    for screen in ['hoje','jogar','trilha-18','convite-18-2']:
        r=c.get('/'+screen,follow_redirects=False)
        assert r.status_code==307 and r.headers['location']=='/#'+screen
    assert c.get('/inexistente').status_code==404
    assert c.post('/api/arena',json={'action':'create'}).status_code==404
    for name in ['arena.html','ilhas.html','rotas.html','arena-pratica.js','atlas.js']:
        r=c.get('/'+name)
        assert r.status_code==200
        assert r.content==app.asset(name)
        if name=='atlas.js':
            assert 'arena.html' in r.text and 'ilhas.html' in r.text and 'rotas.html' in r.text
        if name=='arena.html':
            assert 'data-rooms="off"' in r.text and 'if(!online || busy)' in r.text
        if name=='rotas.html':
            links=re.findall(r'class="item" href="\./(#[^"]+)"',r.text)
            assert len(links)==len(set(links))==190 and '#jogar' in links
            # Telas simuladas ou internas ficam fora da central até ficarem prontas.
            assert not {'#admin','#plans','#piloto','#desenvolvimento'} & set(links)
            for i in range(19):
                assert f'#trilha-{i}' in links and f'#projeto-{i}' in links
                for j in range(3):
                    for kind in ['aula','convite']:
                        assert f'#{kind}-{i}-{j}' in links
        for script in re.findall(r'<script>(.*?)</script>',r.text,re.S) if name.endswith('.html') else []:
            digest=base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
            assert 'sha256-'+digest in r.headers['Content-Security-Policy']
            subprocess.run(['node','--check'],input=script.encode(),check=True)
print('OK • 190 links únicos, 5 arquivos, scripts e CSP, sem salas no modo Vercel')
