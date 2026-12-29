import * as T from './lib/three.module.min.js'
const d=Math.PI/180
function point(lon,lat){return new T.Vector3(Math.sin(lon*d)*Math.cos(lat*d),Math.sin(lat*d),Math.cos(lon*d)*Math.cos(lat*d))}
const start=point(106.7,10.8),points=[]
export function navigation(canvas,opts){
 const c=canvas.getContext('2d'),controller=new T.Group()
 if(!points.length)for(let i=0;i<land.length;i+=2)points.push(point(land[i]/10,land[i+1]/10))
 let W,H,R,frame=0,drag=null,dest=opts.city,route,last=0,clock=0,drift=0
 const angles={lng:-5,lat:-16},reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 function size(){W=canvas.clientWidth;H=canvas.clientHeight;R=Math.min(.386*H,.353*W);let k=Math.min(devicePixelRatio||1,2);canvas.width=W*k;canvas.height=H*k;c.setTransform(k,0,0,k,0,0);draw(0)}
 const dot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function setRoute(next){
 const [name,lon,lat]=next.dest;dest=next
 const end=point(lon,lat)
 let path=Array.from({length:101},(_,i)=>{
 let t=i/100,sine=Math.sin(Math.PI*t),v=start.clone().lerp(end,t).normalize().multiplyScalar(1+.16*sine)
 v.y+=.16*sine;return v})
 route=new T.CatmullRomCurve3(path)
 const target=(lon+106.7)*.5
 gsap.to(angles,{lng:target+360*Math.round((angles.lng-target)/360),lat:(10.8+lat)*.5,duration:reduce?0:1.4,ease:'power3.inOut',overwrite:true,onUpdate:()=>{if(reduce)draw(0)}})
 }
 function draw(t){
 if(!W||!H||R<1||!route)return
 const b=drift
 controller.rotation.set(angles.lat*d,-(angles.lng+b)*d,0,'XYZ');controller.updateMatrix()
 const m=controller.matrix.elements
 function xy(v){return v.clone().applyMatrix4(controller.matrix)}
 c.clearRect(0,0,W,H);c.save();c.translate(W*.48,H*.5)
 const bg=c.createRadialGradient(-R*.39,-R*.5,0,0,0,R)
 bg.addColorStop(0,'#114f91');bg.addColorStop(.53,'#092b5c');bg.addColorStop(.89,'#041b40');bg.addColorStop(.988,'#1483cf');bg.addColorStop(1,'#b1efff')
 c.shadowBlur=22;c.shadowOffsetY=10;c.shadowColor='#147cffa3';dot(0,0,R,bg);c.shadowColor='transparent'
 c.beginPath();c.arc(0,0,R*1.093,0,Math.PI*2);c.strokeStyle='#57b4ff8a';c.lineWidth=.88;c.setLineDash([2,6]);c.stroke();c.setLineDash([])
 c.fillStyle='#5cc4ff';const rad=Math.max(.89,R*.0099)
 for(const {x,y,z} of points){
 const dz=m[2]*x+m[6]*y+m[10]*z;if(dz<.08)continue
 const xx=m[0]*x+m[4]*y+m[8]*z,yy=m[1]*x+m[5]*y+m[9]*z
 c.fillRect(xx*R,-yy*R,rad*(.5+.5*dz),rad)
 }
 if(dest.row){
 const coords=route.points.map(xy)
 let on=false;c.beginPath()
 coords.forEach(p=>{if(p.z<0){on=false;return}if(on)c.lineTo(p.x*R,-p.y*R);else c.moveTo(p.x*R,-p.y*R);on=true})
 c.strokeStyle='#ffd777';c.lineWidth=1.8;c.stroke()
 const q=reduce?.5:(t%2800)/2800,p=xy(route.getPoint(dest.from?q:1-q))
 if(p.z>0){dot(p.x*R,-p.y*R,5,'#fff');dot(p.x*R,-p.y*R,3,'#111')}
 function pin(v,name,j){
 if(v.z<.09)return
 let x=v.x*R,y=-v.y*R;c.font='bold 12px Inter, sans-serif'
 let width=c.measureText(name).width+14,u=Math.max(-W*.48+4,Math.min(x-width/2,W*.52-width-4)),vv=j?y-34:y+10
 if(Math.abs(coords[0].x-coords[100].x)>.3)vv=j?y-34:y+10
 dot(x,y,6,'white');dot(x,y,4,'#ffc661')
 c.beginPath();c.roundRect(u,vv,width,22,6);c.fillStyle='#041b37f0';c.fill()
 c.fillStyle='#fff';c.fillText(name,u+7,vv+15)
 }
 pin(coords[0],'TP.HCM',0);pin(coords[100],dest.dest[0],1)
 }
 c.restore()
 }
 function loop(t){
 if(!reduce&&!document.hidden&&t-last>15){
  const dt=last?Math.min(70,t-last):0;clock+=dt;last=t
  if(!drag)drift+=(Math.sin(clock*.00034)*4-drift)*(1-Math.exp(-dt*.003))
  draw(clock)
 }
 frame=requestAnimationFrame(loop)
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angles.lng,angles.lat];gsap.killTweensOf(angles);canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(!drag)return;angles.lng=drag[2]-(e.clientX-drag[0])*.5;angles.lat=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.5,-85,85);draw(clock)}
 canvas.onpointercancel=canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4)Studio.nextCity();drag=null}
 canvas.onkeydown=e=>{if(e.key==='Enter')Studio.nextCity();else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){angles.lng+=e.key==='ArrowLeft'?-10:10;draw(0)}}
 const ro=new ResizeObserver(size);ro.observe(canvas);setRoute(dest);size();frame=requestAnimationFrame(loop)
 return {dispose(){ro.disconnect();cancelAnimationFrame(frame);gsap.killTweensOf(angles)},setRoute}
}
