import {cargoMesh} from './loadout.js'
import * as T from './lib/three.module.min.js'
import { GLTFLoader } from './lib/GLTFLoader.js'
import {pilot} from './voyage.js'
import {panorama} from './panorama.js'
import {software} from './software.js'
import {navigation} from './navigation.js'
const cache={},loadFile=new GLTFLoader(),D=Math.PI/180
const getAsset=file=>cache[file]??=loadFile.loadAsync('./assets/'+file+'.glb').then(g=>g.scene)
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
function day(scene,coin){
 const h=new T.HemisphereLight(coin?0xf8faff:0x6b98ed,coin?0xc6c6c6:0x1a2b4c,coin?1:.93)
 scene.add(h)
 function sun(x,y,z,strength,shadow=false){
 const dir=new T.DirectionalLight(coin?0xffffff:x>0?0x609cff:0x97baff,strength)
 dir.position.set(x,y,z);scene.add(dir)
 if(shadow){
 dir.castShadow=true;Object.assign(dir.shadow.camera,{near:.2,far:46,left:-10,right:10,top:7,bottom:-7})
 dir.shadow.camera.updateProjectionMatrix();dir.shadow.mapSize.set(2048,1536)
 dir.shadow.bias=-.00016;dir.shadow.normalBias=.006;dir.shadow.radius=2
 }}
 sun(-6,16,10,coin?2.5:1.4,!coin);sun(10,4,-4,coin?4.8:1.25);sun(-4,0,8,coin?.87:.19)
}
function chromeEnvironment(renderer){
 const w=768,h=384,data=new Float32Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const s=x/w,t=y/h
 let intensity=.027
 if(t>.59)intensity=.85
 if(t<.35)intensity=.25
 if(t>.76)intensity=2.84
 if(Math.abs(s-.29+t*.13)<.061||Math.abs(s-.72+t*.19)<.021)intensity=5.75
 if(Math.abs(s-.88+t*.052)<.083)intensity=3.5
 if(Math.abs(s-.12+t*.077)<.054)intensity=.024
 if(Math.abs(s-.53-t*.1)<.03)intensity=.063
 let i=(y*w+x)*4;data[i]=intensity;data[i+1]=intensity*1.01;data[i+2]=intensity*1.03;data[i+3]=1
 }
 const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const filter=new T.PMREMGenerator(renderer)
 const rt=filter.fromEquirectangular(env);filter.dispose();env.dispose();return rt
}
function water(){
 const geo=new T.PlaneGeometry(230,230);geo.rotateX(-Math.PI/2)
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{horizon:{value:.12},tick:{value:0},mirror:{value:null}},
 vertexShader:`
 varying vec3 place;
 varying vec4 screen;
 void main(){
  place=position;
  screen=projectionMatrix*modelViewMatrix*vec4(position,1.);
  gl_Position=screen;
 }`,
 fragmentShader:`
 varying vec3 place;
 varying vec4 screen;
 uniform float tick,horizon;
 uniform sampler2D mirror;
 float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 float n2(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec2 uv=screen.xy/screen.w*.5+.5;
  vec2 p=place.xz;
  float x=p.x,z=abs(p.y);
  vec2 q=p+vec2(tick*.82,0.);
  float puffy=n2(q*vec2(1.75,3.8)+tick*.3);
  float a=n2((q+vec2(.08*puffy,.064*puffy))*vec2(4.5,10.6));
  float b=n2(q*vec2(14.9,22.)-tick*.8);
  float c=n2(q*vec2(21.,48.)+b*.47);
  float wave=puffy*.21+a*.38+b*.26+c*.15;
  vec3 surface=vec3(.009,.068,.158)+vec3(.017,.09,.19)*wave+vec3(.024,.147,.28)*pow(max(0.,(wave-.42)*1.78),2.);
  float lightTrail=exp(-abs(p.x+4.68+.65*(wave-.5))*2.7);
  surface+=vec3(.99,.46,.09)*lightTrail*pow(wave,5.)*.92;
  vec2 ruv=vec2(uv.x,1.-uv.y)+vec2((b-.5)*.008,(wave-.5)*.146);
  vec4 echo=texture2D(mirror,ruv);
  float trail=max(0.,7.97-x);
  float hullWidth=1.33-.11*pow(max(0.,x-4.52),2.);
  float side=z-hullWidth;
  float nearHull=clamp(1.-.21*abs(side),0.,1.)*smoothstep(-11.,-7.,x)*(1.-smoothstep(7.8,9.,x));
  float light=dot(echo.rgb,vec3(.2126,.7152,.0722));
  surface*=1.-(.22+.22*nearHull)*(1.-min(1.,light))*echo.a*(.57+.6*wave);
  surface*=1.-.18*nearHull;
  float froth=(puffy-.5)*.9+(b-.5)*.35;
  float line=exp(-abs(side+froth*.66)*2.5);
  float fan=exp(-abs(side-trail*.15+.67*froth)*4.);
  float wake=(1.-smoothstep(.6,2.24,z+froth))*smoothstep(6.8,8.1,-x)*(1.-smoothstep(8.,16.,-x));
  float foam=smoothstep(-24.,-9.,x)*(line+fan*.58+wake*.92)*(1.-smoothstep(7.8,8.64,x));
  float crest=smoothstep(.16,.8,foam*(b+.22)+(c-.5)*.4);
  surface=mix(surface,vec3(.19,.77,1.),crest);
  surface=mix(surface,vec3(.009,.059,.15),smoothstep(.53,1.,uv.y)*.68);
  gl_FragColor=vec4(surface,smoothstep(horizon+.005,horizon+.3,1.-uv.y));
 }`})
 return new T.Mesh(geo,material)
}
let renderer
function getRenderer(el){
 if(renderer?.getContext().isContextLost())return null
 if(!renderer){
 const opts={antialias:true,alpha:true,powerPreference:'high-performance'}
 const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',opts)
 if(!context)return null
 renderer=new T.WebGLRenderer({...opts,canvas,context})
 renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.domElement.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  if(!renderer.domElement.isConnected)return
  renderer.domElement.parentElement?.classList.remove('live');Cargo.live(false)
  if(document.querySelector('#harbor')?.contains(renderer.domElement)){
   const id=Cargo.selected;render();if(id)Cargo.select(id)
  }
 })
 }
 const canvas=renderer.domElement;canvas.className=el.className;canvas.id='model';canvas.setAttribute('aria-hidden','true')
 el.replaceWith(canvas)
 return renderer
}
export async function attach(name,el,settings){
 if(name==='cash')return navigation(el,settings)
 const coin=name==='rates'
 const gl=getRenderer(el);if(!gl&&coin)return null
 const canvas=gl?.domElement||el
 const object=await getAsset(coin?'mint':'freighter')
 if(!settings.active()||!canvas.isConnected||gl?.getContext().isContextLost())return null
 const scene=new T.Scene(),core=new T.Group(),cam=new T.PerspectiveCamera(35,1,.1,240),mirCam=cam.clone()
 const liquid=coin||!gl?null:water(),reflection=liquid?new T.WebGLRenderTarget(1024,360):null
 const env=coin?chromeEnvironment(gl):null
 if(env)scene.environment=env.texture
 if(gl){gl.toneMappingExposure=coin?1.05:1.07
 gl.shadowMap.enabled=!coin;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=!coin}
 object.traverse(m=>{if(m.isMesh){m.castShadow=!coin;m.receiveShadow=!coin;if(!coin)m.material.side=T.DoubleSide}})
 day(scene,coin);scene.add(core);core.add(object)
 let sparkle=null,lights=[]
 if(liquid){
 scene.add(liquid);liquid.material.uniforms.mirror.value=reflection.texture
 const lamp=document.createElement('canvas');lamp.width=lamp.height=64
 const paint=lamp.getContext('2d'),halo=paint.createRadialGradient(32,32,0,32,32,32)
 for(const [t,a] of [[0,1],[.115,.8],[.33,.28],[1,0]])halo.addColorStop(t,'rgba(255,255,255,'+a+')')
 paint.fillStyle=halo;paint.fillRect(0,0,64,64);sparkle=new T.CanvasTexture(lamp)
 for(const [x,y,z,intensity] of [[-4.1,1.89,1.3,2.4],[-4.4,2.67,1.54,1.54],[4.5,1.24,1.42,1.36],[.95,1.15,1.56,.88],[7,1.6,.83,1.28]]){
 for(const side of [-1,1]){const point=new T.PointLight(0xffa644,intensity,2.1,1.68);point.position.set(x,y,z*side);core.add(point)}
 }
 const spots=Array.from({length:17},(_,i)=>[-6.92+.79*i,1.041,1.4,.253])
 spots.push([-4.64,3.66,0,.39],[-4.62,2.9,1.33,.56],[-4.1,2.84,-1,.37],[-4.1,2.62,1,.41])
 for(const [x,y,z,r] of spots)for(const side of z===0?[1]:[-1,1]){
 const s=new T.Sprite(new T.SpriteMaterial({map:sparkle,color:0xff9f3d,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 s.position.set(x,y,z*side);s.scale.setScalar(r);core.add(s);lights.push(s)
 }
 }
 const freight=coin?null:cargoMesh(core)
 const params={turn:0,roll:0}
 const backdrop=coin?null:panorama(document.querySelector('#panorama'),!gl)
 const raster=gl?null:software(canvas,object,core)
 let raf=0,disposed=false,halt=settings.paused,time=0,prev=0,pending=true
 const travel=coin?null:pilot(cam,settings.paused,calm,()=>{pending=true})
 function size(){
 if(disposed)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(w<2||h<2||size.w===w&&size.h===h)return
 size.w=w;size.h=h
 if(gl){gl.setPixelRatio(Math.min(coin?2:1.7,devicePixelRatio||1));gl.setSize(w,h,false)}
 backdrop?.size(w,h);raster?.resize(w,h)
 cam.aspect=w/h;cam.updateProjectionMatrix();pending=true
 }
 function render(dt=0){
 if(coin){
 // Blender's Z-up mesh is imported with Y up. Face the embossed surface toward the camera.
 cam.position.set(0,0,4.72);cam.fov=2*Math.atan(18/73)/D;cam.updateProjectionMatrix();cam.lookAt(0,0,0)
 core.rotation.set(.19+.09*Math.sin(time*.72),-.39+params.turn+.25*Math.sin(.74*time),.2+params.roll,'XYZ')
 object.rotation.x=Math.PI/2;core.position.y=.033*Math.sin(time*1.42)
 }else{
 const shot=travel.step(dt);time=shot.time
 core.position.y=.016*Math.sin(time*.85);core.rotation.x=.0065*Math.cos(time*.83);core.rotation.z=.0029*Math.sin(time*.55)
 core.updateMatrixWorld()
 backdrop.draw(shot,cam)
 if(gl){
  freight.sync(gl);liquid.material.uniforms.tick.value=time;liquid.material.uniforms.horizon.value=shot.horizon
  mirCam.copy(cam);mirCam.position.y=-cam.position.y;mirCam.lookAt(shot.tx,-shot.ty,0)
  mirCam.rotateZ(-.007*Math.sin(time*.41+.4)*Math.sin(shot.a))
  mirCam.projectionMatrix.elements[9]*=-1
  liquid.visible=false;gl.setRenderTarget(reflection);gl.render(scene,mirCam);gl.setRenderTarget(null);liquid.visible=true
 }else raster.draw(cam)
 }
 if(gl)gl.render(scene,cam)
 if(freight)freight.annotate(cam,canvas)
 }
 function tick(t){
 if(disposed)return
 if(!document.hidden&&canvas.isConnected&&(pending||travel?.moving||!halt)&&t-prev>(gl?5:24)){
 const dt=prev?Math.min(.078,(t-prev)*.001):0
 if(coin&&!halt)time+=dt
 prev=t;pending=false;render(dt)
 }
 raf=requestAnimationFrame(tick)
 }
 const resize=new ResizeObserver(size);resize.observe(canvas)
 size();render();raf=requestAnimationFrame(tick)
 function pose(value,instant=false){
 const turn=Math.PI*value+Math.PI*2*(instant?0:Math.floor(params.turn/(Math.PI*2))+1)
 gsap.to(params,{turn,overwrite:true,duration:instant||calm?0:.97,ease:'power2.inOut',onUpdate:()=>{pending=true}})
 }
 return {pose,repaint(){pending=true},pause(value){halt=value;travel?.pause(value)},
  grab:travel?.grab,drag(y){travel.drag(y);pending=true},release:travel?.release,
  nudge(dir){travel.nudge(dir);pending=true},
  pick(x,y){return freight?.pick(cam,canvas,x,y)},
  snapshot(){if(gl)render()},
  dispose(){
 travel?.dispose()
 disposed=true;freight?.dispose();gsap.killTweensOf(params);cancelAnimationFrame(raf);resize.disconnect()
 liquid?.geometry.dispose();liquid?.material.dispose();reflection?.dispose();env?.dispose()
 scene.traverse(m=>m.shadow?.dispose());lights.forEach(s=>s.material.dispose());sparkle?.dispose();core.remove(object);gl?.renderLists.dispose()
 }}
}
