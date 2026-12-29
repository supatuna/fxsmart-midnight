const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)').matches
const Harbor=(()=>{
 let canvas,ctx,w,h,d,small,frame,observer,visible=true,paused=reducedMotion,blocked=false,layer,tx=0,ty=0,x=0,y=0,at=0,time=860
 const twopi=Math.PI*2
 const map=(lon,lat)=>small?[w*(.145+(lon-106.7)*.0087),h*(.695-(lat-10.8)*.012)]:[w*(.325+(lon-106.7)*.00665),h*(.72-(lat-10.8)*.0208)]
 const dot=(c,a,b,r,color)=>{c.beginPath();c.arc(a,b,r,0,twopi);c.fillStyle=color;c.fill()}
 const shine=(a,b,r,rgb,brightness)=>{
 const g=ctx.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba('+rgb+','+brightness+')');g.addColorStop(.24,'rgba('+rgb+','+brightness*.38+')');g.addColorStop(1,'rgba('+rgb+',0)');dot(ctx,a,b,r,g)}
 function cache(){
 w=canvas.clientWidth;h=canvas.clientHeight;small=innerWidth<=620;d=Math.min(devicePixelRatio||1,2)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height
 let c=layer.getContext('2d');c.setTransform(d,0,0,d,0,0)
 const gap=small?2.3:Math.min(w*.0034,h*.016),size=Math.max(.52,gap*.226)
 for(let i=0;i<land.length;i+=2){
 let lon=land[i]/10,lat=land[i+1]/10
 if(lon<60||lon>163||lat< -14||lat>65)continue
 let [a,b]=map(lon,lat),u=a/w,v=b/h
 let alpha=small?Math.min((.475-u)*10,(.86-v)*7,(v-.29)*10,u*14):Math.min((u-.19)*9,(.608-u)*10,(1-v)*3)
 if(alpha<.01||b<0)continue
 c.globalAlpha=Math.min(.82,alpha)*(.64+.36*Math.cos(i*.768)**2)
 dot(c,a,b,size,lat<24?'#158fff':'#37a5ff')
 }
 paint()
 }
 function paint(){
 if(!w||!h)return
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(x,y)
 ctx.drawImage(layer,0,0,w,h)
 const [sx,sy]=map(106.7,10.8),[ex,ey]=map(139.7,35.7)
 const point=(f,k)=>[sx+(ex-sx)*f,sy+(ey-sy)*f-(small?.086:.145)*h*Math.sin(Math.PI*f)*k]
 const arcs=[[.55,'255,191,72'],[1.1,'52,226,255']]
 for(let i=0;i<2;i++){
 const [k,rgb]=arcs[i]
 let g=ctx.createLinearGradient(sx,sy,ex,ey);g.addColorStop(0,'rgba('+rgb+',.23)');g.addColorStop(.6,'rgba('+rgb+',.95)');g.addColorStop(1,'rgba('+rgb+',.67)')
 ctx.beginPath();for(let n=0;n<=80;n++)ctx.lineTo(...point(n/80,k))
 ctx.strokeStyle=g;ctx.lineWidth=i?1.24:.82;ctx.shadowColor='rgb('+rgb+')';ctx.shadowBlur=7;ctx.stroke()
 ctx.shadowBlur=0
 let p=i?(time%4600/4600):1-((time+1500)%5700/5700)
 for(let j=0;j<24;j++){let f=p-(i?1:-1)*j*.004;if(f<0||f>1)break;dot(ctx,...point(f,k),1.4-j*.043,'rgba('+rgb+','+(1-j/24)+')')}
 let [a,b]=point(p,k);shine(a,b,14,rgb,.9);dot(ctx,a,b,1.8,'#fff')
 }
 function pin(a,b,t,c,off){
 let f=(time/2400+off)%1
 ctx.strokeStyle='rgba('+c+','+(1-f)*.75+')';ctx.beginPath();ctx.arc(a,b,4+f*16,0,twopi);ctx.lineWidth=1;ctx.stroke()
 shine(a,b,22,c,.86);dot(ctx,a,b,4,'rgb('+c+')');dot(ctx,a,b,2.6,'#fff')
 ctx.font='bold '+(small?11:w<950?12:14)+'px Inter, sans-serif'
 ctx.shadowColor='#010813';ctx.shadowBlur=7;ctx.fillStyle='#fff';ctx.fillText(t,a+11,b+(off?-5:14));ctx.shadowBlur=0
 }
 pin(sx,sy,'TP.HCM','65,235,255',0);pin(ex,ey,'Tokyo','255,194,78',.46)
 ctx.restore()
 if(!small){
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(let i=1;i<87;i++){
 let f=(i*.618)%1,v=(time*.00026+i*.137)%1,xx=w*(.534+.152*f-v*.102),yy=h*(.73+f*.135+v*.185+Math.sin(i*10.7)*.035)
 ctx.globalAlpha=.65*Math.sin(v*Math.PI)
 shine(xx,yy,1.5+i%3,'40,196,255',.8)
 }
 ctx.globalAlpha=1
 for(let i=0;i<30;i++){let f=(i*.53)%1;shine(w*(.74+.25*f),h*(.114+f*.023+Math.sin(i)*.009),3+i%5,'255,175,74',.43+.42*Math.sin(time*.002+i))}
 ctx.restore()
 }
 }
 function loop(t){
 frame=0;if(!canvas||paused||blocked||!visible)return
 if(t-at>31){time+=Math.min(t-at,60);at=t;x+=(tx-x)*.1;y+=(ty-y)*.1;paint()}
 frame=requestAnimationFrame(loop)
 }
 function resume(){if(canvas&&!frame&&!paused&&!blocked&&visible)frame=requestAnimationFrame(loop)}
 const stop=()=>{observer?.disconnect();cancelAnimationFrame(frame);frame=0;canvas=ctx=layer=null}
 function start(){
 canvas=document.querySelector('#routeMap');ctx=canvas.getContext('2d')
 let host=canvas.parentElement;cache();observer=new ResizeObserver(cache);observer.observe(host)
 host.onpointermove=e=>{if(small)return;let r=host.getBoundingClientRect();tx=((e.clientX-r.left)/w-.5)*13;ty=((e.clientY-r.top)/h-.5)*9}
 host.onpointerleave=()=>{tx=ty=0};resume()
 }
 document.addEventListener('visibilitychange',()=>{visible=!document.hidden;resume()})
 return {start,stop,get paused(){return paused},toggle(el){paused=!paused;el.innerHTML=ic(paused?'play':'pause');el.setAttribute('aria-label',(paused?'Phát':'Tạm dừng')+' hiệu ứng');resume()},suspend(b){blocked=b;resume()}}
})()
