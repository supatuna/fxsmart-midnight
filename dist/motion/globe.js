const $=sel=>document.querySelector(sel),earth=$('#earth'),world=$('#world'),stage=$('#stage'),ctx=earth.getContext('2d')
const pi=Math.PI,rad=pi/180,sin=Math.sin,cos=Math.cos,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=x=>x*x*(3-2*x)
function fit(el){let w=el===earth?stage.clientWidth:el.clientWidth,h=el===earth?stage.clientHeight:el.clientHeight,s=Math.min(devicePixelRatio||1,2);el.width=w*s;el.height=h*s;el.getContext('2d').setTransform(s,0,0,s,0,0);return [w,h]}
function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
function haze(c,x,y,r,col,amt){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+amt+')');g.addColorStop(1,'rgba('+col+',0)');disk(c,x,y,r,g)}
let W,H,R,ox,oy,ratio=1,particles=[],CW,CH,ang=113,lat=17,drag=null,flight=null
let dots=new Float32Array(land.length/2*3)
function sample(a,b){let A=a*rad,B=b*rad;return [sin(A)*cos(B),sin(B),cos(A)*cos(B)]}
for(let k=0;k<land.length;k+=2)dots.set(sample(land[k]/10,land[k+1]/10),k/2*3)
function resize(){
 ;[W,H]=fit(earth);R=Math.min(H*.387,W*.345,353);ox=W*.5;oy=H*.477
 const root=document.documentElement;root.style.setProperty('--size',Math.min(1.36,W/620,H/530).toFixed(3))
 const space=$('#space'),c=space.getContext('2d');[CW,CH]=fit(space);fit($('#fx'))
 for(let i=0;i<CW*CH/1770;i++){
 let x=Math.random()*CW,y=Math.random()*CH,r=Math.random()**3
 disk(c,x,y,.28+r*.72,'rgba(132,185,255,'+(.06+r*.44)+')')
 if(r>.87)haze(c,x,y,4,'60,150,255',.28)
 }
}
const start=sample(106.7,10.8);let to=sample(139.7,35.7)
let routes=[[to,.21],[sample(151.2,-33.9),.24],[sample(55.3,25.2),.25],[sample(77.1,28.6),.16],[sample(126.98,37.56),.11],[sample(103.8,1.3),.058],[sample(20,59.3),.29],[sample(-122.4,37.7),.46]]
function bridge(a,b,h,t){const v=a.map((n,i)=>n*(1-t)+b[i]*t),fac=(1+h*sin(t*pi))/Math.hypot(...v);return v.map(e=>e*fac)}
let pathData=routes.map(([end,h])=>Array.from({length:91},(_,i)=>bridge(start,end,h,i/90)))
function globeFrame(time){
 const c=ctx
 if(flight){
 const t=clamp((time-flight.start)/flight.duration,0,1),z=ease(t)
 ang=flight.from+(flight.to-flight.from)*z;lat=flight.lat+(flight.end-flight.lat)*z
 if(t===1)flight=null
 }
 let factor=flight?sin(pi*clamp((time-flight.start)/flight.duration,0,1)):0
 let r=R*(1-.13*factor),a=(ang+(!drag&&!flight&&!reduced?3*sin(time*.00032):0))*rad,b=lat*rad
 const sina=sin(a),cosa=cos(a),sinb=sin(b),cosb=cos(b)
 function project([x,y,z]){let z1=x*sina+z*cosa;return [r*(x*cosa-z*sina),r*(z1*sinb-y*cosb),y*sinb+z1*cosb]}
 c.clearRect(0,0,W,H);c.save();c.translate(ox,oy)
 let air=c.createRadialGradient(0,0,r*.97,0,0,r*1.38)
 air.addColorStop(0,'#2e97ffa6');air.addColorStop(.12,'#146bff4a');air.addColorStop(.46,'#0f60fb14');air.addColorStop(1,'#0a4ae600')
 if(!engine?.gpu)disk(c,0,0,1.38*r,air);else{c.save();c.beginPath();c.arc(0,0,1.38*r,0,pi*2);c.arc(0,0,r*.999,0,pi*2,true);c.fillStyle=air;c.fill();c.restore()}
 if(engine?.gpu){engine.globe(a,b,r,reduced?600:time)}else{
 const ocean=c.createRadialGradient(-.16*r,-.22*r,0,0,0,r)
 ocean.addColorStop(0,'#0d3874');ocean.addColorStop(.4,'#092b5d');ocean.addColorStop(.86,'#041734');ocean.addColorStop(.955,'#073471');ocean.addColorStop(.987,'#096bc9');ocean.addColorStop(1,'#74d6ff')
 disk(c,0,0,r,ocean)
 c.lineWidth=.65;c.strokeStyle='#52a4ff46';c.beginPath()
 function grid(mer,val){let move=true
 for(let d=(mer?-90:-180);d<=(mer?90:180);d+=4){
 const [x,y,z]=project(mer?sample(val,d):sample(d,val))
 if(z<0){move=true;continue}
 if(move)c.moveTo(x,y);else c.lineTo(x,y);move=false
 }}
 for(let d=-180;d<180;d+=15)grid(true,d)
 for(let d=-75;d<=75;d+=15)grid(false,d)
 c.stroke()
 const grad=c.createLinearGradient(-r*.3,-r,r*.5,r)
 grad.addColorStop(0,'#96eaff');grad.addColorStop(.35,'#47bdff');grad.addColorStop(.65,'#3488ed');grad.addColorStop(1,'#1269cb')
 c.fillStyle=grad
 const size=r*.0068
 for(let j=0;j<dots.length;j+=3){
 const x=dots[j],y=dots[j+1],z=dots[j+2],z1=x*sina+z*cosa,depth=y*sinb+z1*cosb
 if(depth<.035)continue
 const xx=(x*cosa-z*sina)*r,yy=(z1*sinb-y*cosb)*r,sz=size*(.48+.52*depth)
 c.fillRect(xx-sz*.5,yy-sz*.5,sz,sz)
 }
 const shade=c.createLinearGradient(0,-r,0,r)
 shade.addColorStop(0,'#105aff05');shade.addColorStop(.61,'#010e260a');shade.addColorStop(1,'#020c31aa')
 disk(c,0,0,r-1,shade)
 c.beginPath();c.arc(0,0,r*1.074,0,pi*2);c.strokeStyle='#55b4ff52';c.setLineDash([1.4,7]);c.stroke();c.setLineDash([])
 for(let n=pathData.length-1;n>=0;n--){
 const points=pathData[n].map((p,k)=>{const pt=project(p),arc=sin(k/90*pi)*r;pt[1]-=arc*[.12,.04,.13,.08,.08,0,.03,.16][n];pt[0]+=arc*[0,.12,-.03,-.02,-.04,.02,-.07,0][n];return pt}),pcol=n===0?'255,204,106':n%2?'56,236,255':'77,141,255'
 const visible=p=>p[2]>=0||p[0]**2+p[1]**2>r*r
 let move=true;c.beginPath()
 for(let p of points){
 if(!visible(p)){move=true;continue}
 if(move)c.moveTo(p[0],p[1]);else c.lineTo(p[0],p[1]);move=false}
 c.lineWidth=n===0?2:1.25;c.strokeStyle='rgba('+pcol+','+(n===0?1:.85)+')';c.shadowBlur=n===0?11:6;c.shadowColor='rgb('+pcol+')';c.stroke();c.shadowBlur=0
 const phase=(time/(n?2900+n*375:2100)+n*.345)%1,t=!n&&model.type==='in'?1-phase:phase,k=Math.min(89,Math.floor(t*90)),p1=points[k],p2=points[k+1]
 if(visible(p1)){
 const x=p1[0]+(p2[0]-p1[0])*(t*90-k),y=p1[1]+(p2[1]-p1[1])*(t*90-k)
 haze(c,x,y,n?10:16,pcol,.8);disk(c,x,y,n?1.6:3,'#ffffff')
 }
 const [x,y,z]=points[90]
 if(z>.03){haze(c,x,y,n?10:19,pcol,.9);disk(c,x,y,n?2.15:4,'#fff')}
 }
 }
 function place(p,name,color,align){
 const [x,y,z]=project(p)
 if(z<.15)return
 const active=(time/1750)%1
 c.strokeStyle='rgba('+color+','+(1-active)+')';c.lineWidth=1.5;c.beginPath();c.arc(x,y,6+active*17,0,pi*2);c.stroke()
 haze(c,x,y,23,color,.86);disk(c,x,y,6,'rgb('+color+')');disk(c,x,y,3.2,'white')
 const fs=clamp(r*.058,11.5,16);c.font='bold '+fs+'px Inter, sans-serif'
 const tw=c.measureText(name).width+19,th=fs+13
 let tx=clamp(x+(align?11:-tw-10),-ox+5,W-ox-tw-5),ty=y+(align?-th-5:6)
 c.fillStyle='#05152eda';c.strokeStyle='rgba('+color+',.62)';c.lineWidth=1;c.beginPath();c.roundRect(tx,ty,tw,th,7);c.fill();c.stroke()
 c.fillStyle='white';c.textBaseline='middle';c.fillText(name,tx+9.5,ty+th/2+.5)
 }
 place(start,'TP.HCM','46,246,255',false);place(to,destination()[0],'255,195,87',true);c.restore()
}
const fx=$('#fx').getContext('2d')
function burst(x,y,angle=0){
 if(reduced)return
 let now=performance.now(),color=themes[current][0]
 for(let i=0;i<36;i++){
 let a=Math.random()*pi*2,s=Math.random()*78+19
 particles.push({x,y,dx:cos(a)*s,dy:sin(a)*s*.7,d:450+Math.random()*380,born:now,color,sz:Math.random()*1.7+.5})
 }
 particles.push({x,y,ring:true,born:now,d:500,color})
}
function paintFX(t){
 fx.clearRect(0,0,CW,CH)
 particles=particles.filter(p=>t-p.born<p.d)
 for(let p of particles){let f=clamp((t-p.born)/p.d,0,1),g=1-(1-f)**3
 fx.globalAlpha=1-f
 if(p.ring){
 fx.strokeStyle=p.color;fx.lineWidth=1.5;fx.beginPath();fx.ellipse(p.x,p.y,g*63,g*51,0,0,pi*2);fx.stroke()
 }else disk(fx,p.x+p.dx*g,p.y+p.dy*g+18*f*f,p.sz*(1-f/2),p.color)
 }
 fx.globalAlpha=1
}
