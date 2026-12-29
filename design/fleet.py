"""FXSmart. Regenerate the ship with blender -b -t 8 -P design/fleet.py -- 35 2200 8 export."""
import math,sys,os,random,bpy
from math import pi,cos,sin
from mathutils import Vector
rng=random.Random(74)
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
angle=float(argv[0]); width=int(argv[1]); samples=int(argv[2]);write='export' in argv
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=samples;sc.cycles.use_denoising=False
sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=2
sc.render.resolution_x=width;sc.render.resolution_y=round(width/3.16);sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.film_transparent=False
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.render.filepath=('/tmp/lift' if 'lift' in argv else '/tmp/ship')+str(int(angle))+'.png'
sc.world=bpy.data.worlds.new('pearl');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.026,.067,.20,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.91
def mat(name,color,metal=0,rough=.55):
 m=bpy.data.materials.new(name);m.use_nodes=True
 if isinstance(color,(float,int)):color=(color,color*1.014,color*1.038)
 m.diffuse_color=(*color,1)
 p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*color,1)
 p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 return m
ink=mat('Graphite',(.022,.028,.038),.26,.31);rubber=mat('Midnight',.009,.06,.33);black=mat('Onyx',.055,.17)
frame=mat('Anodized',.23,.52,.3);glass=mat('Glass',(.016,.026,.038),.33,.2);white=mat('Porcelain',.85,.1);shell=mat('Shell',.68,.2)
zinc=mat('Zinc',.41,.42,.33);letters=mat('Ivory',.96,.04);deck=mat('Deck',.185,.18);rib=mat('Extrusion',.134,.27)
containers=[mat('Steel '+str(i),v,.17,.53) for i,v in enumerate([.044,.11,.22,.42,.585,.84])]
def glow(name,c,gain):
 m=mat(name,(.01,.01,.01))
 p=m.node_tree.nodes['Principled BSDF']
 p.inputs['Emission Color'].default_value=(*c,1)
 p.inputs['Emission Strength'].default_value=gain
 return m
letters=glow('Hull emblem',(.26,.55,1),.54)
light=glow('Amber',(1,.48,.068),5)
window=glow('Deck lights',(1,.53,.16),2.4)
strip=glow('Cyan line',(.16,.62,1),.64)
def coat(m,c):
 m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1)
for m,v in zip(containers,[(.009,.025,.105),(.013,.056,.21),(.018,.09,.35),(.031,.129,.54),(.052,.22,.65),(.085,.285,.91)]):coat(m,v)
coat(ink,(.022,.049,.097));coat(shell,(.52,.67,.86));coat(frame,(.11,.28,.74))
class Model:
 def __init__(self,name):
  self.name=name;self.v=[];self.faces=[];self.mat=[];self.idx=[];self.smooth=[]
 def poly(self,v,indices,m,smooth=False):
  j=len(self.v); self.v.extend(v)
  if m not in self.mat:self.mat.append(m)
  idx=self.mat.index(m)
  for k in indices:self.faces.append(tuple(i+j for i in k));self.idx.append(idx);self.smooth.append(smooth)
 def box(self,x,y,z,w,d,h,m):
  a,b=x-w/2,x+w/2;c,e=y-d/2,y+d/2;f,g=z-h/2,z+h/2
  self.poly([(a,c,f),(b,c,f),(b,e,f),(a,e,f),(a,c,g),(b,c,g),(b,e,g),(a,e,g)],[(4,5,6,7),(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
 def rod(self,a,b,r,m,n=6):
  a=Vector(a);b=Vector(b);d=(b-a).normalized();u=d.orthogonal().normalized()*r;v=d.cross(u)
  pts=[tuple(p+cos(2*i*pi/n)*u+sin(2*i*pi/n)*v) for p in (a,b) for i in range(n)]
  self.poly(pts,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))],m)
 def finish(self):
  mesh=bpy.data.meshes.new(self.name);mesh.from_pydata(self.v,[],self.faces);mesh.update()
  ob=bpy.data.objects.new(self.name,mesh);bpy.context.collection.objects.link(ob)
  for m in self.mat:mesh.materials.append(m)
  mesh.polygons.foreach_set('material_index',self.idx);mesh.polygons.foreach_set('use_smooth',self.smooth)
  return ob
def label(txt,x,y,z,size,m,rot=(pi/2,0,0),center=False):
 f=bpy.data.curves.new('type','FONT');f.body=txt;f.align_y='CENTER';f.align_x='CENTER' if center else 'LEFT'
 f.size=size;f.space_character=1.05;f.font=bpy.data.fonts.load(os.path.abspath('dist/Inter_700Bold.ttf'),check_existing=True)
 ob=bpy.data.objects.new('Lettering',f);bpy.context.collection.objects.link(ob);ob.location=(x,y,z);ob.rotation_euler=rot;ob.data.materials.append(m)
 bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.convert(target='MESH');ob.select_set(False)
h=Model('Hull');box=h.box;pole=h.rod
def section(x,z,scale):
 k=max(0,(x-4.5)/3.55);back=max(0,(-x-6.5)/1.17)
 wid=1.386*(1-.96*k*k-.18*back**2)
 return x-max(0,x-4.55)*(1-scale)*.85,wid*scale,z+max(.0,x-4.25)**1.6*.057*(.4+z*.65)
xs=[-7.65+i*(8.05+7.65)/83 for i in range(84)]
def profile(z,sc):
 r=[section(x,z,sc) for x in xs]
 return [(x,-y,v) for x,y,v in r]+list(reversed(r))
rings=[profile(z,sc) for z,sc in [(-.35,.76),(.045,.933),(.112,.943),(.745,.996),(.782,.997),(.907,1),(.936,1.003),(.988,1)]]
for n,(a,b) in enumerate(zip(rings,rings[1:])):
 col=[rubber,black,ink,frame,ink,strip,ink][n]
 for i in range(len(a)):
  j=(i+1)%len(a);h.poly([a[i],a[j],b[j],b[i]],[(0,1,2,3)],col)
cap=rings[-1]
for j in range(len(xs)-1):
 h.poly([cap[j],cap[j+1],cap[-2-j],cap[-j-1]],[(0,1,2,3)],deck)
for side in (-1,1):
 rail=[(x,side*y,z+.085) for x,y,z in [section(x,.99,1) for x in xs]]
 for a,b in zip(rail,rail[1:]):pole(a,b,.009,shell,5);pole(a,(a[0],a[1],a[2]-.1),.007,frame,5)
 for i in range(37):
  x=-6.38+i*.299
  box(x,side*1.377,.735,.046,.012,.019,light if i%4 else rubber)
 for i in range(5):
  box(3.96,side*(1.33+.009*i),.25+i*.073,.081,.018,.013,shell)
 for x in [-6,-2,1,3.44]:
  box(x,side*1.39,.85,.094,.018,.036,light)
 for j in range(8):
  x=6.28+j*.181
  _,y,z=section(x,.88,1)
  pole((x,(y+.025)*side,z),(x,(y+.05)*side,z),.039,rubber,10)
label('FXSmart',.55,-1.396,.484,.53,letters)
label('F X  /  0 1',-6.12,-1.381,.515,.18,shell)
label('FXSmart',-7.662,0,.587,.27,white,(pi/2,0,-pi/2),True)
for i in range(3):
 z=.351+i*.099;x=.062+i*.049;w=.18+i*.05
 h.poly([(x,-1.398,z),(x+w,-1.398,z),(x+w+.067,-1.398,z+.067),(x+.067,-1.398,z+.067)],[(0,1,2,3)],letters)
# Bow winches, deck machinery, flagstaff
for side in (-1,1):
 for x in (6.74,7.15):
  pole((x,side*.32,1.19),(x,side*.32,1.45),.108,black,12);pole((x,side*.32,1.44),(x,side*.32,1.49),.131,zinc,12)
 pole((7.39,0,1.72),(7.1,side*.44,1.32),.005,black)
pole((7.39,0,1.27),(7.39,0,2.06),.02,shell)
box(7.39,0,1.91,.037,.399,.024,white)
# Bridge superstructure
X=-4.64
box(X,0,1.86,.89,1.92,1.72,shell)
box(X,0,2.59,.97,2.53,.225,white)
box(X,0,2.756,1.015,2.548,.16,glass)
box(X,0,2.867,1.087,2.66,.065,white)
for k in range(6):
 z=1.17+k*.222
 box(X,0,z,.915,1.99,.022,white)
 for j in range(9):box(X+.453,(j-4)*.209,z+.09,.018,.093,.065,window if (k+j)%3 else glass)
 for side in (-1,1):
  for j in range(4):box(X+(j-1.5)*.179,side*.966,z+.084,.087,.025,.07,window if (k+j)%4 else glass)
  box(X,side*1.008,z+.069,.9,.018,.014,frame)
  for i in range(6):box(X+.172*(i-2.5),side*1.008,z+.034,.012,.012,.07,white)
for j in range(17):box(X+.517,(j-8)*.149,2.756,.025,.018,.178,white)
for side in (-1,1):
 for i in range(7):box(X+(i-3)*.153,side*1.28,2.756,.018,.02,.171,white)
 for j in range(3):
  y=side*(.56+j*.27)
  pole((X,y,2.88),(X,y,3.165-.057*j),.013,frame)
  pole((X,y,3.165-.057*j),(X,y,3.239-.057*j),.04,white,12)
 box(X,side*1.08,1.852,.475,.246,.234,black)
 pole((X,.02,3.33),(X,side*.86,2.88),.005,black)
pole((X,0,2.86),(X,0,3.66),.026,frame)
for k in range(3):box(X,0,3.13+.193*k,.05,1.1-.252*k,.031,shell)
box(X-.25,-.33,2.95,.271,.485,.114,white)
box(X-.57,0,2.65,.36,.643,.74,black)
box(X-.57,0,2.876,.366,.648,.131,shell)
for j in range(3):pole((X-.57,(j-1)*.187,2.99),(X-.57,(j-1)*.187,3.128),.074,frame,12)
for side in [-1,1]:
 for j in range(17):
  x=-6.92+.79*j
  box(x,side*1.369,1.025,.031,.033,.031,light)
 for j in [-.85,-.45,0,.45,.85]:
  box(X+.54,j,2.827,.031,.023,.036,light)
 box(X,side*1.332,2.88,.08,.024,.031,light)
 box(X,0,3.651,.058,.06,.06,light)
h.finish()
for i,x in enumerate([-6.865,-5.80,-3.60,-2.532,-1.464,-.396,.672,1.74,2.808,3.876,4.944,6.012]):
 b=Model('Bay%02d'%i)
 rows=7 if i==11 else 9
 for j in range(rows):
  y=(j-(rows-1)/2)*.282
  layers=(3,4,4,4,4,4,4,4,4,4,3,2)[i]
  if j in (0,rows-1) and i in (2,5,9): layers-=1
  for k in range(layers):
   idx=rng.choices(range(6),weights=[1,1,2,3,3,3])[0]
   col=containers[idx];z=1.151+.278*k
   b.box(x,y,z,1.028,.271,.264,col)
   if j in (0,rows-1):
    sy=y+(.137 if j else -.137)
    for q in range(25):b.box(x+(q-12)*.04,sy,z,.014,.009,.227,col)
    for q in (-1,1):b.box(x+.497*q,sy,z,.019,.013,.253,col)
   if k==layers-1:
    for q in range(20):b.box(x+(q-9.5)*.05,y,z+.133,.02,.237,.009,col)
   if i in (0,1,2,9,10,11):
    d=1 if i not in (0,2) else -1
    for q in (-1,1):b.box(x+.518*d,y+q*.077,z,.009,.01,.226,zinc if idx<3 else frame)
 bay=b.finish()
 if 'lift' in argv:bay.location.z=.95+(.28 if i%2==0 else 0)
if write:
 bpy.ops.object.select_all(action='SELECT')
 bpy.ops.export_scene.gltf(filepath=os.path.abspath('dist/assets/liner.glb'),use_selection=True,export_format='GLB',export_animations=False,export_tangents=False)
if 'only' in argv:quit()
# Silver water, choppy waves and a light wind
bpy.ops.mesh.primitive_plane_add(size=500, location=(0,0,0))
water=bpy.context.object;wm=mat('Water',(.345,.371,.402),.10,.135);water.data.materials.append(wm)
nt=wm.node_tree;bs=nt.nodes['Principled BSDF']
def node(t):return nt.nodes.new(t)
def wire(a,b):nt.links.new(a,b)
tc=node('ShaderNodeTexCoord');mathn=node('ShaderNodeVectorMath');mathn.operation='MULTIPLY';mathn.inputs[1].default_value=(3.4,7.35,1); wire(tc.outputs['Object'],mathn.inputs[0])
noise=node('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.28;noise.inputs['Detail'].default_value=3.85;noise.inputs['Roughness'].default_value=.65;wire(mathn.outputs[0],noise.inputs[0])
bump=node('ShaderNodeBump');bump.inputs['Strength'].default_value=.36;bump.inputs['Distance'].default_value=.054;wire(noise.outputs['Fac'],bump.inputs['Height']);wire(bump.outputs[0],bs.inputs['Normal'])
bump.inputs['Strength'].default_value=.57;bump.inputs['Distance'].default_value=.066
bs.inputs['Metallic'].default_value=.53;bs.inputs['Roughness'].default_value=.104
def number(kind,a,b):
 n=node('ShaderNodeMath');n.operation=kind
 for i,v in enumerate([a,b]):
  if hasattr(v,'is_output'):wire(v,n.inputs[i])
  else:n.inputs[i].default_value=v
 return n.outputs[0]
def add(x,y):return number('ADD',x,y)
def sub(x,y):return number('SUBTRACT',x,y)
def mul(x,y):return number('MULTIPLY',x,y)
def over(x,y):return number('MAXIMUM',x,y)
def absolute(x):return number('ABSOLUTE',x,0)
def power(x,p):return number('POWER',x,p)
def clip(x):return number('MINIMUM',over(x,0),1)
def blend(a,b,t):
 n=node('ShaderNodeMixRGB');wire(t,n.inputs[0])
 for i,v in enumerate([a,b]):
  if hasattr(v,'is_output'):wire(v,n.inputs[i+1])
  else:n.inputs[i+1].default_value=(*v,1)
 return n.outputs[0]
sep=node('ShaderNodeSeparateXYZ');wire(tc.outputs['Object'],sep.inputs[0])
x,y=sep.outputs[0:2];ay=absolute(y)
def noise3(s,d,rough):
 n=node('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=d;n.inputs['Roughness'].default_value=rough;wire(tc.outputs['Object'],n.inputs['Vector']);return n.outputs['Fac']
n1=noise3(1.49,5,.58);n2=noise3(11,2,.55)
nerve=noise.outputs['Fac']
ripple=clip(mul(sub(nerve,.26),2.45))
col=blend((.003,.009,.033),(.01,.068,.22),ripple)
crest=sub(ay,sub(1.365,mul(.113,power(over(sub(x,4.47),0),2))))
wakewidth=add(.32,mul(.042,sub(8,x)))
trail=clip(sub(1,mul(absolute(crest),.95)))
bow=clip(sub(1,power(mul(absolute(sub(x,7.58)),.8),2)))
stern=clip(mul(clip(sub(-6.71,x)),sub(1,mul(.106,ay))))
slope=add(add(.13,mul(.112,sub(8,x))),.3)
foam1=mul(clip(sub(add(.78,mul(.038,sub(8,x))),mul(1.67,absolute(add(crest,mul(.92,sub(n1,.42))))))),clip(sub(8.66,x)))
foam2=mul(stern,clip(sub(1,mul(.17,sub(-7.7,x)))))
curl=clip(sub(1,mul(2.8,absolute(sub(crest,add(mul(.158,sub(8,x)),mul(1.19,sub(n1,.5))))))))
fac=clip(mul(add(add(over(mul(.8,foam1),mul(1.3,foam2)),mul(curl,.52)),add(sub(mul(.77,n2),.75),mul(sub(n1,.36),1.5))),1.7))
soft=mul(over(over(foam1,foam2),mul(.5,curl)),clip(sub(8.4,x)))
churn=clip(add(mul(n2,2.85),add(mul(n1,2.1),add(mul(nerve,1.1),-2.48))))
foam=clip(mul(churn,mul(soft,fac)))
wire(blend(col,(.085,.59,1.),foam),bs.inputs['Base Color'])
wire(sub(.16,mul(.1,foam)),bs.inputs['Metallic']);wire(add(.27,mul(.2,foam)),bs.inputs['Roughness'])
bs.inputs['Emission Color'].default_value=(.065,.54,1,1)
wire(add(mul(foam,1.22),.004),bs.inputs['Emission Strength'])

bpy.ops.object.light_add(type='SUN',location=(-5,-9,16))
sun=bpy.context.object;sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler();sun.data.energy=1.2;sun.data.color=(.31,.5,1);sun.data.angle=.11
for loc,col,power_,size in [((-2,6,7),(.07,.32,1),920,6),((3,-1,5),(.14,.43,1),215,4),((-5,-1.6,2.15),(1,.48,.06),11,.5),((4,-1.59,1.19),(1,.38,.07),4,.46),((-.18,-1.48,1.18),(1,.5,.09),4,.45),((-2.25,-1.62,1.1),(1,.42,.09),2.8,.28),((6.82,-.67,1.87),(1,.42,.06),5,.52)]:
 bpy.ops.object.light_add(type='POINT',location=loc);l=bpy.context.object.data;l.color=col;l.energy=power_;l.shadow_soft_size=size
bpy.ops.object.camera_add();cam=bpy.context.object;sc.camera=cam
target=Vector((0,0,1.15));a=math.radians(angle);e=math.radians(14.5 if angle<=41 else (10.9 if angle<75 else 10.5))
cam.location=target+Vector((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))*35
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=53 if angle<=41 else 51.7;cam.data.shift_x=-.054
sc.use_nodes=True; nt=sc.node_tree;nt.nodes.clear()
raw=nt.nodes.new('CompositorNodeRLayers');glowpass=nt.nodes.new('CompositorNodeGlare');glowpass.glare_type='FOG_GLOW';glowpass.quality='HIGH';glowpass.threshold=.67;glowpass.size=7
output=nt.nodes.new('CompositorNodeComposite');nt.links.new(raw.outputs[0],glowpass.inputs[0]);nt.links.new(glowpass.outputs[0],output.inputs[0])
bpy.ops.render.render(write_still=True)
