// A manifest connects both rendering paths to the same contract IDs and positions.
const Cargo=(()=>{
 const order=[4,2,6,1,5,0,3,7,8,9], sample=[9,6,8,9,7,5,6,4,6,5,8]
 const palette=[0x1a4ab1,0x2d6bdf,0x1850ca,0x1046a9,0x0d3796,0x2d7cca,0x2660cf]
 const serial=r=>Number(r.id.split('-')[1])
 const count=r=>r?.containers??sample[serial(r)-1]??3
 let rows=[],units=[],selected='',batch=0,drop=null,angles=27,hitList=[],expanded=false
 let pin,tag,canvas,ctx,observer,stage,w,h,gpu=false,animating=false
 const current=()=>rows.slice(batch*10,batch*10+10)
 const stop=()=>{gsap.killTweensOf(units);observer?.disconnect();hitList=[];animating=false}
 function unmount(){stop();stage=pin=tag=canvas=ctx=null;gpu=false;units=[];selected='';expanded=false}
 function mount(){
  stage=$('.ocean');canvas=$('#crates');ctx=canvas.getContext('2d')
  pin=$('#callout');tag=$('#cargoTag');angles=27
  rows=allMonth().slice().sort((a,b)=>serial(a)-serial(b))
  const job=drop;drop=null
  batch=Math.max(0,Math.floor(rows.findIndex(r=>r.id===job?.id)/10))
  makeLoad()
  observer=new ResizeObserver(resize);observer.observe(canvas);resize()
  if(job&&find(job.id))select(job.id,job)
 }
 function resize(){
  if(!canvas)return
  const d=Math.min(2.5,devicePixelRatio||1)
  w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  ctx.setTransform(d,0,0,d,0,0);draw()
 }
 function makeLoad(){
  gsap.killTweensOf(units)
  units=current().flatMap((row,k)=>{
   const slot=order[k],x=-3.53+slot*1.035,base=1.027+.064*Math.pow(Math.max(0,x-4.15),1.6)
   const n=count(row)
   return Array.from({length:n},(_,i)=>{
    const level=Math.floor(i/3),width=Math.min(3,n-level*3)
    const z=((width-1)/2-i%3)*.736
    return {id:row.id,slot,i,x,z,y:base+.214+level*.446,dy:0,glow:0,
     color:row.paid?0x496682:palette[(serial(row)*3+i*4+level*2)%palette.length]}
   })
  })
  const pages=Math.ceil(rows.length/10),many=pages>1
  $('#manifest').innerHTML=(many?btn('deck:-1','','back','deckArrow','aria-label="Tàu trước"'):'')+
   '<span>'+ic('cube',16)+(many?'Tàu '+(batch+1)+'/'+pages:current().length+' hợp đồng')+'<i></i>'+units.length+' container</span>'+
   (many?btn('deck:1','','next','deckArrow','aria-label="Tàu tiếp theo"'):'')
  draw()
 }
 function step(d){
  const pages=Math.ceil(rows.length/10);if(!pages)return
  batch=(batch+d+pages)%pages;clear();makeLoad()
 }
 function highlight(){
  if(!stage)return
  for(const tr of document.querySelectorAll('.book tbody tr')){
   const active=tr.dataset.ref===selected
   tr.classList.toggle('marked',active)
   tr.querySelector('.pickRow')?.setAttribute('aria-pressed',String(active))
  }
 }
 function info(r,job){
  const pane=$('.figures'),out=r.type==='out',delta=(r.qty-r.locked)*100
  const scenario=r.paid?'Đã hoàn tất thanh toán':!delta?'Đã chốt toàn bộ tỷ giá':
   'Nếu '+unit(r)+' tăng 100 đ, '+(out?'chi':'thu')+' thêm <b>'+fmt(delta)+' đ</b>'
  pane.classList.remove('riskMode')
  pane.innerHTML='<div class="shipment"><div class="shipmentTop">'+typeMark(r)+'<span>'+esc(r.id)+'</span></div>'+
   '<h2 title="'+esc(r.name)+'">'+esc(r.name)+'</h2><div class="shipSum">'+fmt(r.qty)+' <em>'+unit(r)+'</em></div>'+
   '<div class="shipDelta">'+scenario+'</div><div class="shipActions">'+btn('open:'+r.id,'Chi tiết','sheet','shipBtn')+btn('overview','Tổng quan','back','shipBtn subtle')+'</div></div>'
  tag.innerHTML=ic('cube',15)+'<b>'+esc(r.id)+'</b><span>'+count(r)+' container</span>'
  tag.dataset.a='open:'+r.id;tag.setAttribute('aria-label','Chi tiết '+r.id+' · '+count(r)+' container')
  tag.hidden=false;pin.hidden=false
  if(!reducedMotion)gsap.from('.shipment',{y:8,opacity:.25,duration:.37,clearProps:'opacity,transform'})
 }
 let pendingFrame=0
 function redraw(){
  if(pendingFrame)return
  pendingFrame=requestAnimationFrame(()=>{pendingFrame=0;draw()})
 }
 function move(u,dy,glow,delay=0,loading=false){
  gsap.killTweensOf(u)
  if(reducedMotion){u.dy=dy;u.glow=glow;return}
  gsap.to(u,{dy,glow,delay,duration:loading?.79:.62,ease:loading?'power2.inOut':'power3.inOut',onUpdate:redraw})
 }
 function showBoat(){
  if(stage.getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:reducedMotion?'instant':'smooth'})
 }
 function select(id,job=null,fromDeck=false){
  if(!stage)return
  const r=find(id),idx=rows.findIndex(a=>a.id===id);if(!r||idx<0)return
  showBoat()
  if(selected===id&&!job&&!animating){clear();return}
  const target=Math.floor(idx/10)
  if(target!==batch){batch=target;makeLoad()}
  if(fromDeck){
   if(!filtered().some(x=>x.id===id)){resetFilter();$('#query').value=''}
   pno=Math.floor(filtered().findIndex(x=>x.id===id)/limit)+1;grid()
  }
  if(focusId!==id){simBank='';simDelta=0}
  focusId=selected=id;expanded=false;stage.classList.add('selectedCargo')
  const ctl=$('.lift');ctl.setAttribute('aria-pressed','false');ctl.setAttribute('aria-label','Tách kiện hàng')
  ctl.title='Tách kiện hàng · Mô phỏng USD tăng 100 đ'
  info(r,job);highlight()
  animating=!!job
  for(const u of units){
   if(u.id!==id){move(u,0,0);continue}
   const load=job&&u.i>=job.start
   if(load)u.dy=5.2+.18*(u.i-job.start)
   move(u,job?0:1.23,1,load?.15+.137*(u.i-job.start):0,load)
  }
  draw()
 }
 function clear(all=false){
  if(!stage)return
  selected='';animating=false;expanded=all
  stage.classList.remove('selectedCargo');pin.hidden=tag.hidden=true
  const ctl=$('.lift');ctl.setAttribute('aria-pressed',String(all))
  ctl.title=all?'Xếp hàng lên tàu · Xem tổng phải trả và phải thu':'Tách kiện hàng · Mô phỏng USD tăng 100 đ'
  ctl.setAttribute('aria-label',all?'Xếp hàng lên tàu':'Tách kiện hàng')
  for(const u of units)move(u,all?.9+.24*(u.slot%2):0,0,all?.038*u.slot:0)
  bookTotals(all);highlight();draw()
 }
 function hit(x,y){
  if(!canvas)return
  const rect=canvas.getBoundingClientRect()
  const a=(x-rect.left)*w/rect.width,b=(y-rect.top)*h/rect.height
  for(let j=hitList.length-1;j>=0;j--){
   const box=hitList[j]
   if(a>=box.x-1&&a<=box.r+1&&b>=box.y-1&&b<=box.b+1)return box.id
  }
 }
 // Project the real box corners using the exact Blender lens for browsers without WebGL.
 function project(x,y,z){
  const a=angles*Math.PI/180,e=(18.5-angles*.107)*Math.PI/180
  const q=x*Math.sin(a)+z*Math.cos(a),v=y-1.52,depth=35-q*Math.cos(e)-v*Math.sin(e)
  const k=53/(36*depth)
  return [w*(.554+k*(x*Math.cos(a)-z*Math.sin(a))),h*(.5-2.66*k*(v*Math.cos(e)-q*Math.sin(e))),depth]
 }
 function color(u,brightness){
  const g=u.glow
  const channel=(c,d)=>Math.min(255,Math.round(brightness*((1-g)*c+g*d)))
  return 'rgb('+[channel(u.color>>16,22),channel(u.color>>8&255,226),channel(u.color&255,244)].join(',')+')'
 }
 function box(u,c){
  const face=(ids,t,ridges=0)=>{
   const [a,b,d,e]=ids.map(j=>c[j])
   ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(d[0],d[1]);ctx.lineTo(e[0],e[1]);ctx.closePath()
   ctx.fillStyle=color(u,t);ctx.fill();ctx.lineWidth=.65;ctx.strokeStyle=u.glow>.5?'#bfffffc9':'#051b4eaa';ctx.stroke()
   if(ridges){
    ctx.beginPath()
    for(let j=1;j<ridges;j++){const f=j/ridges;ctx.moveTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);ctx.lineTo(e[0]+(d[0]-e[0])*f,e[1]+(d[1]-e[1])*f)}
    ctx.lineWidth=ridges>4?.69:1;ctx.strokeStyle=ridges>4?'#030b2e45':'#bde5ff59';ctx.stroke()
   }
  }
  face([0,1,5,4],.64,10);face([1,2,6,5],.44,3);face([4,5,6,7],1.06,9)
 }
 function draw(){
  if(!canvas||!w||!h)return
  if(gpu&&stage.querySelector('#harbor.live')){Studio.repaint();return}
  drawFrame(project,false)
 }
 function drawFrame(project,live){
  if(!ctx||!w||!h)return
  if(!live||!gpu||hitList.length)ctx.clearRect(0,0,w,h)
  hitList=[]
  let anchor
  if(live){
   if(!selected||tag.hidden)return
   let height=-Infinity,slot
   for(const u of units)if(u.id===selected){height=Math.max(height,u.y+u.dy+.215);slot=u.x}
   if(slot!==undefined)anchor=project(slot,height,0)
  }else{
  const parts=units.map(u=>{
   const c=[]
   for(const dy of [-.215,.215])for(const [dx,dz] of [[-.497,.355],[.497,.355],[.497,-.355],[-.497,-.355]])c.push(project(u.x+dx,u.y+dy+u.dy,u.z+dz))
   return {u,c,depth:c[0][2]+c[6][2]}
  }).sort((a,b)=>b.depth-a.depth)
  let top=Infinity
  for(const {u,c} of parts){
   if(!live)box(u,c)
   const xx=c.map(p=>p[0]),yy=c.map(p=>p[1])
   hitList.push({id:u.id,x:Math.min(...xx),y:Math.min(...yy),r:Math.max(...xx),b:Math.max(...yy)})
   if(u.id===selected&&Math.min(...yy)<top){top=Math.min(...yy);anchor=project(u.x,u.y+u.dy+.215,u.z)}
  }
  }
  if(!anchor||tag.hidden)return
  const [x,y]=anchor,tw=tag.offsetWidth,th=tag.offsetHeight
  const left=Math.min(w-tw-9,Math.max(8,x-tw*.5))
  const ty=Math.max(8,y-th-Math.min(40,h*.135))
  tag.style.transform='translate3d('+left+'px,'+ty+'px,0)'
  pin.style.transform='translate3d('+x+'px,'+(ty+th-1)+'px,0)'
  pin.style.height=Math.max(0,y-ty-th+1)+'px'
  const alpha=Math.min(1,Math.max(0,(y-7)/15))
  pin.style.opacity=tag.style.opacity=String(alpha)
  tag.style.pointerEvents=alpha<.6?'none':'auto'
 }
 return {mount,unmount,count,get units(){return units},get selected(){return selected},get expanded(){return expanded},
  get gpu(){return gpu},live(on){gpu=on;if(!on)draw()},pose(a){angles=a;draw()},drawFrame,
  prepare(id,start){drop={id,start}},hit,select,clear,highlight,step}
})()
