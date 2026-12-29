import ctypes as C,math as m,random,os,sys,struct,json,subprocess,time
import numpy as np
from pathlib import Path
from scipy.spatial.transform import Rotation
fx=Path(__file__).resolve().parents[2]/"dist"
W,H=1600,900
os.environ['EGL_PLATFORM']='surfaceless'
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGLESv2.so.2')
p=C.c_void_p;i=C.c_int;u=C.c_uint;s=C.c_char_p;f=C.c_float;b=C.c_ubyte
def fn(lib,name,ret,*args):
 func=getattr(lib,name);func.argtypes=args;func.restype=ret;return func
dpy=fn(E,'eglGetDisplay',p,p)(None)
assert fn(E,'eglInitialize',u,p,p,p)(dpy,None,None)
config=p();n=i()
cfg=[0x3040,4,0x3033,1,0x3025,24,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3031,4,0x3038]
assert fn(E,'eglChooseConfig',u,p,p,p,i,p)(dpy,(i*len(cfg))(*cfg),C.byref(config),1,C.byref(n)) and n.value>0
ctx=fn(E,'eglCreateContext',p,p,p,p,p)(dpy,config,None,(i*3)(0x3098,3,0x3038))
surface=fn(E,'eglCreatePbufferSurface',p,p,p,p)(dpy,config,(i*5)(0x3057,W,0x3056,H,0x3038))
assert ctx and surface and fn(E,'eglMakeCurrent',u,p,p,p,p)(dpy,surface,surface,ctx)
def bind(name,*args,r=None):globals()[name]=fn(G,'gl'+name,r,*args)
bind('GetString',u,r=s);bind('GetError',r=i);bind('Viewport',i,i,i,i);bind('GetUniformLocation',u,s,r=i)
bind('Uniform1f',i,f);bind('Uniform2f',i,f,f);bind('Uniform3f',i,f,f,f);bind('Uniform4f',i,f,f,f,f);bind('Uniform1i',i,i);bind('UniformMatrix3fv',i,i,b,p)
bind('BindBuffer',u,u);bind('GenBuffers',i,p);bind('BufferData',u,C.c_long,p,u);bind('VertexAttribPointer',u,i,u,b,i,p);bind('EnableVertexAttribArray',u)
bind('UseProgram',u);bind('Enable',u);bind('Disable',u);bind('Clear',u);bind('ClearColor',f,f,f,f)
bind('DrawArrays',u,i,i);bind('ReadPixels',i,i,i,i,u,u,p);bind('BlendFunc',u,u);bind('DepthFunc',u)
bind('GenTextures',i,p);bind('ActiveTexture',u);bind('BindTexture',u,u);bind('TexImage2D',u,i,i,i,i,i,u,u,p);bind('TexParameteri',u,u,i)
print(GetString(0x1F02),GetString(0x1F01),file=sys.stderr)
def program(v,f):
 pr=G.glCreateProgram()
 for kind,text in [(0x8B31,v),(0x8B30,f)]:
  oid=G.glCreateShader(kind);tmp=s(("#version 300 es\nprecision highp float;precision highp int;\n"+text).encode())
  fn(G,'glShaderSource',None,u,i,p,p)(oid,1,C.byref(tmp),None)
  G.glCompileShader(oid)
  ok=i();G.glGetShaderiv(oid,0x8B81,C.byref(ok))
  if not ok.value:
   err=C.create_string_buffer(4096);G.glGetShaderInfoLog(oid,4096,None,err);raise ValueError(err.value)
  G.glAttachShader(pr,oid)
 G.glLinkProgram(pr);ok=i();G.glGetProgramiv(pr,0x8B82,C.byref(ok));assert ok.value,'link fail'
 return pr
def use(pr,**kw):
 UseProgram(pr)
 for k,v in kw.items():
  loc=GetUniformLocation(pr,k.encode())
  if isinstance(v,np.ndarray):UniformMatrix3fv(loc,1,0,v.T.copy().ctypes.data_as(p))
  elif isinstance(v,tuple):[0,0,Uniform2f,Uniform3f,Uniform4f][len(v)](loc,*v)
  else:Uniform1f(loc,v)
def buffer(mat,fields):
 buf=u();GenBuffers(1,C.byref(buf));BindBuffer(34962,buf);BufferData(34962,mat.nbytes,mat.ctypes.data_as(p),35044)
 offset=0
 for j,v in enumerate(fields):
  EnableVertexAttribArray(j);VertexAttribPointer(j,v,5126,0,4*sum(fields),p(offset*4));offset+=v
def shipmesh():
 raw=(fx/'assets/liner.glb').read_bytes();L=struct.unpack('<I',raw[12:16])[0]
 gltf=json.loads(raw[20:20+L]);binary=raw[28+L:]
 def read(q):
  a=gltf['accessors'][q];start=gltf['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0)
  return np.frombuffer(binary,{5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']],count=(a['count']*(3 if a['type']=='VEC3' else 1)),offset=start).reshape(a['count'],-1)
 parts=[]
 for node in gltf['nodes']:
  rot=Rotation.from_quat(node.get('rotation',[0,0,0,1]));trans=np.array(node.get('translation',[0,0,0]))
  for prim in gltf['meshes'][node['mesh']]['primitives']:
   ma=gltf['materials'][prim['material']];col=ma['pbrMetallicRoughness']['baseColorFactor'][:3]
   ind=read(prim['indices']).reshape(-1)
   cargo=int(node['name'][3:]) if node['name'].startswith('Bay') else -1
   albedo=col+ma.get('emissiveFactor',[0.,0.,0.])+[cargo]
   pos=rot.apply(read(prim['attributes']['POSITION']))+trans;normal=rot.apply(read(prim['attributes']['NORMAL']))
   parts.append(np.column_stack((pos,normal,np.tile(albedo,(len(pos),1))))[ind])
 res=np.vstack(parts).astype('f4')
 buffer(res,[3,3,3,3,1]);return len(res)
N=shipmesh()
print(N,file=sys.stderr)
TEX=3553
def texture(w,h,data,repeat=False):
 tex=u();GenTextures(1,C.byref(tex));BindTexture(TEX,tex);TexImage2D(TEX,0,6408,w,h,0,6408,5121,data)
 for t in [10242,10243]:TexParameteri(TEX,t,10497 if repeat else 33071)
 for t in [10241,10240]:TexParameteri(TEX,t,9729)
 return (tex.value,w,h)
def settex(pr,tag,t,j=0):
 ActiveTexture(33984+j);BindTexture(TEX,t[0]);Uniform1i(GetUniformLocation(pr,tag.encode()),j)
R=C.CDLL('librsvg-2.so.2');CA=C.CDLL('libcairo.so.2')
rs=fn(R,'rsvg_handle_new_from_data',p,s,C.c_size_t,p);rend=fn(R,'rsvg_handle_render_cairo',i,p,p)
ss=fn(CA,'cairo_image_surface_create_for_data',p,p,i,i,i,i);cc=fn(CA,'cairo_create',p,p)
dest=fn(CA,'cairo_destroy',None,p);drop=fn(CA,'cairo_surface_destroy',None,p)
unref=fn(R,'g_object_unref',None,p)
def svg(w,h,body):
 raw=('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" font-family="Inter" fill="white">'%(w,h)+body+'</svg>').encode()
 pixels=np.zeros((h,w,4),np.uint8);ptr=pixels.ctypes.data_as(p);handler=rs(raw,len(raw),None)
 if not handler:print(raw[:300]);raise ValueError('svg')
 sr=ss(ptr,0,w,h,4*w);ctx=cc(sr);assert rend(handler,ctx);dest(ctx);drop(sr);unref(handler)
 return texture(w,h,ptr)
quad="""out vec2 px;
void main(){vec2 b=vec2((gl_VertexID<<1)&2,gl_VertexID&2);px=vec2(b.x,1.-b.y)*vec2(1600.,900.);gl_Position=vec4(2.*b-1.,0.,1.);}"""
overlay=program("""out vec2 uv;uniform vec4 rect;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vec2 coord=rect.xy+uv*rect.zw;gl_Position=vec4(coord/vec2(800.,-450.)+vec2(-1.,1.),0.,1.);}""","""in vec2 uv;out vec4 outcol;uniform sampler2D lay; uniform float opacity;
void main(){if(max(uv.x,uv.y)>1.)discard;outcol=texture(lay,uv).bgra*opacity;}""")
def put(img,x=0,y=0,opacity=1,k=1):
 if opacity<.001:return
 use(overlay,rect=(x,y,img[1]*k,img[2]*k),opacity=opacity);settex(overlay,'lay',img);DrawArrays(4,0,3)
def smooth(t,a,b):
 x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)
def V(a):return np.asarray(a,np.float32)
def clamp(x):return float(np.clip(x,0,1))
def begin():
 BindFramebuffer(36160,ms)
 Viewport(0,0,W,H);ClearColor(.018,.044,.094,1);Clear(0x4100);Disable(2929);Enable(3042);BlendFunc(1,771)
pix=np.zeros((H,W,4),np.uint8)
bind("GenFramebuffers",i,p);bind("BindFramebuffer",u,u);bind("FramebufferTexture2D",u,u,u,u,i);bind("BlitFramebuffer",i,i,i,i,i,i,i,i,u,u)
fbo=u();GenFramebuffers(1,C.byref(fbo));BindFramebuffer(36160,fbo);dst=texture(W,H,None);FramebufferTexture2D(36160,36064,TEX,dst[0],0);BindFramebuffer(36160,0)
def frame():
 BindFramebuffer(36009,fbo);BlitFramebuffer(0,0,W,H,0,0,W,H,16384,9728);BindFramebuffer(36160,fbo)
 ReadPixels(0,0,W,H,6408,5121,pix.ctypes.data_as(p));assert (err:=GetError())==0,err
 BindFramebuffer(36160,0)
 return pix[::-1].tobytes()
bind('GenRenderbuffers',i,p);bind('BindRenderbuffer',u,u);bind('RenderbufferStorageMultisample',u,i,u,i,i);bind('FramebufferRenderbuffer',u,u,u,u)
ms=u();GenFramebuffers(1,C.byref(ms));BindFramebuffer(36160,ms)
for internal,attach in [(32856,36064),(33190,36096)]:
 rb=u();GenRenderbuffers(1,C.byref(rb));BindRenderbuffer(36161,rb);RenderbufferStorageMultisample(36161,4,internal,W,H);FramebufferRenderbuffer(36160,attach,36161,rb)
assert G.glCheckFramebufferStatus(36160)==0x8cd5
