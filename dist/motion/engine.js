import * as T from '../lib/three.module.min.js'
import {makeShip} from './ship.js'

const vector=(p)=>new T.Vector3(...p)
const VERT='varying vec3 norm; varying vec3 pos;void main(){norm=normalMatrix*normal;pos=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(pos,1.);}'
function lights(scene){
 scene.add(new T.HemisphereLight(0xc5e2ff,0x879cd4,1.4))
 for(let [x,y,z,tone,pow] of [[2,5,4,0xfffff9,2],[-3,4,-5,0x41afff,3],[-3,0,3,0xffdab0,.7]]){
 const light=new T.DirectionalLight(tone,pow);light.position.set(x,y,z);scene.add(light)
 }
}
function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64)
 for(let [f,a] of [[0,1],[.07,.95],[.22,.5],[.5,.14],[1,0]])r.addColorStop(f,'rgba(255,255,255,'+a+')')
 g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
function createGlobe(){
 const scene=new T.Scene(),earthGroup=new T.Group(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,12)
 camera.position.z=5;scene.add(earthGroup)
 const surface=new T.Mesh(new T.SphereGeometry(1,112,80),new T.ShaderMaterial({
 vertexShader:VERT,
 fragmentShader:`varying vec3 norm; varying vec3 pos;
 void main(){
 vec3 n=normalize(norm);
 float facing=max(0.,n.z);
 float fres=pow(1.-facing,3.);
 float sky=clamp(.45+.72*n.y-.17*n.x,0.,1.);
 vec3 tone=mix(vec3(.004,.027,.102),vec3(.025,.19,.405),sky);
 tone+=vec3(.015,.34,.69)*fres+vec3(.34,.68,.89)*pow(1.-facing,12.);
 tone+=vec3(.008,.052,.125)*pow(clamp(dot(n,normalize(vec3(-.5,.5,1.))),0.,1.),12.);
 gl_FragColor=vec4(tone,1.);
 }`}))
 scene.add(surface)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(dots.slice(),3))
 const ink=new T.ShaderMaterial({
 uniforms:{point:{value:2.1}},
 vertexShader:`uniform float point;varying vec3 col;
 void main(){
 vec3 n=normalMatrix*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.0035,1.);
 gl_PointSize=point*(.47+.53*max(0.,n.z));
 float day=clamp(.68+.56*n.y-.25*n.x,0.,1.);
 col=mix(vec3(.02,.21,.54),vec3(.35,.85,1.),day);
 col+=vec3(.25,.1,.08)*pow(day,7.);
 }`,
 fragmentShader:`varying vec3 col;
 void main(){float dt=length(gl_PointCoord-.5);if(dt>.5) discard; gl_FragColor=vec4(col,1.-smoothstep(.36,.55,dt));}`,transparent:true,depthWrite:false
 })
 const lands=new T.Points(geo,ink);earthGroup.add(lands)
 const lines=[]
 function grid(lon,fixed,min,max){
 let prior
 for(let x=min;x<=max;x+=2){
 const pt=vector(lon?sample(fixed,x):sample(x,fixed)).multiplyScalar(1.001)
 if(prior)lines.push(prior,pt);prior=pt
 }}
 for(let i=-180;i<180;i+=15)grid(true,i,-90,90)
 for(let i=-75;i<=75;i+=15)grid(false,i,-180,180)
 const mesh=new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial({color:0x5caaff,transparent:true,opacity:.22,depthWrite:false}))
 earthGroup.add(mesh)
 const network=new T.Group();earthGroup.add(network)
 const flare=glowMap()
 const orb=(r,color)=>new T.Mesh(new T.SphereGeometry(r,12,10),new T.MeshBasicMaterial({color}))
 const halo=(size,color)=>{
 let sprite=new T.Sprite(new T.SpriteMaterial({color,map:flare,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 sprite.scale.setScalar(size);return sprite
 }
 let paths=[]
 function setRoutes(){
 network.traverse(x=>{x.geometry?.dispose();x.material?.dispose()});network.clear()
 paths=pathData.map((points,i)=>{
 let color=i===0?0xffc358:i%2?0x49f0ff:0x399aff
 let line=new T.CatmullRomCurve3(points.map((p,j)=>{
 let v=vector(p),bow=Math.sin(Math.PI*j/90)
 v.y+=bow*[.119,.06,.125,.08,.08,.02,.03,.16][i]
 return v
 }))
 const ribbon=new T.Mesh(new T.TubeGeometry(line,92,i===0?.0044:.00265,5,false),new T.MeshBasicMaterial({color,transparent:true,opacity:i===0?1:.8}))
 const aura=new T.Mesh(new T.TubeGeometry(line,80,i===0?.014:.008,5,false),new T.MeshBasicMaterial({color,transparent:true,opacity:.12,depthWrite:false,blending:T.AdditiveBlending}))
 let cap=orb(i?.009:.016,0xffffff),bead=orb(i?.007:.0125,0xfff9ea)
 cap.position.copy(line.getPoint(1))
 cap.add(halo(.14,color));bead.add(halo(i?.1:.19,color))
 network.add(ribbon,aura,cap,bead)
 return {line,bead}
 })
 }
 return {setRoutes,draw(renderer,a,b,r,time){
 camera.left=-ox/r;camera.right=(W-ox)/r;camera.top=oy/r;camera.bottom=-(H-oy)/r;camera.updateProjectionMatrix()
 earthGroup.rotation.set(b,-a,0,'XYZ')
 ink.uniforms.point.value=Math.max(1.2,r*.0085)*renderer.getPixelRatio()
 paths.forEach(({bead,line},i)=>{
 let f=(time/(i?3100+i*345:2400)+i*.345)%1
 if(!i&&model.type==='in')f=1-f
 bead.position.copy(line.getPoint(f))
 })
 renderer.render(scene,camera)
 }}
}
// The face texture records the raised letters, radial milling and concentric rims.
// The normal offsets are evaluated in the shader, so reflections move with the coin.
function mint(symbol,currency){
 const c=document.createElement('canvas');c.width=c.height=1024
 const g=c.getContext('2d')
 g.translate(512,512);g.fillStyle='#555';g.fillRect(-512,-512,1024,1024)
 function ring(r,width,col){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.lineWidth=width;g.strokeStyle=col;g.stroke()}
 for(let i=0;i<180;i++){
 g.fillStyle=i%2?'#eee':'#777';g.fillRect(-4,466,8,36);g.rotate(Math.PI/90)
 }
 for(let r=0;r<315;r+=5)ring(r,1,'#636363')
 ring(503,8,'#ddd');ring(461,9,'#fff');ring(448,5,'#161616');ring(339,5,'#292929');ring(324,10,'#e3e3e3')
 const text='FXSMART  ◆  '+currency+'  ◆  FXSMART  ◆  '+currency+'  ◆  '
 g.save();g.textAlign='center';g.font='bold 43px Inter, sans-serif';g.fillStyle='#151515'
 for(let letter of text){g.fillText(letter,0,-376);g.rotate(2*Math.PI/text.length)}
 g.restore()
 g.font='bold '+(currency==='USD'?512:477)+'px Inter,Arial,sans-serif'
 g.textBaseline='middle';g.textAlign='center';g.fillStyle='#fafafa';g.shadowColor='#000';g.shadowBlur=9;g.shadowOffsetY=12;g.fillText(symbol,0,19)
 const tex=new T.CanvasTexture(c);tex.anisotropy=4
 return new T.ShaderMaterial({uniforms:{stamp:{value:tex},clock:{value:0}},vertexShader:`
 varying vec2 loc;varying vec3 view;varying vec3 norm;
 void main(){loc=uv;norm=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);view=-p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`
 varying vec2 loc;varying vec3 norm;varying vec3 view;
 uniform sampler2D stamp;uniform float clock;
 void main(){
 vec2 uv=loc-.5;
 float h=texture2D(stamp,loc).r;
 vec2 e=vec2(.003,0.);
 vec2 gradient=vec2(texture2D(stamp,loc-e.xy).r-texture2D(stamp,loc+e.xy).r,texture2D(stamp,loc-e.yx).r-texture2D(stamp,loc+e.yx).r);
 vec3 n=normalize(norm+vec3(gradient*.88,0.));
 vec3 refl=reflect(-normalize(view),n);
 float a=atan(uv.y,uv.x);
 float l=.47+.24*cos(a*3.+refl.x*1.5+clock*.5)+.06*cos(a*10.);
 l+=.25*h+.42*gradient.y-.45*gradient.x;
 l+=.58*pow(.5+.5*cos(6.*refl.x+2.4*refl.y+clock*.76),8.);
 l+=.30*pow(.5+.5*cos(10.*refl.y-1.2*refl.x),14.);
 l+=.023*sin(length(uv)*1420.);
 vec3 dark=vec3(.44,.16,.025),mid=vec3(1.,.64,.105),lit=vec3(1.,.98,.77);
 vec3 color=mix(dark,mid,smoothstep(.03,.72,l));color=mix(color,lit,smoothstep(.66,1.32,l));
 color*=mix(.49,1.,smoothstep(.09,.26,h));color+=h*.067;
 gl_FragColor=vec4(color,1.);}`})
}
function makeCoin(){
 const scene=new T.Scene(),rig=new T.Group(),coin=new T.Group(),cam=new T.PerspectiveCamera(34,1,.1,45)
 scene.add(rig);rig.add(coin);lights(scene)
 const edge=new T.Mesh(new T.CylinderGeometry(1,1,.13,144),new T.MeshPhongMaterial({color:0xe39a2d,specular:0xffdda5,shininess:35}))
 edge.rotation.x=Math.PI/2;coin.add(edge)
 const metal=new T.MeshPhongMaterial({color:0xffbe54,shininess:21,specular:0xffe7ab})
 const ribs=new T.InstancedMesh(new T.BoxGeometry(.014,.014,.128),metal,180)
 for(let k=0;k<180;k++){
 let a=k*Math.PI/90
 ribs.setMatrixAt(k,new T.Matrix4().makeRotationZ(a).setPosition(Math.cos(a),Math.sin(a),0))
 }
 coin.add(ribs)
 let stamps=[mint('$','USD'),mint('₫','VND')]
 stamps.forEach((material,i)=>{
 let front=new T.Mesh(new T.CircleGeometry(1,144),material)
 front.rotation.y=i*Math.PI;front.position.z=i?-.067:.067;coin.add(front)
 let rim=new T.Mesh(new T.TorusGeometry(.99,.016,10,144),metal)
 rim.position.z=front.position.z;coin.add(rim)
 })
 let glow=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:0xffae21,blending:T.AdditiveBlending,depthWrite:false,opacity:.45}))
 glow.scale.set(4,4,1);glow.position.z=-.48;scene.add(glow)
 let angle=0
 function flip(mode,intro=false){
 angle=intro?Math.PI*2:angle+Math.PI*3
 gsap.killTweensOf([coin.rotation,coin.position])
 if(intro)coin.rotation.y=0
 gsap.to(coin.rotation,{y:angle,duration:reduced?0:1.16,ease:'power3.inOut'})
 if(!reduced){
 gsap.fromTo(coin.position,{y:0},{keyframes:[{y:.21,duration:.45,ease:'power2.out'},{y:-.07,duration:.42,ease:'power2.in'},{y:0,duration:.36,ease:'back.out(2)'}]})
 gsap.fromTo(coin.rotation,{x:0},{keyframes:[{x:.44,duration:.5,ease:'power1.inOut'},{x:0,duration:.65,ease:'power2.out'}]})
 }
 }
 return {flip,draw(renderer,time,u,v){
 cam.aspect=W/H;cam.position.z=Math.max(4.6,4.18/cam.aspect);cam.updateProjectionMatrix()
 stamps.forEach(m=>m.uniforms.clock.value=time*.001)
 rig.rotation.set(-.14-.35*v+.06*Math.cos(time*.001),-.34+.57*u+.17*Math.sin(time*.0012),-.18+.07*Math.cos(time*.0018))
 rig.position.y=.048+.034*Math.sin(time*.0019)
 renderer.render(scene,cam)
 }}
}
export function createStage(){
 const canvas=document.querySelector('#model')
 let renderer,globe,coin,ship
 try{
 const options={alpha:true,antialias:true,powerPreference:'high-performance'}
 const context=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options)
 if(context)renderer=new T.WebGLRenderer({...options,canvas,context})
 }catch{}
 const gpu=!!renderer
 const ratio=Math.min(window.devicePixelRatio||1,1.65)
 function resize(){
 if(renderer){renderer.setPixelRatio(ratio);renderer.setSize(W,H,false)}
 else{canvas.width=W*ratio;canvas.height=H*ratio}
 }
 resize()
 const badge=document.querySelector('.brand span')
 badge.title=gpu?'Three.js · WebGL':'Chế độ nhẹ · Three.js cho tàu hàng, Canvas và CSS'
 canvas.setAttribute('aria-label',badge.title)
 return {gpu,resize,enter(i){
 canvas.hidden=!(i===4||gpu&&(i===0||i===1))
 if(gpu)renderer.clear()
 if(i===4){ship??=makeShip(canvas,renderer,lights,glowMap);ship.separate(0,true)}
 if(!gpu)return
 if(i===0){globe??=createGlobe();globe.setRoutes()}
 if(i===1){coin??=makeCoin();coin.flip(0,true)}
 },
 globe(a,b,r,time){globe?.draw(renderer,a,b,r,time)},
 flip(mode){coin?.flip(mode)},
 separate(mode){ship?.separate(mode)},
 renderObject(i,time,u,v,yaw){
 if(i===1&&gpu)coin.draw(renderer,time,u,v)
 if(i===4)ship.draw(time,u,v,yaw)
 }}
}
