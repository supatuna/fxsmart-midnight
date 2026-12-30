// Security-print motifs in the same perspective as the book cover.
function engraving(i){
 const repeat=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
 const line=(d,w=.75,o=1)=>`<path d="${d}" stroke-width="${w}" opacity="${o}"/>`
 const hatch=(x,y,width,height,pitch=4)=>repeat(Math.floor(width/pitch),k=>line('M'+(x+k*pitch)+' '+y+'v'+height,.55,.7))
 const box=(x,y,w,h)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}"/>${hatch(2,1,w-1,h-2,3)}</g>`
 const hull=line('M15 70 48 60 184 60 218 55 207 68 63 86 24 81ZM15 70 61 75 218 55M61 75 63 86M55 78 21 74M64 78 208 61',1.1)
 const cargo=repeat(6,k=>box(4+24*k,-12,22,11)+box(4+24*k,-25,22,11)+(k===0||k===4?'':box(4+24*k,-38,22,11)))
 const ship=`<g transform="translate(0 -6)">${hull}
 <g transform="matrix(.81 -.102 0 1 65 73)">${cargo}</g>
 ${line('M27 67V54H33V39H30V34H57V39H54V64M33 40H55M33 48H54M33 53H54M40 34V26H47V34M43 25V16M38 22H49M35 37H53M30 57H55M188 58V40M182 44H193M28 66 55 69 196 53 215 53M56 69V75')}
 ${repeat(3,k=>line('M37 '+(43+k*7)+'h3m2 0h3m2 0h3',1.7))}
 ${repeat(10,k=>line('M'+(73+k*11)+' '+(77-k*1.38)+'h3',1.25))}
 ${repeat(6,k=>line('M'+(2+k*4)+' '+(85+k*1.75)+'q20 -2 35 0t34 0 34 0 34 0 34 0 34 0',.6,.8-k*.1))}
 </g>`
 function crate(x,y,s){
  return `<g transform="translate(${x} ${y}) scale(${s})">
  ${line('M0 0 33 -15 73 -1 41 15 Z M0 0V37L41 54 73 37V-1 M41 15V54 M15 -7 54 8V27L61 23V5L23 -10 M5 33 18 38M5 28 13 31',1.2)}
  ${repeat(12,k=>line('M'+(43+k*2.5)+' '+(47-k*1.25)+'v-12',.55))}
  ${repeat(8,k=>line('M'+(6+k*1.4)+' '+(11+k*.53)+'v7',.7+k%2*.3))}</g>`
 }
 const crates=crate(34,35,.8)+crate(91,24,.81)+crate(78,49,.79)+line('M16 68 104 97 190 57M10 73 48 86M120 91 185 61',.65,.6)
 const quotes=repeat(6,k=>line('M18 '+(28+k*11)+'H200',.5,.42))+
 repeat(12,k=>{const x=30+k*13,y=[66,61,53,56,44,32,36,46,39,30,21,13][k];return line('M'+x+' '+(y-5)+'v25',.6)+`<rect x="${x-3}" y="${y}" width="6" height="13" fill="currentColor" fill-opacity="${k%3===0?.12:.7}"/>`})+
 line('M12 74Q35 45 54 50T88 42 119 36 147 30L181 9M169 9H181V20',1.45)
 const contours=repeat(24,k=>line('M-12 '+(40+k*3)+'C60 '+(-48+k*7)+' 115 '+(92-k*1.5)+' 252 '+(14+k*3),.48,.26))
 return `<svg class="engraving" viewBox="0 0 240 100" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">
 ${contours}${[ship,crates,quotes][i]}</svg>`
}
function drawDossier(r,b){
 const values=[
  ['Hợp đồng',r.parent||r.id,r.name,'Đến hạn',date(r.date)],
  ['Hóa đơn',r.invoice||'INV-'+r.id,r.name,'Giá trị kỳ',fmt(r.qty)+' '+unit(r)],
  ['Báo giá',b?.name||'Chưa có',b?moneyFX(b.rate,4)+' VND/'+unit(r):'Chờ cập nhật',r.type==='out'?'Tổng chi':'Thực thu',b?fmt(Math.round(b.net))+' đ':'—']
 ]
 const covers=values.map(([title,ref,subtitle,caption,value],i)=>`
 <button class="folio" data-a="paper:${(i+1)%3}" aria-label="${title} · ${esc(ref)} · ${esc(subtitle)} · ${caption} ${esc(value)}. Xem chứng từ tiếp theo">
  <span class="binding" aria-hidden="true"></span><span class="leaves"></span><span class="foreEdge"></span>
  <span class="cover"><span class="fillet"></span>
   <span class="imprint"><img alt="" draggable="false" src="icon.svg"> FXSMART <b>0${i+1}</b></span>
   <strong class="coverTitle">${title}</strong>
   <b class="docRef">${esc(ref)}</b><span class="docHolder">${esc(subtitle)}</span>
   ${engraving(i)}
   <span class="docFoot"><span>${caption}</span><strong>${esc(value)}</strong></span>
   <img class="foilSeal" draggable="false" src="assets/seal.webp" alt="">
   <span class="laminate"></span>
  </span>
 </button>`).join('')
 return `<div class="portfolio vault">
  <div class="bookStage"><div class="vaultShadow"></div><div class="volumes">${covers}</div></div>
  <div class="paperTabs" role="group" aria-label="Chọn chứng từ">${values.map(([name],i)=>btn('paper:'+i,name,'','docTab')).join('')}</div>
  <small>Chứng từ minh họa</small>
 </div>`
}
function displayFolio(i,intro){
 const stage=document.querySelector('#dialog .bookStage')
 if(!stage)return
 const deck=stage.querySelector('.volumes'),books=[...deck.children]
 const prev=Number(stage.dataset.focus||0),sense=(i-prev+3)%3===2?-1:1
 if(!intro&&i===prev)return
 if(books.includes(document.activeElement))stage.parentElement.querySelectorAll(".docTab")[i].focus({preventScroll:true})
 stage.dataset.focus=i
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 stage.parentElement.style.setProperty('--lamp',['#188bff','#00c99f','#8d57ec'][i])
 const tabs=stage.parentElement.querySelectorAll('.docTab')
 books.forEach((book,j)=>{
  const p=(j+3-i)%3,side=p===1?1:p===2?-1:0
  const place={xPercent:side*27,yPercent:side?-1:0,z:side?-68:0,
    rotationZ:side?side*13:-3.5,rotationY:side?side*-19:13,rotationX:side?2:-7,
    scale:side?.92:1,opacity:1}
  tabs[j].setAttribute('aria-pressed',String(i===j))
  book.tabIndex=side?-1:0;book.inert=!!side
  book.setAttribute('aria-hidden',String(!!side))
  book.style.zIndex=side?1:3
  gsap.killTweensOf(book)
  if(quiet){gsap.set(book,place);return}
  if(intro)gsap.set(book,{rotationY:62,rotationX:-17,rotationZ:12,xPercent:38,yPercent:8,z:-120,opacity:0})
  if(!intro&&j===prev){
   gsap.to(book,{keyframes:[
    {xPercent:-sense*53,yPercent:-6,z:28,rotationY:sense*54,rotationZ:-sense*18,duration:.3,ease:'power2.inOut'},
    {...place,duration:.46,ease:'power3.out'}
   ],overwrite:true})
  }else{
   gsap.to(book,{...place,duration:intro?.76:.64,delay:intro?(side?.02:.08):side?0:.11,ease:'power3.out',overwrite:true})
  }
  if(!side)gsap.fromTo(book.querySelector('.laminate'),{opacity:1,xPercent:-110},{xPercent:110,duration:1.05,delay:.13,ease:'power2.inOut',overwrite:true})
 })
 if(!intro)return
 let start=null
 stage.onpointerdown=e=>{start={x:e.clientX,y:e.clientY};e.target.closest('.folio')?.setPointerCapture(e.pointerId)}
 stage.onpointerup=e=>{
  if(!start)return
  const d=e.clientX-start.x
  if(Math.abs(d)>32&&Math.abs(d)>Math.abs(e.clientY-start.y)){
   displayFolio((+stage.dataset.focus+(d<0?1:2))%3,false)
   stage.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()},{capture:true,once:true,signal:AbortSignal.timeout(300)})
  }
  start=null
 }
 stage.onpointercancel=()=>{start=null}
 if(quiet)return
 function tilt(x,y){
  gsap.to(deck,{rotationX:-y*9,rotationY:x*14,duration:.58,ease:'power3.out',overwrite:true})
  gsap.to(stage,{duration:.5,'--shine':(52+34*x)+'%',overwrite:true})
 }
 stage.onpointermove=e=>{
  if(e.pointerType!=='mouse')return
  const b=stage.getBoundingClientRect()
  tilt((e.clientX-b.left)/b.width*2-1,(e.clientY-b.top)/b.height*2-1)
 }
 stage.onpointerleave=()=>tilt(0,0)
}
