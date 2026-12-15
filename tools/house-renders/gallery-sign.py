import bpy,struct,math
from pathlib import Path
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
folder=Path('C:/Windows/Fonts')
def lettering(text,font,x,y,size,depth,spacing=1):
 c=bpy.data.curves.new(text,'FONT');c.body=text;c.font=bpy.data.fonts.load(str(folder/font),check_existing=True);c.size=size;c.extrude=depth;c.bevel_depth=.0045;c.bevel_resolution=2;c.resolution_u=5;c.space_character=spacing
 o=bpy.data.objects.new(text,c);bpy.context.scene.collection.objects.link(o);o.location=(x,y,0);bpy.context.view_layer.update()
 return o
objects=[lettering('A+S DESIGN STUDIO','BASKVILL.TTF',0,0,.75,.021,1.13)]
values=[]
for o in objects:
 ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=ev.to_mesh();m.calc_loop_triangles()
 for t in m.loop_triangles:
  for i in t.vertices:
   v=m.vertices[i];p=o.matrix_world@v.co
   values.extend([*p,*v.normal])
 ev.to_mesh_clear()
vertices={}
indices=[]
for i in range(0,len(values),6):
 key=tuple(round(x*3072) for x in values[i:i+6])
 indices.append(vertices.setdefault(key,len(vertices)))
with Path('dist/assets/gallery-sign.bin').open('wb') as stream:
 stream.write(struct.pack('<I',len(vertices)))
 for vertex in vertices: stream.write(struct.pack('<6h',*vertex))
 stream.write(struct.pack('<%dH'%len(indices),*indices))
