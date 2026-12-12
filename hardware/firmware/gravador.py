"""Vozilha Clip. Um toque alterna captura. Outro botão pede desligamento."""
import os, time, signal, shutil, subprocess, uuid, wave, datetime, threading
from pathlib import Path

def command(device,path,duration=300):
    return ['arecord','-q','-D',device,'-f','S16_LE','-c','1','-r','16000','-d',str(duration),'-t','wav',str(path)]

def validate(path):
    with wave.open(str(path),'rb') as w:
        if (w.getframerate(),w.getnchannels(),w.getsampwidth())!=(16000,1,2) or w.getnframes()<1600:
            raise ValueError('Formato inesperado ou menos de 100 ms')
        if len(w.readframes(w.getnframes()))!=2*w.getnframes():
            raise ValueError('WAV truncado')
    return path.rename(path.with_suffix('.wav'))

def finish(p):
    if p.poll() is None:
        p.send_signal(signal.SIGINT)
        try: p.wait(timeout=6)
        except subprocess.TimeoutExpired:
            p.kill()
            p.wait()
            raise RuntimeError('Timeout do ALSA')

def main():
    from gpiozero import Button,LED
    folder=Path(os.getenv('VOZ_DIR','/var/lib/vozilha'))
    device=os.getenv('MIC','plughw:1,0')
    folder.mkdir(exist_ok=True,parents=True)
    from protocolo import recover
    for part in folder.glob("*.part"):
        try:recover(part)
        except Exception as exc:print("Revisar",part,exc,flush=True)
    led=LED(27)
    toggle=Button(17,pull_up=True,bounce_time=.12)
    power=Button(22,pull_up=True,bounce_time=.12,hold_time=3)
    press,exit_,off=[threading.Event() for _ in range(3)]
    toggle.when_pressed=press.set
    def shutdown():
        off.set()
        exit_.set()
    power.when_held=shutdown
    for sig in (signal.SIGINT,signal.SIGTERM):
        signal.signal(sig,lambda *_:exit_.set())
    led.blink(.15,.15,n=2,background=False)
    while not exit_.is_set():
        if not press.wait(.1):continue
        press.clear()
        try:
            led.on()
            while not exit_.is_set() and not press.is_set():
                if shutil.disk_usage(folder).free<256*1024**2:
                    raise OSError('Menos de 256 MiB livres')
                file=folder/(datetime.datetime.now().strftime('%Y%m%d-%H%M%S-')+uuid.uuid4().hex[:8]+'.part')
                p=subprocess.Popen(command(device,file))
                try:
                    while p.poll() is None and not exit_.is_set() and not press.wait(.1):pass
                    interrupted=press.is_set() or exit_.is_set()
                finally:finish(p)
                if p.returncode and not interrupted:raise RuntimeError('Erro de captura ALSA')
                print(validate(file),flush=True)
                if interrupted:break
            led.off()
        except Exception as e:
            print(repr(e),flush=True)
            led.blink(.12,.12)
        press.clear()
    led.off()
    os.sync()
    if off.is_set():subprocess.run(['systemctl','poweroff'],check=True)
if __name__=='__main__':main()
