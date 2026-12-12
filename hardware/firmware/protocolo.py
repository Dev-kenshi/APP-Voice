"""Importação por pasta de confiança. Use sobre diretório local ou SSHFS."""
from pathlib import Path
import hashlib,os,wave,struct,json,array
def sha(f):
 with open(f,'rb') as src:return hashlib.file_digest(src,'sha256').hexdigest()
def recover(f):
 f=Path(f)
 with f.open('rb') as src:
  h=src.read(44)
  if h[:4]!=b'RIFF' or h[8:16]!=b'WAVEfmt ' or h[36:40]!=b'data' or struct.unpack('<HHI',h[20:28])!=(1,1,16000) or h[34:36]!=b'\x10\x00':raise ValueError('Cabeçalho incompatível')
  samples=src.read()
 if len(samples)<3200:raise ValueError('Curto')
 dest=f.with_suffix('.recovered.wav')
 if dest.exists():return dest
 with wave.open(str(dest),'wb') as w:
  w.setparams((1,2,16000,0,'NONE','NONE'))
  w.writeframes(samples[:len(samples)//2*2])
 return dest
def activity(f,threshold=450):
 with wave.open(str(f),'rb') as w:
  if (w.getnchannels(),w.getsampwidth(),w.getframerate())!=(1,2,16000):raise ValueError('PCM16 mono 16k')
  active=[]
  while data:=w.readframes(1600):
   a=array.array('h',data)
   active.append(sum(map(abs,a))/len(a)>threshold)
  return round(sum(active)*.1,1)
def manifest(path):
 return [{'name':x.name,'bytes':x.stat().st_size,'sha256':sha(x),'activity_s':activity(x)} for x in sorted(Path(path).glob('*.wav')) if not x.is_symlink()]
def sync(src,dst,item,limit=None):
 name=item['name']
 if Path(name).name!=name or not name.endswith('.wav') or '\\' in name:raise ValueError('Nome')
 dst=Path(dst);dst.mkdir(mode=0o700,parents=True,exist_ok=True)
 origin=Path(src)/name;dest=dst/name;part=dest.with_suffix('.tmp')
 if any(x.is_symlink() for x in (origin,dest,part)):raise ValueError('Link')
 if dest.exists():
  if sha(dest)!=item['sha256']:raise ValueError('Conflito')
  return 'existente'
 with origin.open('rb') as r,part.open('ab') as w:
  r.seek(w.tell());w.write(r.read(-1 if limit is None else limit));w.flush();os.fsync(w.fileno())
 if part.stat().st_size<item['bytes']:return 'incompleto'
 if sha(part)!=item['sha256']:
  part.unlink();raise ValueError('Integridade')
 part.replace(dest);return 'ok'
if __name__=='__main__':
 import sys
 os.umask(0o077)
 for item in manifest(sys.argv[1]):print(json.dumps(item),sync(sys.argv[1],sys.argv[2],item))
