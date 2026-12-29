const themes=[
 ['#68e8ff','60,201,255','Dòng tiền','Tuyến quốc tế','Dòng tiền','quốc tế','Xoay địa cầu','Kéo để xoay · Chạm để phát lại'],
 ['#ffd176','255,170,56','Tỷ giá','USD / VND','Quy đổi','ngoại tệ','Lật đồng xu','Chạm vào đồng xu để đổi chiều'],
 ['#c3a2ff','166,120,255','Ngân hàng','So sánh phí','So sánh','ngân hàng','Tính cả phí','Chạm vào biểu đồ để đổi cách tính'],
 ['#6effdb','61,239,196','Hợp đồng','Hồ sơ điện tử','Hồ sơ','thanh toán','Mở hồ sơ','Chạm từng lớp để xem chứng từ'],
 ['#61dbff','29,153,255','Tàu hàng','Rủi ro tỷ giá','Lô hàng','trên biển','Tách kiện hàng','Kéo để xoay tàu · Chạm để tách hàng']
]
const icons={
 ship:'M3 12l9-3 9 3-3 6H6zM6 11V6h12v5M10 6V3h4v3M2 21q3-2 5 0 3-2 5 0 3-2 5 0 2-2 5 0',
 sound:'M3 9h4l5-4v14l-5-4H3zm13 0q3 3 0 6m3-9q6 6 0 12',mute:'M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5',full:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8z',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18Z',
 fly:'M12 2q-1 0-1.5 2L10 9l-7 5v2l7-2v4l-2 2v1l4-1 4 1v-1l-2-2v-4l7 2v-2l-7-5-.5-5Q13 2 12 2Z',
 flip:'M21 11A9 9 0 0 0 6 5L3 8m0-5v5h5m-5 5a9 9 0 0 0 15 6l3-3m0 5v-5h-5',
 bar:'M4 20V10h3v10zm7 0V4h3v16zm7 0V7h3v13z',docs:'M4 3h11l5 5v13H4zm10 0v6h6M8 12h8m-8 4h6',
 cursor:'M11 20H8l-4-6q-1-2 1-2l4 2V5q0-3 3-2v8-2q1-2 3 0v2q1-3 3-1v2q1-2 2 0v4l-2 4Z',
 check:'M4 12l5 5L20 6', bank:'M2 8l10-5 10 5v1H2zm3 4v6m5-6v6m4-6v6m5-6v6M2 21h20'
}
const icon=(n,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${icons[n]}"/></svg>`
function mini(i){
 if(i===4)return '<svg viewBox="0 0 76 76" aria-hidden="true"><defs><linearGradient id="cargo" x2=".45" y2="1"><stop stop-color="#b4f8ff"/><stop offset=".4" stop-color="#459bfa"/><stop offset="1" stop-color="#074ba9"/></linearGradient></defs><path d="M10 40l34 8 23-12-6 16-19 11-23-7z" fill="url(#cargo)" stroke="#8bebff"/><path d="M44 48v14l16-9 7-17z" fill="#1161bd"/><path d="M19 41V26l7 2v15m2 0V18l7 2v25m2 0V28l7 2v17" fill="url(#cargo)" stroke="#90e9ff"/><path fill="#ffbe64" d="M46 29l15-8v16l-15 8z"/><path d="M10 60q4-4 14 1t19 5q9 0 22-10" stroke="#66f3ff" stroke-width="2" fill="none"/></svg>'

 const [col,rgb]=themes[i],paint='url(#g'+i+')'
 const art=[
 `<circle cx="37" cy="37" r="26" fill="${paint}" stroke="#a7f4ff"/><g fill="none" stroke="#d3faff" opacity=".84" stroke-width="1.2" transform="rotate(24 37 37)"><ellipse cx="37" cy="37" rx="13" ry="26"/><path d="M11 37h52M16 22q21 10 42 0M16 52q21-10 42 0M37 11v52"/></g><path d="M11 38Q-9 72 45 48Q82 32 64 25" fill="none" stroke="#6eeeff" stroke-width="2"/><circle cx="51" cy="45" r="3.4" fill="#fff"/>`,
 `<g transform="rotate(24 38 39)"><ellipse cx="40" cy="37" rx="23" ry="28" fill="#ab5819"/><ellipse cx="35" cy="37" rx="23" ry="28" fill="${paint}" stroke="#ffd995" stroke-width="1.6"/><ellipse cx="35" cy="37" rx="18.6" ry="23.2" fill="none" stroke="#793705" stroke-opacity=".65" stroke-width="1.3"/><text x="35" y="47" font-size="29" font-family="Inter,sans-serif" font-weight="bold" text-anchor="middle" fill="#fff4b4">$</text></g>`,
 [0,1,2].map((v)=>`<g transform="translate(${10+v*18},${60-v*3})"><path d="M0 0v-${18+11*v}l11 3V3z" fill="${paint}"/><path d="M11 3V${-15-11*v}l6-4V-1z" fill="#6440c7"/><path d="M0 ${-18-11*v}l6-4 11 3-6 4z" fill="#e5d6ff"/></g>`).join(''),
 `<g transform="rotate(8 37 37)"><rect x="26" y="9" width="35" height="46" rx="6" fill="#0f8776" stroke="#7fc9ae"/></g><g transform="skewY(-11)"><rect x="13" y="24" width="38" height="46" rx="6" fill="${paint}" stroke="#9affde"/><path d="M21 35h21m-21 7h18m-18 7h13" stroke="#e1ffef" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="51" cy="51" r="11" fill="#0a745d" stroke="#a2f7d6"/><path d="m46 51 3 3 7-7" stroke="#baffec" stroke-width="2.2" fill="none"/>`]
 return `<svg viewBox="0 0 76 76" aria-hidden="true"><defs><linearGradient id="g${i}" x1="0" x2=".82" y1="0" y2="1"><stop stop-color="white"/><stop offset=".28" stop-color="${col}"/><stop offset=".66" stop-color="${['#158df7','#ffa721','#8945ee','#109881'][i]}"/><stop offset="1" stop-color="${['#072c8c','#b26106','#38138b','#035679'][i]}"/></linearGradient></defs>${art[i]}</svg>`
}
let current=0,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,mode=0,auto=false,sound=false,audio,tour=0,sceneTimer=0,spin=0,last=0,pending=false,transition=0
const root=document.documentElement, info=$('#info'),dock=$('#dock'),tip=$('#tip')
const money=n=>n.toLocaleString('vi-VN')
let buttons=['globe','flip','bar','docs','ship']
let pack
try{pack=parent.fxModels}catch{}
if(!pack){location.replace('../index.html');throw new Error('Vui lòng mở từ FXSmart')}
let model=pack.models.find(x=>x.id===pack.initial),engine=null
const select=$('#contract')
pack.models.forEach(r=>select.add(new Option(r.id+' · '+r.name,r.id)))
select.value=model.id
select.onchange=()=>{stopTour();model=pack.models.find(x=>x.id===select.value);scene(current,true)}
function exitShow(jump=false){stopTour();parent.endTheater(model.id,jump)}
$('#exit').onclick=()=>exitShow()
$('#jump').onclick=()=>exitShow(true)
const safe=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const short=n=>Number(n.toFixed(3)).toLocaleString('vi-VN')
const compact=n=>Math.abs(n)>=1e11?'≈ '+short(n/1e9)+' tỷ':Math.abs(n)>=1e6?(n%1000?'≈ ':'')+short(n/1e6)+' tr':money(n)
const gross=b=>b.net+(model.type==='out'?-1:1)*b.fee
const rankedBanks=()=>[...model.banks].sort((a,b)=>(model.type==='out'?1:-1)*(amount(a)-amount(b)))
const amount=b=>mode?b.net:gross(b)
const code=b=>b.code==='BID'?'BIDV':b.code
const due=()=>model.date.split('-').reverse().join('/')
const places={'Sakura Trading':['Tokyo',139.7,35.7],'Nordic Wood':['Oslo',10.75,59.91],'Hanseong Tech':['Seoul',126.98,37.56],'Pacific Foods':['Sydney',151.2,-33.9],'Atlas Industries':['Dubai',55.3,25.2],'Golden Rice':['Singapore',103.8,1.3],'Alpine Textiles':['Zurich',8.54,47.38],'Lumen Materials':['Thượng Hải',121.5,31.2]}
const destination=()=>places[model.name]||['Tokyo',139.7,35.7]
let shipYaw=0

dock.innerHTML=themes.map((t,i)=>`<button class="tile" style="--local:${t[1]}" aria-label="${t[2]}" aria-keyshortcuts="${i+1}">${mini(i)}<div><strong>${t[2]}</strong><small>${t[3]}</small></div><i class="lamp"></i></button>`).join('')
const tiles=[...dock.children]

function animate(el,frames,duration,easing='cubic-bezier(.16,.78,.22,1)',delay=0){
 if(!el||reduced)return
 return el.animate(frames,{duration,easing,delay,fill:'backwards'})
}
function swapText(){
 const t=themes[current],m=model,b=m.banks[0],out=m.type==='out',dest=destination()[0],usd=money(m.qty)+' USD'
 let desc='',action=t[6],main='',sub='',stop=false
 if(current===0){
 sub='<div class="route">'+(out?'TP.HCM':dest)+'<b>'+icon('fly',20)+'</b>'+(out?dest:'TP.HCM')+'</div>'
 main=(out?'Phải trả ':'Phải thu ')+usd
 }
 if(current===1){
 sub=mode&&b?b.name+' · '+money(b.rate)+' VND/USD'+(m.locked?' cho phần chưa chốt':''):'Giá trị hợp đồng trước phí'
 main=mode&&b?money(gross(b))+' VND':usd
 if(!b){sub='Cần báo giá còn hiệu lực để quy đổi';stop=true}
 }
 if(current===2){
 action=mode?'Bỏ phí':'Tính cả phí'
 const arr=rankedBanks(),best=arr[0]
 if(best){
 let tied=arr.filter(y=>amount(y)===amount(best)).length
 sub=arr.length===1?'Chỉ có một báo giá hợp lệ':(out?'Tổng chi thấp nhất':'Thực thu cao nhất')+(mode?' sau phí':' trước phí')
 main=(tied>1?tied+' ngân hàng':best.name)+' · '+money(amount(best))+' đ'
 }else{sub='Chưa có báo giá hợp lệ';main='Hãy cập nhật báo giá';stop=true}
 }
 if(current===3){
 action=['Mở hồ sơ','Xem hóa đơn','Xem báo giá','Đóng hồ sơ'][mode]
 sub=['3 chứng từ minh họa','Hợp đồng '+m.id,'Hóa đơn thương mại',b?'Báo giá '+b.name+' sau phí':'Báo giá'][mode]
 main=[usd,'Đến hạn '+due(),usd,b?money(b.net)+' VND':'Chưa có giá hợp lệ'][mode]
 }
 if(current===4){
 action=mode?'Xếp hàng lên tàu':'Tách kiện hàng'
 sub=mode?'Nếu giá USD tăng 100 đồng, '+(out?'dự chi':'dự thu')+' tăng':'Giá trị chưa chốt tỷ giá'
 main=mode?money((m.qty-m.locked)*100)+' VND':money(m.qty-m.locked)+' USD'
 }
 $('h1').innerHTML=t[4]+' <span>'+t[5]+'</span>'
 $('.detail').innerHTML='<div>'+sub+'<div class="amt">'+main+'</div></div>'
 $('#action').innerHTML=icon(buttons[current])+action;$('#action').hidden=stop
 $('#action').onclick=()=>{stopTour();interact()}
 stage.setAttribute('aria-label',stop?sub:'Mô hình 3D · '+action)
 tip.innerHTML=stop?'':icon('cursor')+(current===3?(mode===3?'Chạm để đóng hồ sơ':'Chạm để xem từng chứng từ'):current===4&&mode?'Chạm để xếp hàng về vị trí':t[7])
}
function coin(){
 const face=(symbol,text,angle)=>`<div class="coinface" style="transform:rotateY(${angle}deg) translateZ(16px)"><svg viewBox="0 0 362 362"><defs><path id="p${angle}" d="M181 181m-140 0a140 140 0 1 1 280 0a140 140 0 1 1-280 0"/></defs><text><textPath href="#p${angle}" textLength="878" lengthAdjust="spacing">FXSMART  ✦  ${text}  ✦  FXSMART  ✦  ${text}  ✦  </textPath></text></svg><strong>${symbol}</strong><div class="sheen"></div></div>`
 return '<div class="coin">'+Array.from({length:31},(_,i)=>`<div class="rim" style="transform:translateZ(${i-15}px)"></div>`).join('')+face('$','USD',0)+face('₫','VND',180)+'</div>'
}
function flip(intro){
 const m=$('.coin'),base=spin;spin+=intro?360:540
 let final='rotateX(-9deg) rotateY('+(spin-23)+'deg) rotateZ(-9deg)'
 m.style.transform=final
 animate(m,[{transform:'rotateX(-9deg) rotateY('+(base-23)+'deg) rotateZ(-9deg)'},{transform:'translateY(-56px) rotateX(21deg) rotateY('+(base+(spin-base)*.5)+'deg) rotateZ(17deg)',offset:.47},{transform:'translateY(12px) rotateX(-12deg) rotateY('+(spin-14)+'deg) rotateZ(-6deg)',offset:.82},{transform:final}],intro?1180:1010,'cubic-bezier(.33,.08,.25,1)')
}
function bars(intro){
 const items=model.banks,arr=rankedBanks(),nr=items.length
 if(!nr){world.innerHTML='<div class="none">Không có giá để so sánh</div>';return}
 const nums=items.flatMap(b=>[b.net,gross(b)]),lo=Math.min(...nums),hi=Math.max(...nums)
 const unit=10**Math.floor(Math.log10(Math.max(hi-lo,10)))/10
 const base=Math.floor((lo-Math.max((hi-lo)*.43,10))/unit)*unit
 const scale=nr===4?.8:1
 $('.bars').style.transform='rotateX(-12deg) rotateY(-14deg) scale('+scale+')'
 for(let [j,b] of items.entries()){
 let box=$('#bank'+j),index=arr.indexOf(b),n=amount(b),h=(n-base)/(hi-base)*277
 const win=amount(arr[0])===n
 box.classList.toggle('win',win)
 const pos=(index-(nr-1)/2)*168-61
 box.style.transform='translate3d('+pos+'px, 0px,'+(win?'28':'0')+'px)'
 box.style.setProperty('--height',h+'px');box.style.setProperty('--tone',win?'#17ceb9':'#9465f4')
 box.querySelector('span').textContent=compact(n)+' đ';box.title=money(n)+' đ'
 if(intro&&!reduced)gsap.fromTo(box.querySelector('.pillar'),{opacity:.12,scaleY:.03,transformOrigin:'50% 100%'},{opacity:1,scaleY:1,duration:.75,delay:index*.1,ease:'back.out(1.3)',clearProps:'opacity,transform'})
 }
 $('.unit').textContent=(mode?'Sau phí':'Trước phí')+' · Mốc '+money(base)+' đ'
}
function documents(){
 const b=model.banks[0]
 return '<div class="decks">'+[['Hợp đồng',model.id+' · '+safe(model.name),due(),'#66ffe5','#006753','docs'],['Hóa đơn','INV-'+model.id,money(model.qty)+' USD','#a5d4ff','#175bb0','docs'],['Báo giá',b?.name||'Chưa có giá',b?compact(b.net)+' đ':'—','#dbbaff','#6748bc','bank']].map(([name,id,val,bg,c,ico],i)=>`<div class="sheet" style="--edge:${bg};--tint:${c}">${icon(ico)}<h3>${name}</h3><label>${id}</label><em></em><em></em><em></em><em></em><b>${val}</b><div class="stamp">${icon('check',24)}</div></div>`).join('')+'</div>'
}
function fan(intro){
 for(const [i,el] of [...document.querySelectorAll('.sheet')].entries()){
 let old=el.style.transform,rank=mode?(i-mode+4)%3:i
 const final=!mode?`translate3d(${i*24-21}px,${i*-8+8}px,${-40*i}px) rotateY(-21deg) rotateX(7deg) rotateZ(${-7+i*7}deg)`:rank===0?'translate3d(0,5px,62px) rotateY(-7deg) rotateX(5deg)':`translate3d(${rank===1?164:-164}px,-12px,-64px) rotateY(${rank===1?-23:23}deg) rotateZ(${rank===1?10:-10}deg) scale(.79)`
 el.style.transform=final
 animate(el,intro?[{opacity:0,transform:'translate3d(150px,-138px,-240px) rotateY(-82deg)'},{opacity:1,transform:final}]:[{transform:old},{transform:`translate3d(${rank===1?180:rank===2?-180:0}px,${rank===0?-42:10}px,${rank===0?71:-92}px) rotateY(${rank===0?0:rank===1?-29:29}deg) scale(.8)`},{transform:final}],intro?900:720,'cubic-bezier(.27,.78,.24,1)',intro?i*100:0)
 }
}
function turn(first){
 const [,lon,latitude]=destination(),target=(106.7+lon)*.5-5
 flight={start:performance.now(),duration:reduced?1:first?1450:2040,from:first?target-94:ang,to:first?target:target+360*(Math.floor((ang-target+180)/360)+1),lat:first?-18:lat,end:(10.8+latitude)*.5-3}
}
function interact(){
 pending=true
 if((current===1||current===2)&&!model.banks.length)return
 tone(current,true)
 if(current===0){turn(false);return}
 mode=(mode+1)%(current===3?4:2)
 if(current===1)engine?.gpu?engine.flip(mode):flip(false)
 if(current===4)engine?.separate(mode)
 if(current===2)bars(false)
 if(current===3)fan(false)
 swapText();animate($('.detail'),[{opacity:.1,transform:'translateY(8px)'},{opacity:1,transform:'none'}],460)
}
function scene(i,first=false){
 pending=true
 if(!first&&current===i){interact();return}
 current=i;mode=0;spin=0;flight=null;drag=null;shipYaw=0
 const [,lon,latitude]=destination()
 to=sample(lon,latitude)
 routes[0]=[to,.23]
 pathData[0]=Array.from({length:91},(_,j)=>bridge(start,to,.23,j/90))
 engine?.enter(i)
 if(!first)tone(i,false);px=0;py=0
 tiles.forEach((el,n)=>{el.classList.toggle('chosen',n===i);el.setAttribute('aria-pressed',n===i)})
 const t=themes[i];root.style.setProperty('--accent',t[0]);root.style.setProperty('--rgb',t[1])
 stage.className=i===4?'ship':i?'object':'globe';earth.hidden=!!i;swapText()
 if(!first)animate(info,[{opacity:0,transform:'translateY(16px) rotateX(-14deg)'},{opacity:1,transform:'none'}],510)
 world.innerHTML=i!==4&&i&&!(i===1&&engine?.gpu)?`<div class="rig"><div class="ground"></div><div class="tilt"><div class="scene"></div></div></div>`:''
 if(i===0){turn(true);globeFrame(performance.now());animate(earth,[{opacity:.05,transform:'scale(.75)'},{opacity:1,transform:'none'}],850)}
 if(i===1&&!engine?.gpu){$('.scene').innerHTML=coin();flip(true)}
 if(i===2){$('.scene').innerHTML='<div class="bars">'+model.banks.map((bank,j)=>`<div class="column" id="bank${j}"><span></span><div class="pillar"><b>${code(bank)}</b></div></div>`).join('')+'</div><div class="unit"></div>';bars(true)}
 if(i===3){$('.scene').innerHTML=documents();fan(true)}
 if(i===4&&!engine){world.innerHTML='<img src="../haven.webp" alt="Minh họa tàu hàng" style="width:100%;border-radius:18px">'}
 if(!reduced){gsap.fromTo(stage,{opacity:.25,scale:.82,rotateZ:-4},{opacity:1,scale:1,rotateZ:0,duration:.68,ease:'power3.out',clearProps:'opacity,transform'})}
}
function tone(i,alt){
 if(!sound||!audio)return
 const frequencies=[330,440,392,523.25,293.66]
 for(let n=0;n<3;n++){let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime+n*.07
 o.type='sine';o.frequency.value=frequencies[i]*[1,1.5,2][alt?2-n:n];g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.047,a+.014);g.gain.exponentialRampToValueAtTime(.0001,a+.53)
 o.connect(g);g.connect(audio.destination);o.start(a);o.stop(a+.56)}
}
function tools(){
 $('#auto').innerHTML=icon(auto?'pause':'play',16)+(auto?'Tạm dừng':'Tự động');$('#auto').setAttribute('aria-pressed',auto)
 $('#sound').innerHTML=icon(sound?'sound':'mute');$('#sound').setAttribute('aria-pressed',sound);$('#sound').setAttribute('aria-label',sound?'Tắt âm thanh':'Bật âm thanh')
 $('#fullscreen').innerHTML=icon('full')
}
function stopTour(){if(!auto)return;clearInterval(tour);clearTimeout(sceneTimer);auto=false;tools()}
function startTour(){
 auto=true;tools()
 function active(){sceneTimer=setTimeout(interact,2550)}
 active();tour=setInterval(()=>{scene((current+1)%5);active()},6600)
}
$('#auto').onclick=()=>auto?stopTour():startTour()
$('#sound').onclick=()=>{audio=audio||new AudioContext();audio.resume();sound=!sound;tools();tone(current,true)}
if(!document.fullscreenEnabled)$('#fullscreen').style.display='none'
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{$('#fullscreen').style.display='none'}}
tiles.forEach((el,i)=>el.onclick=()=>{stopTour();scene(i);animate(el,[{transform:'rotateX(-11deg) translateY(5px)'},{transform:'rotateX(6deg) translateY(-3px)'},{transform:'none'}],450)})
let px=0,py=0,sx=0,sy=0
stage.onpointerdown=e=>{stopTour();drag={x:e.clientX,y:e.clientY,a:ang,b:lat,yaw:shipYaw,move:false};flight=null;stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{
 const box=stage.getBoundingClientRect();px=(e.clientX-box.left)/box.width-.5;py=(e.clientY-box.top)/box.height-.5
 if(drag){let x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.hypot(x,y)>6)drag.move=true
 if(current===4)shipYaw=drag.yaw+x/R*1.1;
 if(current===0){ang=drag.a-x/R*63;lat=clamp(drag.b+y/R*56,-80,80)}}
}
stage.onpointerleave=()=>{px=py=0}
stage.onpointerup=()=>{if(drag&&(!drag.move||![0,4].includes(current)))interact();drag=null}
stage.onpointercancel=()=>drag=null
window.addEventListener('pointerdown',e=>burst(e.clientX,e.clientY))
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 if(e.key==='Escape'){e.preventDefault();exitShow();return}
 if(e.target===select)return
 if(/^[1-5]$/.test(e.key)){stopTour();scene(Number(e.key)-1)}
 if(e.target===stage&&['Enter',' '].includes(e.key)){e.preventDefault();stopTour();interact()}
})
function loop(t){
 if(t-last>=1000/52){
 last=t
 sx+=(px-sx)*.1;sy+=(py-sy)*.1
 if(current===0&&(flight||drag||!reduced||pending))globeFrame(t)
 if(current!==0&&(!reduced||pending||drag)){
 const tilt=$('.tilt')
 if(tilt&&!reduced)tilt.style.transform='translateY('+sin(t*.0018)*5+'px) rotateY('+sx*20+'deg) rotateX('+-sy*16+'deg)'
 }
 if((current===1||current===4)&&(!reduced||pending||drag))engine?.renderObject(current,reduced?0:t,reduced?0:sx,reduced?0:sy,shipYaw)
 pending=false
 }
 if(particles.length)paintFX(t)
 requestAnimationFrame(loop)
}
addEventListener('resize',()=>{resize();engine?.resize();pending=true})
resize();tools()
import('./engine.js').then(module=>{engine=module.createStage()}).catch(e=>console.warn('Chế độ đồ họa đơn giản',e)).finally(()=>{
 scene(pack.scene,true);requestAnimationFrame(loop)
})
