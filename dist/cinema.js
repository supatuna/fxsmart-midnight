// Keep navigation and all live controls in the DOM during the camera move.
// Only the outgoing frame is a snapshot. Interrupting it disposes it immediately.
const Cinema=(()=>{
 const order=['book','rates','matrix','compare','cash']
 let previous='',oldNav,ghost,dir=1,active=[],depart=false
 const track=(el,frames,duration,delay=0,easing='cubic-bezier(.18,.82,.2,1)')=>{
  if(!el)return
  const anim=el.animate(frames,{duration,easing,delay,fill:'backwards'})
  active.push(anim)
  return anim
 }
 function leave(next){
  active.forEach(a=>a.cancel());active=[];ghost?.remove();ghost=null
  depart=next!==previous
  if(!depart||!previous||reducedMotion)return
  dir=order.indexOf(next)>order.indexOf(previous)?1:-1
  oldNav=document.querySelector('.navlink.active')?.getBoundingClientRect()
  Studio.snapshot()
  const bounds=page.getBoundingClientRect()
  const frame=page.cloneNode(true)
  const canvases=page.querySelectorAll('canvas')
  frame.querySelectorAll('canvas').forEach((copy,i)=>{
   if(copy.width&&copy.height)copy.getContext('2d').drawImage(canvases[i],0,0)
  })
  for(const node of [frame,...frame.querySelectorAll('[id]')]){node.dataset.was=node.id;node.removeAttribute('id')}
  frame.querySelectorAll('[name]').forEach(el=>el.removeAttribute('name'))
  frame.classList.add('previousShot');frame.inert=true;frame.setAttribute('aria-hidden','true')
  Object.assign(frame.style,{left:bounds.x+'px',top:bounds.y+'px',width:bounds.width+'px',maxHeight:Math.max(1,innerHeight-bounds.y)+'px'})
  document.body.append(frame);ghost=frame
 }
 function arrive(next){
  const first=!previous
  previous=next
  if(!depart||reducedMotion||!page.animate)return
  const get=s=>page.querySelector(s)
  const nav=document.querySelector('nav .navlink.active')
  if(oldNav&&nav){
   const here=nav.getBoundingClientRect()
   nav.style.setProperty('--shift',(oldNav.left-here.left)+'px')
   nav.style.setProperty('--stretch',oldNav.width/Math.max(1,here.width))
   nav.classList.add('glide')
  }
  if(ghost){
   const layer=ghost
   const out=track(layer,[
    {opacity:1,transform:'perspective(1350px) translate3d(0,0,0)',filter:'blur(0px)'},
    {opacity:.76,offset:.38,filter:'blur(1px)'},
    {opacity:0,transform:'perspective(1350px) translate3d('+(-dir*8)+'%,8px,108px) rotateY('+dir*5+'deg)',filter:'blur(5px)'}
   ],440,0,'cubic-bezier(.42,0,.22,1)')
   out.onfinish=()=>{layer.remove();if(ghost===layer)ghost=null}
  }
  const delay=first?0:78
  const wide=matchMedia('(min-width:800px)').matches
  const shift=dir*(wide?6:3)
  for(const [i,el] of Array.from(page.children).entries()){
   const impact=el.matches('.summary,.bankHero,.cashTop,.ratesTop')
   const tilt=impact?dir*-3:0
   const start=first?0:shift
   track(el,[
    {opacity:0,transform:'perspective(1350px) translate3d('+start+'%,10px,'+(impact?-110:-42)+'px) rotateY('+tilt+'deg)'},
    {opacity:1,offset:.52},
    {opacity:1,transform:'perspective(1350px) translate3d(0,0,0) rotateY(0)'}
   ],impact?790:570,delay+Math.min(i,3)*43)
  }
  // Each destination has its own camera move, independent of the data controls.
  if(next==='rates'){
   track(get('.coinCanvas'),[{transform:'perspective(800px) translateX(28%) scale(1.65) rotateY(-115deg) rotate(-21deg)'},{transform:'perspective(800px) translateX(0) scale(1) rotateY(0) rotate(0)'}],1240,100)
   track(get('.graph>svg'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],1050,170)
  }else if(next==='compare'){
   track(get('.bankArt'),[{transform:'perspective(850px) translate(-5%,5%) rotateX(12deg) scale(1.16)'},{transform:'perspective(850px) translate(0,0) rotateX(0) scale(1)'}],1050,75)
  }else if(next==='cash'){
   track(get('#globe'),[{transform:'translate(10%,35%) scale(1.85) rotate(-19deg)'},{transform:'translate(0,0) scale(1) rotate(0)'}],1450,105)
  }else if(next==='book'){
   track(get('.ocean'),[{transform:'scale(1.045)'},{transform:'scale(1)'}],1060,delay)
  }
  const panel=get('.ocean,.quoteInfo,.globeBox,.bankHero')
  if(panel&&!first){
   const flare=document.createElement('i');flare.className='lensPass'
   panel.append(flare)
   track(flare,[{opacity:0,transform:'translateX('+(-175*dir)+'%) skewX(-24deg)'},{opacity:.8,offset:.31},{opacity:0,transform:'translateX('+(255*dir)+'%) skewX(-24deg)'}],1020,120,'cubic-bezier(.25,.4,.3,1)').onfinish=()=>flare.remove()
  }
 }
 return {leave,arrive}
})()
