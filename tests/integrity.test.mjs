import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read,existsSync,readdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../dist',import.meta.url))
test('All first-party scripts parse and local HTML, CSS and module references resolve',()=>{
 const files=readdirSync(root).filter(x=>/\.(?:js|css|html)$/.test(x))
 for(const name of files){
  const path=resolve(root,name)
  const code=read(path,'utf8')
  if(name.endsWith('.js')){
   const result=spawnSync(process.execPath,['--check',path],{encoding:'utf8'})
   assert.equal(result.status,0,result.stderr)
  }
  const pattern=name.endsWith('.html')?/\b(?:href|src)="([^"]+)"/g:
    name.endsWith('.css')?/url\(['"]?([^)'"\s]+)['"]?\)/g:
    /(?:from\s+|import\(\s*)['"](\.[^'"]+)['"]/g
  for(const [,ref] of code.matchAll(pattern)){
   if(!ref.startsWith('data:')&&!ref.startsWith('#'))assert.ok(existsSync(resolve(dirname(path),ref)),name+' → '+ref)
  }
 }
})
test('3D objects and the static fallback images ship with the application',()=>{
 for(const model of ['freighter','mint','liner']){
  const data=read(resolve(root,'assets',model+'.glb'))
  assert.equal(data.toString('ascii',0,4),'glTF')
  assert.equal(data.readUInt32LE(4),2)
  assert.equal(data.readUInt32LE(8),data.length)
 }
 for(const img of ['deck6','deck27','deck46','deck58','coin0','coin1']){
  assert.equal(read(resolve(root,'assets',img+'.webp')).toString('ascii',8,12),'WEBP')
 }
})
test('Blender relief atlas and FXSmart seal are deployable WebP files',()=>{
 for(const file of ['currency.webp','seal.webp']){
  const bytes=read(resolve(root,'assets',file))
  assert.equal(bytes.toString('ascii',0,4),'RIFF')
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length)
 }
})
