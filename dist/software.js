// The same Blender geometry and camera on computers without WebGL2.
// An opaque depth pass avoids any painter-order popping at the bow and stern.
import * as T from './lib/three.module.min.js'
const packed=(r,g,b)=>0xff000000|(Math.min(255,b)<<16)|(Math.min(255,g)<<8)|Math.min(255,r)
const lit={'Hull emblem':0x9aeaff,'Cyan line':0x49d1ff,'Amber':0xffcc6f,'Deck lights':0xffda8b}
const paint={Graphite:0x163265,Midnight:0x0d192c,Onyx:0x142743,Shell:0xbcdafa,Porcelain:0xeef8ff,Deck:0x566994,Glass:0x153764}
let buffers
function prepare(model){
 const pos=[],indices=[],colors=[]
 model.updateWorldMatrix(true,true)
 const v=new T.Vector3(),n=new T.Vector3(),matrix=new T.Matrix4(),normal=new T.Matrix3()
 const inv=model.parent.matrixWorld.clone().invert()
 model.traverse(o=>{
  if(!o.isMesh)return
  matrix.multiplyMatrices(inv,o.matrixWorld)
  normal.getNormalMatrix(matrix)
  const {attributes,index}=o.geometry,name=o.material.name
  const base=lit[name]||paint[name]||o.material.color.getHex()
  const start=pos.length/3
  for(let i=0;i<attributes.position.count;i++){
   v.fromBufferAttribute(attributes.position,i).applyMatrix4(matrix)
   pos.push(v.x,Math.max(.007,v.y),v.z)
  }
  for(let i=0;i<index.count;i+=3){
   const [a,b,c]=[index.getX(i),index.getX(i+1),index.getX(i+2)]
   n.fromBufferAttribute(attributes.normal,a).applyMatrix3(normal).normalize()
   let k=lit[name]?1:.54+.35*Math.max(0,n.y)+.34*Math.abs(n.z)+.13*Math.max(0,n.x)
   colors.push(packed((base>>16)*k,(base>>8&255)*k,(base&255)*k))
   indices.push(start+a,start+b,start+c)
  }
 })
 return {p:Float32Array.from(pos),idx:Uint32Array.from(indices),rgba:Uint32Array.from(colors)}
}
export function software(canvas,model,core){
 const ctx=canvas.getContext('2d')
 const {p,idx,rgba}=buffers??=prepare(model)
 const matrix=new T.Matrix4()
 const screen=new Float32Array(p.length+24)
 let W,H,zbuf,image,pixels
 function resize(w,h){
  const scale=Math.min(1.68,Math.sqrt(960000/(w*h)))
  W=canvas.width=Math.round(w*scale);H=canvas.height=Math.round(h*scale)
  image=ctx.createImageData(W,H);pixels=new Uint32Array(image.data.buffer)
  zbuf=new Float32Array(W*H)
 }
 function project(t,x,y,z){
  const m=matrix.elements,k=1/(m[3]*x+m[7]*y+m[11]*z+m[15])
  screen[t]=W*.5*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*k)
  screen[t+1]=H*.5*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*k)
  screen[t+2]=k
 }
 function tri(a,b,c,color,rib=0,shade=0){
  const ax=screen[a],ay=screen[a+1],az=screen[a+2],bx=screen[b],by=screen[b+1],cx=screen[c],cy=screen[c+1]
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)))
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
  if(x1<x0||y1<y0)return
  const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,uz=screen[b+2]-az,vz=screen[c+2]-az
  const det=ux*vy-vx*uy
  if(Math.abs(det)<.0001)return
  const db=vy/det,dc=-uy/det
  for(let y=y0;y<=y1;y++){
   let i=y*W+x0,bb=((x0-ax)*vy-(y-ay)*vx)/det,cc=((y-ay)*ux-(x0-ax)*uy)/det
   for(let x=x0;x<=x1;x++,i++,bb+=db,cc+=dc){
    if(bb<-.0001||cc<-.0001||bb+cc>1.0001)continue
    const depth=az+bb*uz+cc*vz
    if(depth<=zbuf[i])continue
    zbuf[i]=depth
    if(!rib){pixels[i]=color;continue}
    const q=rib>0?bb+cc:bb,r=rib>0?cc:bb+cc
    pixels[i]=q<.018||q>.982||r<.042||r>.958||(q*Math.abs(rib))%1<.21?shade:color
   }
  }
 }
 function box(u){
  const t=p.length
  let i=t
  for(let y=-1;y<=1;y+=2)for(let z=1;z>=-1;z-=2)for(let x=-1;x<=1;x+=2){
   project(i,u.x+x*.497,u.y+u.dy+y*.215,u.z+z*.355);i+=3
  }
  const g=u.glow,red=(u.color>>16)*(1-g)+g*31,green=(u.color>>8&255)*(1-g)+g*245,blue=(u.color&255)*(1-g)+g*255
  function face(a,b,c,d,k,r){
   k+=g*.25
   const color=packed(red*k,green*k,blue*k),shade=packed(red*k*.55,green*k*.75,blue*k*.8)
   tri(t+a*3,t+b*3,t+c*3,color,r,shade);tri(t+a*3,t+c*3,t+d*3,color,-r,shade)
  }
  face(0,1,5,4,.87,11);face(2,3,7,6,.79,11);face(0,2,6,4,.56,4);face(1,3,7,5,.64,4)
  face(4,5,7,6,1.2,10);if(u.dy>.1)face(0,1,3,2,.4,6)
 }
 const light=document.createElement('canvas')
 light.width=light.height=64
 const g=light.getContext('2d'),halo=g.createRadialGradient(32,32,0,32,32,32)
 for(const [r,k] of [[0,1],[.13,.56],[.38,.17],[1,0]])halo.addColorStop(r,'rgba(255,167,60,'+k+')')
 g.fillStyle=halo;g.fillRect(0,0,64,64)
 const lamps=[[-4.64,3.66,0,.38]]
 for(const side of [1,-1]){
  lamps.push([-4.64,2.91,side*1.34,.47],[-4.13,2.64,side*1.04,.34])
  for(let i=0;i<16;i++)lamps.push([-6.62+.718*i,1.04,side*1.363,.205])
 }
 function draw(cam){
  if(!W)return
  matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(core.matrixWorld)
  pixels.fill(0);zbuf.fill(0)
  for(let i=0;i<p.length;i+=3)project(i,p[i],p[i+1],p[i+2])
  for(let i=0;i<idx.length;i+=3)tri(idx[i]*3,idx[i+1]*3,idx[i+2]*3,rgba[i/3])
  for(const u of Cargo.units)box(u)
  ctx.putImageData(image,0,0)
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(const [x,y,z,r] of lamps){
   project(0,x,y,z)
   const i=Math.round(screen[1])*W+Math.round(screen[0])
   if(zbuf[i]>screen[2]*1.009)continue
   const size=r*H*cam.projectionMatrix.elements[5]*screen[2]*.53
   ctx.drawImage(light,screen[0]-size*.5,screen[1]-size*.5,size,size)
  }
  ctx.restore()
 }
 return {resize,draw}
}
