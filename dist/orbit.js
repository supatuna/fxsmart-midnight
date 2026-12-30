// Three.js orthographic stage. Project the milled edges and the Blender relief
// onto Canvas2D, including on machines without a second WebGL context.
import * as T from './lib/three.module.min.js'
const codes=['USD','EUR','GBP','AUD','JPY','CAD','CHF','HKD','VND']
const atlas=new Image()
atlas.src=new URL('./assets/currency.webp',import.meta.url).href
const inks=[
 ['#3af5f0','#03495d','#1aabb9','#deffff'],
 ['#aa90ff','#292269','#7959d5','#f6edff'],
 ['#ffc264','#6d3509','#d6871f','#fff6ce']
]
const tau=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v))
const ring=Array.from({length:145},(_,i)=>[Math.cos(tau*i/144),Math.sin(tau*i/144)])
function haze(ctx,x,y,w,h,color,power=1){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h)
 const g=ctx.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,color);g.addColorStop(.38,color+'65');g.addColorStop(1,color+'00')
 ctx.globalAlpha*=power;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function oval(ctx,x,y,w,h,color,size,start=0,end=tau){
 ctx.beginPath();ctx.ellipse(x,y,w,h,0,start,end);ctx.lineWidth=size;ctx.strokeStyle=color;ctx.stroke()
}
function flare(ctx,x,y,r,c){
 haze(ctx,x,y,r,r,c,.7);haze(ctx,x,y,r*1.75,r*.09,'#ffffff',.9);haze(ctx,x,y,r*.08,r*.72,'#ffffff',.8)
}
function backdrop(w,h,nodes,dpr){
 const layer=document.createElement('canvas')
 layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr)
 const g=layer.getContext('2d');g.scale(dpr,dpr)
 const bg=g.createLinearGradient(0,0,w,h)
 bg.addColorStop(0,'#06182f');bg.addColorStop(.53,'#081127');bg.addColorStop(1,'#101536')
 g.fillStyle=bg;g.fillRect(0,0,w,h)
 haze(g,w*.14,h*.56,w*.56,h*.72,'#0083b7',.32)
 haze(g,w*.86,h*.52,w*.46,h*.78,'#5836d6',.33)
 // Contours of the night sky and fine perspective lines on the horizon.
 for(let i=0;i<8;i++)oval(g,w*.5,h*1.68,w*(.81+i*.038),h*(1.5+i*.036),'#68a4ff12',.65)
 for(let i=0;i<270;i++){
  const x=w*((i*.75487766)%1),y=h*((i*.56984)%1),s=i%19===0?1.35:.35+.52*(i%5)/5
  g.fillStyle=i%8?'#8fcaff50':'#ffffffaa';g.beginPath();g.arc(x,y,s,0,tau);g.fill()
  if(i%31===4)flare(g,x,y,5,'#9abaff')
 }
 for(const {x,y,r,pad,ink} of nodes){
  const color=ink[0]
  haze(g,x,y,r*2.18,r*2.18,color,.19)
  haze(g,x,pad,r*2.03,r*.35,color,.48)
  haze(g,x,pad,r*.97,r*.11,color,.78)
  const beam=g.createLinearGradient(0,pad-r,0,pad)
  beam.addColorStop(0,color+'00');beam.addColorStop(1,color+'40')
  g.fillStyle=beam;g.beginPath();g.moveTo(x-r*.78,pad-r);g.lineTo(x+r*.78,pad-r);g.lineTo(x+r*.5,pad);g.lineTo(x-r*.5,pad);g.fill()
  for(const k of [.59,.79,1,1.19,1.35]){
   g.setLineDash(k===1.19?[1,3]:[])
   oval(g,x,pad,r*k,r*k*.17,color+(k===1?'d9':k===.79?'9e':'62'),k===1?1.25:.74)
  }
  g.setLineDash([])
  oval(g,x,pad,r,r*.17,ink[3],1.4,.64,2.05)
 }
 return layer
}
function trails(ctx,legs,t){
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(const {a,b,path,len} of legs){
  const gradient=ctx.createLinearGradient(a.x,a.y,b.x,b.y)
  gradient.addColorStop(0,a.ink[0]);gradient.addColorStop(.52,'#7ecfff');gradient.addColorStop(1,b.ink[0])
  ctx.strokeStyle=gradient
  const amp=Math.min(16,len*.079)
  for(let strand=-6;strand<=6;strand++){
   ctx.beginPath()
   for(let j=0;j<path.length;j++){
    const p=path[j],k=j/(path.length-1)
    const dy=amp*Math.sin(Math.PI*k)*Math.sin(k*6.28-t*.82+strand*.28)*strand/6
    ctx.lineTo(p.x,p.y+dy)
   }
   if(!strand){
    for(const width of [21,10,4]){ctx.globalAlpha=.048;ctx.lineWidth=width;ctx.stroke()}
   }
   ctx.lineWidth=strand?.7:1.45;ctx.globalAlpha=strand?.26:.77;ctx.stroke()
  }
  ctx.globalAlpha=1
  const time=(t*.36+1)%1
  const progress=(time*legs.length-legs.indexOf(legs))
  for(let j=0;j<22;j++){
   const u=progress-j*.008
   if(u<0||u>1)continue
   const ix=u*(path.length-1),p=path[Math.floor(ix)],q=path[Math.ceil(ix)]
   const x=p.x+(q.x-p.x)*(ix%1),y=p.y+(q.y-p.y)*(ix%1)
   if(j===0)flare(ctx,x,y,11,'#83faff')
   ctx.beginPath();ctx.arc(x,y,2.1-j*.09,0,tau);ctx.fillStyle='rgba(165,244,255,'+(.86-j*.038)+')';ctx.fill()
  }
  const p=path[32],q=path[33]
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(q.y-p.y,q.x-p.x))
  ctx.beginPath();ctx.moveTo(-4,-4);ctx.lineTo(1,0);ctx.lineTo(-4,4)
  ctx.strokeStyle='#daffff';ctx.lineWidth=1.6;ctx.stroke();ctx.restore()
 }
 ctx.restore()
}
function coin(ctx,node,time,age,dx,dy,motion){
 const {x,y,r,pad,ink,rig,index,side,tint}=node
 const u=clamp((age-node.delay)/.92),reveal=1-(1-u)**3
 const wave=time*.96+side*.74,spin=motion?Math.sin(wave):0
 const turn=motion?Math.sin(time*1.19+side*1.8):0
 const bob=spin*r*.065+(1-reveal)*r*.57
 rig.rotation.set(.15+dy*.25+turn*.08,side*.48+.13+spin*.16+dx*.37+(1-reveal)*tau,-side*.11+turn*.052,'YXZ')
 rig.position.set(x,y+bob,0);rig.scale.setScalar(r*(.68+.32*reveal));rig.updateMatrix()
 const m=rig.matrix.elements
 const ax=m[0],ay=m[1],bx=m[4],by=m[5],zx=m[8]*.116,zy=m[9]*.116
 const front=m[10]>0?1:-1
 const ox=zx*front,oy=zy*front
 const theta=time*1.6+side*2.1
 haze(ctx,x+r*Math.cos(theta),pad+r*.17*Math.sin(theta),r*.22,2.7,ink[3],.98)
 ctx.save();ctx.globalAlpha=clamp(.05+reveal*1.85);ctx.translate(x,y+bob)
 // The back cap and perpendicular edge are drawn before the nearer cap.
 ctx.save();ctx.transform(ax,ay,bx,by,-ox,-oy);ctx.beginPath();ctx.arc(0,0,1,0,tau)
 ctx.fillStyle=ink[1];ctx.fill();ctx.restore()
 for(let i=0;i<144;i++){
  const [a,b]=ring[i],[c,d]=ring[i+1]
  const z=m[2]*a+m[6]*b
  if(z<-.012*r)continue
  const x0=ax*a+bx*b,y0=ay*a+by*b,x1=ax*c+bx*d,y1=ay*c+by*d
  const light=-.3*a-.77*b+.68*z/r
  const col=light>.71?ink[3]:light>.05?ink[2]:ink[1]
  ctx.beginPath();ctx.moveTo(x0-ox,y0-oy);ctx.lineTo(x1-ox,y1-oy);ctx.lineTo(x1+ox,y1+oy);ctx.lineTo(x0+ox,y0+oy);ctx.closePath()
  ctx.fillStyle=i%2?ink[1]:col;ctx.strokeStyle=ink[1];ctx.lineWidth=.72;ctx.stroke();ctx.fill()
 }
 ctx.transform(ax*front,ay*front,bx,by,ox,oy)
 ctx.beginPath();ctx.arc(0,0,1,0,tau);ctx.clip()
 ctx.drawImage(atlas,index*320,tint*320,320,320,-1,-1,2,2)
 const shine=.85*turn+.5*dx+(1-u)*2
 const gloss=ctx.createLinearGradient(-1+shine,-.45,1+shine,.45)
 for(const [k,color] of [[0,'#020c334f'],[.3,'#00112118'],[.39,'#ffffff05'],[.53,'#fffde073'],[.58,'#ffffff00'],[.83,'#140c3240'],[1,'#fffffa71']])gloss.addColorStop(k,color)
 ctx.fillStyle=gloss;ctx.fillRect(-1,-1,2,2)
 ctx.restore()
 if(u>.45)flare(ctx,x+ox-ax*.62-bx*.77,y+bob+oy-ay*.62-by*.77,r*(.18+.12*turn),ink[3])
}
let current
export function clearOrbit(){current?.dispose();current=null}
export function fly(canvas,via){
 if(!canvas.isConnected)return
 if(current?.canvas===canvas){current.change(via);return}
 clearOrbit()
 const ctx=canvas.getContext('2d'),host=canvas.parentElement
 if(!ctx)return
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let nodes=[],legs=[],layer,raf,w,h,dpr,elapsed=0,last=0,born=0,disposed=false,visible=true
 let dx=0,dy=0,tx=0,ty=0
 function setup(route){
  via=route
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  dpr=Math.min(2,Math.max(1.5,devicePixelRatio))
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  const trio=via.length===3
  nodes=via.map((id,i)=>{
   const side=i===0?1:i===via.length-1?-1:0
   const tint=id==='USD'?2:side===1?0:1
   const x=w*(.5-side*(trio?.309:.234))
   const r=Math.min(h*(trio?.151:.199),w*(trio?.103:.14))*(side?1:1.21)
   const pad=h*(trio?(side?.747:.547):.665)
   const y=pad-r*1.36
   const label=host.querySelectorAll('.fxStation')[i]
   label.style.cssText='left:'+x+'px;top:'+(pad+r*.28+4)+'px;--glow:'+inks[tint][0]
   return {x,y,r,pad,ink:inks[tint],rig:new T.Object3D(),index:codes.indexOf(id),tint,side,delay:i*.105}
  })
  legs=nodes.slice(1).map((b,i)=>{
   const a=nodes[i],len=b.x-a.x
   const path=new T.CubicBezierCurve3(new T.Vector3(a.x,a.y,0),
    new T.Vector3(a.x+len*.38,a.y-h*.23,60),new T.Vector3(b.x-len*.38,b.y-h*.23,-45),
    new T.Vector3(b.x,b.y,0)).getPoints(64)
   return {a,b,len,path}
  })
  layer=backdrop(w,h,nodes,dpr);draw()
 }
 function draw(){
  if(!layer||disposed)return
  ctx.drawImage(layer,0,0,w,h)
  const t=motion.matches?1.05:elapsed
  trails(ctx,legs,t)
  if(atlas.naturalWidth){
   for(const node of nodes)coin(ctx,node,t,motion.matches?2:elapsed-born,dx,dy,!motion.matches)
  }else for(const {x,y,r,ink,index} of nodes){
   haze(ctx,x,y,r*1.55,r*1.55,ink[0],.52);oval(ctx,x,y,r,r,ink[0],1.6)
   ctx.fillStyle='#fff';ctx.font='bold 15px Inter,sans-serif';ctx.textAlign='center';ctx.fillText(codes[index],x,y+4)
  }
  if(!canvas.dataset.active)canvas.dataset.active='yes'
 }
 function loop(ms){
  if(!canvas.isConnected)return dispose()
  if(disposed||motion.matches||!visible||document.hidden)return
  if(ms-last>=1000/52){
   elapsed+=Math.min(.23,(ms-last)/1000);last=ms
   dx+=(tx-dx)*.12;dy+=(ty-dy)*.12
   draw()
  }
  raf=requestAnimationFrame(loop)
 }
 function restart(){
  cancelAnimationFrame(raf);last=performance.now()
  if(motion.matches){dx=dy=0;draw()}else if(visible&&!document.hidden)raf=requestAnimationFrame(loop)
 }
 function point(e){
  const b=canvas.getBoundingClientRect()
  tx=2*(e.clientX-b.left)/b.width-1;ty=2*(e.clientY-b.top)/b.height-1
 }
 function leave(){tx=ty=0}
 function play(){if(motion.matches)return;born=elapsed}
 const resize=new ResizeObserver(()=>{if(w!==canvas.clientWidth||h!==canvas.clientHeight)setup(via)})
 const viewport=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;restart()})
 const events=[[host,'pointermove',point],[host,'pointerleave',leave],[host,'click',play],[motion,'change',restart],[document,'visibilitychange',restart],[atlas,'load',draw]]
 function dispose(){
  disposed=true;cancelAnimationFrame(raf);resize.disconnect();viewport.disconnect()
  for(const [el,event,fn] of events)el.removeEventListener(event,fn)
 }
 current={canvas,dispose,change(route){born=elapsed;setup(route)}}
 for(const [el,event,fn] of events)el.addEventListener(event,fn)
 resize.observe(canvas);viewport.observe(canvas);setup(via);restart()
}
