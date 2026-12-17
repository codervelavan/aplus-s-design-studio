"""Render two registered practical passes for the moving interior plates.
Blender -b -t 4 --python-exit-code 1 -P tools/living/lamp.py
"""
from pathlib import Path
import math

import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.cycles.samples = 10
s.cycles.max_bounces = 3
s.cycles.use_denoising = True
s.render.film_transparent = True
s.render.image_settings.file_format = 'PNG'
s.render.image_settings.color_mode = 'RGBA'
s.render.resolution_x = 800
s.render.resolution_y = 1200
s.render.resolution_percentage = 100
s.world = bpy.data.worlds.new('Window')
s.world.color = (.4, .4, .42)


def material(name, color, roughness, metal=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    node = m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*color, 1)
    node.inputs['Metallic'].default_value = metal
    node.inputs['Roughness'].default_value = roughness
    return m


brass = material('Aged brass', (.44, .26, .084), .27, .89)
black = material('Blackened steel', (.033, .028, .022), .19, .81)
shade = material('Wash paper', (.82, .735, .58), .89)
thread = material('Hoops', (.39, .278, .152), .78)
nodes = shade.node_tree.nodes
links = shade.node_tree.links
paper = nodes.get('Principled BSDF')
noise = nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value = 132.0
noise.inputs['Detail'].default_value = 3
bump = nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value = .35
bump.inputs['Distance'].default_value = .004
links.new(noise.outputs['Fac'], bump.inputs['Height'])
links.new(bump.outputs['Normal'], paper.inputs['Normal'])
# Centre is thinner. Two slightly darker rings close the paper shade at the poles.
coord = nodes.new('ShaderNodeTexCoord')
dist = nodes.new('ShaderNodeVectorMath')
dist.operation = 'DISTANCE'
dist.inputs[1].default_value = (0, -.273, 0)
links.new(coord.outputs['Object'], dist.inputs[0])
ramp = nodes.new('ShaderNodeValToRGB')
lo, hi = ramp.color_ramp.elements
lo.position = .035
lo.color = (1, .73, .38, 1)
hi.position = .35
hi.color = (.38, .12, .018, 1)
links.new(dist.outputs['Value'], ramp.inputs[0])
tint = nodes.new('ShaderNodeMixRGB')
tint.blend_type = 'MULTIPLY'
tint.inputs[0].default_value = .26
links.new(ramp.outputs[0], tint.inputs[1])
links.new(noise.outputs['Fac'], tint.inputs[2])
links.new(tint.outputs[0], paper.inputs['Emission Color'])


def cylinder(x, z, r, h, m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=72, radius=r, depth=h, location=(x, 0, z))
    o = bpy.context.object
    o.data.materials.append(m)
    b = o.modifiers.new('Turned lip', 'BEVEL')
    b.width = min(.003, h*.15)
    b.segments = 3
    return o


def rod(points, width, m):
    c = bpy.data.curves.new('Arch', 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = width
    c.bevel_resolution = 5
    line = c.splines.new('POLY')
    line.points.add(len(points)-1)
    for p, (x,z) in zip(line.points,points):
        p.co = (x, 0, z, 1)
    o = bpy.data.objects.new('Arm', c)
    s.collection.objects.link(o)
    c.materials.append(m)


base = .39
lamp = -.315
cylinder(base, .015, .18, .03, black)
cylinder(base, .032, .168, .006, brass)
cylinder(base, .066, .024, .068, brass)
cylinder(base, .635, .0125, 1.1, black)
cylinder(base, 1.176, .014, .033, brass)
rod([(base,1.18), (base,1.41)] + [(.0375+.3525*math.cos(i*math.pi/96),1.41+.38*math.sin(i*math.pi/96)) for i in range(97)], .008, brass)
z0 = 1.304
cylinder(lamp, 1.47, .023, .135, brass)
# A pleated, gently compressed ellipsoid, spun around the bulb.
sides = 112
rings = 120
verts, faces = [], []
for j in range(rings+1):
    a = -1.286 + 2.572*j/rings
    r = .265*math.cos(a)+.0014*math.sin(j*math.pi/3)
    z = .176*math.sin(a)
    for k in range(sides):
        theta = k*math.tau/sides
        verts.append((r*math.sin(theta),r*math.cos(theta),z))
        if j:
            prev = (j-1)*sides
            u = prev+k
            v = prev+(k+1)%sides
            faces.append((u,u+sides,v+sides,v))
mesh = bpy.data.meshes.new('Silk form')
mesh.from_pydata(verts,[],faces)
obj = bpy.data.objects.new('Silk lantern',mesh)
s.collection.objects.link(obj)
obj.location = (lamp,0,z0)
obj.data.materials.append(shade)
obj.data.materials.append(thread)
for i, polygon in enumerate(mesh.polygons):
    polygon.material_index = int(i//sides%6==0)
    polygon.use_smooth = True
for sign in [-1,1]:
    cylinder(lamp,z0+sign*.169,.076,.004,black)
cam = bpy.data.cameras.new('Portrait')
cam.sensor_fit = 'VERTICAL'
cam.sensor_height = 24
cam.lens = 48
camera = bpy.data.objects.new('Camera',cam)
s.collection.objects.link(camera)
camera.location = (0,-4.4,1.45)
camera.rotation_euler = (Vector((0,0,.88))-camera.location).to_track_quat('-Z','Y').to_euler()
s.camera = camera
lights = []
for name,power,size,xyz,color in [
        ('Skylight',280,2.8,(-1,1.1,2.8),(1,.87,.69)),
        ('Fill',48,2,(-1,-2,2.3),(1,.94,.8)),
        ('Edge',105,1.4,(1,-.4,2.3),(1,.7,.35))]:
    data = bpy.data.lights.new(name,'AREA')
    data.energy, data.size, data.color = power,size,color
    o = bpy.data.objects.new(name,data)
    s.collection.objects.link(o)
    o.location = xyz
    o.rotation_euler = (Vector((0,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
    lights.append(data)
for state in ['day','lit']:
    if state=='lit':
        paper.inputs['Emission Strength'].default_value = 11
        hoops = thread.node_tree.nodes.get('Principled BSDF')
        hoops.inputs['Emission Color'].default_value = (1,.415,.123,1)
        hoops.inputs['Emission Strength'].default_value = 2.6
        s.world.color = (.042,.05,.09)
        for light in lights:
            light.energy *= .19
    s.render.filepath = str(Path.cwd()/'.cache/life'/f'lamp-{state}.png')
    bpy.ops.render.render(write_still=True)
