"""Run from repository root: blender -b -t 6 -P design/medals.py
Pass -- USD to preview just the dollar. Follow with bash design/medal-atlas.sh."""
import bpy, math, sys, os
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=15
s.cycles.max_bounces=3
s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.resolution_percentage=100
s.render.resolution_x=s.render.resolution_y=512
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Softbox');s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[1].default_value=.28
font=bpy.data.fonts.load(os.path.abspath('dist/Inter_700Bold.ttf'))
emblem=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
def mat(label,level,metal,rough):
 m=bpy.data.materials.new(label);m.use_nodes=True
 p=m.node_tree.nodes['Principled BSDF']
 p.inputs['Base Color'].default_value=(level,)*3+(1,)
 p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 return m
chrome=mat('Polished',.88,.54,.26)
satin=mat('Brushed',.132,.81,.32)
ebony=mat('Inlay',.032,.66,.39)
silk=mat('Radial silk',.078,.85,.32)
def finish(o,m,b=0):
 o.data.materials.append(m)
 if b:
  mod=o.modifiers.new('Cut','BEVEL');mod.width=b;mod.segments=4
  o.modifiers.new('Normal','WEIGHTED_NORMAL')
 return o
def disk(r,z,d,m,b=.004):
 bpy.ops.mesh.primitive_cylinder_add(vertices=192,radius=r,depth=d,location=(0,0,z))
 return finish(bpy.context.object,m,b)
def ring(r,z,d,m):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=d,major_segments=192,minor_segments=12,location=(0,0,z))
 o=finish(bpy.context.object,m)
 for poly in o.data.polygons:poly.use_smooth=True
def glyph(t,x,y,z,size,angle=0,d=.005,m=chrome):
 f=bpy.data.curves.new('Type','FONT');f.body=t;f.align_y='CENTER';f.align_x='CENTER'
 f.size=size;f.extrude=d;f.bevel_depth=d*.58;f.bevel_resolution=4;f.resolution_u=10;f.font=emblem if d>.02 else font
 o=bpy.data.objects.new(t,f);bpy.context.collection.objects.link(o)
 o.location=(x,y,z);o.rotation_euler.z=angle
 return finish(o,m)
def line(points,r,m):
 f=bpy.data.curves.new('Rosette','CURVE');f.dimensions='3D';f.bevel_depth=r;f.bevel_resolution=1
 path=f.splines.new('POLY');path.points.add(len(points)-1);path.use_cyclic_u=True
 for p,v in zip(path.points,points):p.co=(*v,1)
 o=bpy.data.objects.new('Guilloché',f);bpy.context.collection.objects.link(o)
 finish(o,m)
def insignia():
 for i,path in enumerate([[(3,14),(15,7),(15,32),(3,39)],[(3,14),(22,3),(39,3),(32,14)],[(3,26),(17,17),(30,17),(23,26)]]):
  f=bpy.data.curves.new('Monogram','CURVE');f.dimensions='2D';f.fill_mode='BOTH';f.extrude=.019;f.bevel_depth=.012;f.bevel_resolution=3
  l=f.splines.new('POLY');l.points.add(len(path)-1);l.use_cyclic_u=True
  for p,(x,y) in zip(l.points,path):p.co=((x-18)*.029,(20-y)*.029,0,1)
  o=bpy.data.objects.new('FX',f);bpy.context.collection.objects.link(o);o.location.z=.075+i*.021
  finish(o,chrome)
disk(1,0,.09,satin,.016)
for r,z,d,m in [(.977,.047,.018,chrome),(.948,.046,.004,ebony),(.922,.049,.006,chrome),(.755,.05,.009,chrome),(.726,.051,.005,ebony),(.707,.056,.011,chrome)]:
 ring(r,z,d,m)
disk(.7,.048,.014,ebony)
for j in range(12):
 points=[]
 for i in range(400):
  a=i*2*pi/400;r=.56+.114*cos(15*a+j*pi/6)
  points.append((r*sin(a),r*cos(a),.054))
 line(points,.0038,silk)
for i in range(120):
 a=2*pi*i/120
 if abs(cos(a))>.7:continue
 bpy.ops.mesh.primitive_cube_add(size=1,location=(.835*sin(a),.835*cos(a),.049),rotation=(0,0,-a))
 o=finish(bpy.context.object,chrome);o.scale=(.013,.125 if i%5==0 else .071,.017)
for i,c in enumerate('FXSMART'):
 a=(i-3)*.178;glyph(c,.838*sin(a),(.052*16.12)*cos(a),.054,.177,-a)
for x,y,z,power,size,height in [(-3,4,3,440,2.5,3.5),(2,-3,2,180,1.1,4),(.85,1.32,5,240,4.2,1.7),(-.9,-1.5,4,82,2,1),(4,1,.7,430,1.6,3),(-3,-2,.7,210,1,3)]:
 bpy.ops.object.light_add(type='AREA',location=(x,y,z));o=bpy.context.object;o.data.energy=power
 o.data.shape='RECTANGLE';o.data.size=size;o.data.size_y=height
 o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,0,5))
s.camera=bpy.context.object;s.camera.data.type='ORTHO';s.camera.data.ortho_scale=2.002
base=set(s.objects)
os.makedirs('build/medals',exist_ok=True)
for code,sign in dict(USD='$',EUR='€',GBP='£',AUD='A$',JPY='¥',CAD='C$',CHF='₣',HKD='HK',VND='₫',FX='').items():
 if '--' in sys.argv and code not in sys.argv[sys.argv.index('--')+1:]:continue
 for i,c in enumerate(code):
  a=(i-(len(code)-1)/2)*.225;glyph(c,.834*sin(a),-.834*cos(a),.054,.192,a)
 for a in [-.53,.53]:
  bpy.ops.mesh.primitive_cylinder_add(vertices=4,radius=.041,depth=.018,location=(.838*sin(a),-.838*cos(a),.054))
  finish(bpy.context.object,chrome,.004)
 if sign:
  g=glyph(sign,0,0,.1,1,0,.027 if len(sign)==1 else .021)
  bpy.context.view_layer.update()
  scale=min(1.14/g.dimensions.y,(1.12 if len(sign)==2 else .91)/g.dimensions.x)
  g.scale=(scale,scale,1)
  mid=sum((Vector(c) for c in g.bound_box),Vector())/8
  g.location.x=-mid.x*scale;g.location.y=-mid.y*scale
 else:insignia()
 s.render.filepath=os.path.abspath('build/medals/'+code+'.png');bpy.ops.render.render(write_still=True)
 for obj in set(s.objects)-base:bpy.data.objects.remove(obj,do_unlink=True)
