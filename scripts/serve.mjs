// Local static preview. Serve the application only.
import http from 'node:http'
import vcb from '../api/vcb.js'
import {readFile,realpath} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,sep,extname} from 'node:path'

const root=await realpath(fileURLToPath(new URL('../dist',import.meta.url)))
const port=Number(process.env.PORT || 4173)
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.ttf':'font/ttf','.svg':'image/svg+xml','.webp':'image/webp','.glb':'model/gltf-binary','.png':'image/png'}
const server=http.createServer(async(req,res)=>{
 if (!['HEAD','GET'].includes(req.method)){res.writeHead(405);res.end();return}
 try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  if(path==='/vcb.xml'||path==='/api/vcb')return vcb(req,res)
  const file=await realpath(resolve(root,'.'+(path==='/'?'/index.html':path)))
  if(!file.startsWith(root+sep)||!mime[extname(file)])throw Error()
  const data=await readFile(file)
  res.writeHead(200,{'Content-Type':mime[extname(file)],'Content-Length':data.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
  res.end(req.method==='HEAD'?undefined:data)
 }catch{
  res.writeHead(404)
  res.end('Not found')
 }
})
server.listen(port,'127.0.0.1',()=>console.log('FXSmart • http://127.0.0.1:'+server.address().port+'/'))
