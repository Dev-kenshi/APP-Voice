"""Render the public Portuguese lesson scripts only. Never processes visitor data."""
import ast, base64, json, math, re, shutil, subprocess as sp, tempfile, wave
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

web=Path('apps/web')
src=(web/'farol.js').read_text()
why=ast.literal_eval(src.split('const farolWhy=')[1].split('\nfunction')[0].strip())
courses=json.JSONDecoder().raw_decode((web/'trilhas.js').read_text().split('const cursosVozilha=')[1])[0]
out=Path('_site/filmes')
out.mkdir(exist_ok=True)
tmp=tempfile.TemporaryDirectory()
root=Path(tmp.name)
base=root/'mar.mp4'
base.write_bytes(base64.b64decode(src.split('data:video/mp4;base64,')[1].split("'")[0]))
model=Path('pt_BR-faber-medium.onnx')
voice=None
if model.exists():
    try:
        from piper import PiperVoice
        voice=PiperVoice.load(str(model))
    except Exception as exc:
        print('Piper indisponível',type(exc).__name__)
print('Voz selecionada', 'Piper' if voice else 'eSpeak NG',flush=True)

def pronounce(text):
    for old,new in [('Python','Páiton'),('Excel','Écsel'),('x = x + 2','xis recebe xis mais dois'),(' = ',' igual a '),(' + ',' mais '),(' * ',' vezes '),(' / ',' dividido por '),('→',', '),('R$','reais ')]:
        text=text.replace(old,new)
    return re.sub(r'\bx\b','xis',text)

def say(text,path):
    if voice:
        with wave.open(str(path),'wb') as w:
            voice.synthesize_wav(pronounce(text),w)
    else:
        sp.run(['espeak-ng','-v','pt-br','-p','64','-s','158','-w',str(path),'--stdin'],input=pronounce(text).encode(),check=True)
    with wave.open(str(path)) as w:
        duration=w.getnframes()/w.getframerate()
        assert duration>0.8 and w.getframerate()==22050 and any(w.readframes(w.getnframes()))
        return duration

def render(item):
    key,title,tracks,span,hue=item
    label=root/(key+'.txt')
    label.write_text(title[:37])
    # Different pitch and cadence for opening, explanation and challenge.
    filters=[]
    args=[]
    for i,(file,duration) in enumerate(tracks):
        args+=['-i',str(file)]
        pitch=[1.34,1.27,1.32][i]
        tempo=max([1.05,1.0,1.03][i],duration/(span-.65))/pitch
        filters.append(f'[{i+1}:a]asetrate={round(22050*pitch)},aresample=44100,atempo={tempo},highpass=f=85,acompressor=threshold=0.12:ratio=2:makeup=1.4,adelay=180,apad,asetpts=N/SR/TB,atrim=duration={span}[a{i}]')
    filters.append('[a0][a1][a2]concat=n=3:v=0:a=1[a]')
    vf=f"hue=h={hue},drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:textfile={label}:expansion=none:fontcolor=white:fontsize=12:box=1:boxcolor=0x191936@0.85:boxborderw=5:x='max(10,384-400*t)':y=10:enable='lt(t,4)'"
    dest=out/(key+'.mp4')
    sp.run(['ffmpeg','-loglevel','error','-y','-stream_loop','-1','-i',str(base),*args,'-filter_complex',';'.join(filters),'-map','0:v','-map','[a]','-vf',vf,'-t',str(3*span),'-c:v','libx264','-threads','1','-preset','veryfast','-crf','23','-c:a','aac','-b:a','64k','-movflags','+faststart',str(dest)],check=True)
    data=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(dest)]))
    assert {s['codec_type'] for s in data['streams']}=={'video','audio'}
    assert all(abs(float(s['duration'])-span*3)<.4 for s in data['streams'])
    audio=sp.check_output(['ffmpeg','-loglevel','error','-i',str(dest),'-ac','1','-ar','8000','-f','s16le','-'])
    import array
    samples=array.array('h',audio)
    for i in range(3):
        part=samples[i*span*8000:(i+1)*span*8000]
        assert sum(abs(s)>250 for s in part)>1500,key
    print('OK',key,span*3,flush=True)

cache={}
jobs=[]
with ThreadPoolExecutor(max_workers=2) as pool:
    for i,c in enumerate(courses):
        for j,t in enumerate([None]+c['lessons']):
            title=t[0] if t else c['title']
            first=(title+'! '+t[1]) if t else title+'! '+c['summary']+'. Vamos praticar com exemplos e testar um caso diferente.'
            if (i,j)==(4,1):
                first='Ei, vamos brincar com variáveis? Em Python, xis começa em três. Some dois e guarde o resultado em xis. Tcharam! Agora vale cinco!'
            last='Sua vez! Resolva sem pista e explique o motivo. Daqui a sete dias, tente outro exemplo sem ajuda.' if t else 'Consegue aplicar a regra sem ajuda? '+c['challenge'][1]
            tracks=[]
            for line in (first,why[i],last):
                if line not in cache:
                    f=root/f'{len(cache)}.wav'
                    cache[line]=(f,say(line,f))
                tracks.append(cache[line])
            span=max(10,math.ceil(max(d for _,d in tracks)/1.15+.7))
            jobs.append(pool.submit(render,(f'{i}-{j}',title,tracks,span,(i*13+j*5)%45-22)))
    for job in jobs: job.result()
assert len(jobs)==76
