import { test } from 'node:test'
import assert from 'node:assert/strict'
import vcb from '../api/vcb.js'

function reply(){
  return {
    statusCode:200, headers:{},
    setHeader(key,value){this.headers[key]=value},
    end(body){this.body=body}
  }
}

test('Vietcombank · từ chối ghi và dữ liệu lỗi, không chuyển tham số của người xem',async t=>{
  const get=t.mock.method(globalThis,'fetch',async()=>new Response('<html>Error</html>'))
  const unsupported=reply()
  await vcb({method:'POST'},unsupported)
  assert.equal(unsupported.statusCode,405)
  assert.equal(get.mock.callCount(),0)
  const res=reply()
  await vcb({method:'GET',url:'/api/vcb?test=1'},res)
  assert.equal(res.statusCode,502)
  assert.equal(res.headers['Cache-Control'],'no-store')
  assert.equal(get.mock.calls[0].arguments[0],'https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx')
})
test('Vietcombank · gộp yêu cầu đồng thời và lưu bảng hợp lệ tối đa 5 phút',async t=>{
  const xml='<ExrateList><Exrate CurrencyCode="USD" /></ExrateList>'
  const get=t.mock.method(globalThis,'fetch',async()=>new Response(xml))
  const a=reply(),b=reply(),head=reply()
  await Promise.all([vcb({method:'GET'},a),vcb({method:'GET'},b)])
  await vcb({method:'HEAD'},head)
  assert.equal(get.mock.callCount(),1)
  assert.equal(a.body,xml)
  assert.equal(b.body,xml)
  assert.equal(head.body,undefined)
  assert.match(a.headers['Cache-Control'],/s-maxage=(299|300)$/)
})
