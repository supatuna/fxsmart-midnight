import * as T from './lib/three.module.min.js'
const TAU=Math.PI*2, {sin,cos,PI}=Math
let seed=39,textures
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function surface(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h
 return el.getContext('2d')
}
function glow(c,x,y,r,rgb,gain){
 const light=c.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,'rgba('+rgb+','+gain+')')
 light.addColorStop(.29,'rgba('+rgb+','+(.28*gain)+')')
 light.addColorStop(1,'rgba('+rgb+',0)')
 c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r)
}
const circumference=3800,baseline=192
function world(){
 const W=circumference,H=baseline,sky=surface(W,H),port=surface(W,H),sea=surface(1280,512)
 const grad=sky.createLinearGradient(0,0,0,H)
 for(const [d,c] of [[0,'#020d24'],[.48,'#051538'],[.78,'#0b3875'],[.94,'#285f9d'],[1,'#7299b7']])grad.addColorStop(d,c)
 sky.fillStyle=grad;sky.fillRect(0,0,W,H)
 for(let i=0;i<1350;i++){
  const x=rand()*W,y=rand()*H,r=rand()**4
  sky.fillStyle='rgba(175,223,255,'+(.07+r*.8)+')';sky.fillRect(x,y,.7+r,.75+r)
  if(r>.94)glow(sky,x,y,6,'90,170,255',.41)
 }
 for(let j=0;j<2;j++){
  sky.beginPath();sky.moveTo(0,H)
  for(let x=0;x<=W;x+=4){
   let a=x/W*TAU
   sky.lineTo(x,H-18+j*8-9*sin(7*a+j*6)-7*sin(17*a+j*5)-4*sin(51*a+j*3)-1.6*sin(a*107))
  }
  sky.lineTo(W,H);sky.fillStyle=j?'#0a2950':'#123d70';sky.fill()
 }
 const line=(x,y,u,v,color,l=1)=>{port.strokeStyle=color;port.lineWidth=l;port.beginPath();port.moveTo(x,y);port.lineTo(u,v);port.stroke()}
 function lamp(x,y,r=1){
  glow(port,x,y,10*r,'255,146,42',.7)
  port.fillStyle='#ffd589';port.fillRect(x-r*.93,y-r*.75,r*1.86,r*1.5)
 }
 for(let x=0;x<W;x+=4+rand()*9){
  const a=TAU*x/W,h=4+rand()*12+Math.max(0,sin(5*a)*cos(a*3))*rand()**1.7*70
  const w=5+rand()*15
  port.fillStyle=rand()<.45?'#061b36':'#0b2348';port.fillRect(x,H-h,w,h)
  for(let j=0;j<w-2;j+=3)for(let z=3;z<h;z+=4)if(rand()<.42){
   port.fillStyle=rand()>.8?'#ffbc7299':'#72c9ff92';port.fillRect(x+1+j,H-z,1.55,.96)
  }
  if(h>37){
   line(x,H-h,x+w,H-h,'#5bd2ff',1.3)
   line(x+1,H-h,x+1,H-2,'#5196e4',.7)
   if(rand()>.45){line(x+w*.5,H-h-9,x+w*.5,H-h,'#082245');lamp(x+w*.5,H-h-9,.93)}
  }
 }
 for(let i=0;i<26;i++){
  const x=66+i*145+rand()*43,k=.52+rand()*.77
  port.save();port.translate(x,H);port.scale(i%6<3?k:-k,k)
  const b='#031429'
  for(const s of [-1,1]){
   line(10*s,0,5*s,-32,b,3);line(5*s,-32,0,-52,b,2)
  }
  line(-22,-31,52,-31,b,3);line(-22,-35,52,-35,b,1)
  line(-22,-35,0,-52,b);line(0,-52,47,-35,b);line(0,-52,22,-35,b);line(39,-32,39,-18,b)
  line(0,-54,0,-31,b,2);line(-9,-16,9,-16,b,2)
  for(let j=-22;j<52;j+=4)line(j,-35,j+3,-31,b,.7)
  port.fillStyle=b;port.fillRect(-21,-31,11,6);port.fillRect(37,-19,4,2)
  lamp(0,-53,1.25);lamp(52,-33,.95);lamp(-18,-25,1.2);port.restore()
 }
 for(let i=0;i<1100;i++){
  const x=rand()*W,h=rand()*8
  port.fillStyle='#051632';port.fillRect(x,H-h,8,h)
  lamp(x,H-h-1,.36+rand()**3*1.33)
 }
 const g=sea.createLinearGradient(0,0,0,512)
 for(const [a,k] of [[0,'#194477'],[.19,'#0a2d5d'],[.6,'#052148'],[1,'#020f29']])g.addColorStop(a,k)
 sea.fillStyle=g;sea.fillRect(0,0,1280,512)
 for(let i=0;i<51500;i++){
  const x=rand()*1280,y=rand()*512,p=y/512
  sea.fillStyle=rand()<.38?'rgba(44,135,214,'+(.03+rand()**3*.26)+')':'rgba(0,12,32,'+(rand()*.51)+')'
  sea.fillRect(x,y,2+(p*23+6)*rand(),.5+rand()*p*2)
 }
 const wake=Array.from({length:2050},()=>[rand(),rand()-.5,rand(),rand()])
 return {sky:sky.canvas,port:port.canvas,sea:sea.canvas,wake}
}
export function panorama(el,cpu){
 const c=el.getContext('2d'),tex=textures??=world()
 let W,H
 function size(w,h){
  const d=Math.min(devicePixelRatio||1,1.6)
  W=w;H=h;el.width=Math.round(w*d);el.height=Math.round(h*d)
  c.setTransform(d,0,0,d,0,0)
 }
 function draw({a,time,horizon},cam){
  if(!W)return
  const y=Math.max(-H*.07,horizon*H),k=H/368,period=circumference*k
  function repeat(img,offset){
   const start=((offset%period)+period)%period-period
   for(let x=start;x<W;x+=period)c.drawImage(img,x,y-baseline*k,period+.45,baseline*k+1)
  }
  c.fillStyle='#04142e';c.fillRect(0,0,W,H)
  const offset=period*a/TAU
  if(y>0){
   repeat(tex.sky,offset)
   repeat(tex.port,offset+period*.032*sin(a)+.52*time)
  }
  c.drawImage(tex.sea,0,y,W,H-y)
  c.save()
  const limit=cpu?H-y:Math.min(H-y,H*.36)
  for(let i=0;i<limit;i+=2){
   const p=i/H,shift=sin(i*.55+time*2)*4+sin(i*.084-time*.8)*5+sin(i*1.42+time*.48)*2
   c.globalAlpha=.5
   c.drawImage(tex.sea,0,Math.min(509,512*i/(H-y)),1280,2,shift-15,y+i,W+30,2.2)
   if(p<.28){
    c.globalAlpha=.47*(1-p/.28)
    const start=((offset+period*.032*sin(a)+.52*time+shift*1.36)%period+period)%period-period
    for(let z=start;z<W;z+=period)c.drawImage(tex.port,0,baseline-2-i/k*.62,tex.port.width,2,z,y+i,period+.35,2.2)
   }
  }
  c.restore()
  if(!cpu)return
  // Project the wake into exactly the same lens as the freighter.
  const m=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
  const point=new T.Vector3()
  c.save()
  function onWater(x,z){
   const q=1/(x*m[3]+z*m[11]+m[15])
   if(q<0||q>.15)return false
   point.set((1+(x*m[0]+z*m[8]+m[12])*q)*.5*W,(1-(x*m[1]+z*m[9]+m[13])*q)*.5*H,q)
   return point.y>y
  }
  for(let i=0;i<22;i++){
   const x=-7.5+i*.71
   if(onWater(x,0))glow(c,point.x,point.y,H*.21,'0,6,21',.61)
  }
  // Two narrow crests break into trails of foam beside the hull.
  for(const side of [-1,1])for(let j=0;j<4;j++){
   c.beginPath()
   for(let i=0;i<=158;i++){
    const x=7.86-i*.125
    const z=1.32-.106*Math.max(0,x-4.5)**2+.058*sin(i*.42+time*2+j)+.042*j
    if(onWater(x,(z+(j%2?.123*(7.9-x):0))*side))c.lineTo(point.x,point.y)
   }
   c.strokeStyle=j%2?'#1d88ea29':'#47ccff3b';c.lineWidth=k*(j<2?2:1.2);c.stroke()
  }
  for(let j=0;j<tex.wake.length;j++){
   const [f,q,r,s]=tex.wake[j],side=s>.5?1:-1
   const t=(f*27+time*(.96+.53*r))%27,x=7.94-t
   let z=1.34-.106*Math.max(0,x-4.5)**2
   z+=q*(.54+.015*t)+.12*sin(x*2.2+time*3+s*8)
   if(j%3===0)z+=.145*t
   else if(x<-7.2)z*=r*1.5
   if(!onWater(x,side*z))continue
   const px=Math.min(5*k,point.z*H*.19)
   c.globalAlpha=Math.min(1,(27-t)*.084,t*1.85)*(.095+r*.67)
   c.fillStyle=j%4?'#45c0ff':'#b4faff'
   c.fillRect(point.x,point.y,px*(.56+r),Math.max(.62,px*.55))
  }
  c.restore()
 }
 return {size,draw}
}
