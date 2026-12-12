from pathlib import Path
import os
os.chdir(Path(__file__).parent)
nets=['REC','G1','OFF','G2','LED','G3','AN']
s='''(kicad_pcb (version 20240108) (generator "vozilha")
(general (thickness 1.6)) (paper "A4")
(layers (0 "F.Cu" signal) (31 "B.Cu" signal) (38 "B.Mask" user)(39 "F.Mask" user)(36 "B.SilkS" user "b.silkscreen") (37 "F.SilkS" user "f.silkscreen") (44 "Edge.Cuts" user))
(setup (pad_to_mask_clearance 0))
'''
for i,n in enumerate(nets,1):s+=f'(net {i} "{n}")\n'
def fp(id,x,y,dx,dy,ns):
 global s
 s+=f'(footprint "Vozilha:{id}" (layer "F.Cu") (at {x} {y}) (attr through_hole) (fp_text reference "{id}" (at 0 -1.9) (layer "F.SilkS") (effects (font (size 0.8 0.8)(thickness 0.14)))) (fp_text value "{id}" (at 0 0) (layer "F.SilkS") hide (effects(font(size 1 1)(thickness 0.1))))'
 for i,a in enumerate(ns):s+=f'(pad "{i+1}" thru_hole circle (at {i*dx} {i*dy}) (size 1.8 1.8) (drill 1) (layers "*.Cu" "*.Mask") (net {a} "{nets[a-1]}"))'
 s+=')\n'
fp('J1',53,54,0,2.54,[1,2,3,4,5,6]);fp('J2',73,54,0,2.54,[1,2,3,4,7,6]);fp('R1',59,64.16,7.62,0,[5,7])
for i in range(6):
 y=54+2.54*i
 for x1,x2,n in ([(53,59,5),(66.62,73,7)] if i==4 else [(53,73,i+1)]):s+=f'(segment (start {x1} {y})(end {x2} {y})(width 0.4)(layer "B.Cu")(net {n}))\n'
s+='(gr_rect(start 50 50)(end 76 70)(stroke(width 0.05)(type default))(fill none)(layer "Edge.Cuts")))'
Path('Clip.kicad_pcb').write_text(s)
Path('Clip.kicad_pro').write_text('{}')
import re
Path('Vozilha.pretty').mkdir(exist_ok=True)
for l in s.splitlines():
 if l.startswith('(footprint'):
  n=l.split(':')[1].split('"')[0]
  l=re.sub(r'\(net \d+ "[^"]+"\)','',l.replace('Vozilha:',''))
  l=re.sub(r'\(at [^)]+\)','',l,count=1)
  Path('Vozilha.pretty/'+n+'.kicad_mod').write_text(l.replace('(layer "F.Cu")','(version 20240108)(generator "vozilha")(layer "F.Cu")',1))
Path('fp-lib-table').write_text('(fp_lib_table (version 7)(lib (name "Vozilha")(type "KiCad")(uri "${KIPRJMOD}/Vozilha.pretty")(options "")(descr "Clip")))')
