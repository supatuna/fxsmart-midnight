let tourOn=false,tourQueue=[]
const studioModule=import('./rig.js').catch(e=>{console.warn("Chế độ xem dự phòng",e);return null})
function stopTour(){
 if(!tourOn)return
 tourOn=false;tourQueue.forEach(clearTimeout);tourQueue=[];bar()
}
function toggleTour(){
 if(tourOn){stopTour();return}
 const first=openRows()[0]||state.rows.find(r=>!r.paid)
 if(!first){notify('Hãy tạo một kỳ thanh toán để trình diễn.');return}
 focusId=first.id;simBank='';simDelta=0;tourOn=true
 const show=k=>{dlg.close();view=k;render();window.scrollTo({top:0,behavior:'instant'})}
 const sequence=[[0,()=>show('book')],[1050,()=>Cargo.select(first.id,null,true)],[2380,()=>Studio.angle()],[4300,()=>show('rates')],[6100,()=>Studio.flip()],[8750,()=>show('compare')],[9100,()=>Studio.bars()],[11900,()=>Studio.bars()],[15400,()=>show('cash')],[17600,()=>Studio.nextCity()],[20900,()=>{show('book');openRow(first.id)}],[23000,()=>Studio.paper(1)],[25100,()=>Studio.paper(2)],[28200,()=>{dlg.close();stopTour()}]]
 tourQueue=sequence.map(([ms,f])=>setTimeout(f,ms))
}
document.addEventListener('pointerdown',e=>{if(tourOn&&!e.target.closest('[data-a="tour"]'))stopTour()},true)
document.addEventListener('keydown',e=>{if(tourOn&&e.key!=='Tab'&&!e.target.closest('[data-a="tour"]'))stopTour()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()})
function coinBlock(){
 return `<div class="coinCopy"><h2>Quy đổi ngoại tệ</h2><p class="sub">${sampleTime()} · 23/12/2026 · BIDV</p><label class="calcInput"><input aria-label="Số tiền quy đổi" type="number" min="1" step="1" max="100000000" value="20000" id="coinValue"><strong id="ccy">USD</strong></label><div id="coinTotal" aria-live="polite"></div><button class="textbtn" data-a="flip">${ic('swap',16)}Đổi chiều</button></div>
 <button data-a="flip" class="coinCanvas" aria-label="Lật đồng xu để đổi chiều quy đổi" title="Đổi chiều quy đổi"><img id="coinBack" src="assets/coin0.webp" alt=""><canvas class="stage3" id="model"></canvas></button>`
}
const realAmount=(b,r,fees)=>b.net+(fees?0:(r.type==='out'?-b.fee:b.fee))
function bankViz(r,items){
 if(!items.length)return ''
 return `<section class="card bankHero"><div class="rankMessage"><div class="sub" id="method"></div><h2 id="fav"></h2><div id="bestSum"></div>${btn('fees','', '', 'feeSwitch','aria-pressed="true"')}</div>
 <div class="crystal"><button class="cubes" data-a="fees" aria-label="So sánh trước và sau phí">${items.map(item=>`<span class="block" data-code="${item.code}"><span class="sum"></span><i><i></i></i><b>${item.name==='BIDV'?'BIDV':item.code}</b></span>`).join('')}</button>
 <small id="scaleNote"></small></div></section>`
}
const places={'Sakura Trading':['Tokyo',139.7,35.7],'Nordic Wood':['Oslo',10.75,59.91],'Hanseong Tech':['Seoul',126.98,37.56],'Pacific Foods':['Sydney',151.2,-33.9],'Atlas Industries':['Dubai',55.3,25.2],'Golden Rice':['Singapore',103.8,1.3],'Alpine Textiles':['Zurich',8.54,47.38],'Lumen Materials':['Thượng Hải',121.5,31.2]}
function globeBlock(rows){
 return `<section class="card globeBox"><div class="routeInfo"><div class="sub">Tuyến thanh toán minh họa</div><h2 id="cities">Dòng tiền quốc tế</h2><div id="volume"></div>${rows.length?sel('port',rows.map(r=>[r.id,r.id+' · '+r.name]),focusId,'Chọn luồng thanh toán'):''}<button data-a="earth" class="textbtn">${ic('world')}Đổi tuyến</button></div><canvas id="globe" aria-label="Kéo để xoay địa cầu" tabindex="0"></canvas></section>`
}
function drawDossier(r,b){
 const cards=[['Hợp đồng',r.id,esc(r.name),date(r.date)],['Hóa đơn','INV-'+r.id,esc(r.name),fmt(r.qty)+' USD'],['Báo giá',b?.name||'Chưa có',b?fmt(b.rate)+' VND/USD':'Chờ cập nhật',b?fmt(b.net)+' đ':'—']]
 return `<div class="portfolio"><div class="paperStack">${cards.map(([title,ref,company,total],i)=>`<button class="paper" data-a="paper:${(i+1)%3}" aria-label="Mở chứng từ tiếp theo"><img src="icon.svg" alt=""><span>${title}</span><b>${ref}</b><small>${company}</small><i></i><i></i><i></i><strong>${total}</strong></button>`).join('')}</div>
 <div class="paperTabs">${cards.map(([t],i)=>btn('paper:'+i,t,'','docTab')).join('')}</div><small>Chứng từ minh họa</small></div>`
}
const Studio=(()=>{
 let paused=reducedMotion,run=0,scene=null,fees=true,front=true,az=27,lane=0
 const angles=[27,46,6,58],cache=new Map()
 function clean(){
 run++;scene?.dispose();scene=null;Harbor.stop();Cargo.unmount()
 }
 function enter(name){
 const seq=run;az=27;front=true;fees=true
 if(name==='compare'&&document.querySelector('.bankHero')){bars(true);return}
 if(name==='cash'){
 const options=$('[name=port]');lane=options?Math.max(0,options.selectedIndex):0
 nextCity(options?.value||'none')
 }
 if(name==='rates'){
 const entry=$('#coinValue');entry.oninput=()=>convert();convert()
 }
 if(name==='book'){
 Cargo.mount();Harbor.start();initDrag()
 if(!reducedMotion)for(const el of document.querySelectorAll('.figures .amount'))gsap.fromTo(el,{opacity:.35,y:7},{opacity:1,y:0,duration:.56,ease:'power3.out',clearProps:'transform,opacity'})
 }
 if(!['cash','book','rates'].includes(name))return
 const el=name==='cash'?$('#globe'):$('#model')
 studioModule.then(async engine=>{
 if(seq!==run||!engine||!el?.isConnected)return
 const result=await engine.attach(name,el,{paused:paused||reducedMotion,city:route(),active:()=>seq===run})
 if(seq!==run){result?.dispose();return}
 scene=result;if(!scene)return
 if(name==='book'){scene.pause(paused);Cargo.live(true);scene.repaint()}
 if(name==='rates')scene.pose(front?0:1,true)
 if(name!=='cash')document.getElementById('model').parentElement.classList.add('live')
 }).catch(e=>console.warn('Đã chuyển sang ảnh dựng từ Blender.',e))
 }
 function initDrag(){
 const orbit=$('#orbit');let drag
 const hit=e=>scene?.pick&&Cargo.gpu?scene.pick(e.clientX,e.clientY):Cargo.hit(e.clientX,e.clientY)
 orbit.onpointerdown=e=>{
  if(drag||e.button!==0)return
  drag={x:e.clientX,a:az,pointer:e.pointerId,moved:false,id:hit(e)}
  orbit.setPointerCapture(e.pointerId)
 }
 orbit.onpointermove=e=>{
  if(!drag){const id=hit(e);orbit.style.cursor=id?'pointer':'';orbit.title=id?'Xem lô hàng '+id:'Kéo ngang để xoay tàu 360°';return}
  if(drag.pointer!==e.pointerId)return
  let offset=e.clientX-drag.x
  if(!drag.moved&&Math.abs(offset)>4){drag.a=scene?.grab?.()??az;drag.moved=true}
  if(!drag.moved)return
  if(scene&&Cargo.gpu){scene.drag(drag.a-offset*222/Math.max(340,orbit.clientWidth))}
  else{let aim=drag.a-offset*.26,k=angles.reduce((a,b)=>Math.abs(b-aim)<Math.abs(a-aim)?b:a);if(az!==k)angle(k)}
 }
 function finish(e){
  if(!drag||e.pointerId!==drag.pointer)return
  const {id,moved}=drag;drag=null;scene?.release?.()
  if(!moved&&e.type==='pointerup'){if(id)Cargo.select(id,null,true);else angle()}
 }
 orbit.onpointerup=orbit.onpointercancel=orbit.onlostpointercapture=finish
 orbit.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();angle(undefined,e.key==='ArrowLeft'?-1:1)}}
 orbit.addEventListener('click',e=>{if(e.detail===0)angle()})
 }
 function angle(n,dir=1){
 if(scene?.nudge&&Cargo.gpu){scene.nudge(dir);return}
 const img=$('#baseBoat');if(!img)return
 const nearest=angles.reduce((a,b)=>Math.abs(b-az)<Math.abs(a-az)?b:a)
 az=n??angles[(angles.indexOf(nearest)+1)%angles.length]
 frameBoat()
 }
 function lift(){Cargo.clear(!Cargo.expanded)}
 function repaint(){scene?.repaint()}
 function frameBoat(){
 const img=$('#baseBoat')
 const nearest=()=>angles.reduce((a,b)=>Math.abs(b-az)<Math.abs(a-az)?b:a);const url=()=> 'assets/deck'+nearest()+'.webp'
 const target=url()
 if(!cache.has(target)){let frame=new Image();frame.src=target;cache.set(target,frame)}
 cache.get(target).decode().then(()=>{if(target!==url()||!img.isConnected)return;img.src=target;Cargo.pose(nearest())
 if(!reducedMotion&&!scene)gsap.fromTo([img,$('#crates')],{opacity:.42},{opacity:1,duration:.32,clearProps:'opacity',overwrite:true})}).catch(()=>{})
 }
 function toggle(el){Harbor.toggle(el);paused=Harbor.paused;scene?.pause(paused)}
 function convert(){
 const input=$('#coinValue'),v=Number(input.value),bank=state.bank[1]
 $('#ccy').textContent=front?'USD':'VND'
 const valid=v>0&&input.validity.valid
 const rate=front?bank.sell:bank.buy,total=front?v*rate:v/rate
 $('#coinTotal').innerHTML=valid?`<strong>${total.toLocaleString('vi-VN',{maximumFractionDigits:front?0:2})} ${front?'VND':'USD'}</strong><small>Giá ${front?'bán':'mua'} ${fmt(rate)} · Chưa tính phí</small>`:'<small>Nhập số nguyên dương trong giới hạn.</small>'
 return {total,valid}
 }
 function flip(scan=false){
 if(!$('#coinValue'))return
 if(!scan){
 const {total,valid}=convert();if(!valid){$('#coinValue').focus();return}
 front=!front
 $('#coinValue').max=front?'100000000':'9999999999999'
 $('#coinValue').value=Math.max(1,Math.round(total));convert()
 }
 const img=$('#coinBack')
 if(scene)scene.pose(front?0:1,false)
 gsap.killTweensOf(img)
 const update=()=>{img.src='assets/coin'+(front?0:1)+'.webp'}
 if(reducedMotion||scene)update()
 else gsap.timeline().to(img,{rotateY:90,duration:.24,ease:'power2.in',onComplete:update}).fromTo(img,{rotateY:-90},{rotateY:0,duration:.44,ease:'back.out(1.4)'})
 }
 function bars(first=false){
 if(!$('#fav'))return
 if(!first)fees=!fees
 const r=find(focusId),out=r.type==='out',items=ranked(r).filter(b=>b.valid),val=b=>realAmount(b,r,fees)
 const arr=[...items].sort((a,b)=>(out?1:-1)*(val(a)-val(b)))
 const nums=items.flatMap(b=>[b.net,realAmount(b,r,false)]),lo=Math.min(...nums),hi=Math.max(...nums),base=Math.floor(lo-Math.max(1,(hi-lo)*.35)),win=arr[0]
 const ties=arr.filter(b=>val(b)===val(win)).length
 $('#method').textContent=(arr.length===1?'Một báo giá hợp lệ':out?'Tổng chi thấp nhất':'Thực thu cao nhất')+' · '+(fees?'Sau phí':'Trước phí')
 $('#fav').textContent=ties>1?ties+' ngân hàng đồng hạng':win.name
 $('#bestSum').textContent=fmt(val(win))+' VND'
 const sw=$('[data-a=fees].feeSwitch');sw.innerHTML='<i></i>Tính cả phí';sw.setAttribute('aria-pressed',String(fees))
 $('#scaleNote').textContent='Mốc '+fmt(base)+' đ · '+(hi>1e6?'Triệu VND':'VND')
 for(const el of document.querySelectorAll('.block')){
 let idx=arr.findIndex(b=>b.code===el.dataset.code),n=val(arr[idx])
 el.style.width=(100/arr.length)+'%';el.classList.toggle('win',n===val(win))
 const total=hi>1e6?(n/1e6).toLocaleString('vi-VN',{maximumFractionDigits:3}):fmt(n)
 el.querySelector('.sum').textContent=total;el.title=arr[idx].name+' · '+fmt(n)+' đ'
 const h=100*(n-base)/(hi-base)
 gsap.to(el,{left:idx*100/arr.length+'%',duration:first||reducedMotion?0:.82,overwrite:true,ease:'power3.inOut'})
 gsap.to(el.querySelector(':scope >i'),{height:h+'px',duration:reducedMotion?0:.78,delay:first?idx*.08:0,ease:'power3.out',overwrite:true})
 gsap.to(el.querySelector('.sum'),{bottom:h+42+'px',duration:reducedMotion?0:.78,ease:'power3.out',overwrite:true})
 }
 }
 function paper(i,intro=false){
 document.querySelectorAll('.paper').forEach((el,j)=>{
 const p=(j+3-i)%3,dir=p===1?1:p===2?-1:0
 el.style.zIndex=3-p;el.tabIndex=p?-1:0;el.style.pointerEvents=p?'none':'auto'
 if(intro)gsap.set(el,{x:100,y:-30,z:-125,rotateY:62,opacity:0})
 gsap.to(el,{x:dir*42,y:p?-6:0,z:p?-56:8,rotateZ:dir*11,rotateY:dir*-15,rotateX:p?5:-4,opacity:1,duration:reducedMotion?0:.54,delay:intro?p*.06:0,ease:'power3.out',overwrite:true})
 })
 document.querySelectorAll('.docTab').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
 }
 function route(){
 const opt=$('[name=port]'),row=opt&&find(opt.value)
 const dest=places[row?.name]||places['Sakura Trading']
 return {dest,row,from:row?.type!=='in'}
 }
 function nextCity(value){
 const opt=$('[name=port]')
 if(opt){if(!value)lane=(lane+1)%opt.options.length;else lane=Math.max(0,opt.selectedIndex);opt.selectedIndex=lane}
 const r=route(),city=r.row?(places[r.row.name]?.[0]||'Tokyo'):''
 $('#cities').textContent=r.row?(r.from?'TP.HCM → '+city:city+' → TP.HCM'):'Không có kỳ đang mở'
 $('#volume').textContent=r.row?(r.from?'Trả ':'Thu ')+fmt(r.row.qty)+' USD':''
 $('[data-a=earth]').hidden=!opt
 scene?.setRoute(r)
 }
 return {enter,clean,toggle,angle,lift,repaint,snapshot(){scene?.snapshot?.()},bars,flip,nextCity,paper,get paused(){return paused}}
})()
