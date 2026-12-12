from pathlib import Path
import sys,tempfile,wave,math,struct
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'firmware'))
from protocolo import *
def generate(p):
 with wave.open(str(p),'wb') as w:
  w.setparams((1,2,16000,0,'NONE','NONE'))
  w.writeframes(bytes(32000)+b''.join(struct.pack('<h',int(5000*math.sin(i*.12))) for i in range(16000)))
if __name__=='__main__':
 with tempfile.TemporaryDirectory() as tmp:
  p=Path(tmp);f=p/'20261212-teste.wav';generate(f)
  item=manifest(p)[0];print(item)
  for limit in [1024,None,None]:print(sync(p,p/'recebido',item,limit))
  print('SHA-256 coincide',sha(f)==sha(p/'recebido'/f.name))
