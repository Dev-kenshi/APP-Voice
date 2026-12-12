import base64
from pathlib import Path
root=Path(__file__).resolve().parents[1]
d=root/'apps/web'
s=(d/'index.html').read_text().replace('<link rel="manifest" href="app.webmanifest">','').replace('<link rel="stylesheet" href="style.css">','<style>'+(d/'style.css').read_text()+'</style>')
for n in ['arte.js','engine.js','campaign.js','app.js']:s=s.replace('<script src="'+n+'"></script>','<script>'+(d/n).read_text()+'</script>')
(root/'Vozilha.html').write_text(s.replace('src="clip.jpg"','src="data:image/jpeg;base64,'+base64.b64encode((d/'clip.jpg').read_bytes()).decode()+'"'))
