// The same set of eligible quotes drives both views. Rank 1 is always the
// best financial outcome, regardless of which direction the payment travels.
let compareView='flow'
const bankCode=b=>b.code==='BID'?'BIDV':b.code
function bankViz(r,items){
 if(!items.length)return ''
 return `<section class="card bankHero" aria-label="So sánh báo giá ngân hàng">
  <div class="rankMessage">
   <div class="viewSelect" role="group" aria-label="Kiểu biểu đồ">
    <button data-plot="flow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8c8 0 11 9 20 9M2 14c9 0 11-10 20-10M2 19c11 0 10-8 20-8"/></svg>Dải sáng</button>
    <button data-plot="towers"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg>Tháp kính</button>
   </div>
   <div class="rankInfo" aria-live="polite" aria-atomic="true">
    <div id="method"></div><h2 id="fav"></h2><div id="bestSum"></div><div class="vsBank"></div>
   </div>
   ${btn('fees','<i></i>Tính cả phí','','feeSwitch','aria-pressed="true"')}
  </div>
  <div class="bankArt" style="--n:${items.length}">
   <canvas class="prismCanvas" aria-hidden="true"></canvas>
   <div class="rankTargets" role="group" aria-label="Chọn ngân hàng để xem chênh lệch">
   ${items.map((b,i)=>`<button class="bankSpot" style="--i:${i}">
     <span class="spotName"></span><strong class="spotTotal"></strong>
   </button>`).join('')}
   </div>
   <small class="prismNote"></small>
  </div>
 </section>`
}
function comparisonRows(r,fees){
 const out=r.type==='out'
 const rows=ranked(r).filter(b=>b.valid).map(b=>({...b,amount:b.net+(fees?0:(out?-b.fee:b.fee))}))
 rows.sort((a,b)=>(out?1:-1)*(a.amount-b.amount))
 for(let i=0;i<rows.length;i++){
  const b=rows[i]
  b.rank=i>0&&b.amount===rows[i-1].amount?rows[i-1].rank:i+1
  b.gap=Math.abs(b.amount-rows[0].amount)
 }
 return rows
}
function makeBankStage(r){
 const root=page.querySelector('.bankHero'),art=root.querySelector('.bankArt'),canvas=art.querySelector('canvas')
 const c=canvas.getContext('2d'),query=s=>root.querySelector(s)
 const spots=Array.from(root.querySelectorAll('.bankSpot')),views=root.querySelectorAll('[data-plot]')
 const out=r.type==='out',count=spots.length
 let rows,fees=true,selected=0,hover=-1,compact=false,view='',first=true,motion,active=true
 let W=0,H=0,dpr=1,rail=0,raf=0,time=0,prev=0,positions=[]
 const red=reducedMotion,clamp=x=>Math.min(1,Math.max(0,x))
 const shade=['#54ffe0','#5eb4ff','#b29aff','#ffc277']
 const color=i=>shade[rows[i].rank-1]
 const anim={intro:0,flash:0,px:0,py:0}
 let cx=0,cy=0
 function message(){
  const b=rows[selected],best=b.rank===1,solo=count===1,ties=rows.filter(item=>item.rank===1)
  const heading=solo?'Một báo giá hợp lệ':!best?(out?'Tổng chi':'Thực thu'):ties.length>1?'Đồng hạng nhất':out?'Tổng chi thấp nhất':'Thực thu cao nhất'
  const desc=solo?'Cần thêm báo giá để so sánh':!best?
   (out?'Chi thêm ':'Thu ít hơn ')+fmt(b.gap)+' đ so với '+bankCode(rows[0]):
   ties.length>1?'Cùng mức với '+ties.filter(x=>x!==b).map(bankCode).join(', '):
   (out?'Tiết kiệm ':'Thu thêm ')+fmt(rows[1].gap)+' đ so với '+bankCode(rows[1])
  query('#method').textContent=heading+' · '+(fees?'Sau phí':'Trước phí')
  query('#fav').textContent=b.name
  query('#bestSum').innerHTML=fmt(b.amount)+' <span>VND</span>'
  query('.vsBank').innerHTML=ic(best?'ok':'swap',16)+esc(desc)
  root.style.setProperty('--chosen',color(selected))
  spots.forEach((spot,i)=>spot.setAttribute('aria-pressed',String(i===selected)))
  if(!red)query('.rankInfo').animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:375,easing:'ease-out'})
 }
 function labels(){
  if(!rows)return
  const tower=view==='towers'
  const short=tower&&rows.some(b=>String(Math.abs(b.amount)).length*10+40>W/count)
  const unit=short&&rows.some(b=>Math.abs(b.amount)>=1e11)?1e9:1e6
  query('.prismNote').textContent=tower?'Chiều cao theo thứ hạng'+(short?' · '+(unit===1e9?'Tỷ VND':'Triệu VND'):''):''
  for(const [i,b] of rows.entries()){
   const button=spots[i]
   const money=fmt(b.amount)+' đ',name=bankCode(b)
   const val=short?(b.amount/unit).toLocaleString('vi-VN',{maximumFractionDigits:3}):money
   button.style.setProperty('--tone',color(i))
   button.classList.toggle('firstBank',b.rank===1)
   button.setAttribute('aria-label',b.name+' · Hạng '+b.rank+' · '+money)
   button.title=b.name+' · '+money
   button.querySelector('.spotName').innerHTML='<span>0'+b.rank+'</span> '+(tower||compact?name:b.name)
   button.querySelector('.spotTotal').textContent=val
  }
 }
 function measure(){
  W=art.clientWidth;H=art.clientHeight;dpr=Math.min(2,Math.max(1.4,devicePixelRatio||1))
  if(!W||!H)return
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
  c.setTransform(dpr,0,0,dpr,0,0)
  compact=W<485
  rail=Math.round(Math.min(W*.46,Math.max(153,Math.min(222,W*.324))))
  if(rows.some(b=>Math.abs(b.amount)>1e11))rail=Math.min(W*.56,Math.max(rail,190))
  art.style.setProperty('--rail',rail+'px')
  art.classList.toggle('dense',compact)
  labels();draw()
 }
 function show(){
  query('.feeSwitch').setAttribute('aria-pressed',String(fees))
  root.dataset.mode=view
  views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.plot===view)))
  rows=comparisonRows(r,fees)
  message();measure()
 }
 function pulse(enter=false){
  motion?.kill()
  anim.intro=red||!enter?1:0;anim.flash=red?0:1
  if(red){draw();return}
  motion=gsap.timeline()
  if(enter)motion.to(anim,{intro:1,duration:1.38,ease:'power2.out'},0)
  motion.to(anim,{flash:0,duration:1.2,ease:'power2.out'},0)
 }
 function switchView(next){
  if(next===view)return
  if(!first&&!tourOn)compareView=next
  view=next;hover=-1
  pulse(true);show()
  if(!red)spots.forEach((el,i)=>el.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:540,delay:160+65*i,fill:'backwards',easing:'ease-out'}))
  first=false
 }
 function toggleFees(){
  fees=!fees;selected=0;hover=-1
  pulse();show()
  if(!red)spots.forEach((el,i)=>el.animate([{opacity:.1,translate:'6px 9px'},{opacity:1,translate:'0 0'}],{duration:510,delay:i*63,fill:'backwards',easing:'ease-out'}))
 }
 function pick(i){
  if(i<0||i>=count)return
  selected=i===selected?0:i
  message();pulse();draw()
 }
 for(const el of views)el.onclick=()=>switchView(el.dataset.plot)
 spots.forEach((b,i)=>{
  b.onclick=()=>pick(i)
  b.onfocus=()=>{hover=i;draw()}
  b.onblur=()=>{hover=-1;draw()}
 })
 function hit(e){
  const rect=art.getBoundingClientRect(),x=(e.clientX-rect.x)*W/rect.width,y=(e.clientY-rect.y)*H/rect.height
  if(view==='towers')return Math.floor(x*count/W)
  let k=-1,nearest=22
  for(let i=0;i<positions.length;i++){
   const {start,end,path}=positions[i],u=(x-start)/(end-start)
   if(u<.1||u>1.06)continue
   const distance=Math.abs(y-path(clamp(u)))
   if(distance<nearest){nearest=distance;k=i}
  }
  return k
 }
 art.onpointermove=e=>{
  const target=e.target.closest('.bankSpot')
  hover=target?spots.indexOf(target):hit(e)
  art.style.cursor=hover>=0?'pointer':''
  const rect=art.getBoundingClientRect()
  cx=(e.clientX-rect.left)/rect.width-.5;cy=(e.clientY-rect.top)/rect.height-.5
  if(red)draw()
 }
 art.onpointerleave=()=>{hover=-1;cx=cy=0;if(red)draw()}
 canvas.onclick=e=>pick(hit(e))
 const {PI,cos,sin,abs,pow}=Math,TAU=PI*2
 const lerp=(a,b,u)=>a+(b-a)*u
 const alpha=(color,a)=>color+Math.round(clamp(a)*255).toString(16).padStart(2,'0')
 function line(points,stroke,width=1){
  c.beginPath();c.moveTo(points[0][0],points[0][1])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
 }
 function gradient(x,y,x1,y1,stops){
  const g=c.createLinearGradient(x,y,x1,y1)
  for(let [f,h] of stops)g.addColorStop(f,h)
  return g
 }
 function disk(x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
 }
 function halo(x,y,w,h,col,a){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,alpha(col,a));g.addColorStop(.32,alpha(col,a*.51));g.addColorStop(1,alpha(col,0))
  disk(0,0,1,g);c.restore()
 }
 function ring(x,y,w,h,angle,col,size=1,a=0,b=TAU){
  c.beginPath();c.ellipse(x,y,w,h,angle,a,b);c.lineWidth=size;c.strokeStyle=col;c.stroke()
 }
 function glint(x,y,r,tone,k){
  c.save();c.globalCompositeOperation='lighter'
  halo(x,y,r,r,tone,k*.68)
  halo(x,y,r*1.76,r*.085,tone,k*.91);disk(x,y,1.2,alpha('#efffff',k))
  c.restore()
 }
 // Orbital rails are parametrized in the plane of the USD medallion.
 function medallion(x,y,r,intro){
  c.save();c.translate(x,y);c.scale(r/50,r/50)
  const tilt=-.41+.065*sin(time*.7)+anim.py*.2
  halo(0,0,139,139,'#0b6bff',.4)
  halo(0,0,89,89,'#00bdff',.46)
  ring(0,0,74,74,0,'#86e5ff2a',.8)
  ring(0,0,83,83,0,'#76c9ff33',.7,.7+time*.14,2.87+time*.14)
  for(let i=0;i<88;i++){
   const a=i*TAU/88+time*.07
   line([[65*cos(a),65*sin(a)],[(i%11===0?69:66.5)*cos(a),(i%11===0?69:66.5)*sin(a)]],i%11===0?'#b8efffb2':'#79d3ff73',.9)
  }
  for(const [d,ang] of [[1,tilt],[-1,tilt+.96]]){
   ring(0,0,d===1?94:79,d===1?26:37,ang,'#6dd4ff68',.85)
   const a=time*d*.52+2.82
   c.save();c.rotate(ang);glint((d===1?94:79)*cos(a),(d===1?26:37)*sin(a),9,'#67edff',.88);c.restore()
  }
  c.scale(.986-.071*sin(time*.56)-.04*anim.px,1)
  const edge=gradient(-35,-42,30,42,[[0,'#72ddff'],[.18,'#dbffff'],[.36,'#0b64dc'],[.48,'#008cfe'],[.65,'#d1fbff'],[.78,'#329dff'],[1,'#0732a5']])
  disk(0,0,51,edge)
  const g=c.createRadialGradient(-13,-17,2,0,0,50)
  for(const [f,h] of [[0,'#1959ac'],[.54,'#0a347b'],[.84,'#102357'],[.94,'#1366c4'],[1,'#75e2ff']])g.addColorStop(f,h)
  disk(0,0,49,g)
  ring(0,0,43,43,0,'#80caff99',.88)
  c.save();c.beginPath();c.arc(0,0,48,0,TAU);c.clip()
  const shift=sin(time*.9)*50
  c.fillStyle=gradient(-40+shift,-30,30+shift,22,[[0,'#d7fdff00'],[.45,'#b7eaff18'],[.52,'#d6faff48'],[.55,'#d7fdff0f'],[1,'#d7fdff00']])
  c.fillRect(-50,-50,100,100);c.restore()
  c.translate(0,2);c.rotate(.055*sin(time*.8)+.16*(1-intro))
  c.lineCap='round';c.lineJoin='round'
  const glyph=new Path2D('M15 -16 C8 -26 -14 -24 -15 -12 C-16 1 -1 -2 10 3 C23 11 12 24 -1 22 Q-12 22 -17 14 M0 -31 L0 30')
  c.save();c.translate(0,3);c.strokeStyle='#031f59';c.lineWidth=7;c.stroke(glyph);c.restore()
  c.strokeStyle=gradient(-10,-25,12,20,[[0,'#9eeeff'],[.42,'#ffffff'],[1,'#90e6ff']]);c.lineWidth=6.4;c.stroke(glyph)
  c.restore()
  glint(x-r*.62,y-r*.79,19,'#bcfaff',.78+.16*sin(time))
 }
 function ribbons(){
  const end=W-rail,x0=Math.max(20,end*.21),y0=H*.5
  const R=Math.min(H*.185,end*.12)
  const x=x0+anim.px*R*.22,y=y0+anim.py*R*.4+sin(time*.87)*R*.062
  const start=x+R*.42,span=end-start
  positions=[]
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
  for(let i=0;i<count;i++){
   const target=(i+.5)*H/count,dir=(i-(count-1)*.5)/Math.max(1,(count-1)*.5),tone=color(i)
   const active=hover<0?selected:hover,emphasis=i===active?1:1-.37*(hover!==-1)-.16*(selected!==0)
   const path=t=>lerp(y,target,t*t*(3-2*t))+sin(PI*t)*(
    sin(t*TAU-.48+i*.83+time*.65)*(compact?5:12)+dir*(compact?7:19)*sin(t*4+.7)+anim.py*14)
   positions.push({start,end,path})
   const m=clamp(anim.intro*1.23-i*.054),steps=Math.max(2,Math.floor(m*77)),width=Math.min(H/count*.32,span*.079,28)
   c.globalAlpha=emphasis
   // Twisting filaments gather into luminous caustics as they cross.
   for(let j=-3;j<=38;j++){
    const f=(j/38-.5)*2
    c.beginPath()
    for(let k=0;k<=steps;k++){
     const t=k/steps*m,s=sin(t*PI),tx=start+span*t
     const phase=TAU*t+time*.65+i*1.42
     const ty=path(t)+(j<0?0:width*Math.pow(s,.8)*(f*(.54+.88*cos(phase+.84*f))+.35*sin(phase+1.9*f)+.17*f*sin(t*13+i)))
     if(k)c.lineTo(tx,ty);else c.moveTo(tx,ty)
    }
    c.lineWidth=j===-3?width*1.35:j===-2?width*.55:j===-1?2.4:j%11===0?1.25:.69
    c.strokeStyle=alpha(tone,j<0?[.026,.055,.21][j+3]:j%11===0?.58:.19+.09*cos(f*7+time))
    c.stroke()
   }
   for(let j=0;j<48;j++){
    const t=(j*.382+time*(.055+.009*(j%7))+i*.235)%1
    if(t>m)continue
    const px=start+t*span,py=path(t)
    if(j%16===0){
     const tail=Math.max(0,t-.09)
     const stop=gradient(start+span*tail,0,px+.01,0,[[0,alpha(tone,0)],[1,'#d4ffff']])
     const trace=Array.from({length:10},(_,k)=>{const f=lerp(tail,t,k/9);return [start+f*span,path(f)]})
     line(trace,stop,1.6);glint(px,py,11,tone,.8)
    }else{
     disk(px,py+sin(t*PI)*width*1.84*sin(1.75*j+t*9+time*.32),.55+(j%5)*.14,alpha(tone,.22+.41*abs(cos(j*t))))
    }
   }
   const px=start+span*m,py=path(m)
   halo(px,py,52,44,tone,(active===i?.23:.09)+anim.flash*.21)
   ring(px,py,active===i?9:6,active===i?9:6,0,alpha(tone,active===i?.75:.54))
   disk(px,py,3.5,tone);disk(px,py,1.82,'#ffffff')
   if(active===i)glint(px,py,19,tone,.88)
  }
  c.restore()
  medallion(x,y,R*(.77+.23*anim.intro),anim.intro)
 }
 // Rounded glass plates, projected onto the same floor and stacked by rank.
 function slab(x,y,r,angle,depth,tone,cap,light){
  const points=[],tilt=.303+anim.py*.06
  for(let k=0;k<4;k++){
   const q=k*PI*.5+angle,dx=.81*(cos(q)-sin(q)),dz=.81*(sin(q)+cos(q))
   for(let j=0;j<=6;j++){
    const a=q+j*PI/12
    points.push([x+r*(dx+.19*cos(a)),y+tilt*r*(dz+.19*sin(a))])
   }
  }
  const left=Math.min(...points.map(p=>p[0])),right=Math.max(...points.map(p=>p[0]))
  const u=points.findIndex(p=>p[0]===left),v=points.findIndex(p=>p[0]===right)
  const front=[]
  for(let k=v;k!==u;k=(k+1)%points.length)front.push(points[k])
  front.push(points[u])
  const side=new Path2D()
  side.moveTo(...front[0]);for(const p of front)side.lineTo(...p)
  for(let k=front.length-1;k>=0;k--)side.lineTo(front[k][0],front[k][1]+depth)
  side.closePath()
  c.fillStyle='#081634';c.fill(side)
  const shine=.26+.15*sin(angle*3.8+.45)
  c.fillStyle=gradient(left,0,right,0,[[0,alpha(tone,.95)],[.045,alpha(tone,.58)],[shine,alpha(tone,.17)],[shine+.016,alpha(tone,.83)],[.54,alpha(tone,.47)],[.82,alpha(tone,.23)],[.94,alpha(tone,.78)],[1,alpha(tone,.98)]])
  c.fill(side);c.strokeStyle=alpha(tone,.91);c.lineWidth=.65;c.stroke(side)
  line(front.map(([a,b])=>[a,b+depth]),alpha(tone,.7),.65)
  const top=new Path2D()
  top.moveTo(...points[0]);for(const p of points)top.lineTo(...p);top.closePath()
  c.fillStyle=gradient(left,y-r*.24,right,y+r*.32,[[0,alpha(tone,cap?.79:.46)],[.39,alpha(tone,cap?.49:.22)],[.65,alpha(tone,cap?.82:.49)],[1,alpha('#e4ffff',cap?.86:.23)]])
  c.fill(top)
  c.strokeStyle=alpha(tone,.92);c.lineWidth=1;c.stroke(top)
  line(front,alpha('#efffff',cap?.92:.47),cap?1.3:.69)
  if(cap){
   c.save();c.translate(x,y);c.scale(.83,.83);c.translate(-x,-y)
   c.lineWidth=.85;c.strokeStyle='#efffff9a';c.stroke(top);c.restore()
   halo(x,y,r,r*.42,tone,.45+.13*light)
   glint(front[0][0],front[0][1],15,tone,.93)
  }
 }
 function towers(){
  const w=W/count,r=Math.min(H*.185,w*.292),ground=H-71-(compact?0:3),topMargin=compact?50:56
  for(let i=0;i<count;i++){
   const tone=color(i),rank=rows[i].rank,k=count===1?1:1-(rank-1)/(count-1)
   const x=w*(i+.5),y=ground-r*.31,hot=i===(hover<0?selected:hover)
   const t=clamp(anim.intro*1.19-i*.051),rise=(H-topMargin-(H-y)-r*.42)*(.31+.69*k)
   const n=Math.round(4+7*k),space=rise/n
   const target=Math.round(y-rise-r*.47)
   if(spots[i].dataset.top!==String(target)){
    spots[i].style.setProperty('--topY',target+'px');spots[i].dataset.top=target
   }
   const twirl=time*.57+i*.82,angle=.68+sin(twirl)*.21+anim.px*.38
   const intensity=hot?1:.55
   c.save()
   halo(x,y-r*.2,w*.66,H*.62,tone,.13*intensity)
   halo(x,y+r*.14,r*1.83,r*.58,tone,.27*intensity)
   for(let j=0;j<4;j++){
    ring(x,y+r*.08,r*(1.37+j*.14),r*(.4+j*.057),0,alpha(tone,.41-j*.083),.7)
   }
   if(hot){
    ring(x,y+r*.08,r*1.57,r*.46,0,alpha(tone,.9),1.1,time*.7,time*.7+PI*1.23)
    halo(x,y,r*1.5,r*.54,tone,.25)
   }
   const a=time*.76+i*.51
   glint(x+r*1.55*cos(a),y+r*(.08+.47*sin(a)),hot?12:6,tone,.8)
   if(anim.flash>.03)ring(x,y+r*.08,r*(2.3-anim.flash),r*(.74-.29*anim.flash),0,alpha(tone,anim.flash*.8))
   const lift=(2.6+1.75*sin(time*1.15+i*.69))*t
   for(let j=0;j<n;j++){
    const f=j/(n-1),enter=clamp(t*1.25-.25*f)
    if(enter<=.01)continue
    const theta=angle+.98*f+.3*sin(twirl-f*2.9)+(1-enter)*1.7+anim.flash*.37
    const gap=.985+.018*sin(time*1.25-1.4*f)-.07*anim.flash
    const yy=y-lift-(j+1)*space*gap*enter
    c.globalAlpha=enter*(.87+.13*f)*(hot?1:.88)
    slab(x,yy,r*(.98+.045*cos(f*TAU))*(.85+.15*enter),theta,space*.51,tone,j===n-1,Number(hot))
   }
   c.globalAlpha=1;c.globalCompositeOperation='lighter'
   halo(x,y-rise*.42,r*.27,rise*.72,tone,.23*intensity)
   for(let j=1;j<45;j++){
    const f=(time*(.16+j%4*.045)+j*.617)%1
    const b=y-f*(rise+29),a=x+r*(1.28+.53*sin(j*5.2))*cos(j*2.3+time*.15)
    disk(a,b,.52+j%3*.22,alpha(tone,(.4+.2*sin(j))*sin(f*PI)))
   }
   c.restore()
  }
 }
 function draw(){
  if(!W||!H||!rows)return
  c.clearRect(0,0,W,H)
  c.save()
  for(let i=0;i<165;i++){
   const x=W*((i*.61461+.071+.0009*time)%1),y=H*(sin(i*4.35)*.47+.5)
   disk(x,y,.43+i%7*.071,alpha('#96caff',.22+.2*cos(time*.85+i*1.7)))
  }
  if(view==='towers')towers();else ribbons()
  c.restore()
 }
 function loop(stamp){
  const elapsed=stamp-prev
  if(!document.hidden&&active&&elapsed>15){
   const dt=Math.min(.062,elapsed*.001)
   time+=dt;prev=stamp
   anim.px+=(cx-anim.px)*Math.min(1,dt*4)
   anim.py+=(cy-anim.py)*Math.min(1,dt*4)
   draw()
  }
  raf=requestAnimationFrame(loop)
 }
 switchView(tourOn?'flow':compareView)
 const size=new ResizeObserver(measure);size.observe(art)
 const observer=new IntersectionObserver(entries=>{active=entries[0].isIntersecting})
 observer.observe(art)
 if(!red)raf=requestAnimationFrame(loop)
 return {toggleFees,switchView,dispose(){
  cancelAnimationFrame(raf);size.disconnect();observer.disconnect();motion?.kill()
 }}
}
