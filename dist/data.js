const TODAY='2026-12-23',KEY='fxsmart-midnight-v1',DEFAULT_MONTH='2026-12'
const baseBanks=[
 {name:'Vietcombank',code:'VCB',color:'#087547',sell:26150,buy:25900,out:2400000,in:300000,status:'valid'},
 {name:'BIDV',code:'BID',color:'#00777e',sell:26180,buy:25920,out:1200000,in:600000,status:'valid'},
 {name:'Techcombank',code:'TCB',color:'#ce2331',sell:26210,buy:25860,out:1500000,in:450000,status:'valid'},
 {name:'ACB',code:'ACB',color:'#1b56c9',sell:26080,buy:25960,out:1450000,in:400000,status:'expired'}]
function seed(){
let rows=[
 ['NK-001','Sakura Trading','out',24,20000,525000000,0],
 ['XK-002','Nordic Wood','in',25,10000,257500000,1],
 ['NK-003','Hanseong Tech','out',26,35000,915700000,2],
 ['XK-004','Pacific Foods','in',27,42500,1101000000,3],
 ['NK-005','Atlas Industries','out',28,50000,1320000000,4,10000,26100],
 ['NK-006','Golden Rice','out',29,15000,395000000,5,3000,26150],
 ['XK-007','Alpine Textiles','in',30,30000,772300000,6],
 ['NK-008','Lumen Materials','out',31,8500,220000000,7],
 ['XK-009','Nordic Wood','in',5,15000,386000000,1],
 ['NK-010','Hanseong Tech','out',9,28000,740000000,2],
 ['XK-011','Pacific Foods','in',15,45000,1160000000,3]]
return {month:DEFAULT_MONTH,bank:baseBanks.map(x=>({...x})),scan:0,balance:8000,seq:12,rows:rows.map(([id,name,type,day,qty,budget,logo,locked=0,fixed=0],i)=>({id,name,type,date:(i>=8?'2027-01-':'2026-12-')+String(day).padStart(2,'0'),qty,budget,original:budget,logo,locked,fixed,paid:false,quotes:{},log:[]}))}
}
function bankCalc(r,b,change=0){
 const out=r.type==='out', rate=b[out?'sell':'buy']+change, fee=b[r.type],net=(r.qty-r.locked)*rate+r.locked*r.fixed+(out?1:-1)*(fee||0)
 return {...b,rate,fee,net,diff:out?r.budget-net:net-r.budget,valid:b.status==='valid' && fee!==null && rate>0}
}
function ranked(r){
 const list=state.bank.map(b=>bankCalc(r,{...bankFor(r,b),...(r.external?{status:"unknown"}:{}),...r.quotes[b.code]}))
 return list.sort((a,b)=>Number(b.valid)-Number(a.valid)||(r.type==='out'?a.net-b.net:b.net-a.net))
}
function best(r){return r.closed||ranked(r).find(b=>b.valid)}
function cashList(rows,balance){
 return [...rows].filter(r=>!r.paid).sort((a,b)=>a.date.localeCompare(b.date)||(a.type===b.type?0:a.type==='out'?-1:1)).map(r=>{const change=r.type==='out'?-(r.qty-r.locked):r.qty-r.locked;balance=Math.round((balance+change)*100)/100;return {...r,change,balance}})
}
const history30=[26025,26055,26030,26040,25965,26020,26045,26012,26000,26070,26055,26090,26110,26086,26120,26105,26085,26097,26140,26115,26136,26128,26105,26080,26125,26110,26165,26148,26190,26180]
const hist7=[26080,26096,26087,26112,26106,26124,26109,26098,26105,26138,26147,26134,26144,26131,26157,26185,26165,26174,26148,26152,26133,26142,26163,26154,26186,26200,26191,26168,26158,26171,26163,26179,26174,26180]

// USD per unit, bid and ask (real-world market reference, 30/12/2026). Preserve precision through both legs.
const fxUnits=['USD','EUR','GBP','AUD','JPY','CAD','CHF','HKD','VND']
const unit=r=>r.ccy||'USD'
const inverse=([bid,ask])=>[1/ask,1/bid]
const usdPairs={USD:[1,1],GBP:[1.2707,1.2709],EUR:[1.0611,1.0613],AUD:[.6480,.6482],
 JPY:inverse([162.47,162.49]),CAD:inverse([1.4432,1.4434]),CHF:inverse([.8683,.8685]),HKD:inverse([7.8417,7.8419])}
function cross(from,to,bank){
 if(from===to)return [1,1]
 const pair=c=>c==='VND'?inverse([bank.buy,bank.sell]):usdPairs[c]
 const [a,b]=pair(from),[c,d]=pair(to)
 return [a/d,b/c]
}
function bankFor(r,b){
 if(unit(r)==='USD')return b
 const [buy,sell]=cross(unit(r),'VND',b)
 return {...b,buy:+buy.toFixed(4),sell:+sell.toFixed(4)}
}
function converted(amount,mode,initial,current){
 if(mode==='same')return amount
 if(!(current>0)||mode==='protect'&&!(initial>0))throw Error('Cần tỷ giá dương')
 return mode==='protect'?amount*initial/current:amount*current
}
function allocate(total,percent,digits=2){
 if(percent.some(p=>p<=0)||percent.reduce((a,b)=>a+b,0)!==100)throw Error('Tổng tỷ lệ các đợt phải bằng 100%.')
 const scale=10**digits,whole=Math.round(total*scale)
 let left=whole
 return percent.map((p,i)=>{
  const share=i===percent.length-1?left:Math.round(whole*p/100)
  if(share<1)throw Error('Giá trị quá nhỏ để chia đợt.')
  left-=share
  return share/scale
 })
}
