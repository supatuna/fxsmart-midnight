let wallet='USD',matrixFrom='AUD',matrixTo='JPY',amountFX=10000,matrixBank='BID'
const moneyFX=(n,d=6)=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:d})
const choicesFX=arr=>arr.map(c=>[c,c])
const bankFX=()=>state.bank.find(x=>x.code===matrixBank)
function matrix(){
 const b=bankFX()
 page.innerHTML=head(sel('matrixBank',state.bank.map(x=>[x.code,x.name]),matrixBank,'Ngân hàng cho chân VND'))+
 `<section class="card fxHero">
 <div class="fxGraph" role="img" aria-label="Đường quy đổi"><canvas id="orbits" aria-hidden="true"></canvas><div id="orbitLabels"></div></div>
 <div class="fxCalc"><div class="fxOver">QUY ĐỔI QUA USD · MẪU</div>
 <div id="fxPair"></div><div class="fxLine">${field('Số tiền bán','amountFX',amountFX,'number','min="0" step="any"')}${sel('fromFX',choicesFX(fxUnits),matrixFrom,'Bán')}${btn('reverseFX','','swap','iconbtn','aria-label="Đảo chiều"')}${sel('toFX',choicesFX(fxUnits),matrixTo,'Nhận')}</div>
 <div id="fxResult" aria-live="polite"></div></div></section>
 <div id="directFX"></div><section class="card panel"><div class="spread"><h2>Ma trận tỷ giá chéo</h2><span class="sub">Hàng bán → Cột nhận</span></div>
 <p class="sub">Giá mua cho 1 đơn vị bán, chưa tính phí. Chọn một ô để xem cả hai chiều. Dữ liệu bài tập Chương 2, trang 49 và USD/VND mẫu của ${b.name}. Đây là tỷ giá tính toán.</p>
 <div class="scroll"><table class="fxMatrix"><thead><tr><th>FX</th>${fxUnits.map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>
 ${fxUnits.map(a=>'<tr><th>'+a+'</th>'+fxUnits.map(c=>a===c?'<td>—</td>':'<td><button aria-label="'+a+'/'+c+'" data-a="pair:'+a+c+'">'+moneyFX(cross(a,c,b)[0],7)+'</button></td>').join('')+'</tr>').join('')}</tbody></table></div></section>`
 refreshPair()
}
function refreshPair(){
 const a=matrixFrom,c=matrixTo,b=bankFX(),[buy,sell]=cross(a,c,b)
 $('[name=fromFX]').value=a;$('[name=toFX]').value=c
 document.querySelectorAll('.fxMatrix button').forEach(el=>el.classList.toggle('current',el.dataset.a==='pair:'+a+c))
 $('#fxPair').innerHTML=`<h2>${a} / ${c}</h2><div class="fxNums">${[['Mua',buy],['Bán',sell],['Spread',sell-buy]].map(([l,n])=>'<div>'+l+'<b>'+moneyFX(n,10)+'</b></div>').join('')}</div>`
 const via=[a,...(a==='USD'||c==='USD'?[]:['USD']),c]
 $('.fxGraph').setAttribute('aria-label',via.join(' → '))
 $('.fxOver').textContent=(via.length===3?'Quy đổi qua USD':'Quy đổi trực tiếp')+' · Mẫu'
 $('#orbitLabels').innerHTML=via.map((code,i)=>`<div class="fxStation" style="left:${via.length===2?27+i*46:19+i*31}%;top:${via.length===2?65:i===1?52:73}%"><b>${code}</b><span></span></div>`).join('')
 $('#directFX').innerHTML=via.length===3?`<details class="card panel"><summary>So sánh đường đổi trực tiếp và qua USD</summary><p class="sub">Phí cả hai phương án tính bằng ${c}. Chỉ so sánh khi hai đường đổi cùng khả dụng.</p><div class="fields">${num('Giá mua trực tiếp '+a+'/'+c,'directPrice','','step="any" min="0.00000001"')}${num('Phí trực tiếp','directFee',0,'min="0" step="any"')}${num('Tổng phí hai bước','viaFee',0,'min="0" step="any"')}</div><p id="routeFX"></p></details>`:''
 if(via.length===3)routeFX()
 const canvas=$('#orbits')
 import('./orbit.js').then(m=>{if(canvas.isConnected)m.fly(canvas,via)}).catch(()=>{})
 fxAmount()
}
function fxAmount(){
 const a=matrixFrom,c=matrixTo,b=bankFX(),[buy]=cross(a,c,b)
 const steps=[a,...(a==='USD'||c==='USD'?[]:['USD']),c]
 for(const [i,el] of Array.from($('#orbitLabels').children).entries()){
  const v=amountFX*cross(a,steps[i],b)[0]
  const label=el.querySelector('span')
  if(!label)continue
  label.textContent=v>0&&Number.isFinite(v)?(v>=1e7?v.toLocaleString('vi-VN',{notation:'compact',maximumFractionDigits:2}):moneyFX(v,v<.01?7:steps[i]==='VND'?0:2)):'—'
  label.title=moneyFX(v,8)+' '+steps[i]
 }
 $('#fxResult').innerHTML=amountFX>0&&Number.isFinite(amountFX*buy)?
 `<strong>${moneyFX(amountFX*buy,c==='VND'?0:2)} ${c}</strong><div class="sub">${moneyFX(amountFX)} ${a} × ${a==='USD'||c==='USD'?moneyFX(buy,9):moneyFX(cross(a,'USD',b)[0],9)+' × '+moneyFX(cross('USD',c,b)[0],9)} · Làm tròn khi hiển thị</div>`:'Nhập số tiền dương.'
}
function pairFX(a,c){
 matrixFrom=a;matrixTo=c;refreshPair()
 $('.fxHero').scrollIntoView({block:'center',behavior:reducedMotion?'instant':'smooth'})
}
function contractFX(){
 const currencies=choicesFX(fxUnits.filter(x=>x!=='VND'))
 modal('Tạo hợp đồng XNK',`<form data-form="contractFX"><div class="fields">
 ${field('Đối tác','partner','','text','required maxlength="65" placeholder="Tên doanh nghiệp"')}
 ${choose('Loại hợp đồng','side',[['out','Nhập khẩu · Trả'],['in','Xuất khẩu · Thu']],'out')}
 ${choose('Thanh toán','method',choicesFX(['T/T','Ghi sổ','D/P','D/A','L/C trả ngay','L/C trả chậm']),'T/T')}
 ${field('Số hóa đơn (nếu có)','invoice','','text','maxlength="48"')}
 ${num('Giá trị hợp đồng','face',10000,'required min=".01" max="100000000" step=".01"')}
 ${choose('Tiền tính toán','account',currencies,'GBP')}
 ${choose('Tiền thanh toán','pay',currencies,'USD')}
 ${choose('Điều khoản','protection',[['no','Theo đồng tiền thanh toán'],['yes','Đảm bảo ngoại hối']],'no')}
 <div id="anchorFX">${choose('Tiền đảm bảo','anchor',currencies,'USD')}</div>
 <div id="signFX">${num('Tỷ giá lúc ký','initial',1.65,'min="0.00000001" step="any" required')}</div>
 <div id="nowFX">${num('Tỷ giá quy đổi dự kiến','current',1.7,'min="0.00000001" step="any" required')}</div>
 ${num('Tổng dự toán (VND)','plan',445000000,'required min="1" max="9999999999999"')}
 ${num('Container mỗi đợt','boxes',3,'required min="1" max="12"')}
 ${choose('Lịch thanh toán','parts',[[1,'Một lần'],[2,'Hai đợt'],[3,'Ba đợt']],2)}
 </div><div id="fxTerms"></div>
 ${[1,2,3].map(i=>`<div class="fields fxPeriod" id="period${i}">${field('Đợt '+i+' · Hạn thanh toán','day'+i,['','2026-12-28','2027-01-27','2027-02-26'][i],'date','required min="2025-01-01" max="2030-12-31"')}${num('Tỷ lệ (%)','pct'+i,i===1?30:70,'min="1" max="100" required')}</div>`).join('')}
 <div id="fxPlan"></div><p class="error" role="alert"></p>${submit('Tạo và xếp hàng')}</form>`,true)
 updateTerms()
}
function updateTerms(changed=''){
 const form=$('[data-form=contractFX]'),e=form.elements
 if(changed==='protection')e.pay.value=e.protection.value==='yes'?e.account.value:'USD'
 if(changed==='account'&&e.protection.value==='yes')e.pay.value=e.account.value
 const protect=e.protection.value==='yes'
 e.pay.disabled=protect
 const a=e.account.value,c=e.pay.value,count=+e.parts.value
 if(protect&&e.anchor.value===a)e.anchor.value=a==='USD'?'EUR':'USD'
 const to=protect?e.anchor.value:c,mode=protect?'protect':a===c?'same':'exchange'
 for(const [id,on] of [['anchorFX',protect],['signFX',protect],['nowFX',mode!=='same']]){
  $('#'+id).hidden=!on;$('#'+id).querySelector('input,select').disabled=!on
 }
 if(['account','pay','anchor','protection'].includes(changed)&&mode!=='same'){
  const demo=a==='GBP'&&to==='USD'
  e.current.value=demo?1.7:+cross(a,to,bankFX())[0].toFixed(8)
  e.initial.value=demo?1.65:e.current.value
 }
 for(let i=1;i<=3;i++){
  $('#period'+i).hidden=i>count
  e['day'+i].disabled=e['pct'+i].disabled=i>count
  if(changed==='parts')e['pct'+i].value=[[100],[30,70],[30,50,20]][count-1][i-1]||0
 }
 const initial=+e.initial.value,current=+e.current.value,face=+e.face.value
 const f=Object.fromEntries(new FormData(form))
 const percent=Array.from({length:count},(_,i)=>+f['pct'+(i+1)])
 $('#fxTerms').innerHTML=note((mode==='same'?'Không quy đổi':a+'/'+to+' · Tỷ giá minh họa, sửa theo thỏa thuận')+' · '+(protect?'Điều chỉnh giá trị hợp đồng, không phải mua kỳ hạn. ':'')+({'D/A':'Dùng ngày đáo hạn hối phiếu, không dùng ngày chấp nhận.','D/P':'Dùng ngày dự kiến thanh toán để nhận chứng từ.','L/C trả chậm':'Nhập ngày đáo hạn theo điều khoản L/C.'}[f.method]||'Nhập hạn của từng đợt theo hợp đồng.'))
 try{
  const total=converted(face,mode,initial,current)
  if(!Number.isFinite(total)||total>1e10||total<=0)throw Error('Kiểm tra lại giá trị và tỷ giá.')
  const amounts=allocate(total,percent,c==='JPY'?0:2),budgets=allocate(+f.plan,percent,0)
  const formula=moneyFX(face)+' '+a+(protect?' × '+moneyFX(initial,8)+' ÷ '+moneyFX(current,8):mode==='exchange'?' × '+moneyFX(current,8):'')+' = '+moneyFX(total,c==='JPY'?0:2)+' '+c
  $('#fxPlan').innerHTML=`<strong>${formula}</strong> ${protect?' · So với không đảm bảo '+moneyFX(total-face,2)+' '+a:''}<p>${amounts.map((n,i)=>percent[i]+'% · '+moneyFX(n,2)+' '+c).join('　 /　 ')}</p>`
  return {f,amounts,budgets,percent,c,formula}
 }catch(err){$('#fxPlan').textContent=err.message}
}
function createFX(){
 const draft=updateTerms()
 if(!draft) return
 const {f,amounts,budgets,percent,c,formula}=draft
 if(!f.partner.trim()||amounts.some((_,i)=>i&&f['day'+(i+1)]<f['day'+i]))return dlg.querySelector('.error').textContent='Kiểm tra tên đối tác và thứ tự ngày thanh toán.'
 const parent=(f.side==='out'?'NK-':'XK-')+String(state.seq).padStart(3,'0')
 const rows=amounts.map((qty,i)=>({
  id:parent.split('-')[0]+'-'+String(state.seq++).padStart(3,'0'),parent,method:f.method,invoice:f.invoice,formula,
  part:(i+1)+'/'+amounts.length+' · '+percent[i]+'%',name:f.partner.trim(),type:f.side,qty,ccy:c,
  date:f['day'+(i+1)],budget:budgets[i],original:budgets[i],containers:+f.boxes,logo:state.seq%8,
  paid:false,locked:0,fixed:0,quotes:{},log:[formula]
 }))
 state.rows.unshift(...rows);state.month='all';focusId=parent;resetFilter();view='book';simBank='';simDelta=0;pno=Math.floor(filtered().findIndex(r=>r.id===parent)/limit)+1
 Cargo.prepare(parent,0);dlg.close();save('Đã tạo '+parent+' · '+rows.length+' kỳ');render();window.scrollTo(0,0)
}
function fxDetails(r){
 if(!r.parent)return ''
 return `<div class="fxHistory"><b>${r.parent} · ${esc(r.method)} · Đợt ${r.part}</b> ${esc(r.invoice||'')}
 <p>Quy đổi khi lập · ${esc(r.formula)}</p>
 ${state.rows.filter(s=>s.parent===r.parent).map(s=>btn('open:'+s.id,date(s.date)+' · '+fmt(s.qty)+' '+unit(s)+(s.paid?' ✓':''),'','btn '+(s===r?'primary':''))).join(' ')}</div>`
}
const fxBalance=()=>wallet==='USD'?state.balance:state.balances?.[wallet]||0
function fxWallet(){return sel('wallet',choicesFX(fxUnits.slice(0,-1)),wallet,'Đồng tiền dòng tiền')}
document.addEventListener('input',e=>{
 if(e.target.form?.dataset.form==='contractFX')updateTerms(e.target.name)
 if(e.target.name==='amountFX'){amountFX=+e.target.value;fxAmount()}
})
document.addEventListener('change',e=>{
 const {name,value}=e.target
 if(name==='wallet'){wallet=value;render()}
 if(name==='matrixBank'){matrixBank=value;matrix()}
 if(name==='fromFX')pairFX(value,value===matrixTo?matrixFrom:matrixTo)
 if(name==='toFX')pairFX(value===matrixFrom?matrixTo:matrixFrom,value)
})

// Only explicit external quotes can participate in the imported comparison.
const feedURL='https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx'
function readFX(text){
 const records=[],keys=new Set()
 function add(code,currency,buy,sell,stamp){
  const bank=baseBanks.find(b=>b.code===code||b.code==='BID'&&code==='BIDV')
  if(!bank||!fxUnits.slice(0,-1).includes(currency)||!(buy>0&&sell>=buy&&sell<=1e6)||!stamp||keys.has(bank.code+currency))throw Error('Kiểm tra mã, giá, thời điểm và dòng trùng.')
  records.push({code:bank.code,currency,buy,sell,stamp:stamp.slice(0,50)})
  keys.add(bank.code+currency)
 }
 if(text.trim().startsWith('<')){
  const xml=new DOMParser().parseFromString(text,'application/xml')
  for(const row of xml.querySelectorAll('Exrate')){
   const c=row.getAttribute('CurrencyCode'),price=k=>Number(row.getAttribute(k)?.replaceAll(',',''))
   if(fxUnits.slice(0,-1).includes(c)&&price('Transfer')>0)add('VCB',c,price('Transfer'),price('Sell'),xml.querySelector('DateTime')?.textContent.trim())
  }
 }else for(const line of text.trim().split(/\r?\n/)){
  const [code,c,buy,sell,stamp,...extra]=line.split(',').map(x=>x.trim())
  if(extra.length)throw Error('Mỗi dòng cần đúng 5 cột.')
  add(code,c,+buy,+sell,stamp)
 }
 if(!records.length)throw Error('Không có giá chuyển khoản phù hợp.')
 return records
}
function feedFX(){
 const quotes=state.feed||[]
 modal('Quét báo giá',`<div class="spread">${btn('downloadFX','Lấy bảng Vietcombank','refresh','btn primary')}${btn('scan','Quét 4 ngân hàng mẫu','refresh')}</div>
 <p class="sub">Bảng bên dưới tách riêng với dữ liệu mô phỏng. Nếu không kết nối được, tải <a style="color:#69dfef" href="${feedURL}" target="_blank" rel="noopener">XML Vietcombank</a> rồi chọn tệp, hoặc nhập CSV của nhiều ngân hàng.</p>
 <label class="field">XML / CSV · tối đa 1 MB<input type="file" id="fxFile" accept=".xml,.csv"></label>
 <details><summary>Định dạng CSV</summary><p>Mỗi dòng gồm mã ngân hàng (VCB, BIDV, TCB, ACB), ngoại tệ, mua chuyển khoản, bán, thời điểm. Không ghi tiêu đề. Ví dụ mẫu</p><code>VCB,USD,25900,26150,2026-12-23 09:00<br>BIDV,USD,25920,26180,2026-12-23 09:00</code></details>
 <p class="error" role="alert" id="feedError"></p>
 ${quotes.length?`<h3>${esc(state.feedName)} · Đối chiếu theo kỳ</h3>${sel('feedPeriod',state.rows.filter(r=>!r.paid).map(r=>[r.id,r.id+' · '+r.name+' · '+unit(r)]),focusId,'Kỳ đối chiếu')}<div id="feedList"></div>`:''}`,true)
 if(quotes.length)feedTable()
 $('#fxFile').onchange=()=>ingestFX($('#fxFile').files[0])
}
function feedTable(){
 const r=find($('[name=feedPeriod]').value)
 if(!r){$('#feedList').textContent='Không có kỳ đang mở';return}
 const quotes=state.feed.filter(x=>x.currency===unit(r))
 $('#feedList').innerHTML=`<p class="sub">VND/${unit(r)} · ${r.type==='out'?'Mua ngoại tệ theo giá bán':'Bán ngoại tệ theo giá mua chuyển khoản'}. Xác nhận hiệu lực và nhập phí từng ngân hàng khi đối chiếu.</p>
 ${quotes.map(x=>`<div class="spread fxHistory"><div><b>${x.code} · ${esc(x.stamp)}</b><br>Mua ${fmt(x.buy)} · Bán ${fmt(x.sell)}</div>${btn('useFX:'+x.code,'Nhập phí','edit')}</div>`).join('')||'Chưa có giá phù hợp.'}`
}
async function ingestFX(file){
 const err=$('#feedError')
 err.textContent='Đang đọc bảng giá…'
 try{
  if(file?.size>1000000)throw Error('Tệp vượt 1 MB.')
  let text
  if(file)text=await file.text()
  else{
   const local=['localhost','127.0.0.1'].includes(location.hostname)
   const options={signal:AbortSignal.timeout(9000),cache:'no-store'}
   let res=local?await fetch('/vcb.xml',options):null
   if(!res?.ok)res=await fetch(feedURL,options)
   if(!res.ok)throw Error()
   text=await res.text()
  }
  const records=readFX(text)
  if(!err.isConnected)return
  state.feed=records;state.feedName=file?'Tệp đã nhập':'Vietcombank XML';save();feedFX()
 }catch(e){err.textContent=file?e.message:'Chưa lấy được XML trực tiếp. Chọn tệp XML hoặc CSV. Dữ liệu cũ được giữ nguyên.'}
}
function applyFX(code){
 const r=find($('[name=feedPeriod]').value),x=state.feed.find(x=>x.currency===unit(r)&&x.code===code)
 focusId=r.id;quoteForm(code)
 const form=$('[data-form=quote]')
 form.elements.rate.value=r.type==='out'?x.sell:x.buy
 form.elements.fee.value='';form.elements.fee.required=true
 form.elements.status.value='unknown'
 form.dataset.source=x.stamp
 form.querySelector('.sub').textContent=state.feedName+' · '+x.stamp+' · Nhập phí và xác nhận còn hạn. Khi dùng báo giá nhập, chỉ các giá riêng của kỳ này được xét.'
}
function scenariosFX(r,b){
 const tone=r.type==='out'?'chi':'thu',cc=unit(r),open=r.qty-r.locked
 if(!b||open<=0)return ''
 return `<section class="card panel fxTrial"><div class="spread"><h2>Giao ngay và kỳ hạn</h2><span class="sub">${b.name} · ${fmt(open)} ${cc} chưa chốt</span></div>
 <p class="sub">So với giao ngay giả định vào ngày ${date(r.date)}. Dùng cùng phí ${fmt(b.fee)} đ và giữ nguyên phần đã chốt. Giá kỳ hạn khởi tạo bằng giá hiện tại để thử, hãy thay bằng báo giá riêng.</p>
 <div class="fields">${num('Tỷ giá kỳ hạn giả định (VND/'+cc+')','forwardFX',b.rate,'min=".0001" step="any"')}${num('Chốt thêm (% phần còn mở)','shareFX',50,'min="0" max="100"')}</div>
 <div class="scroll"><table class="data"><thead><tr><th>Biến động</th><th class="num">Tổng ${tone} nếu chờ</th><th class="num">Khi chốt thêm</th><th class="num">Lợi / bất lợi (đ)</th></tr></thead><tbody id="pathsFX"></tbody></table></div>
 <p id="deltaFX" class="sub"></p></section>`
}
function trialFX(){
 const r=find(focusId),b=best(r),f=$('[name=forwardFX]'),s=$('[name=shareFX]'),p=$('#pathsFX')
 if(!p)return
 if(!f.value||!s.value||!f.validity.valid||!s.validity.valid||+f.value>1e6){p.innerHTML='';$('#deltaFX').textContent='Nhập tỷ giá dương đến 1 triệu và tỷ lệ từ 0 đến 100%.';return}
 const cash=(r.qty-r.locked)*+s.value/100
 p.innerHTML=[-5,-3,0,3,5].map(d=>{
  const rate=b.rate*(1+d/100),waiting=Math.round(bankCalc(r,b,rate-b.rate).net)
  const hedged=Math.round(r.locked*r.fixed+cash*+f.value+(r.qty-r.locked-cash)*rate+(r.type==='out'?b.fee:-b.fee))
  const diff=(waiting-hedged)*(r.type==='out'?1:-1)
  return `<tr><td>${d>0?'+':''}${d}%</td><td class="num">${fmt(waiting)}</td><td class="num">${fmt(hedged)}</td><td class="num ${diff<0?'neg':'pos'}">${diff>0?'+':''}${fmt(diff)}</td></tr>`
 }).join('')
 $('#deltaFX').textContent='Chốt thêm '+fmt(cash)+' '+unit(r)+' × '+fmt(f.value)+' VND. Chênh lệch dương có lợi. Kịch bản giả định, chưa xét phí kỳ hạn riêng.'
}
function routeFX(){
 const a=matrixFrom,c=matrixTo
 const panel=$('#directFX')
 if(!panel?.querySelector("details"))return
 const direct=panel.querySelector('[name=directPrice]'),fee=panel.querySelector('[name=directFee]'),two=panel.querySelector('[name=viaFee]')
 const msg=$('#routeFX')
 if(!direct.value||![direct,fee,two].every(x=>x.value!==''&&x.validity.valid)||!(amountFX>0)){msg.textContent='Nhập giá mua trực tiếp và phí để so số tiền nhận.';return}
 const net=amountFX*+direct.value-+fee.value,alternative=amountFX*cross(a,c,bankFX())[0]-+two.value
 msg.textContent='Trực tiếp '+moneyFX(net,4)+' '+c+' · Qua USD '+moneyFX(alternative,4)+' '+c+' · '+(net===alternative?'Ngang nhau':(net>alternative?'Trực tiếp':'Qua USD')+' nhận thêm '+moneyFX(Math.abs(net-alternative),4)+' '+c)
}
document.addEventListener('input',e=>{
 if(['shareFX','forwardFX'].includes(e.target.name))trialFX()
 if(['amountFX','directPrice','directFee','viaFee'].includes(e.target.name))routeFX()
})
function briefFX(){
 const due=openRows().filter(r=>r.date<='2026-12-30').sort((a,b)=>a.date.localeCompare(b.date))
 const risk=openRows().filter(r=>best(r)?.diff<0)
 return `<div class="fxBrief">${btn('alerts','Cần lưu ý · '+warnings().length,'bell','textbtn')}
 <span>${risk.length} kỳ lệch dự toán bất lợi</span>
 ${due.length?btn('open:'+due[0].id,'Hạn gần nhất · '+due[0].id+' · '+date(due[0].date),'next','textbtn'):'<span>Không có kỳ đến hạn trong 7 ngày</span>'}</div>`
}
function netFX(rows){
 if(!rows.length)return ''
 let cash=fxBalance(),short=0,used=0
 for(const r of rows){
  if(r.change>=0)cash+=r.change
  else{const available=Math.min(cash,-r.change);used+=available;short+=-r.change-available;cash-=available}
 }
 return `<section class="card panel fxCover"><div class="spread"><h2>Tự cân đối ${wallet}</h2><b>Cần bổ sung ${moneyFX(short,2)} ${wallet}</b></div>
 <p class="sub">Số dư và khoản thu đến kịp hạn bù được ${moneyFX(used,2)} ${wallet}. Giả định mua đúng phần thiếu ở mỗi hạn. Bảng dưới giữ nguyên số dư trước khi mua bù.</p></section>`
}
