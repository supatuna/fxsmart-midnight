import * as T from '../lib/three.module.min.js'

// The mesh and the software renderer share these hull sections and cargo bays.
function shipPart(){
 const root=new T.Group(),faces=[],positions=[],colors=[]
 let built=false
 function polygon(pts,hex,detail=false){
 const base=new T.Color(hex)
 const vs=pts.map(p=>new T.Vector3(...p))
 const n=new T.Triangle(vs[0],vs[1],vs[2]).getNormal(new T.Vector3())
 for(let i=1;i<pts.length-1;i++){
 positions.push(...pts[0],...pts[i],...pts[i+1])
 for(let j=0;j<3;j++)colors.push(base.r,base.g,base.b)
 }
 if(!detail)faces.push({vs,n,base,deck:Math.max(...pts.map(p=>p[1]))<=.56})
 }
 function box(x,y,z,w,h,d,color,detail=false){
 let a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2
 const pts=[[a,c,f],[b,c,f],[b,e,f],[a,e,f],[a,c,g],[b,c,g],[b,e,g],[a,e,g]]
 for(let indices of [[4,5,6,7],[1,0,3,2],[7,6,2,3],[0,1,5,4],[5,1,2,6],[0,4,7,3]])polygon(indices.map(i=>pts[i]),color,detail)
 }
 function finish(){
 if(!built){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 root.add(new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:18,specular:0x162332})))
 built=true
 }
 return root
 }
 return {box,polygon,root,faces,finish}
}
function oceanSurface(){
 const plane=new T.PlaneGeometry(12,12,120,110);plane.rotateX(-Math.PI/2)
 return new T.Mesh(plane,new T.ShaderMaterial({
 uniforms:{time:{value:0}},
 transparent:true,depthWrite:false,
 vertexShader:`
 varying vec3 p;
 uniform float time;
 void main(){
 p=position;
 p.y=.017*sin(p.x*8.+time*3.+sin(p.z*9.))+ .009*cos(p.z*14.-time*3.+sin(p.x*5.))+.008*sin(p.z*22.+p.x*6.+time*3.6);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 varying vec3 p;
 uniform float time;
 float rand(vec2 s){return fract(sin(dot(s,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(rand(i),rand(i+vec2(1.,0.)),f.x),mix(rand(i+vec2(0.,1.)),rand(i+1.),f.x),f.y);
 }
 void main(){
 vec2 pos=p.xz;
 float zoom=length(pos*vec2(.83,1.08));
 float fade=1.-smoothstep(2.35,4.24,zoom);
 if(fade<.005)discard;
 float t=time*.68;
 vec2 q=pos+vec2(t,0.);
 float n=noise(q*vec2(4.,12.))*.46+noise(q*vec2(10.,22.)+t*.9)*.34+noise(q*vec2(22.,51.)+t)*.2;
 float k=abs(pos.y)+.045*sin(pos.x*7.+time*3.);
 float lane=.09+clamp((2.88-pos.x)*.38,0.,.52)+max(-pos.x-1.8,0.)*.17;
 float mask=1.-smoothstep(2.7,3.04,pos.x);
 float wave=exp(-abs(k-lane)*5.7)*mask;
 float split=exp(-abs(k-(2.85-pos.x)*.36)*12.)*mask;
 float wake=exp(-k*k*1.7)*smoothstep(2.,2.7,-pos.x);
 vec3 col=mix(vec3(.005,.044,.135),vec3(.025,.33,.61),clamp(n*n*1.35+3.*p.y,0.,1.));
 float foam=clamp(wave+wake*.78+split*.39,0.,1.5);
 col+=vec3(.035,.72,1.)*foam*pow(n+.22,2.);
 col+=vec3(.73,.98,1.)*smoothstep(.49,.88,foam*n);
 col+=vec3(.015,.36,.54)*smoothstep(.61,.77,n+p.y*2.);
 col+=vec3(.65,.34,.095)*exp(-abs(pos.x+1.36+n*.3)*6.)*pow(n,3.)*2.;
 gl_FragColor=vec4(col,fade*.98);
 }`
 }))
}
export function makeShip(canvas,renderer,lights,glowMap){
 const scene=new T.Scene(),rig=new T.Group(),vessel=new T.Group(),camera=new T.PerspectiveCamera(35,1,.1,60)
 const body=shipPart(),{polygon,box}=body,parts=[body],cargo=[]
 const sea=renderer?oceanSurface():null
 scene.add(rig);rig.add(vessel);lights(scene)
 if(sea)rig.add(sea)
 const profile=[[-2.7,.31],[-2.56,.54],[-2.28,.59],[1.9,.59],[2.28,.48],[2.6,.29],[2.84,.08],[2.9,0]]
 function ring(h,size,len){
 return [...profile,...profile.slice(0,-1).reverse().map(([x,z])=>[x,-z])].map(([x,z])=>[x*len,h+Math.max(0,x-2)*.13*size,z*size])
 }
 const sections=[ring(-.23,.72,.96),ring(.075,.90,.974),ring(.36,1,1),ring(.395,1,1),ring(.44,1,1)]
 for(let n=0;n<sections.length-1;n++){
 const a=sections[n],b=sections[n+1]
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length;polygon([a[i],a[j],b[j],b[i]],['#dc492e','#082f60','#47cbf4','#114775'][n])}
 }
 polygon(sections.at(-1),'#214972')
 // Bridge, service decks, wheelhouse, antennas, and funnel.
 box(-1.52,.82,0,.44,.8,.94,'#c3d9f1')
 box(-1.46,1.29,0,.55,.18,1.04,'#e5f3ff')
 box(-1.46,1.41,0,.62,.07,1.1,'#82b2d6')
 box(-1.47,1.34,0,.564,.076,1.06,'#0b254b')
 box(-1.48,1.27,0,.58,.029,1.08,'#ffac31')
 box(-1.71,1.26,0,.19,.43,.36,'#1b5183')
 box(-1.71,1.48,0,.2,.12,.37,'#f16b36')
 box(-1.37,1.63,0,.029,.48,.024,'#fff6da')
 box(-1.37,1.76,0,.022,.025,.38,'#fff6da')
 box(-1.37,1.64,0,.022,.025,.49,'#e4efff')
 for(let i=0;i<4;i++){
 box(-1.52,.57+i*.17,0,.46,.04,.95,i===3?'#ffb335':'#30527a')
 for(let k=-2;k<=2;k++)box(-1.292,.57+i*.17,k*.152,.011,.041,.09,'#ffbd47',true)
 }
 for(let side of [-1,1]){
 for(let i=0;i<3;i++){
 box(-1.6+i*.12,1.33,side*.535,.014,.12,.014,'#e4f6fd',true)
 box(-1.32,1.53,side*(.13+.13*i),.018,.21,.018,'#9fb8d5',true)
 }
 box(-.04,.506,side*.581,4.2,.012,.015,'#aee6ff',true)
 for(let i=0;i<33;i++){
 const x=-2.2+i*.131
 box(x,.47,side*.584,.009,.08,.009,'#86d9ff',true)
 if(i%2===0)box(x,.32,side*.59,.069,.019,.014,'#ffc255',true)
 }
 }
 box(2.39,.53,0,.15,.18,.17,'#bbccec')
 box(2.4,.73,0,.014,.49,.02,'#dfedff')
 box(2.4,.9,0,.019,.013,.24,'#fffdf1')
 vessel.add(body.finish())
 const tones=['#0369ce','#236cee','#0797bc','#183d8d','#78bcff','#ff7234','#1064ad','#4bc8c8']
 // Each bay is a separate transform, allowing a staggered lift.
 for(let [i,x] of [-2.1,-.94,-.29,.36,1.01,1.66].entries()){
 const bay=shipPart()
 for(let j=0;j<4;j++){
 const z=(j-1.5)*.267,layers=i===5?2:i===0?2:3
 for(let k=0;k<layers;k++){
 const shade=tones[(i*9+23*j+k*3+2)%tones.length],y=.105+k*.22
 bay.box(0,y,z,.603,.208,.251,shade)
 bay.box(0,y+.099,z,.612,.011,.25,'#9cd0ed',true)
 for(let side of [-1,1]){
 if(j===(side===1?3:0)){
 for(let r=-6;r<=6;r++)bay.box(r*.044,y,z+side*.125,.009,.185,.012,'#143563',true)
 }
 for(let a of [-1,1])bay.box(.303*side,y,z+a*.083,.009,.18,.009,'#bde9ff',true)
 }
 }
 }
 const group=bay.finish();vessel.add(group);group.position.set(x,.455,0)
 parts.push(bay);cargo.push({group,x})
 }
 if(renderer){
 const texture=glowMap()
 function lamp(x,y,z,color,r){
 const glow=new T.Sprite(new T.SpriteMaterial({map:texture,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 glow.position.set(x,y,z);glow.scale.set(r,r,1);vessel.add(glow)
 }
 for(let s of [-1,1]){
 for(let k=0;k<14;k++)lamp(-2.2+k*.322,.4,s*.607,0xff9820,.18)
 lamp(-1.44,1.33,s*.56,0xffc43d,.52);lamp(-1.36,1.34,s*.57,s>0?0xff4422:0x19ffd0,.22)
 }
 lamp(-1.37,1.88,0,0xff6338,.3);lamp(2.4,.99,0,0xffdaa9,.24)
 }
 const c=renderer?null:canvas.getContext('2d')
 const spray=Array.from({length:1040},(_,i)=>[Math.random(),Math.random(),Math.random(),Math.random()])
 const params={turn:0,zoom:1,lift:0}
 function separate(open,intro=false){
 gsap.killTweensOf(params)
 gsap.to(params,{turn:open?.95:0,zoom:open?.94:1,lift:open?.32:0,duration:reduced?0:1.42,ease:'power2.inOut'})
 cargo.forEach(({group,x},i)=>{
 gsap.killTweensOf(group.position)
 if(intro)group.position.y=1.3+i*.12
 gsap.to(group.position,{x:open?x*1.105:x,y:.455+(open?.72+.09*Math.sin(i):0),z:open?(i%2?.27:-.27):0,duration:reduced?0:.99,delay:reduced?0:i*.078,ease:open?'power3.inOut':'bounce.out'})
 })
 }
 // On devices without WebGL, project exactly the same Three.js geometry with
 // its world matrices and perspective camera, leaving the water on Canvas.
 function paintSoftware(t){
 let d=canvas.width/W;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H)
 camera.updateMatrixWorld();scene.updateMatrixWorld()
 const project=p=>[(p.x+1)*W*.5,(1-p.y)*H*.5]
 let scale=Math.min(W/835,H/480),cx=W/2,cy=H*.63
 c.save();c.translate(cx,cy);c.scale(scale*1.25,scale*.6)
 let fill=c.createRadialGradient(0,0,23,0,0,340)
 fill.addColorStop(0,'#118fcc');fill.addColorStop(.52,'#065aa1');fill.addColorStop(1,'#093d9300')
 c.fillStyle=fill;c.fillRect(-350,-350,700,700)
 for(let j=0;j<800;j++){
 let [rx,ry,rw,rf]=spray[j],f=rx,u=315*Math.sqrt(f),xx=u*Math.cos(ry*6.28)+5*Math.sin(rf+t),yy=u*Math.sin(ry*6.28)
 c.fillStyle='rgba(66,221,255,'+(.7*(1-f)*rw)+')';c.fillRect(xx,yy,14+7*Math.sin(rf+t),1.3+rw*1.3)
 }
 c.restore();const shapes=[],baseShapes=[]
 const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(rig.matrixWorld)
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<spray.length;i++){
 let [a,b,s,k]=spray[i],f=(a+t*.17)%1
 const x0=2.87-f*6.5,z0=(i%2?1:-1)*(Math.min(.56,f*2.65)+s*.25+.52*Math.max(0,f-.6))
 let [x,y]=project(new T.Vector3(x0,0,z0).applyMatrix4(vp))
 c.fillStyle='rgba(116,224,255,'+((1-f)*.98*(1-s)*k)+')'
 c.fillRect(x,y,scale*(2+6*k),scale*2)
 }
 c.restore()
 let sun=new T.Vector3(.35,.85,.48).normalize()
 for(let {faces,root} of parts){
 let transform=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld)
 for(let {vs,n,base,deck} of faces){
 let normal=n.clone().transformDirection(root.matrixWorld)
 let q=vs.map(v=>v.clone().applyMatrix4(transform)),z=q.reduce((a,p)=>a+p.z,0)/q.length
 let color=base.clone().multiplyScalar(.42+.8*Math.abs(normal.dot(sun))).getStyle()
 let rib=parts[0].root!==root&&Math.abs(n.z)>.9
 let dest=root===body.root&&deck?baseShapes:shapes
 dest.push({z,points:q.map(project),color,rib})
 }
 }
 c.lineWidth=.88
 for(let {points,color,rib} of [...baseShapes.sort((a,b)=>b.z-a.z),...shapes.sort((a,b)=>b.z-a.z)]){
 c.beginPath();for(let [x,y] of points)c.lineTo(x,y);c.closePath();c.fillStyle=c.strokeStyle=color;c.fill();c.stroke()
 if(rib){
 let [a,b,d,e]=points
 c.beginPath()
 for(let i=1;i<14;i++){
 const f=i/14
 c.moveTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)
 c.lineTo(e[0]+(d[0]-e[0])*f,e[1]+(d[1]-e[1])*f)
 }
 c.strokeStyle='#0c19547a';c.stroke()
 }
 }
 }
 function draw(time,u,v,yaw){
 let t=time*.001
 camera.aspect=W/H
 camera.position.set(0,3.36+.58*v,6.84*Math.max(1,1.57/camera.aspect)/params.zoom)
 camera.lookAt(0,.51+params.lift,0);camera.updateProjectionMatrix()
 rig.rotation.y=-.68+params.turn+yaw+Math.sin(.44*t)*.14+.36*u
 vessel.rotation.x=Math.sin(t*1.15)*.019;vessel.rotation.z=.011*Math.cos(t+.64)
 vessel.position.y=.018*Math.sin(t*1.5)
 if(sea){sea.material.uniforms.time.value=t;renderer.render(scene,camera)}
 else paintSoftware(t)
 }
 return {draw,separate}
}
