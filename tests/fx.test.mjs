import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const fx=vm.runInNewContext(['data','fx'].map(n=>readFileSync(new URL('../dist/'+n+'.js',import.meta.url),'utf8')).join('\n')+
 '\nlet state=seed();({cross,converted,allocate,ranked,fxUnits,state,readFX})',{document:{addEventListener(){}}})
const bank=fx.state.bank[0]
test('Tỷ giá chéo AUD/JPY thực tế và đảo chiều 9 đồng tiền',()=>{
 const [buy,sell]=fx.cross('AUD','JPY',bank)
 assert.equal(buy.toFixed(4),'105.2806');assert.equal(sell.toFixed(4),'105.3260')
 for(const a of fx.fxUnits)for(const b of fx.fxUnits){
  const [x,y]=fx.cross(a,b,bank)
  assert.ok(x<=y&&Math.abs(x*fx.cross(b,a,bank)[1]-1)<1e-10)
 }
})
test('Chương 1 · tiền đảm bảo khác tiền thanh toán',()=>{
 assert.equal(fx.converted(10000,'protect',1.65,1.7).toFixed(2),'9705.88')
 assert.equal(fx.converted(10000,'exchange',1.65,1.7),17000)
 assert.throws(()=>fx.converted(10,'protect',1,0))
})
test('Tổng các kỳ bằng số đã làm tròn, không chia vượt 100%',()=>{
 assert.deepEqual([...fx.allocate(9705.88,[30,70])],[2911.76,6794.12])
 assert.throws(()=>fx.allocate(100,[20,70]))
})
test('So sánh giá ngoại tệ nhập không lẫn giá mẫu',()=>{
 const row={...fx.state.rows[0],ccy:'JPY',external:true,quotes:{BID:{sell:175,status:'valid',out:0}}}
 const valid=fx.ranked(row).filter(x=>x.valid)
 assert.equal(valid.length,1);assert.equal(valid[0].net,row.qty*175)
})
test('CSV ngân hàng · phát hiện giá ngược và trùng',()=>{
 const line='BIDV,GBP,32000,32500,2026-12-30'
 assert.equal(fx.readFX(line)[0].code,'BID')
 assert.throws(()=>fx.readFX(line+'\n'+line))
 assert.throws(()=>fx.readFX('VCB,USD,26000,25000,t'))
})
test('Tuyến qua USD và quy đổi trực tiếp có cùng kết quả cho từng cặp khác nhau',()=>{
 for(const a of fx.fxUnits)for(const b of fx.fxUnits)if(a!==b){
  const step=fx.cross(a,'USD',bank)[0]*fx.cross('USD',b,bank)[0]
  assert.ok(Math.abs(step-fx.cross(a,b,bank)[0])<1e-9)
 }
})
test('Bìa dùng đúng số hóa đơn, kỳ thanh toán và giá sau phí',()=>{
 const code=readFileSync(new URL('../dist/folio.js',import.meta.url),'utf8')
 const make=vm.runInNewContext(code+'\ndrawDossier',{
  fmt:String,unit:r=>r.ccy,btn:()=>'',date:String,moneyFX:String,esc:x=>x.replaceAll('<','&lt;')
 })
 const row={id:'NK-018',parent:'NK-017',invoice:'INV-789',ccy:'EUR',name:'<Demo>',qty:500,type:'out',date:'2026-12-30'}
 const html=make(row,{name:'VCB',rate:28_000,net:14_500_000})
 assert.equal(html.match(/class="folio"/g).length,3)
 for(const value of ['NK-017','INV-789','500 EUR','14500000 đ','&lt;Demo>'])assert.ok(html.includes(value))
 assert.ok(!html.includes('<Demo>'))
 assert.ok(make(row,null).includes('Chờ cập nhật'))
})
