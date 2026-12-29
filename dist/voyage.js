// Continuous travel. The unwrapped angle and sea clock survive page rebuilds.
const D=Math.PI/180, {sin,cos,exp,atan}=Math
const flight={yaw:24,time:0}
const frame=[
 [-7.65,.02,1.14],[-7.65,1.35,1.14],[-5.1,3.12,1.3],[-4.64,3.68,.06],
 [-3.53,2.82,1.1],[5.8,2.94,1.1],[6,.05,1.05],[7.42,.16,.36],[8.05,1.7,.1]
]
const smoothMax=(a,b,r=.28)=>(a+b+Math.hypot(a-b,r))/2
export function lens(cam,angle,time,focus,slot,extra){
 const a=angle*D,s=sin(a),c=cos(a)
 const e=(12.6+7.4*s*s+3.7*sin(time*.28+.74)+2*sin(a*2.0-.8)+focus*4.6)*D
 const se=sin(e),ce=cos(e),dist=27+3.4*sin(.207*time+.7)-10.2*s*s-focus*1.2
 const tx=slot*.19,ty=1.51+focus*.32
 cam.position.set(tx+s*ce*dist,ty+se*dist,c*ce*dist)
 cam.lookAt(tx,ty,0)
 cam.rotateZ(.007*sin(time*.41+.4)*sin(a))
 // Fit the real silhouette in the off-axis lens. Smooth bounds prevent jolts
 // where a new corner takes over as the most distant point on the hull.
 let l=-50,r=-50,u=-50,b=-50
 for(const [x,y,w] of frame)for(const z of [-w,w]){
  const q=(x-tx)*s+z*c, v=y-ty, k=dist/(dist-q*ce-v*se)
  const X=((x-tx)*c-z*s)*k,Y=(v*ce-q*se)*k
  l=smoothMax(l,-X);r=smoothMax(r,X)
  u=smoothMax(u,Y,.18);b=smoothMax(b,-Y,.18)
 }
 const aspect=cam.aspect
 const width=smoothMax((l+r)/(.785+.025*sin(time*.29)+.015*focus),
    aspect*(u+b+1.27*extra)/(.735+.037*sin(time*.35+.21)),1.55)
 const midY=.49-.011*sin(time*.26)+.078*extra
 cam.fov=2*atan(width/(2*aspect*dist))/D
 cam.updateProjectionMatrix()
 const p=cam.projectionMatrix.elements
 p[8]=-.116+.81*(r-l)/width+.025*sin(a*2+.18)
 p[9]=2*midY-1+.9*(u-b)*aspect/width
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 cam.updateMatrixWorld()
 return {a,tx,ty,e,horizon:.322-.42*(e/D-7)/22}
}
export function pilot(cam,halt,reduced,refresh=()=>{}){
 let held=false,pace=1,velocity=0,focus=0,slot=0,extra=0,tween=null,guide={offset:0},last=0
 function release(){held=false}
 function grab(){tween?.kill();tween=null;held=true;return flight.yaw}
 function drag(y){pace=0;velocity=0;flight.yaw=y}
 function nudge(dir=1){
  release();tween?.kill()
  if(reduced){flight.yaw+=dir*54;return}
  guide.offset=last=0
  tween=gsap.to(guide,{offset:dir*54,duration:1.68,ease:'power2.inOut',onUpdate(){
   flight.yaw+=guide.offset-last;last=guide.offset;refresh()
  },onComplete(){tween=null}})
 }
 function step(dt){
  const unit=Cargo.selected?Cargo.units.find(u=>u.id===Cargo.selected):null
  const blend=1-exp(-dt*3.8)
  if(!halt){
   focus+=((unit?1:0)-focus)*blend
   slot+=((unit?.x||0)-slot)*blend
   extra+=((unit||Cargo.expanded?1:0)-extra)*blend
   flight.time+=dt
   if(!held){
    pace+=(1-pace)*(1-exp(-dt*2.1))
    const a=flight.yaw*D
    const speed=(7.4-1.65*cos(2*a)+.58*sin(flight.time*.53))*(1-.55*focus)*pace
    velocity+=(speed-velocity)*(1-exp(-dt*5))
    flight.yaw+=velocity*dt
   }
  }
  const time=flight.time
  return {...lens(cam,flight.yaw,time,focus,slot,extra),time}
 }
 return {step,grab,drag,release,nudge,get moving(){return !!tween},pause(on){halt=on;if(on){tween?.kill();tween=null}},dispose(){tween?.kill()}}
}
