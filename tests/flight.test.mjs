import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lens,pilot} from '../dist/voyage.js'
import {PerspectiveCamera,Vector3} from '../dist/lib/three.module.min.js'

test('Camera keeps orbiting across 360°, selection, pause, drag and resume',()=>{
 const camera=new PerspectiveCamera(30,2.49,.1,240)
 globalThis.Cargo={units:[],selected:'',expanded:false}
 const ctl=pilot(camera,false,false)
 try{
  let a=ctl.step(0).a
  const start=a
  for(let i=0;i<18000;i++){
   if(i===3000){Cargo.selected='NK-001';Cargo.units=[{id:Cargo.selected,x:-3.53}]}
   if(i===7100)Cargo.selected=''
   const next=ctl.step(1/60).a
   assert.ok(next>a&&next-a<.005)
   a=next
  }
  assert.ok(a-start>Math.PI*8)
  ctl.pause(true)
  assert.equal(ctl.step(.09).a,a)
  const yaw=ctl.grab()
  ctl.drag(yaw+538);ctl.release()
  const moved=ctl.step(.05).a
  assert.ok(Math.abs(moved-a-538*Math.PI/180)<.00001)
  ctl.pause(false);assert.ok(ctl.step(.02).a>moved)
 }finally{ctl.dispose();delete globalThis.Cargo}
})
test('12-container callout stays in the frame at four aspect ratios',()=>{
 const cam=new PerspectiveCamera(30,2.49,.1,240)
 const top=new Vector3()
 for(const aspect of [1.46,1.96,2.49,2.98]){
  cam.aspect=aspect
  for(let degree=0;degree<360;degree++)for(let j=0;j<10;j++){
   const x=-3.53+j*1.035
   lens(cam,degree,degree*.61,1,x,1)
   const y=1.027+.064*Math.pow(Math.max(0,x-4.15),1.6)+.214+3*.446+.215+1.23
   top.set(x,y,0).project(cam)
   assert.ok(Math.abs(top.x)<.9&&.5-top.y/2>.14&&.5-top.y/2<.9)
  }
 }
})
