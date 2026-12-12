from reportlab.pdfgen.canvas import Canvas
from pathlib import Path
p=Path(__file__).with_name('Desenho.pdf')
c=Canvas(str(p),pagesize=(600,800));c.setTitle('Vozilha | Controle e tampa')
def label(x,y,s,n=11):c.setFont('Helvetica',n);c.drawString(x,y,s)
c.setStrokeColorRGB(.1,.15,.32);c.setFillColorRGB(.1,.1,.25);c.setLineWidth(1.4)
label(36,755,'Vozilha Clip    /    controle auxiliar e tampa',22)
label(36,730,'Vista superior em mm. Desenho de bancada. Verifique a orientação antes de energizar.')
for i,name in enumerate(['Lapela USB','OTG','Pi Zero 2 W','microSD']):
 x=37+i*138;c.roundRect(x,667,108,34,5);label(x+12,680,name)
 if i<3:c.line(x+108,684,x+138,684)
label(37,641,'Power bank externo ligado ao PWR IN. J1 e J2 em passo de 2,54 mm.')
for i,(l,r) in enumerate([('11 / GPIO17','6 / GND'),('15 / GPIO22','9 / GND'),('13 / GPIO27','14 / GND')]):
 y=595-65*i;label(35,y-3,l);label(475,y-3,r);c.line(112,y,205,y);c.line(375,y,460,y)
 if i<2:
  c.line(205,y,268,y);c.line(308,y,375,y);c.line(268,y,305,y+15);c.circle(268,y,2);c.circle(308,y,2);label(255,y-20,['REC  NA','OFF  NA'][i])
 else:
  c.rect(205,y-6,47,12);label(197,y+14,'R1 330 ohms');c.line(252,y,300,y);c.line(300,y-10,300,y+10);c.line(300,y+10,322,y);c.line(300,y-10,322,y);c.line(322,y-10,322,y+10);c.line(322,y,375,y);label(296,y-22,'A   LED   K')
 label(115,y+8,'J1.'+str(2*i+1)+' / J2.'+str(2*i+1),9);label(381,y+8,'J2.'+str(2*i+2)+' / J1.'+str(2*i+2),9)
c.saveState();c.translate(65,110);c.scale(5,5);c.setLineWidth(.26);c.rect(0,0,94,56)
for x in [5,89]:
 for y in [5,51]:c.circle(x,y,1.7)
for x in [24,47,70]:c.circle(x,42,2.65 if x==47 else 6.2)
for x in range(14,81,5):c.rect(x,9,2.5,14)
c.restoreState()
label(65,405,'94 × 56   /   espessura 2,4   /   altura da base 34',13)
label(65,90,'Origem inferior esquerda. Furos Ø3,4 a 5 das bordas. Controles em y=42.')
label(65,71,'REC e OFF Ø12,4 em x=24 e 70. LED Ø5,3 em x=47. Aberturas 2,5 × 14.')
label(65,52,'Apoios da placa em x=17,5 e 75,5, y=6,5 e 29,5. Altura 7 sobre o plano inferior.')
c.save()
