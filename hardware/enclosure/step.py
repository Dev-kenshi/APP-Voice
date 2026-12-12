import cadquery as cq
from pathlib import Path
import os
os.chdir(Path(__file__).parent)
def cube(x,y,z,w,d,h):return cq.Solid.makeBox(w,d,h,cq.Vector(x,y,z))
def cyl(x,y,z,d,h):return cq.Solid.makeCylinder(d/2,h,cq.Vector(x,y,z))
base=cube(0,0,0,94,56,34).cut(cube(2,2,2,90,52,34)).cut(cube(12,-1,3,69,5,32)).cut(cube(-1,9,4,5,17,31))
lid=cube(0,0,34,94,56,2.4)
for x in [5,89]:
 for y in [5,51]:
  base=base.fuse(cyl(x,y,0,8,34)).cut(cyl(x,y,23,2.4,14))
  lid=lid.cut(cyl(x,y,33,3.4,6))
for x in [17.5,75.5]:
 for y in [6.5,29.5]:base=base.fuse(cyl(x,y,0,6,7)).cut(cyl(x,y,-1,2.9,10))
for x in range(14,81,6):base=base.cut(cube(x,53,12,3,5,13))
for x in range(14,81,5):lid=lid.cut(cube(x,9,33,2.5,14,6))
for x in [24,47,70]:lid=lid.cut(cyl(x,42,33,5.3 if x==47 else 12.4,6))
pcb=cube(14,3,7,65,30,1.6)
for k,o in [('base',base),('tampa',lid),('placa',pcb)]:
 print(k,o.isValid(),round(o.Volume(),3))
for k,o in [('base e placa',base.intersect(pcb)),('base e tampa',base.intersect(lid)),('placa e tampa',pcb.intersect(lid))]:print(k,o.Volume())
cq.exporters.export(cq.Compound.makeCompound([base,lid]),'Clip.step')
