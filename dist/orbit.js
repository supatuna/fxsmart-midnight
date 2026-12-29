import * as T from './lib/three.module.min.js'
let stop
export function fly(canvas,n){
 stop?.()
 if(!canvas.isConnected)return
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,40)
 cam.position.z=10
 const group=new T.Group()
 scene.add(group)
 let frame,disposed=false
 const free=()=>{group.traverse(x=>{x.geometry?.dispose();x.material?.dispose()});group.clear()}
 const observer=new ResizeObserver(draw)
 function draw(){
  if(disposed)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  free()
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false)
  cam.aspect=w/h;cam.updateProjectionMatrix()
  const span=20*Math.tan(19*Math.PI/180)
  const points=Array.from({length:n},(_,i)=>new T.Vector3((i/(n-1)-.5)*.66*span*w/h,(i===1&&n===3?.18:-.08)*span,0))
  const line=new T.CatmullRomCurve3(points)
  group.add(new T.Mesh(new T.TubeGeometry(line,80,.018,8,false),new T.MeshBasicMaterial({color:0x4edcff})))
  for(const [i,p] of points.entries()){
   const g=new T.Group();g.position.copy(p);group.add(g)
   g.add(new T.Mesh(new T.SphereGeometry(.75,26,18),new T.MeshStandardMaterial({color:0x092659,metalness:.48,roughness:.35})))
   for(let j=0;j<3;j++){
    const ring=new T.Mesh(new T.TorusGeometry(.83+j*.135,.012,8,96),new T.MeshBasicMaterial({color:i===0?0x50e8ff:0x998bff,transparent:true,opacity:1-j*.21}))
    ring.rotation.x=j*.72;ring.rotation.y=j*.27;ring.userData.spin=j
    g.add(ring)
   }
  }
  const dot=new T.Mesh(new T.SphereGeometry(.09),new T.MeshBasicMaterial({color:0xffffff}))
  group.add(dot)
  cancelAnimationFrame(frame)
  function tick(t){
   if(!canvas.isConnected)return stopLocal()
   group.traverse(x=>{if(x.userData.spin)x.rotation.z=t*.00045*x.userData.spin,x.rotation.y=t*.00035+x.userData.spin})
   dot.position.copy(line.getPointAt((t*.00029)%1))
   renderer.render(scene,cam);canvas.dataset.active="yes"
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(tick)
  }
  tick(0)
 }
 function stopLocal(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();free();renderer.dispose()}
 stop=stopLocal
 const light=new T.DirectionalLight(0x89eaff,6)
 light.position.set(-3,5,3);scene.add(light,new T.AmbientLight(0x7675ff,1.8))
 observer.observe(canvas)
}
export function clearOrbit(){stop?.();stop=null}
