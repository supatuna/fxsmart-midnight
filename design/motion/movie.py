from stage import *
rng=random.Random(583)
def port():
 S=['<defs><radialGradient id="shine"><stop stop-color="#fffbea"/><stop offset=".25" stop-color="#ffba72" stop-opacity=".55"/><stop offset="1" stop-color="#ff922f" stop-opacity="0"/></radialGradient></defs>']
 def line(x,y,a,b,c='#0a1a31',w=1.4):
  S.append(f'<path d="M{x} {y} L{a} {b}" stroke="{c}" stroke-width="{w}"/>')
 def point(x,y,r,c):
  S.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>')
 def box(x,y,w,h,c):
  S.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>')
 for layer in range(3):
  xoff=774+layer*131
  for x in range(0,4600,10):
   mix=.68+.25*m.sin(.015*x)+.18*m.sin(.01*x+layer)
   ht=int(rng.uniform(20,77)*mix*(1.-.26*layer))
   box(x,207-ht,11,ht,['#294c73','#17375d','#0d2845'][layer])
   for y in range(210-ht,206,4):
    if rng.random()<.63:box(x+rng.randint(0,6),y,rng.randint(1,4),1,rng.choice(['#4e739c','#6c9bb0','#b69a7d','#6f96ce']))
 for x in [1634,1714,1824,1975,2037,2374,2424,2490,2670,2766,2856,2926,3040,3120,3212,3300]:
  h=rng.randint(42,83);y=205-h;z=y+20
  line(x-12,205,x,y, w=4);line(x+16,205,x+6,y,w=4);line(x+5,y,x-65,z,w=.8)
  line(x+5,y,x+31,z,w=.8);line(x-62,z,x+29,z,w=3)
  line(x-25,z,x-25,z+18,w=1);line(x-29,z+18,x-21,z+18,w=2)
  for u in range(5):point(x+7-u*12,z,1,'#ffd289')
  point(x+3,y,2,'#ff7269')
 box(0,199,4600,10,'#0a1a29')
 for _ in range(1400):
  x=rng.randint(2,4599);y=rng.randrange(187,207)
  if _%6==0:point(x,y,rng.uniform(4,20),'url(#shine)')
  point(x,y,rng.uniform(.53,1.57),rng.choice(['#ffd589','#ffd49b','#eeeeff','#74ccff']))
 return svg(4600,214,''.join(S))
coast=port()
sea=program(quad,Path('sea.frag').read_text())
ship=program(Path('ship.vert').read_text(),Path('ship.frag').read_text())
def render(t):
 begin()
 if t>=10.25:
  ui(t,1,0,1,None);return frame()
 turn=smooth(t,3.25,5.65);climb=smooth(t,8.0,10.67)
 lift=smooth(t,4.55,5.73)*(1.-smooth(t,7.82,8.8))
 yaw=m.radians(23.+2.27*t+13*turn+22*climb)
 elev=m.radians(7.9+.45*t+6.25*turn+60*climb)
 D=27.8-1.05*m.sin(.54*t)-5.72*turn+42.*climb
 target=V([1.*turn,1.02+.36*turn,0])
 right=V([m.cos(yaw),0,-m.sin(yaw)]);back=V([m.sin(yaw)*m.cos(elev),m.sin(elev),m.cos(yaw)*m.cos(elev)])
 eye=target+back*D; basis=np.stack([right,np.cross(back,right),back],axis=1)
 center=(1050.-42*turn,405.-19*turn)
 common=dict(eye=tuple(eye),basis=basis,time=t,center=center)
 use(sea,**common,pan=(yaw-.46)*1470)
 settex(sea,'skyline',coast);DrawArrays(4,0,3)
 Enable(2929);use(ship,**common,lift=lift);DrawArrays(4,0,N);Disable(2929)
 def project(pt):
  a,b,w=(V(pt)-eye)@basis;return (center[0]-1490.*a/w,center[1]+1490.*b/w)
 if 'ui' in globals():ui(t,turn,lift,climb,project)
 return frame()
from motionui import ui
if __name__=='__main__':
 if sys.argv[1]=='test':
  for num in sys.argv[2:]:
   ts=time.time();out=render(float(num));print('time',num,time.time()-ts)
   subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1600x900','-i','-','-frames:v','1','-vf','scale=1120:630',num+'.png'],input=out,check=True)
