import bpy,math,os
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.cycles.max_bounces=3
s.render.film_transparent=True;s.render.resolution_percentage=100
s.render.resolution_x=s.render.resolution_y=690
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
def metal(name,v,rough):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes['Principled BSDF'];p.inputs['Metallic'].default_value=.84;p.inputs['Roughness'].default_value=rough;p.inputs['Base Color'].default_value=(v,v*.51,v*.088,1);return m
chrome=metal('Gold trim',.8,.22);silver=metal('Sun gold',.51,.31);nickel=metal('Bronze',.12,.26)
def part(m,b=0):
 o=bpy.context.object;o.data.materials.append(m)
 if b:
  mod=o.modifiers.new('Fine edge','BEVEL');mod.width=b;mod.segments=3
  o.modifiers.new('Soft normal','WEIGHTED_NORMAL')
 return o
def disk(r,z,d,m,b=.001):
 bpy.ops.mesh.primitive_cylinder_add(vertices=144,radius=r,depth=d,location=(0,0,z));return part(m,b)
def ring(r,z,d,m):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=d,major_segments=144,minor_segments=8,location=(0,0,z));return part(m)
font=bpy.data.fonts.load(os.path.abspath('dist/Inter_700Bold.ttf'))
def type3d(t,x,y,z,angle,size,bev,m):
 f=bpy.data.curves.new('engraving','FONT');f.body=t;f.align_y='CENTER';f.align_x='CENTER';f.size=size;f.extrude=bev*.73;f.bevel_depth=bev;f.bevel_resolution=3;f.resolution_u=6;f.font=font
 o=bpy.data.objects.new('engraving',f);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler.z=angle;o.data.materials.append(m)
disk(.992,0,.139,silver,.008)
for j in range(150):
 a=2*pi*j/150;bpy.ops.mesh.primitive_cube_add(size=1,location=(.991*sin(a),.991*cos(a),0),rotation=(0,0,-a))
 part(chrome).scale=(.018,.014,.129)
for reverse,t,unit in [(False,'$','USD'),(True,'₫','VND')]:
 start=set(s.objects)
 ring(.973,.066,.025,chrome);ring(.93,.072,.006,nickel)
 ring(.733,.072,.009,chrome);ring(.711,.069,.009,nickel)
 disk(.698,.069,.014,silver,.006)
 for i in range(72):
  a=2*pi*i/72
  bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.011,depth=.012,location=(.897*sin(a),.897*cos(a),.072));part(chrome)
 for half in range(2):
  line='FXSMART   •   '+unit+'   •   '
  for j,c in enumerate(line):
   if c==' ':continue
   a=pi*(j/len(line)+half)-.478
   type3d(c,.813*sin(a),.813*cos(a),.071,-a,.133,.003,nickel)
 type3d(t,0,.015,.096,0,1.31 if not reverse else 1.45,.022,chrome)
 if reverse:
  for o in set(s.objects)-start:
   o.location.z*=-1;o.location.x*=-1;o.rotation_euler.y=pi;o.rotation_euler.z*=-1
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.convert(target='MESH');bpy.context.view_layer.objects.active=list(s.objects)[0];bpy.ops.object.join()
o=bpy.context.view_layer.objects.active;o.name='FX Mint'
bpy.ops.object.transform_apply(location=True,scale=True,rotation=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('dist/assets/mint.glb'),use_selection=True,export_format='GLB',export_animations=False)
for x,y,z,pow,rad in [(-3,3.5,4,850,3),(4,-2,1,670,2),(-2,-3,1,290,1.8),(2,4,-1,520,3)]:
 bpy.ops.object.light_add(type='AREA',location=(x,y,z));light=bpy.context.object;light.data.energy=pow;light.data.size=rad;light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,0,4.7));s.camera=bpy.context.object;s.camera.data.lens=73
for j in (0,1):
 o.rotation_euler=(.24,-.39+pi*j,.22);s.render.filepath='/tmp/coin'+str(j)+'.png';bpy.ops.render.render(write_still=True)
