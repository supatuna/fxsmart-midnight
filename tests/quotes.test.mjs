import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

// Exercise the actual classic scripts in page order without a DOM.
function app(){
 const src=['data.js','prism.js','cargo.js'].map(file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')).join('\n')
 return vm.runInNewContext(src+'\nlet state=seed(); ({state,comparisonRows,ranked,cashList,Cargo})')
}
test('XK-004 • highest receipts after fees and advantage over VCB',()=>{
 const {state,comparisonRows}=app()
 const rows=comparisonRows(state.rows[3],true)
 assert.deepEqual(Array.from(rows,b=>b.amount),[1101000000,1100450000,1098600000])
 assert.equal(rows[0].code,'BID')
 assert.equal(rows[1].code,'VCB')
 assert.equal(rows[1].gap,550000)
})
test('NK-001 • switching fees changes the preferred import bank',()=>{
 const {state,comparisonRows}=app()
 assert.equal(comparisonRows(state.rows[0],true)[0].code,'BID')
 assert.equal(comparisonRows(state.rows[0],false)[0].code,'VCB')
})
test('Every sample contract • locked principal, direction, rank and difference',()=>{
 const {state,comparisonRows}=app()
 for(const r of state.rows) for(const fees of [true,false]){
  const results=comparisonRows(r,fees)
  assert.equal(results.length,3)
  const sign=r.type==='out'?1:-1
  for (const b of results){
   const bank=state.bank.find(row=>row.code===b.code)
   const reference=r.locked*r.fixed+(r.qty-r.locked)*(sign===1?bank.sell:bank.buy)+sign*(fees?bank[r.type]:0)
   assert.equal(b.amount,reference)
   assert.equal(b.gap,sign*(reference-results[0].amount)||0)
   assert.ok(b.gap>=0)
  }
 }
})
test('Ties, zero fees, missing fees, expiry and no eligible banks',()=>{
 const {state,comparisonRows}=app()
 const row=state.rows[3],banks=state.bank
 banks[3].status='valid'
 assert.equal(comparisonRows(row,true).length,4)
 banks[0].buy=banks[1].buy; banks[0].in=banks[1].in=0; banks[3].in=null
 assert.deepEqual(Array.from(comparisonRows(row,true),b=>b.rank),[1,1,3])
 banks[0].status=banks[1].status='expired'
 assert.equal(comparisonRows(row,true).length,1)
 banks[2].status='unknown'
 assert.equal(comparisonRows(row,true).length,0)
})
test('Cargo quantities and the initial running USD balance match the ledger',()=>{
 const {state,cashList,Cargo}=app()
 const december=state.rows.filter(r=>r.date.startsWith('2026-12'))
 assert.equal(december.length,8)
 assert.equal(december.reduce((n,r)=>n+Cargo.count(r),0),54)
 assert.equal(Cargo.count({...december[0],containers:12}),12)
 const flow=cashList(december,state.balance)
 assert.equal(flow[0].balance,-12000)
 assert.equal(flow[1].balance,-2000)
})
