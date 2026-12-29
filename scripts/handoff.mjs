import {execFileSync,spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trimEnd()
const begin='<!-- AUTO:BEGIN -->', end='<!-- AUTO:END -->'
const file='HANDOFF.md'
const document=readFileSync(file,'utf8')
if(document.split(begin).length!==2||document.split(end).length!==2||document.indexOf(begin)>document.indexOf(end)){
 throw new Error('HANDOFF.md cần đúng một cặp mốc AUTO:BEGIN và AUTO:END.')
}
if(git('rev-parse','--is-shallow-repository')==='true'){
 throw new Error('Cần lịch sử đầy đủ. Chạy git fetch --unshallow rồi thử lại.')
}
const autoMessage='docs: refresh HANDOFF [skip ci]'
const clean=s=>s.replace(/[\r\n\t]/g,' ').replaceAll(String.fromCharCode(96),'ˋ').replaceAll('|','¦').replace(/^(.{140}).{4,}$/u,'$1…')
const quote=s=>String.fromCharCode(96)+clean(s)+String.fromCharCode(96)
const pathList=ref=>git('diff-tree','--no-commit-id','--name-only','--root','-r','-z','--no-renames',ref).split('\0').filter(Boolean)
const updates=[]
for(const line of git('log','--first-parent','-n','40','--format=%H%x00%cs%x00%s').split('\n')){
 const [sha,day,title]=line.split('\0')
 if(title===autoMessage&&pathList(sha).join('')==='HANDOFF.md')continue
 updates.push({sha,day,title})
 if(updates.length===8)break
}
const current=updates[0]
if(!current)throw Error('Chưa có commit nguồn.')
const files=git('diff-tree','--first-parent','-m','--no-commit-id','--name-only','--root','-r','-z',current.sha).split('\0').filter(Boolean)
const tests=readdirSync('tests').filter(x=>x.endsWith('.test.mjs')).sort().map(name=>'tests/'+name)
const result=spawnSync(process.execPath,['--test','--test-reporter=tap',...tests],{encoding:'utf8'})
if(result.error)throw result.error
process.stdout.write(result.stdout)
process.stderr.write(result.stderr)
const total=result.stdout.match(/^# tests (\d+)$/m)?.[1]
const passed=result.stdout.match(/^# pass (\d+)$/m)?.[1]
const success=result.status===0 && Number(total)>0 && total===passed
const status=success?'Đạt '+passed+'/'+total+' kiểm thử tự động':'Chưa đạt. Xem log kiểm thử trước khi tiếp tục'
const areas=[
 ['Nghiệp vụ và sổ thanh toán',/^dist\/(?:data|app)\.js$/],
 ['Tàu, camera và container',/^dist\/(?:cargo|loadout|rig|sea|voyage|panorama|software)\./],
 ['So sánh ngân hàng',/^dist\/prism\./],
 ['Chuyển cảnh, địa cầu và trình diễn',/^dist\/(?:experience|navigation|cinema)\./],
 ['Bố cục và giao diện',/^dist\/(?:index\.html|.*\.css)$/],
 ['Tài nguyên và thư viện',/^dist\/(?:assets\/|lib\/|Inter|haven|icon)/],
 ['Thiết kế và dựng hình',/^design\//],
 ['Tài liệu',/^(?:docs\/|README|AGENTS|HANDOFF)/],
 ['Kiểm thử và công cụ',/^(?:tests\/|scripts\/|\.github\/|package)/]
].filter(([,regex])=>files.some(file=>regex.test(file))).map(([name])=>name)
const body=[
 '## Bản cập nhật từ Git',
 '',
 '| Mục | Kết quả |','|---|---|',
 '| Commit nguồn | '+quote(current.sha.slice(0,12))+' · '+current.day+' |',
 '| Thay đổi mới nhất | '+quote(current.title)+' |',
 '| Phần liên quan | '+(areas.join(', ')||'Khác')+' |',
 '| Kiểm tra | '+status+' |',
 '',
 '**Tệp vừa thay đổi**',
 '',
 ...files.slice(0,16).map(f=>'- '+quote(f)),
 ...(files.length>16?['- Còn '+(files.length-16)+' tệp. Dùng '+quote('git show --stat '+current.sha.slice(0,12))+' để xem hết.']:[]),
 '',
 '### Lịch sử gần nhất',
 '',
 '| Ngày | Commit | Nội dung |','|---|---|---|',
 ...updates.map(u=>'| '+u.day+' | '+quote(u.sha.slice(0,8))+' | '+quote(u.title)+' |'),
 '',
 'Danh sách bỏ qua commit tự ghi nhật ký. Kết quả kiểm tra chỉ bao gồm các bài trong '+quote('tests/')+'.'
].join('\n')
const next=document.slice(0,document.indexOf(begin)+begin.length)+'\n'+body+'\n'+document.slice(document.indexOf(end))
if(next!==document)writeFileSync(file,next)
console.log(status)
if(!success)process.exitCode=1
