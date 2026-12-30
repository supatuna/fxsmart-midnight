// Keep the bank endpoint fixed. Do not forward request parameters or cookies.
const source = 'https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx'
const ttl = 300
let cached, expiresAt = 0, pending

async function loadTable() {
  const response = await fetch(source, { signal: AbortSignal.timeout(7000), redirect: 'error' })
  if (!response.ok || Number(response.headers.get('content-length')) > 1_000_000) throw Error()
  const body = await response.text()
  if (body.length > 1_000_000 || !body.includes('<ExrateList>') ||
      !body.includes('<Exrate ') || !body.includes('</ExrateList>')) throw Error()
  cached = body
  expiresAt = Date.now() + ttl * 1000
}

export default async function vcb(req, res) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store')
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD')
    res.statusCode = 405
    return res.end()
  }
  try {
    if (Date.now() >= expiresAt) {
      pending ??= loadTable().finally(() => { pending = undefined })
      await pending
    }
    const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + remaining)
    res.end(req.method === 'HEAD' ? undefined : cached)
  } catch {
    res.statusCode = 502
    res.end('Chưa lấy được bảng Vietcombank. Hãy chọn tệp XML hoặc CSV.')
  }
}
