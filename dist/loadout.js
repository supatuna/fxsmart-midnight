import * as T from './lib/three.module.min.js'

// One draw call for the loaded containers. Corrugation and corner fittings share a texture.
export function cargoMesh(core){
 const tex=document.createElement('canvas');tex.width=256;tex.height=128
 const g=tex.getContext('2d')
 g.fillStyle='#f4f6ff';g.fillRect(0,0,256,128)
 for(let x=12;x<246;x+=17){
  g.fillStyle='#b7bcd5';g.fillRect(x,9,6,110)
  g.fillStyle='#fff';g.fillRect(x+6,9,3,110)
 }
 g.lineWidth=7;g.strokeStyle='#ccd9ef';g.strokeRect(3,3,250,122)
 for(const x of [0,244])for(const y of [0,116]){
  g.fillStyle='#fff';g.fillRect(x,y,12,12)
 }
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const shape=new T.BoxGeometry(.994,.43,.71)
 const mat=new T.MeshStandardMaterial({map,roughness:.52,metalness:.075})
 // Self illumination on the cyan selection keeps it visible while the camera orbits.
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
  '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*(0.16 + smoothstep(0.35,0.8,diffuseColor.g)*0.64);')
 }
 const mesh=new T.InstancedMesh(shape,mat,120)
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);core.add(mesh)
 const transform=new T.Matrix4(),tint=new T.Color(),highlight=new T.Color(0x20edff),point=new T.Vector3()
 let previous,units,old=[]
 function sync(gl){
  units=Cargo.units
  let changed=previous!==units
  if(changed){mesh.count=units.length;previous=units;old=[]}
  for(let j=0;j<units.length;j++){
   const u=units[j]
   if(old[j*2]===u.dy&&old[j*2+1]===u.glow)continue
   mesh.setMatrixAt(j,transform.makeTranslation(u.x,u.y+u.dy,u.z))
   mesh.setColorAt(j,tint.setHex(u.color).lerp(highlight,u.glow))
   old[j*2]=u.dy;old[j*2+1]=u.glow;changed=true
  }
  if(changed){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   gl.shadowMap.needsUpdate=true
  }
 }
 function annotate(cam,canvas){
  const width=canvas.clientWidth,height=canvas.clientHeight
  Cargo.drawFrame((x,y,z)=>{
   point.set(x,y,z).applyMatrix4(core.matrixWorld).project(cam)
   return [(point.x+1)*width*.5,(1-point.y)*height*.5,point.z]
  },true)
 }
 const pointer=new T.Vector2(),caster=new T.Raycaster(),bounds=new T.Box3(),inv=new T.Matrix4()
 function pick(cam,canvas,x,y){
  const rect=canvas.getBoundingClientRect()
  pointer.set(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height)
  caster.setFromCamera(pointer,cam)
  const ray=caster.ray.applyMatrix4(inv.copy(core.matrixWorld).invert())
  let nearest=Infinity,id
  for(const u of Cargo.units){
   bounds.min.set(u.x-.497,u.y+u.dy-.215,u.z-.355)
   bounds.max.set(u.x+.497,u.y+u.dy+.215,u.z+.355)
   if(ray.intersectBox(bounds,point)){
    const d=ray.origin.distanceToSquared(point)
    if(d<nearest){nearest=d;id=u.id}
   }
  }
  // The wheelhouse can obscure containers in a stern view.
  bounds.min.set(-5.2,1,-1.2);bounds.max.set(-4.08,2.94,1.2)
  if(id&&ray.intersectBox(bounds,point)&&ray.origin.distanceToSquared(point)<nearest)return
  return id
 }
 return {sync,annotate,pick,dispose(){core.remove(mesh);mesh.dispose();shape.dispose();mat.dispose();map.dispose()}}
}
