import bpy,struct,math
from pathlib import Path
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
folder=Path('C:/Windows/Fonts')
def lettering(text,font,x,y,size,depth,spacing=1):
 c=bpy.data.curves.new(text,'FONT');c.body=text;c.font=bpy.data.fonts.load(str(folder/font),check_existing=True);c.size=size;c.extrude=depth;c.bevel_depth=.006;c.bevel_resolution=2;c.resolution_u=6;c.space_character=spacing
 o=bpy.data.objects.new(text,c);bpy.context.scene.collection.objects.link(o);o.location=(x,y,0);bpy.context.view_layer.update()
 return o
a=lettering('A','georgia.ttf',0,0,1,.035)
plus=lettering('+','georgia.ttf',a.dimensions.x+.035,.04,.68,.035)
ss=lettering('S','georgia.ttf',plus.location.x+plus.dimensions.x+.04,0,1,.035)
x=ss.location.x+ss.dimensions.x+.28
objects=[a,plus,ss,lettering('DESIGN','consola.ttf',x,.43,.31,.025,1.18),lettering('STUDIO','consola.ttf',x,.04,.31,.025,1.18)]
values=[]
for o in objects:
 ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=ev.to_mesh();m.calc_loop_triangles()
 for t in m.loop_triangles:
  for i in t.vertices:
   v=m.vertices[i];p=o.matrix_world@v.co
   values.extend([*p,*v.normal])
 ev.to_mesh_clear()
vertices = {}
indices = []
for i in range(0,len(values),6):
 point=tuple(round(v*4096) for v in values[i:i+6])
 if point not in vertices: vertices[point]=len(vertices)
 indices.append(vertices[point])
with Path('dist/assets/matched/studio-sign.bin').open('wb') as stream:
 stream.write(struct.pack('<I', len(vertices)))
 for point in vertices: stream.write(struct.pack('<6h', *point))
 stream.write(struct.pack('<%dH'%len(indices),*indices))
