import bpy,json,math,os
from pathlib import Path
from mathutils import Matrix,Vector
root=Path.cwd()
def matrix(a):return Matrix([a[i:i+4] for i in range(0,16,4)]).transposed()
for id in ['threshold','living','kitchen','dining','bedroom','bath','exterior']:
 data=json.loads((root/f'.cache/matched/{id}.json').read_text())
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=5;s.cycles.use_denoising=True;s.cycles.max_bounces=5
 s.render.threads_mode='FIXED';s.render.threads=8
 s.world=bpy.data.worlds.new('Daylight');s.world.color=(.48,.53,.58)
 mats={}
 for key,m in data['materials'].items():
  mat=bpy.data.materials.new(key);mat.use_nodes=True;n=mat.node_tree.nodes;links=mat.node_tree.links;bs=n.get('Principled BSDF');color=m['color']
  bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Metallic'].default_value=m['metal'];bs.inputs['Roughness'].default_value=m['rough']
  if m.get('texture') and (root/f".cache/matched/{m['texture']}.png").exists():
   tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root/f".cache/matched/{m['texture']}.png"),check_existing=True)
   uv=n.new('ShaderNodeTexCoord');scale=n.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';scale.inputs[1].default_value=(*m['repeat'],1)
   links.new(uv.outputs['UV'],scale.inputs[0]);links.new(scale.outputs[0],tex.inputs['Vector'])
   mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[2].default_value=(*color,1);links.new(tex.outputs['Color'],mix.inputs[1]);links.new(mix.outputs[0],bs.inputs['Base Color'])
  if m['opacity']<.9:
   bs.inputs['Transmission Weight'].default_value=.95;bs.inputs['Alpha'].default_value=min(m['opacity'],.32);bs.inputs['Roughness'].default_value=.09
  else:
   noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=75
   bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.15;bump.inputs['Distance'].default_value=.009;links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],bs.inputs['Normal'])
  if m.get('em'):bs.inputs['Emission Color'].default_value=(*m['em'],1);bs.inputs['Emission Strength'].default_value=m['power']
  mats[key]=mat
 meshes={}
 for g,m,mat in data['objects']:
  if (g,m) not in meshes:
   d=data['geo'][g];v=d['v'];idx=d['i'];mesh=bpy.data.meshes.new(g);mesh.from_pydata(list(zip(v[::3],v[1::3],v[2::3])),[],list(zip(idx[::3],idx[1::3],idx[2::3])));mesh.materials.append(mats[m]);meshes[g,m]=mesh
   if d.get('uv'):
    uv=mesh.uv_layers.new();coords=d['uv'];uv.data.foreach_set('uv',[v for i in idx for v in coords[2*i:2*i+2]])
  obj=bpy.data.objects.new('House',meshes[g,m]);s.collection.objects.link(obj);obj.matrix_world=matrix(mat)
 def light(name,kind,pos,power,col):
  l=bpy.data.lights.new(name,kind);o=bpy.data.objects.new(name,l);s.collection.objects.link(o);o.location=pos;l.energy=power;l.color=col;return o
 sun=light('Sun','SUN',(8,12,4),3,(1,.89,.73));sun.rotation_euler=Vector((-8,-12,-4)).to_track_quat('-Z','Y').to_euler();sun.data.angle=.14
 for pos,col,power in data['lights']:light('Practical','POINT',pos,35*power,col).data.shadow_soft_size=.15
 cam=bpy.data.cameras.new('Matched camera');o=bpy.data.objects.new('Camera',cam);s.collection.objects.link(o);s.camera=o;cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.clip_start=.045
 s.render.image_settings.file_format='WEBP';s.render.image_settings.quality=88
 for profile,info in data['profiles'].items():
  s.cycles.samples=5
  o.matrix_world=matrix(info['camera']);cam.lens=12/math.tan(math.radians(info['fov'])/2)
  s.render.resolution_x,s.render.resolution_y=(1280,480) if profile=='wide' else (672,704)
  s.render.filepath=str(root/f'dist/assets/matched/{id}-{profile}.webp');bpy.ops.render.render(write_still=True)

  if id != 'exterior': continue
  s.cycles.samples=3
  from bpy_extras.object_utils import world_to_camera_view
  origin=o.matrix_world.copy(); pivot=Vector((0,1.3,.2))
  for frame in range(1,25):
   angle=math.radians(13)*frame/24
   o.matrix_world=Matrix.Translation(pivot) @ Matrix.Rotation(angle,4,'Y') @ Matrix.Translation(-pivot) @ origin
   s.render.filepath=str(root/f'dist/assets/matched/orbit-{profile}-{frame}.webp');bpy.ops.render.render(write_still=True)
  q=world_to_camera_view(s,o,Vector((0,2.8,5.4)))
  (root/f'dist/assets/matched/logo-{profile}.json').write_text(json.dumps([q.x,1-q.y]))
