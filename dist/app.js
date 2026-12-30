const $=s=>document.querySelector(s),page=$('#page'),dlg=$('#dialog')
const svgs={
 orbit:'<path d="M4 7a9 9 0 1 1-1 7M4 2v5h5"/><path d="m8 10 4-2 4 2v5l-4 2-4-2zM8 10l4 2 4-2m-4 2v5"/>',
 film:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5-3.5z" fill="currentColor"/>',
 sheet:'<path d="M5 3h9l5 5v13H5zM14 3v5h5M9 12h6m-6 4h4"/>',
 world:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.5" ry="9"/><path d="M3 12h18"/>',

 cube:'<path d="m12 2 9 5.1v10L12 22l-9-4.9v-10zM3 7.1l9 5 9-5M12 12v10m-4.5-17.4 9 5"/>',
 play:'<path d="m6 4 13 8-13 8Z"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 ledger:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18m4-13h4m-4 4h4m-4 4h3"/>',
 bank:'<path d="m3 8 9-5 9 5v1H3zm2 4v6m5-6v6m4-6v6m5-6v6M2 21h20"/>',
 swap:'<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',
 flow:'<path d="M3 3v18h18M7 14l4-5 4 3 6-8M7 18v-1m5 1v-4m5 4v-2"/>',
 line:'<path d="M3 3v18h18M6 15l5-5 4 3 6-8"/>',
 demo:'<path d="M9 3h6m-5 0v6l-6 10q-.8 2 1.5 2h13q2.3 0 1.5-2L14 9V3M7.5 14h9"/>',
 bell:'<path d="M5 9a7 7 0 0 1 14 0c0 6 2 6 2 8H3c0-2 2-2 2-8m5 11q2 3 4 0"/>',
 down:'<path d="m6 9 6 6 6-6"/>',next:'<path d="m9 6 6 6-6 6"/>',back:'<path d="m15 6-6 6 6 6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2.3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',out:'<path d="M5 19 19 5H7m12 0v12"/>',in:'<path d="M19 5 5 19h12M5 19V7"/>',
 up:'<path d="m2 17 7-7 4 4 8-9m-7 0h7v7"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
 filter:'<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
 sort:'<path d="M8 20V4L4 8m12-4v16l4-4"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 ok:'<path d="m4 12 5 5L20 6"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 refresh:'<path d="M3 11a9 9 0 0 1 15-6l3 3m0-6v6h-6m6 5a9 9 0 0 1-15 6l-3-3m0 6v-6h6"/>',
 edit:'<path d="M4 16 17 3l4 4-13 13-5 1zm10-10 4 4"/>',
 alert:'<path d="M10 4 2 18q-1 3 2 3h16q3 0 2-3L14 4q-2-3-4 0ZM12 9v5m0 3v.1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>',
 calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 11h.2m3.8 0h.2m3.8 0h.2M8 15h.2m3.8 0h.2m3.8 0v3M8 18h.2m3.8 0h.2"/>',
 wallet:'<path d="M20 9V6H5a2 2 0 1 1 0-4h13M3 4v14a2 2 0 0 0 2 2h15v-4m1-6h-5a3 3 0 0 0 0 6h5z"/>'
}
const ic=(n,z=18)=>'<svg width="'+z+'" height="'+z+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+svgs[n]+'</svg>'
const esc=t=>String(t??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),fmt=n=>Number(n).toLocaleString('vi-VN'), date=t=>t.split('-').reverse().join('/'),dateStr=m=>m==='all'?'Tất cả các tháng':'Tháng '+Number(m.slice(5))+', '+m.slice(0,4)
const btn=(a,t,i='',cl='btn',more='')=>`<button class="${cl}" data-a="${a}" ${more}>${i?ic(i):''}${t}</button>`
const opt=(v,t,sel)=>`<option value="${esc(v)}" ${v==sel?'selected':''}>${esc(t)}</option>`
const sel=(name,options,cur,label,cl='')=>`<div class="select ${cl}"><select aria-label="${label}" name="${name}">${options.map(([v,t])=>opt(v,t,cur)).join('')}</select>${ic('down',15)}</div>`
function getState(){try{return JSON.parse(localStorage.getItem(KEY))||seed()}catch{return seed()}}
let state=getState(),view='book',focusId='NK-001',type='all',q='',status='all',order='date',rev=false,range='7',ratePair='USD/VND',limit=6,pno=1,timer,simBank='',simDelta=0
const ratePairs=[
 ['USD/VND','USD/VND · Đô la Mỹ'],
 ['EUR/VND','EUR/VND · Euro'],
 ['GBP/VND','GBP/VND · Bảng Anh'],
 ['AUD/VND','AUD/VND · Đô la Úc'],
 ['JPY/VND','JPY/VND · Yên Nhật'],
 ['CAD/VND','CAD/VND · Đô la Canada'],
 ['CHF/VND','CHF/VND · Franc Thụy Sĩ'],
 ['HKD/VND','HKD/VND · Đô la Hồng Kông'],
 ['EUR/USD','EUR/USD · Euro / USD'],
 ['GBP/USD','GBP/USD · Bảng / USD'],
 ['AUD/USD','AUD/USD · Đô la Úc / USD'],
 ['USD/JPY','USD/JPY · USD / Yên'],
 ['USD/CAD','USD/CAD · USD / CAD'],
 ['USD/CHF','USD/CHF · USD / CHF'],
 ['USD/HKD','USD/HKD · USD / HKD']
]
const splitPair=p=>(p||ratePair).split('/')
const rateDigits=(a,c)=>c==='VND'?(a==='JPY'?2:0):c==='JPY'?2:4
const fmtRate=(n,a,c)=>Number(n).toLocaleString('vi-VN',{minimumFractionDigits:rateDigits(a,c),maximumFractionDigits:rateDigits(a,c)})
const labels={book:['ledger','Sổ thanh toán'],rates:['bank','Tỷ giá'],matrix:['world','Tỷ giá chéo'],compare:['swap','Tư vấn'],cash:['line','Dòng tiền']}
const allMonth=()=>state.rows.filter(r=>state.month==='all'||r.date.startsWith(state.month)),openRows=()=>allMonth().filter(r=>!r.paid),find=id=>state.rows.find(x=>x.id===id)
function notify(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').classList.add('on');timer=setTimeout(()=>$('#toast').classList.remove('on'),3100)}
function save(t){try{localStorage.setItem(KEY,JSON.stringify(state));if(t)notify(t)}catch{notify('Thay đổi chỉ được lưu trong phiên này.')} }
function mask(icon,txt,cl=''){return `<span class="inline ${cl}">${ic(icon,16)}${txt}</span>`}
const logoShapes=[
'<g fill="currentColor">'+[0,72,144,216,288].map(n=>`<path transform="rotate(${n} 16 16)" d="M16 15Q7 8 14 2L16 5 18 2Q25 8 16 15"/>`).join('')+'</g>',
'<path d="M16 2 5 21h7v5h8v-5h7L16 2Z" fill="currentColor"/><path fill="#fff" d="M15 15 9 12l6 7v6h2V14l4-5-4 2V8h-2Z"/>',
'<g fill="currentColor"><path d="M3 9 14 3v8l-5 3v6l-6 3zm26 14-11 6v-8l5-3v-6l6-3z"/><path d="m3 26 26-20-9-3L17 6v6l-5 4v7l-5 1z"/></g>',
'<path d="M2 16Q10 5 17 12T30 12Q24 24 15 18T2 16M3 22Q8 17 15 21T28 20Q20 32 3 22M11 8Q18 1 26 10Q21 12 17 9Z" fill="currentColor"/>',
'<path d="M1 26 14 4h5l12 22h-7L16 12 8 26zm11 0 5-8 4 8Z" fill="currentColor"/>',
'<path d="M16 29V10M15 23Q4 22 4 14q10 0 11 9Zm2-5q11-3 11-12-10 1-11 12ZM15 13Q5 10 9 2q7 2 6 11ZM17 27q10-1 10-9-9 1-10 9Z" stroke="currentColor" fill="currentColor" stroke-width="2"/>',
'<path d="m2 24 11-18 5 9 4-6 9 15h-8l-5-9-6 9zm8-6 3-4 3 4" fill="currentColor"/>',
'<path fill="currentColor" d="M13 2h6v10l9-5 3 5-9 5 9 5-3 5-9-5v9h-6v-9l-9 5-3-5 9-5-9-5 3-5 9 5z"/>']
function partner(r){return `<div class="partner"><span class="logo l${r.logo}"><svg viewBox="0 0 32 32">${logoShapes[r.logo]}</svg></span><div><strong>${esc(r.name)}</strong><small>${esc(r.id)}</small></div></div>`}
function typeMark(r){return mask(r.type,r.type==='out'?'Phải trả':'Phải thu','type '+r.type)}
function difference(r,b=best(r)){if(r.paid)return '<span class="chip neutral">Hoàn tất</span>';if(!b)return '<span class="chip neutral">Thiếu giá</span>';let label=r.type==='out'?(b.diff<0?'Vượt':'Dư'):(b.diff<0?'Thiếu':'Thêm');return `<span class="chip ${b.diff<0?'red':b.diff>0?'green':'neutral'}">${b.diff===0?'Đúng dự toán':label+' '+fmt(Math.abs(b.diff))}</span>`}
function bar(){
const alerts=warnings()
$('#bar').innerHTML=`<button class="brand" data-a="nav:book"><img src="icon.svg" alt="">FXSmart</button><nav>${Object.entries(labels).map(([k,[i,l]])=>btn('nav:'+k,l,i,'navlink '+(view===k?'active':''),view===k?'aria-current="page"':'')).join('')}</nav><div class="tools">${btn('demo','Dữ liệu mẫu','demo','demo')}${btn('tour',tourOn?'Dừng':'',tourOn?'pause':'film',tourOn?'demo running':'iconbtn tour','aria-label="'+(tourOn?'Dừng trình diễn':'Trình diễn tự động')+'" title="'+(tourOn?'Dừng trình diễn':'Trình diễn tự động')+'"')}${btn('alerts' ,alerts.length?'<b></b>':'','bell','iconbtn bell','aria-label="Thông báo"')}<div class="vr"></div>${btn('profile','<span class="avatar">MA</span>'+ic('down',15),'','profile','aria-label="Tài khoản mẫu"')}</div>`
}
function monthPicker(){
 let months=[...new Set([DEFAULT_MONTH,...state.rows.map(r=>r.date.slice(0,7))])].sort()
 return `<div class="datePick">${ic('calendar',17)}${sel('month',[...months.map(m=>[m,dateStr(m)]),['all',dateStr('all')]],state.month,'Chọn tháng')}</div>`
}
function head(actions,period=false){return `<div class="pagehead"><div class="heading"><h1>${view==='rates'?'Tỷ giá ngân hàng':labels[view][1]}</h1>${period?monthPicker():''}</div><div class="actions">${actions}</div></div>`}
function render(){
 if($('#orbits'))import('./orbit.js').then(m=>m.clearOrbit()).catch(()=>{})
 Cinema.leave(view)
 Studio.clean();bar();document.title='FXSmart · '+labels[view][1]
 if(view==='matrix')matrix();if(view==='book')book();if(view==='rates')rates();if(view==='cash')cash();if(view==='compare')compare()
 Studio.enter(view)
 Cinema.arrive(view)
}
function book(){

 page.innerHTML=head(btn('export','Xuất CSV','download','btn','aria-label="Xuất CSV"')+btn('add','Thêm hợp đồng','plus','btn primary'),true)+`
 <div class="summary"><section class="ocean" aria-label="Hợp đồng trên tàu">
 <div class="harbor" id="harbor"><img id="baseBoat" src="assets/deck27.webp" alt=""><canvas id="panorama" aria-hidden="true"></canvas><canvas class="stage3" id="model" aria-hidden="true"></canvas><div class="skyline"></div><canvas id="crates" aria-hidden="true"></canvas></div><canvas id="routeMap" aria-hidden="true"></canvas>
 <button type="button" id="orbit" aria-label="Đổi góc nhìn tàu hàng" title="Kéo ngang để xoay tàu"></button>
 <div class="manifest" id="manifest"></div>
 <div class="pinLayer"><div id="callout" hidden></div><button id="cargoTag" hidden></button></div>
 <div class="heroControls">${btn("lift","","cube","cam lift",'title="Tách kiện hàng · Mô phỏng USD tăng 100 đ" aria-label="Tách kiện hàng" aria-pressed="false"')}${btn("angle","Đổi góc nhìn","orbit","cam",'title="Đổi góc nhìn"')}${btn("pause","",Studio.paused?"play":"pause","motionSwitch",'aria-label="'+(Studio.paused?'Phát':'Tạm dừng')+' hiệu ứng"')}</div>
 <div class="figures" aria-live="polite"></div></section>
 </div>
 ${briefFX()}<section class="card ledger"><div class="toolbar"><div class="tabs" id="tabs"></div><div class="actions"><label class="search">${ic('search')}<input type="search" id="query" placeholder="${window.innerWidth<530?'Tìm trong sổ...':'Tìm đối tác, hợp đồng...'}" value="${esc(q)}" aria-label="Tìm đối tác, hợp đồng"></label>${btn('filter','Bộ lọc'+(status!=='all'?' (1)':''),'filter','btn filter '+(status!=='all'?'blue':''))}</div></div><div id="grid"></div></section>`
 grid()
 bookTotals(false)
}
function bookTotals(lifted){
 const rows=openRows(),panel=$('.figures')
 const mixed=rows.some(r=>unit(r)!=='USD')
 const total=t=>rows.filter(r=>r.type===t).reduce((a,r)=>a+(lifted?(unit(r)==='USD'?(r.qty-r.locked)*100:0):mixed?r.budget:r.qty),0)
 panel.classList.toggle('riskMode',lifted)
 panel.innerHTML=(lifted?'<div class="riskTitle">Nếu USD tăng 100 đ</div>':'')+['out','in'].map(t=>{
 const title=lifted?(t==='out'?'Dự chi tăng':'Dự thu tăng'):(t==='out'?'Tổng phải trả':'Tổng phải thu')
 return `<div class="kpi"><div class="klabel"><span>${ic(t,15)}</span>${title}</div><div class="amount">${fmt(total(t))} <em>${lifted?'VND':mixed?'VND dự toán':'USD'}</em></div></div>`}).join('')
 document.querySelectorAll('.amount').forEach(el=>{const n=el.textContent.trim().length; if(n>12)el.style.fontSize='clamp(16px,'+Math.min(2.65,34/n)+'vw,36px)'})
}
function flagSvg(c){
 const f={
  USD:'<rect width="30" height="30" fill="#fff"/><path d="M0 2H30M0 6H30M0 10H30M0 14H30M0 18H30M0 22H30M0 26H30M0 30H30" stroke="#e0374d" stroke-width="2"/><path d="M0 0h16v16H0z" fill="#244795"/><path d="M3 4h12M1 7h14M1 10h14M1 13h14" stroke="white" stroke-dasharray="1 2" stroke-width="1.3"/>',
  VND:'<path fill="#e92332" d="M0 0H30V30H0z"/><path fill="#ffdf37" d="m15 6 2 6h7l-5.5 4 2.2 6.7-5.7-4.2-5.7 4.2L11.5 16 6 12h7z"/>',
  EUR:'<rect width="30" height="30" fill="#003399"/><circle cx="15" cy="15" r="8.5" fill="none" stroke="#ffcc00" stroke-width="2" stroke-dasharray="1.8 2.65"/>',
  GBP:'<rect width="30" height="30" fill="#012169"/><path d="M0 0l30 30M30 0L0 30" stroke="#fff" stroke-width="5"/><path d="M0 0l30 30M30 0L0 30" stroke="#c8102e" stroke-width="2.5"/><path d="M15 0v30M0 15h30" stroke="#fff" stroke-width="7"/><path d="M15 0v30M0 15h30" stroke="#c8102e" stroke-width="4"/>',
  AUD:'<rect width="30" height="30" fill="#00008b"/><path d="M0 0l15 15M15 0L0 15" stroke="#fff" stroke-width="2.5"/><path d="M7.5 0v15M0 7.5h15" stroke="#fff" stroke-width="3.5"/><path d="M7.5 0v15M0 7.5h15" stroke="#c8102e" stroke-width="2"/><circle cx="22" cy="21" r="2" fill="#fff"/><circle cx="24" cy="10" r="1.5" fill="#fff"/><circle cx="19" cy="14" r="1.3" fill="#fff"/><circle cx="7.5" cy="23" r="2.2" fill="#fff"/>',
  JPY:'<rect width="30" height="30" fill="#fff"/><circle cx="15" cy="15" r="8" fill="#bc002d"/>',
  CAD:'<rect width="30" height="30" fill="#ff0000"/><rect x="7" width="16" height="30" fill="#fff"/><path fill="#ff0000" d="M15 6l2 5 4-1-2 4 3 2-5 1 1 3h-2v4h-2v-4h-2l1-3-5-1 3-2-2-4 4 1z"/>',
  CHF:'<rect width="30" height="30" fill="#d52b1e"/><path d="M12 6h6v6h6v6h-6v6h-6v-6H6v-6h6z" fill="#fff"/>',
  HKD:'<rect width="30" height="30" fill="#de2910"/><path fill="#fff" d="M15 7c2 2 2 5 0 7-2-2-2-5 0-7zm7 5c-1 2.6-3.8 3.6-6.2 2.4 1.2-2.4 3.8-3.5 6.2-2.4zm-1.8 9.2c-2.6.2-4.8-1.5-5-4.1 2.6-.3 4.8 1.5 5 4.1zm-10.4 0c.2-2.6 2.4-4.4 5-4.1-.2 2.6-2.4 4.3-5 4.1zM8 12c2.4-1.1 5 0 6.2 2.4-2.4 1.2-5.2.2-6.2-2.4z"/>'
 }
 return `<svg viewBox="0 0 30 30">${f[c]||f.USD}</svg>`
}
function flags(a='USD',c='VND'){return `<span class="flags">${flagSvg(a)}${flagSvg(c)}</span>`}
function chart(){
 const [from,to]=splitPair(),target=$('#chart'),base=(range==='7'?hist7:history30).slice(),b=state.bank[1]
 const v=cross(from,to,b)[1],scale=v/base.at(-1),data=base.map(x=>x*scale)
 data[data.length-1]=v
 const pct=(v/data[0]-1)*100,pad=Math.max((Math.max(...data)-Math.min(...data))*0.12,v*0.0002),lo=Math.min(...data)-pad,hi=Math.max(...data)+pad,dayidx=range==='7'?[17,18,19,20,21,22,23]:[24,29,4,9,14,19,23]
 const pts=data.map((d,i)=>[i/(data.length-1)*490+5,(hi-d)/(hi-lo)*84+6])
 let line='M'+pts[0].join(' ')
 pts.slice(1).forEach(([x,y],i)=>{const [xx,yy]=pts[i];line+=` C${xx+(x-xx)*.4},${yy} ${x-(x-xx)*.4},${y} ${x},${y}`})
 let y=pts.at(-1)[1]
 target.innerHTML=`<div class="spread"><div class="pair">${flags(from,to)}${ratePair}<span class="refbank">BIDV · Bán</span></div><div class="actions">${sel('ratePair',ratePairs,ratePair,'Cặp tỷ giá','period')}${sel('range',[[7,'7 ngày'],[30,'30 ngày']],range,'Khoảng thời gian','period')}</div></div>
 <div class="price"><b>${fmtRate(v,from,to)}</b><span class="move ${pct<0?'negative':''}">${ic('up',16)} ${pct>0?'+':''}${pct.toFixed(2).replace('.',',')}%</span></div>
 <div class="graph" aria-label="Giá bán BIDV mẫu ${ratePair}, kết thúc ngày 23/12/2026"><svg viewBox="0 0 505 100" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#367bff" stop-opacity=".25"/><stop offset="1" stop-color="#427aff" stop-opacity=".015"/></linearGradient></defs>
 <path d="M0 12H505M0 49H505M0 86H505" stroke="#244563" stroke-dasharray="4 4" fill="none"/>
 <path d="${line} L495,100H5Z" fill="url(#fill)"/><path d="${line}" stroke="#40c4ff" stroke-width="2.35" fill="none" vector-effect="non-scaling-stroke"/>
 <circle cx="495" cy="${y}" r="10" fill="#37bbff" opacity=".16"/><circle cx="495" cy="${y}" r="5.2" fill="#2460ff" stroke="white" stroke-width="1.7"/></svg><div id="hint" hidden></div></div>
 <div class="ticks">${dayidx.map(t=>'<span>'+String(t).padStart(2,'0')+'/'+(range==='30'&&t>23?'11':'12')+'</span>').join('')}</div>`
 const graph=$('.graph'),hint=$('#hint')
 graph.onpointermove=ev=>{let f=Math.max(0,Math.min(1,(ev.clientX-graph.getBoundingClientRect().left)/graph.offsetWidth)),i=Math.round(f*(data.length-1)),d=new Date(TODAY);d.setUTCDate(d.getUTCDate()-Math.round((data.length-1-i)*(Number(range)-1)/(data.length-1)));hint.style.left=Math.max(75,Math.min(graph.offsetWidth-75,graph.offsetWidth*f))+'px';hint.hidden=false;hint.textContent='BIDV · '+date(d.toISOString().slice(0,10)).slice(0,5)+' · '+fmtRate(data[i],from,to)}
 graph.onpointerleave=()=>hint.hidden=true
}
function filtered(){
 return allMonth().filter(r=>(type==='all'||type===r.type)&&[r.id,r.name,r.parent||'',r.invoice||'',unit(r)].some(val=>val.toLowerCase().includes(q.toLowerCase().trim()))&&(status==='all'||(status==='risk'&&!r.paid&&best(r)?.diff<0)||(status==='open'&&!r.paid)||(status==='paid'&&r.paid)||(status==='locked'&&r.locked>0)||(status==='soon'&&!r.paid&&r.date<='2026-12-26'))).sort((a,b)=>(order==='date'?a.date.localeCompare(b.date):a.qty-b.qty)*(rev?-1:1))
}
function empty(t,button=''){return '<div class="empty">'+ic('ledger',30)+'<strong>'+t+'</strong>'+button+'</div>'}
function grid(){
 $('#tabs').innerHTML=[['all','Tất cả'],['out','Phải trả'],['in','Phải thu']].map(([k,t])=>btn('tab:'+k,t+(type===k?'<span>'+allMonth().filter(r=>k==='all'||r.type===k).length+'</span>':''),'','tab '+(type===k?'active':''))).join('')
 const list=filtered(),ct=list.length,max=Math.ceil(ct/limit)||1;pno=Math.min(max,pno);let start=(pno-1)*limit
 const sort=(field,text)=>btn('sort:'+field,text+ic('sort',14),'','sort '+(order===field?'selected':''))
 $('#grid').innerHTML=ct?`<table class="book"><thead><tr><th>Đối tác / Hợp đồng</th><th>Loại</th><th>${sort('date','Hạn thanh toán')}</th><th class="num">${sort('qty','Ngoại tệ')}</th><th class="num">Dự kiến (VND)</th><th class="num">So với dự toán</th><th></th></tr></thead><tbody>
 ${list.slice(start,start+limit).map(r=>{let b=best(r);return `<tr class="shipmentRow" data-ref="${r.id}" data-a="pick:${r.id}" title="Chọn lô hàng ${r.id}"><td><button class="pickRow" data-a="pick:${r.id}" aria-pressed="false" aria-label="Chọn ${r.id} · ${esc(r.name)} · ${Cargo.count(r)} container">${partner(r)}</button></td><td>${typeMark(r)}</td><td>${date(r.date)}</td><td class="num heavy">${fmt(r.qty)} ${unit(r)}</td><td class="num">${b?fmt(Math.round(b.net)):'—'}<span class="mobile"> VND</span></td><td class="num">${difference(r,b)}</td><td>${btn('open:'+r.id,'','next','iconbtn','aria-label="Xem '+r.id+'"')}</td></tr>`}).join('')}
 </tbody></table><div class="foot"><span>Hiển thị ${start+1}–${Math.min(start+limit,ct)} trong ${ct} kỳ</span><div>${btn('pg:'+(pno-1),'','back','pagebtn','aria-label="Trang trước" '+(pno===1?'disabled':''))}${Array.from({length:max},(_,i)=>btn('pg:'+(i+1),i+1,'','pagebtn '+(pno===i+1?'active':''))).join('')}${btn('pg:'+(pno+1),'','next','pagebtn','aria-label="Trang sau" '+(pno===max?'disabled':''))}</div></div>`:empty('Không tìm thấy kỳ thanh toán',btn('clear','Xóa bộ lọc'))
 Cargo.highlight()
}
function modal(title,body,wide=false){
 dlg.className=wide?'wide':''
 dlg.innerHTML=`<div class="dhead"><h2 id="dtitle">${title}</h2>${btn('close','','close','iconbtn','aria-label="Đóng"')}</div><div class="dbody">${body}</div>`
 if(!dlg.open)dlg.showModal()
 if(!reducedMotion)gsap.fromTo(dlg,{opacity:0,y:25,rotateX:-12,scale:.97,transformPerspective:850},{opacity:1,y:0,scale:1,rotateX:0,duration:.36,ease:'power3.out',clearProps:'transform,opacity'})
 dlg.scrollTop=0
}
function warnings(){return state.rows.filter(r=>!r.paid).map(r=>{
 let b=best(r),reasons=[]
 if(r.date<='2026-12-26')reasons.push((r.date<TODAY?'Quá hạn từ ':'Đến hạn ')+date(r.date))
 if(!b)reasons.push('Thiếu báo giá hợp lệ')
 else if(b.diff<0)reasons.push((r.type==='out'?'Vượt dự toán ':'Thu thiếu ')+fmt(-b.diff)+' đ')
 return {r,reason:reasons.join(' · ')}
}).filter(w=>w.reason).sort((a,b)=>a.r.date.localeCompare(b.r.date))}
function notices(){
 let list=warnings()
 modal('Thông báo',list.length?list.map(({r,reason})=>btn('open:'+r.id,partner(r)+'<span>'+reason+'</span>'+ic('next'),'','notice')).join(''):empty('Chưa có thông báo'))
}
const field=(title,name,value='',kind='text',att='')=>`<label class="field"><span>${title}</span><input type="${kind}" name="${name}" value="${esc(value)}" ${att}></label>`
const num=(title,name,value,extra='required min="0" max="9999999999999"')=>field(title,name,value,'number',extra)
const choose=(title,name,options,cur)=>'<label class="field"><span>'+title+'</span>'+sel(name,options,cur,title)+'</label>'
const submit=(label,back='close')=>`<div class="submit">${btn(back,'Hủy','','btn','type="button"')}<button type="submit" class="btn primary">${label}</button></div>`
const note=(txt,cl='')=>`<div class="note ${cl}">${ic('info',18)}<div>${txt}</div></div>`
function formRow(id){
 let r=find(id)||{date:(state.month==='all'?DEFAULT_MONTH:state.month)+'-25',type:'out',locked:0}
 modal(id?'Chỉnh sửa '+r.id:'Thêm hợp đồng',`<form data-form="row" data-id="${id||''}"><div class="fields">
 ${field('Tên đối tác','name',r.name,'text','required maxlength="65" placeholder="Tên doanh nghiệp"')}
 ${choose('Loại thanh toán','type',[['out','Phải trả · Nhập khẩu'],['in','Phải thu · Xuất khẩu']],r.type)}
 ${field('Hạn thanh toán','date',r.date,'date','required min="2025-01-01" max="2030-12-31"')}
 ${num('Số container','containers',id?Cargo.count(r):3,'required min="1" max="12" step="1" aria-describedby="unitGuide"')}
 ${num('Giá trị kỳ ('+unit(r)+')','qty',r.qty,'required min=".01" step=".01" max="10000000000" placeholder="20000"')}
 ${num('Dự toán (VND)','budget',r.budget,'required min="1" max="9999999999999" placeholder="525000000"')}
 ${num('Đã chốt ('+unit(r)+')','locked',r.locked,'required min="0" step=".01"')}
 ${num('Tỷ giá đã chốt (VND/'+unit(r)+')','fixed',r.fixed||'','min="0.0001" step="any" max="100000" placeholder="Nếu đã chốt"')}
 ${id?field('Lý do chỉnh sửa','reason','','text','maxlength="120" placeholder="Điều chỉnh theo hợp đồng"'):''}
 </div><div id="unitGuide">${ic('cube',19)}<span>Mỗi hợp đồng hiển thị từ 1 đến 12 container trên tàu. Số container chỉ dùng để minh họa.</span></div><p class="error" role="alert"></p>${submit(id?'Lưu thay đổi':'Tạo hợp đồng',id?'open:'+id:'close')}</form>`)
}
function openRow(id){
 const r=find(id);if(!r)return
 if(focusId!==id) {simBank='';simDelta=0}; focusId=id;const b=best(r),out=r.type==='out'
 modal('Chi tiết thanh toán',`<div class="ticketLayout">${drawDossier(r,b)}<div class="specs"><div class="spread detail">${partner(r)}${typeMark(r)}</div>
 ${fxDetails(r)}<div class="facts">
 ${[['Hạn thanh toán',date(r.date)],['Giá trị · '+Cargo.count(r)+' container',fmt(r.qty)+' '+unit(r)],['Đã chốt tỷ giá',fmt(r.locked)+' '+unit(r)],['Chưa chốt',fmt(r.paid?0:r.qty-r.locked)+' '+unit(r)],['Dự toán',fmt(r.budget)+' đ'],[r.paid?'Giá trị hoàn tất':out?'Dự chi':'Dự thu',b?fmt(Math.round(b.net))+' đ':'Chưa có giá']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')}
 </div>
 <div class="spread dline"><b>So với dự toán</b>${difference(r,b)}</div>
 ${b?note((r.paid?'Đã hoàn tất với ':ranked(r).filter(x=>x.valid&&x.net===b.net).length>1?'Đồng hạng tốt nhất · ':ranked(r).filter(x=>x.valid).length>=2?'Đề xuất ':'Tạm tính theo ')+'<b>'+b.name+'</b> · '+moneyFX(b.rate,4)+' VND/'+unit(r)+' · Phí '+fmt(b.fee)+' đ'+(r.locked?'<br>Phần đã chốt tính theo giá '+fmt(r.fixed)+' VND/'+unit(r)+'.':'')):note('Cần thêm báo giá còn hiệu lực.')}
 ${r.log.length?'<details><summary>Lịch sử thay đổi</summary><p>Dự toán gốc '+fmt(r.original)+' đ</p>'+r.log.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>':''}

 <div class="submit detailbuttons">${btn('del:'+id,'','trash','iconbtn danger','aria-label="Xóa kỳ thanh toán"')}${r.paid?btn('reopen:'+id,'Mở lại kỳ','refresh'):btn('edit:'+id,'Sửa','edit')+(b?btn('paid:'+id,'Hoàn tất','ok'):'')+btn('go:'+id,'So sánh','swap','btn primary')}</div></div></div>`,true);Studio.paper(0,true)
}
function bankId(b){return '<span class="bankname"><span style="background:'+b.color+'">'+(b.code==='BID'?'BIDV':b.code)+'</span>'+b.name+'</span>'}
function validity(b,fee=true){
 if(b.status!=='valid')return '<span class="chip neutral">'+(b.status==='expired'?'Hết hạn':'Chưa rõ hạn')+'</span>'
 if(fee&&b.fee===null)return '<span class="chip neutral">Thiếu phí</span>'
 return '<span class="chip green">Còn hạn</span>'
}
function rates(){
 const [from,to]=splitPair(),isUsdVnd=ratePair==='USD/VND',d=rateDigits(from,to)
 const quick=['USD/VND','EUR/VND','GBP/VND','AUD/VND','JPY/VND','EUR/USD','GBP/USD','USD/JPY']
 page.innerHTML=head(btn('feed','Quét tỷ giá','refresh','btn primary'))+`
 <div class="twocol ratesTop"><section class="card chart" id="chart"></section><section class="card quoteInfo">${coinBlock()}</section></div>
 <section class="card panel"><div class="spread"><h2>Tỷ giá chuyển khoản</h2><span class="sub">${ratePair}</span></div>
 <div class="tabs" style="margin:12px 0 14px;flex-wrap:wrap">${quick.map(p=>btn('ratePair:'+p,p,'','tab '+(ratePair===p?'active':''))).join('')}</div>
 <div class="scroll"><table class="data bankgrid"><thead><tr><th>Ngân hàng</th><th class="num">Mua vào</th><th class="num">Bán ra</th><th class="num">Chênh lệch</th><th class="num">Biến động giá bán</th></tr></thead>
 <tbody>${state.bank.map(b=>{
  const [buy,sell]=cross(from,to,b)
  const buyR=Number(buy.toFixed(d)),sellR=Number(sell.toFixed(d)),spreadR=sellR-buyR
  const prevBank={...b,sell:b.last??b.sell-10,buy:(b.last??b.sell-10)-(b.sell-b.buy)}
  const prevSellR=Number(cross(from,to,prevBank)[1].toFixed(d)),delta=sellR-prevSellR
  const dStr=delta===0?'0':(delta>0?'+':'−')+fmtRate(Math.abs(delta),from,to)+(to==='VND'?' đ':'')
  return `<tr><td>${bankId(b)}</td><td class="num">${fmtRate(buyR,from,to)}</td><td class="num heavy">${fmtRate(sellR,from,to)}</td><td class="num">${fmtRate(spreadR,from,to)}</td><td class="num ${delta<0?'neg':'pos'}">${dStr}</td></tr>`
 }).join('')}</tbody></table></div>
 ${note(isUsdVnd?'Doanh nghiệp nhập khẩu mua USD theo giá bán của ngân hàng. Doanh nghiệp xuất khẩu bán USD theo giá mua chuyển khoản. Phí và báo giá riêng được tính trong mục Tư vấn.':'Tỷ giá '+ratePair+' tham khảo thị trường quốc tế (30/12/2026) tính chéo cùng USD/VND của từng ngân hàng (chưa tính phí). Mở mục Quét tỷ giá để lấy bảng XML Vietcombank mới nhất hoặc xem toàn bộ ma trận 9×9.')}</section>`
 chart()
}
function sampleTime(){return '09:'+String(15+state.scan%40).padStart(2,'0')}
function scan(){

 state.scan++
 let shifts=[[0,0,0,0],[20,15,-10,5],[-15,40,15,-5],[30,-20,20,10]][state.scan%4]
 state.bank=baseBanks.map((b,i)=>({...b,last:state.bank[i].sell,sell:b.sell+shifts[i],buy:b.buy+shifts[i]}))
 save('Đã cập nhật 4 ngân hàng mẫu · '+sampleTime());render();Studio.flip(true)
 if(!reducedMotion){
 gsap.from('.graph>svg',{clipPath:'inset(0 100% 0 0)',duration:.85,ease:'power2.inOut'})
 gsap.from('.bankgrid tbody tr',{duration:.55,rotateX:65,transformPerspective:580,stagger:.08,opacity:.2,clearProps:'transform,opacity'})
 gsap.from('[data-a="scan"] svg',{duration:.92,rotation:-360})}
}
function quoteForm(code){
 const r=find(focusId),b=ranked(r).find(b=>b.code===code),out=r.type==='out'
 modal('Báo giá riêng',`<form data-form="quote" data-code="${b.code}"><div class="spread">${bankId(b)}<strong>${r.id}</strong></div><p class="sub">Chỉ áp dụng cho kỳ này. Báo giá riêng giữ nguyên khi quét lại bảng tỷ giá mẫu.</p>
 ${num((out?'Giá bán':'Giá mua')+' (VND/'+unit(r)+')','rate',r.external&&!r.quotes[code]?'':b.rate,'min="0.0001" step="any" max="1000000" required')}
 ${num('Tổng phí bên doanh nghiệp chịu (VND)','fee',r.external&&!r.quotes[code]?'':b.fee??'','min="0" max="9999999999999" placeholder="Để trống nếu chưa biết"')}
 ${choose('Hiệu lực tại thời điểm đối chiếu','status',[['valid','Còn hạn'],['expired','Hết hạn'],['unknown','Chưa rõ hạn']],b.status)}
 <p class="error" role="alert"></p><div class="submit">${btn('undoquote:'+code,'Bỏ giá riêng','','btn','type="button"')}<button class="btn primary">Lưu báo giá</button></div></form>`)
}
function compare(){
 let options=state.rows.filter(r=>!r.paid)
 if(!options.length){page.innerHTML=head('')+empty('Chưa có kỳ đang mở',btn('add','Thêm hợp đồng','plus','btn primary'));return}
 let r=options.find(r=>r.id===focusId)||options[0];focusId=r.id
 let list=ranked(r),valid=list.filter(b=>b.valid),b=valid[0],next=valid[1],out=r.type==='out'
 let why=''
 if(next){
 let diff=Math.abs(b.net-next.net),ratecost=(b.rate-next.rate)*(r.qty-r.locked)*(out?1:-1),feediff=next.fee-b.fee
 why=`<h3>${diff?(out?'Tiết kiệm ':'Thu thêm ')+fmt(diff)+' đ so với '+next.name:'Hai phương án có cùng kết quả'}</h3>${ratecost>0?'Chênh lệch tỷ giá làm '+(out?'tăng chi phí':'giảm số thu')+' '+fmt(ratecost)+' đ, nhưng phí của '+b.name+' thấp hơn '+fmt(feediff)+' đ.':ratecost<0?'Tỷ giá của '+b.name+' có lợi hơn '+fmt(-ratecost)+' đ. '+(feediff===0?'Hai bên cùng mức phí.':'Phí '+(feediff<0?'cao':'thấp')+' hơn '+fmt(Math.abs(feediff))+' đ.'):'Chênh lệch đến từ phí ngân hàng.'}`
 }
 page.innerHTML=head(btn('open:'+r.id,'Chi tiết kỳ','ledger'))+
 `<section class="card panel chooseRow"><div>${sel('periodId',options.map(r=>[r.id,r.id+' · '+r.name]),r.id,'Chọn kỳ thanh toán','periodId')}${typeMark(r)}</div>
 <div class="miniFacts">${[['Đến hạn',date(r.date)],['Chưa chốt',fmt(r.qty-r.locked)+' '+unit(r)],['Dự toán',fmt(r.budget)+' đ']].map(([l,a])=>'<div><small>'+l+'</small><b>'+a+'</b></div>').join('')}</div></section>
 ${bankViz(r,valid)}
 <section class="card panel"><div class="spread"><h2>${out?'Tổng chi sau phí':'Thực thu sau phí'}</h2><span class="sub">Đơn vị VND</span></div>
 <div class="scroll"><table class="data quotes ${out?'imports':'exports'}"><thead><tr><th>Ngân hàng</th><th class="num">${out?'Giá bán':'Giá mua'}</th><th class="num">Tổng phí</th><th class="num">${out?'Tổng chi':'Thực thu'}</th><th>Trạng thái</th><th></th></tr></thead><tbody>${list.map(x=>`<tr class="${x.valid&&next&&x.net===b.net?'winner':''}" data-a="quote:${x.code}"><td>${bankId(x)}${r.quotes[x.code]?'<small>Giá riêng '+esc(r.quotes[x.code].source||'')+'</small>':r.external?'<small>Mẫu · loại khỏi xếp hạng</small>':''}</td><td class="num">${moneyFX(x.rate,4)}</td><td class="num">${x.fee===null?'—':fmt(x.fee)}</td><td class="num heavy">${x.valid?fmt(x.net):'—'}</td><td>${x.valid&&next&&x.net===b.net?'<span class="chip pick">'+(next.net===b.net?'Đồng hạng':'Đề xuất')+'</span>':validity(x)}</td><td>${btn('quote:'+x.code,'','edit','iconbtn','aria-label="Sửa báo giá '+x.name+'"')}</td></tr>`).join('')}</tbody></table></div>
 <div class="sub slim">${r.external?'Chỉ xét giá riêng đã xác nhận, không xếp hạng giá mẫu':unit(r)==='USD'?'Giá mẫu':'Giá chéo mẫu qua USD'} · ${out?'Nhập khẩu dùng giá bán':'Xuất khẩu dùng giá mua chuyển khoản'} VND/${unit(r)}. Chọn một dòng để sửa giá, phí hoặc hiệu lực.</div></section>
 <div class="twocol"><section class="card panel advice"><h2>${mask('info','Giải thích đề xuất')}</h2>${next?'<div class="reason">'+why+'</div>':note('Cần ít nhất hai báo giá còn hạn và đủ phí để đưa ra đề xuất.')}${b?calcText(r,b):''}</section>
 <section class="card panel" id="sim"></section></div>${scenariosFX(r,b)}`
 if(!valid.some(x=>x.code===simBank))simBank=b?.code
 simulation(r,valid);trialFX()
}
function calcText(r,b){return `<div class="formula"><b>${b.name}</b><p>${r.locked?fmt(r.locked)+' × '+fmt(r.fixed)+' + ':''}${fmt(r.qty-r.locked)} × ${moneyFX(b.rate,4)} ${r.type==='out'?'+':'−'} ${fmt(b.fee)} = <b>${fmt(Math.round(b.net))} đ</b></p>${difference(r,b)}</div>`}
function simulation(r,valid){
 const sim=$('#sim')
 sim.innerHTML='<h2>'+mask('calc','Mô phỏng tỷ giá')+'</h2>'
 if(!valid.length){sim.innerHTML+=empty('Cần báo giá hợp lệ');return}
 sim.innerHTML+=`<div class="spread">${sel('simBank',valid.map(x=>[x.code,x.name]),simBank,'Ngân hàng mô phỏng')}${btn('zero','Đặt lại','refresh','textbtn')}</div><div class="spread"><span class="sub">Biến động (VND/${unit(r)})</span><b id="delta"></b></div>
 <input type="range" id="shift" min="${unit(r)==='JPY'?-100:-500}" max="${unit(r)==='JPY'?100:500}" step="${unit(r)==='JPY'?1:5}" value="${simDelta}" aria-label="Biến động tỷ giá">
 <div class="spread presets">${[-100,-50,50,100].map(n=>btn('shift:'+n,(n>0?'+':'')+n,'','pagebtn')).join('')}</div><div id="simTotal"></div>`
 simResult()
}
function simResult(){
 let r=find(focusId),b=bankCalc(r,ranked(r).find(x=>x.code===simBank),simDelta)
 if(b.rate<=0&&simDelta!==0){simDelta=0;return simResult()}
 $('#delta').textContent=(simDelta>0?'+':'')+fmt(simDelta);$('#shift').value=simDelta
 $('#simTotal').innerHTML=`<small>Giá giả định ${moneyFX(b.rate,4)} VND/${unit(r)}</small><div class="spread"><strong>${fmt(Math.round(b.net))} đ</strong>${difference(r,b)}</div>${r.qty>r.locked?'<small class="threshold">Giá '+(r.type==='out'?'tối đa để không vượt dự toán ':'tối thiểu để đạt dự toán ')+fmt(Math.max(0,(r.type==='out'?Math.floor:Math.ceil)((r.budget-r.fixed*r.locked+(r.type==='out'?-1:1)*b.fee)/(r.qty-r.locked))))+' VND/'+unit(r)+'</small>':'<small>Toàn bộ ngoại tệ đã chốt giá.</small>'}`
}
function cash(){
 let rows=cashList(state.rows.filter(r=>unit(r)===wallet),fxBalance()),issue=rows.find(x=>x.balance<0)
 page.innerHTML=head(fxWallet()+btn('balance','Sửa số dư','edit'))+`<div class="twocol cashTop"><div class="stats"><section class="card panel"><div class="sub">Số dư ${wallet} ban đầu</div><h2 class="big">${fmt(fxBalance())} ${wallet}</h2><span class="sub">Dùng cho các kỳ đang mở, mọi tháng</span></section>
 <section class="card panel"><div class="sub">${issue?'Lần thiếu '+wallet+' đầu tiên':'Số dư '+wallet+' cuối kỳ'}</div><h2 class="big ${issue?'neg':'pos'}">${issue?fmt(-issue.balance):fmt(rows.at(-1)?.balance??fxBalance())} ${wallet}</h2><span class="sub">${issue?date(issue.date)+' · '+esc(issue.name):'Đủ số dư theo lịch mẫu'}</span></section></div>${globeBlock(rows)}</div>
 ${netFX(rows)}<section class="card panel"><h2>Lịch thu và trả ${wallet}</h2><p class="sub">Giả định giữ lại ${wallet} thu về, chưa mua bù phần thiếu. Phần đã chốt tỷ giá được xử lý riêng. Nếu trùng ngày, khoản trả được tính trước khoản thu.</p>
 ${rows.length?`<div class="scroll"><table class="data cashgrid"><thead><tr><th>Ngày</th><th>Đối tác / Hợp đồng</th><th class="num">Biến động (${wallet})</th><th class="num">Số dư (${wallet})</th><th></th></tr></thead><tbody>${rows.map(r=>`<tr data-a="open:${r.id}"><td>${date(r.date)}</td><td>${partner(r)}</td><td class="num ${r.change<0?'neg':'pos'}">${r.change>0?'+':''}${fmt(r.change)}</td><td class="num heavy ${r.balance<0?'neg':''}">${fmt(r.balance)}</td><td>${btn('open:'+r.id,'','next','iconbtn','aria-label="Chi tiết '+r.id+'"')}</td></tr>`).join('')}</tbody></table></div>`:empty('Không có kỳ đang mở')}</section>`
}
function resetFilter(){q='';status=type='all';order='date';rev=false;pno=1}
function csv(){
 let rows=filtered();if(!rows.length){notify('Không có dữ liệu để xuất');return}
 let grid=[['Mã kỳ','Đối tác','Số container','Loại','Hạn','Mã hợp đồng','Phương thức','Tiền tệ','Giá trị','Đã chốt','Dự toán VND','Dự kiến VND','Ngân hàng','Trạng thái'],...rows.map(r=>[r.id,r.name,Cargo.count(r),r.type==='out'?'Phải trả':'Phải thu',date(r.date),r.parent||r.id,r.method||'',unit(r),r.qty,r.locked,r.budget,best(r)?.net??'',best(r)?.name??'',r.paid?'Hoàn tất':'Đang mở'])]
 let data=grid.map(row=>row.map(a=>'"'+String(a).replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+data],{type:'text/csv;charset=utf-8;'}));a.download='FXSmart-mau-'+state.month+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function confirmAction(title,t,a,label,back='close'){
 modal(title,'<p>'+t+'</p><div class="submit">'+btn(back,'Hủy')+btn(a,label,'','btn primary')+'</div>')
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 e.preventDefault();const [a,x]=el.dataset.a.split(':'),r=find(x)
 switch(a){
 case 'pick':Cargo.select(x);break
 case 'overview':Cargo.clear();break
 case 'deck':Cargo.step(+x);break
 case 'lift':Studio.lift();break
 case 'angle':Studio.angle();break
 case 'pause':Studio.toggle(el);break
 case 'tour':toggleTour();break
 case 'flip':Studio.flip();break
 case 'fees':Studio.bars();break
 case 'earth':Studio.nextCity();break
 case 'paper':Studio.paper(Number(x));break
 case 'nav':case 'go':dlg.close();if(a==='nav'&&x===view){window.scrollTo(0,0);break}view=a==='go'?'compare':x;if(a==='go')focusId=x;simDelta=0;simBank='';render();window.scrollTo(0,0);break
 case 'tab':type=x;pno=1;grid();if(!reducedMotion)gsap.from('.book tbody tr',{x:type==='out'?12:-12,opacity:.3,duration:.26,stagger:.025,clearProps:'opacity,transform'});break
 case 'pg':pno=Number(x);grid();break
 case 'sort':rev=order===x?!rev:false;order=x;pno=1;grid();break
 case 'filter':modal('Bộ lọc',`<form data-form="filter">${choose('Trạng thái','status',[['all','Tất cả'],['risk','Vượt dự toán hoặc thiếu doanh thu'],['soon','Đến hạn trong 3 ngày hoặc quá hạn'],['locked','Đã chốt tỷ giá một phần hoặc toàn bộ'],['open','Chưa hoàn tất'],['paid','Hoàn tất']],status)}${choose('Sắp xếp','sort',[['date','Hạn gần nhất'],['dateR','Hạn xa nhất'],['qtyR','Giá trị cao nhất'],['qty','Giá trị thấp nhất']],order+(rev?'R':''))}<div class="submit">${btn('clear','Xóa bộ lọc','','btn','type="button"')}<button type="submit" class="btn primary">Áp dụng</button></div></form>`);break
 case 'clear':dlg.close();resetFilter();render();break
 case 'close':dlg.close();break
 case 'open':openRow(x);break
 case 'add':contractFX();break
 case 'ratePair':ratePair=x;render();break
 case 'reverseFX':pairFX(matrixTo,matrixFrom);break
 case 'pair':pairFX(x.slice(0,3),x.slice(3));break
 case 'edit':formRow(x);break
 case 'alerts':notices();break
 case 'demo':case 'profile':modal(a==='demo'?'Về dữ liệu mẫu':'Hồ sơ minh họa',`<div class="inline"><span class="avatar">MA</span><b>Minh Anh · Kế toán XNK</b></div><p>Phiên mô phỏng ngày 23/12/2026. Các hợp đồng, tỷ giá, phí và hiệu lực là ví dụ minh họa. Không kết nối ngân hàng hoặc chuyển tiền thật.</p>${note('Thay đổi được lưu trên trình duyệt này. Chỉ dùng dữ liệu giả lập.')}<div class="submit">${btn('reset','Khôi phục dữ liệu mẫu','refresh')}</div>`);break
 case 'reset':confirmAction('Khôi phục dữ liệu mẫu?','Các kỳ bạn đã thêm và thay đổi trên trình duyệt này sẽ bị xóa.','resetOk','Khôi phục');break
 case 'resetOk':state=seed();view='book';focusId='NK-001';simDelta=0;simBank='';range='7';resetFilter();dlg.close();save('Đã khôi phục dữ liệu mẫu');render();break
 case 'del':confirmAction('Xóa '+x+'?','Kỳ thanh toán của '+esc(r.name)+' sẽ bị xóa khỏi sổ.','delete:'+x,'Xóa kỳ','open:'+x);break
 case 'paid':confirmAction('Hoàn tất '+x+'?',`Ghi nhận ${fmt(best(r).net)} đ theo báo giá của ${best(r).name}. Kỳ này sẽ rời danh sách dòng tiền dự kiến. Đây chỉ là thao tác mô phỏng.`,'settle:'+x,'Xác nhận','open:'+x);break
 case 'settle':case 'reopen':case 'delete':
 if(a==='delete')state.rows=state.rows.filter(z=>z.id!==x)
 else{if(a==='settle')r.closed=best(r);else delete r.closed;r.paid=a==='settle';r.log.push(r.paid?'Đã hoàn tất':'Đã mở lại kỳ')}
 dlg.close();save('Đã cập nhật sổ thanh toán');render();break
 case 'feed':feedFX();break
 case 'downloadFX':ingestFX();break
 case 'useFX':applyFX(x);break
 case 'scan':dlg.close();scan();break
 case 'quote':quoteForm(x);break
 case 'undoquote':delete find(focusId).quotes[x];if(!Object.keys(find(focusId).quotes).length&&find(focusId).external){find(focusId).external=false;find(focusId).quotes=find(focusId).previousQuotes||{};delete find(focusId).previousQuotes}dlg.close();simDelta=0;save('Đã dùng lại giá mẫu');render();break
 case 'shift':case 'zero':simDelta=Number(x||0);simResult();break
 case 'balance':modal('Số dư đầu kỳ','<form data-form="balance">'+num('Số dư có thể sử dụng ('+wallet+')','balance',fxBalance(),'required min="0" step="0.01"')+submit('Lưu số dư')+'</form>');break
 case 'export':csv();break
 }
})
dlg.addEventListener('click',e=>{if(e.target===dlg){const rect=dlg.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dlg.close()}})
document.addEventListener('input',e=>{if(e.target.id==='query'){q=e.target.value;pno=1;grid()}if(e.target.id==='shift'){simDelta=+e.target.value;simResult()}})
document.addEventListener('change',e=>{
 let {name,value}=e.target
 if(name==='feedPeriod')feedTable()
 if(name==='month'){state.month=value;resetFilter();save();render()}
 if(name==='range'){range=value;chart()}
 if(name==='ratePair'){ratePair=value;render()}
 if(name==='periodId'){focusId=value;simBank='';simDelta=0;render()}
 if(name==='port')Studio.nextCity(value);if(name==='simBank'){simBank=value;simDelta=0;simResult()}
})
dlg.addEventListener('submit',e=>{
 e.preventDefault()
 const form=e.target,kind=form.dataset.form,f=Object.fromEntries(new FormData(form)),err=t=>dlg.querySelector('.error').textContent=t
 let msg=''
 if(kind==='contractFX')return createFX()
 if(kind==='row'){
 if(!f.name.trim())return err('Hãy điền tên đối tác.')
 if(!Number.isInteger(+f.containers)||+f.containers<1||+f.containers>12)return err('Số container phải là số nguyên từ 1 đến 12.')
 if(+f.locked>+f.qty)return err('Số ngoại tệ đã chốt không thể vượt giá trị kỳ.')
 if(+f.locked&&!+f.fixed)return err('Nhập tỷ giá đã chốt.')
 const old=find(form.dataset.id),id=old?.id||(f.type==='out'?'NK-':'XK-')+String(state.seq++).padStart(3,'0'),row={id,containers:+f.containers,name:f.name.trim(),type:f.type,date:f.date,qty:+f.qty,budget:+f.budget,locked:+f.locked,fixed:+f.locked?+f.fixed:0}
 const before=old?Cargo.count(old):0
 if(old){
 const changed=['date','qty','type','locked'].some(k=>row[k]!==old[k])
 if(old.parent&&old.qty!==row.qty)old.part=old.part.split(' · ')[0]+' · Đã sửa số tiền'
 if(changed){old.quotes={};old.external=false;delete old.previousQuotes}
 old.log.unshift(new Date().toLocaleString('vi-VN')+' · '+(f.reason.trim()||'Cập nhật kỳ')+' · Dự toán trước sửa '+fmt(old.budget)+' đ'+(changed?' · Đặt lại báo giá theo kỳ mới':''))
 Object.assign(old,row)
 }else state.rows.unshift({...row,logo:(state.seq-1)%8,original:row.budget,paid:false,quotes:{},log:[]})
 Cargo.prepare(id,before);simBank='';simDelta=0;state.month=row.date.slice(0,7);focusId=id;resetFilter();view='book';pno=Math.floor(filtered().findIndex(r=>r.id===id)/limit)+1;msg=(old?'Đã cập nhật ':'Đã tạo ')+id+' · '+row.containers+' container';window.scrollTo(0,0)
 }
 if(kind==='quote'){
 const r=find(focusId),code=form.dataset.code,fee=f.fee===''?null:+f.fee
 const quote={[r.type==='out'?'sell':'buy']:+f.rate,[r.type]:fee,status:f.status}
 if(form.dataset.source){
 if(!r.external){r.previousQuotes=r.quotes;r.quotes={}}
 r.external=true;quote.source=form.dataset.source;view='compare'
 }
 r.quotes[code]=quote;r.log.unshift(new Date().toLocaleString('vi-VN')+' · '+code+' · Giá '+fmt(f.rate)+' · Phí '+(fee===null?'chưa biết':fmt(fee)+' đ'));simBank='';simDelta=0;msg='Đã cập nhật báo giá riêng'
 }
 if(kind==='balance'){if(wallet==='USD')state.balance=+f.balance;else (state.balances??={})[wallet]=+f.balance;msg='Đã cập nhật số dư'}
 if(kind==='filter'){status=f.status;order=f.sort.replace('R','');rev=f.sort.endsWith('R');pno=1}
 dlg.close();save(msg);render()
})
render()
