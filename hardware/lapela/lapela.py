import bpy as b, math, mathutils as m,os,struct
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
nav='272444'; ink='100e21';gold='ffa936';silver='b8c7da';green='136861';white='fff5dd';red='ff5232'
g=0
def block(n,x,y,z,a,h,d,c,r=.15,cyl=False):
 if cyl:b.ops.mesh.primitive_cylinder_add(vertices=32,radius=a/2,depth=d,location=(x,y,z))
 else:
  b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));b.context.object.dimensions=(a,h,d);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o=b.context.object;o.name=n;o['layer']=g
 mat=b.data.materials.get(c) or b.data.materials.new(c)
 mat.diffuse_color=tuple((w/255)**2.2 for w in bytes.fromhex(c))+(1,);mat.metallic=.62 if c in [silver,gold] else .05;mat.roughness=.34;o.data.materials.append(mat)
 if r:
  mod=o.modifiers.new('Edge','BEVEL');mod.width=r;mod.segments=4;b.ops.object.modifier_apply(modifier=mod.name)
 return o
nav='28293f'
block('Corpo',0,0,0,32,42,14,nav,6.8)
block('Junta',0,0,0,32.05,42.05,.21,ink,.09)
# rounded seam made separately below
b.data.objects.remove(b.data.objects['Junta'],do_unlink=True)
block('Botão • aro',0,-2,7,16,16,.66,ink,.25,True)
block('Botão • toque',0,-2,7.49,15.4,15.4,1.1,'35364e',.48,True)
for i,row in enumerate(['100000001','110000011','111111111','111111111','121111121','331111133','033323330','000333000']):
 for j,v in enumerate(row):
  if v!='0':block('Raposa',(j-4)*.94,1.35-i*.94,8.09,.948,.948,.14,[ink,'ff862b',ink,white][int(v)],.016)
block('Sinal',0,10,7,6,1,.72,red,.34)
for x in [-5,-2.5,0,2.5,5]:block('Grade indicativa',x,14,6.99,1.35,1.35,.15,ink,.06,True)
block('Tecla proposta',15.86,5,0,1.7,8,3.4,'ff8025',.82)
block('USB-C',0,-21,0,9,.2,3.3,ink,.09)
block('Contato',0,-21.1,0,6,.2,.65,silver,.09)
g=4
for x in [-6,6]:block('Suporte pivô',x,12,-8.2,3.6,5.2,6.5,nav,1.7)
o=block('Eixo',0,12,-10,2.7,2.7,15,silver,.3,True);o.rotation_euler.y=math.pi/2
block('Presilha',0,1,-11,11,27,3,'36364f',1.46)
block('Borracha interna',0,-9,-8.45,10,5,2,ink,.8)
block('Rebaixo',0,-9,-12.55,9,4,.35,ink,.15)
b.context.view_layer.update()
b.ops.export_scene.gltf(filepath=os.path.abspath('Vozilha-Lapela.glb'),export_extras=True)
with open('verts','wb') as f:
 for o in s.objects:
  mesh=o.data;mesh.calc_loop_triangles()
  for t in mesh.loop_triangles:
   for i in t.vertices:f.write(struct.pack('10f',*(o.matrix_world@mesh.vertices[i].co),*t.normal,*o.data.materials[0].diffuse_color[:3],o['layer']))
