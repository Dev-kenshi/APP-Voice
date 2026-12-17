import sys,pathlib
root=pathlib.Path(__file__).resolve().parents[2]
sys.path[:0]=[str(root/"hardware/firmware"),str(root/"services/audio")]
import tempfile,wave,unittest
from gravador import command,validate,Path
from analisar import reports
from protocolo import manifest, sha, sync
from simular import generate
class Teste(unittest.TestCase):
    def test_arquivo(self):
        with tempfile.TemporaryDirectory() as d:
            f=Path(d)/'audio.part'
            with wave.open(str(f),'wb') as w:
                w.setparams((1,2,16000,0,'NONE','NONE'))
                w.writeframes(bytes(32000))
            self.assertEqual(validate(f).stat().st_size,32044)
    def test_erro(self):
        with tempfile.TemporaryDirectory() as d:
            f=Path(d)/'audio.part'
            f.write_bytes(b'RIFF')
            self.assertRaises((wave.Error,EOFError),validate,f)
    def test_comando(self):
        self.assertIn('plughw:2,0',command('plughw:2,0','x'))
    def test_retomada_sem_duplicar(self):
        with tempfile.TemporaryDirectory() as d:
            src = Path(d)
            original = src / 'captura.wav'
            generate(original)
            dst = src / 'recebido'
            item, = manifest(src)
            self.assertEqual(sync(src, dst, item, limit=1024), 'incompleto')
            self.assertFalse((dst / original.name).exists())
            self.assertEqual(sync(src, dst, item), 'ok')
            self.assertEqual(sync(src, dst, item), 'existente')
            self.assertEqual(sha(dst / original.name), sha(original))
            self.assertEqual(list(dst.iterdir()), [dst / original.name])

    def test_mes(self):
        r=reports([('20261201','Olá mundo'),('20261202','Olá')])
        self.assertEqual(r['202612']['palavras'],3)
        self.assertEqual(r['202612']['distintas'],2)
if __name__=='__main__':unittest.main()
