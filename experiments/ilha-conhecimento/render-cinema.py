"""Procedural Vozilha teaser: Python 3 + Pillow + FFmpeg (libx264), no network."""
from math import sin, cos, pi, hypot
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import subprocess
W,H,FPS,SECONDS=854,480,24,8
out=Path(__file__).resolve().parent
fonts=Path('/usr/share/fonts/truetype')
def font(name,size,fallback):
    p=fonts/'artifacts'/name
    return ImageFont.truetype(str(p if p.exists() else fonts/'dejavu'/fallback), size)
mono=font('dm-mono/DMMono_400Regular.ttf',15,'DejaVuSansMono.ttf')
body=font('dm-sans/DMSans_400Regular.ttf',23,'DejaVuSans.ttf')
hero=font('dm-sans/DMSans_700Bold.ttf',46,'DejaVuSans-Bold.ttf')
background=Image.new('RGB',(W,H)); pix=background.load()
for y in range(H):
    for x in range(W):
        g=max(0,1-hypot((x-655)/420,(y-239)/325))**1.6
        pix[x,y]=(int(12+36*g),int(17+21*g),int(35+44*g))
def frame(t):
    im=background.copy(); d=ImageDraw.Draw(im)
    for i in range(23):
        x=490+(i*89)%339; y=55+(i*67)%358
        b=int(16+14*(1+sin(t*2+i)))
        d.ellipse((x,y,x+2,y+2), fill=(40+b,40+b,57+b))
    oy=5*sin(t*2.5)
    X,Y=656,240+oy
    pulse=2*sin(t*2)
    for r,col in [(111,'#594064'),(139,'#473554'),(165,'#342c4b')]:
        k=r+pulse
        d.ellipse((X-k,Y-k,X+k,Y+k),outline=col,width=1)
    # Original multilayer vector mascot drawn at 3x for crisp edges.
    fox=Image.new('RGBA',(750,720)); p=ImageDraw.Draw(fox)
    def poly(points,color): p.polygon([(x*3,y*3) for x,y in points],fill=color)
    def ell(box,color): p.ellipse(tuple(v*3 for v in box),fill=color)
    w=sin(t*3)*7
    ell((35,195,215,221),(8,12,24,100))
    poly([(142,173),(190,165),(220,132+w),(236,153+w),(219,186),(177,208),(139,204)],'#d66c45')
    poly([(198,158),(220,132+w),(236,153+w),(225,176),(216,164)],'#ffce9b')
    ell((80,127,175,211),'#c9563a')
    ell((104,146,154,199),'#ffbb82')
    poly([(59,104),(66,32),(110,69),(141,69),(183,32),(193,105),(174,149),(127,177),(77,149)],'#f18450')
    poly([(71,84),(75,51),(100,75)],'#743e54')
    poly([(153,75),(175,51),(180,84)],'#743e54')
    poly([(58,107),(87,112),(127,134),(162,112),(194,107),(174,151),(127,177),(77,151)],'#ffdfb0')
    blink=2 if abs((t%2.9)-1.3)<.09 else 6
    ell((91,108-blink,99,108+blink),'#191629')
    ell((153,108-blink,161,108+blink),'#191629')
    poly([(117,133),(137,133),(128,145)],'#251729')
    s=1+0.04*sin(t*.7); fw,fh=int(250*s),int(240*s)
    fox=fox.resize((fw,fh),Image.Resampling.LANCZOS)
    im.paste(fox,(round(X-fw/2),round(Y-fh/2)),fox)
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((43,38,153,67),radius=14,fill='#f7ac74')
    d.text((58,44),'VOZILHA',font=mono,fill='#211722')
    d.text((44,120),'INGLÊS NO TRABALHO',font=mono,fill='#ffb987')
    if t<2:
        lines=['O prazo está','chegando.']
        desc='Como pedir a data em inglês?'
    elif t<6.2:
        lines=['What’s the','deadline?']
        desc='Qual é o prazo?'
    else:
        lines=['Sua vez:','repita a frase.']
        desc='What’s the deadline?'
    for i,line in enumerate(lines):
        d.text((42,143+i*49),line,font=hero,fill='#fff1df')
    d.text((44,274),desc,font=body,fill='#e3cfda')
    d.text((44,414),'MICROAULA 01  /  08 S',font=mono,fill='#f3b391')
    d.rounded_rectangle((44,442,810,445),radius=2,fill='#413547')
    d.rounded_rectangle((44,442,46+764*(t/8),445),radius=2,fill='#ffae77')
    return im
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-crf','26','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',str(out/'vozilha-deadline.mp4')]
with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
    for n in range(FPS*SECONDS):
        proc.stdin.write(frame(n/FPS).tobytes())
    proc.stdin.close()
    if proc.wait(): raise SystemExit('FFmpeg failed')
frame(3).save(out/'vozilha-deadline-poster.png',optimize=True)
