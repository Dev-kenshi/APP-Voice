// Vozilha Clip v0.1 - mm. Trocar por base, tampa ou conjunto
peca="conjunto";
$fn=60;
module cantos(){for(x=[5,89],y=[5,51])translate([x,y,0])children();}
module placa(){for(x=[17.5,75.5],y=[6.5,29.5])translate([x,y,0])children();}
module base(){
difference(){
 union(){
 difference(){
 cube([94,56,34]);
 translate([2,2,2])cube([90,52,34]);
 translate([12,-1,3])cube([69,5,32]);
 translate([-1,9,4])cube([5,17,31]);
 }
 cantos()cylinder(d=8,h=34);
 placa()cylinder(d=6,h=7);
 }
 cantos()translate([0,0,23])cylinder(d=2.4,h=14);
 placa()translate([0,0,-1])cylinder(d=2.9,h=10);
 for(x=[14:6:80])translate([x,53,12])cube([3,5,13]);
}}
module tampa(){
difference(){
 cube([94,56,2.4]);
 cantos()translate([0,0,-1])cylinder(d=3.4,h=6);
 for(x=[24,70])translate([x,42,-1])cylinder(d=12.4,h=6);
 translate([47,42,-1])cylinder(d=5.3,h=6);
 for(x=[14:5:80])translate([x,9,-1])cube([2.5,14,6]);
}}
if(peca=="base")base();
if(peca=="tampa")tampa();
if(peca=="conjunto"){
 color("MidnightBlue")base();
 color("SeaGreen")translate([14,3,7])cube([65,30,1.6]);
 color("SlateBlue")translate([0,0,50])tampa();
 color("Tomato")translate([24,42,52.4])cylinder(d=15,h=4);
 color("Orange")translate([47,42,52.4])cylinder(d=5,h=5);
 color("Gray")translate([70,42,52.4])cylinder(d=15,h=4);
}
