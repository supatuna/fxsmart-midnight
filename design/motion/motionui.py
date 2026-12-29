from stage import *
import re
ico=dict(re.findall(r"\b([a-z]+):'(<[^']+>)'",(fx/'app.js').read_text()))
wht='#f3f8ff';gray='#acc4df';mut='#93adcd';mint='#4de2c3';cyan='#5ceaff';warm='#ffbf63'
def txt(x,y,v,size=20,color=wht,bold=400,anchor='start',sp=-.4):
 return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{bold}" text-anchor="{anchor}" letter-spacing="{sp}">{v}</text>'
def rect(x,y,w,h,r=0,fill='#102237',border='none',op=1):
 return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{border}" opacity="{op}"/>'
def disc(x,y,r,fill,st='none',op=1):
 return f'<circle cx="{x}" cy="{y}" r="{r}" opacity="{op}" fill="{fill}" stroke="{st}"/>'
def icon(name,x,y,d=21,color=wht,weight=1.65):
 return f'<g transform="translate({x-d/2} {y-d/2}) scale({d/24})" stroke-linecap="round" stroke-linejoin="round" color="{color}" stroke="{color}" stroke-width="{weight}" fill="none">{ico[name]}</g>'
def l(x,y,a,b,c,w=1):
 return f'<path d="M{x} {y}L{a} {b}" stroke="{c}" stroke-width="{w}"/>'
def alpha(top,bottom,op=1):
 return f'<defs><linearGradient id="alpha" x1="0" y1="0" x2="0" y2="1"><stop stop-color="{top}"/><stop offset="1" stop-color="{bottom}" stop-opacity="{op}"/></linearGradient></defs>'
def header():
 logo=(fx/'icon.svg').read_text().split('40 40">')[-1].split('</svg>')[0]
 body=rect(0,0,1600,83,0,'#040e1f','none',.96)+l(0,82,1600,82,'#223454')
 body+='<g transform="translate(73 18) scale(1.12)">'+logo+'</g>'+txt(125,52,'FXSmart',32,wht,700,sp=-1.4)
 for n,x,lab in [('ledger',455,'Sổ thanh toán'),('bank',660,'Tỷ giá'),('swap',798,'So sánh'),('line',951,'Dòng tiền')]:
  body+=icon(n,x,42,22,gray)+txt(x+21,48,lab,19,gray,400)
 body+=rect(1215,23,147,37,17,'#0c213a','#213c59')+icon('demo',1238,41,17,'#b8cce6')+txt(1253,47,'Dữ liệu mẫu',16,'#c5d9ee',400)
 body+=disc(1404,41,16,'#1b4d92')+icon('pause',1404,41,15)+icon('bell',1455,41,24)+disc(1462,34,4,cyan,'#071027')
 body+=disc(1505,41,22,'#8aceff')+txt(1505,47,'MA',16,'#071931',700,'middle')
 return svg(1600,83,body)
head=header()
under=svg(160,4,rect(0,0,160,3,1,cyan))
def table():
 body=rect(0,0,1600,370,0,'#040c19','none',.99)
 body+=txt(76,44,'Tất cả',19,wht,700)+rect(145,23,26,26,7,'#0f3156')+txt(158,42,'8',16,cyan,700,'middle')
 body+=txt(209,44,'Phải trả',19,gray)+txt(327,44,'Phải thu',19,gray)
 body+=l(76,72,1524,72,'#20334e')+l(76,71,176,71,cyan,3)
 body+=rect(1082,13,281,46,10,'#071527','#29415c')+icon('search',1109,36,21,gray)+txt(1133,42,'Tìm đối tác, hợp đồng…',17,mut)
 body+=rect(1382,13,142,46,10,'#071527','#29415c')+icon('filter',1411,36,20)+txt(1434,42,'Bộ lọc',17,wht)
 body+=rect(76,73,1448,50,0,'#0a1629')+l(76,123,1524,123,'#20334e')
 for x,name,k in [(96,'Đối tác / Hợp đồng',0),(418,'Loại',0),(618,'Hạn thanh toán',0),(1020,'Giá trị (USD)',1),(1243,'Dự kiến (VND)',1),(1464,'So với dự toán',1)]:
  body+=txt(x,105,name,16,gray,400,'end' if k else 'start')
 body+=icon('sort',755,99,15,gray)
 for j,(name,ref,typ,date,qty,cost,dif) in enumerate([('Sakura Trading','NK-001','Phải trả','24/12/2026','20.000','524.800.000','Dư 200.000'),('Nordic Wood','XK-002','Phải thu','25/12/2026','10.000','258.700.000','Thêm 1.200.000'),('Hanseong Tech','NK-003','Phải trả','26/12/2026','35.000','917.500.000','Vượt 1.800.000')]):
  y=165+j*82
  body+=l(76,y+41,1524,y+41,'#1a2d45')
  body+=rect(96,y-21,42,42,12,'#13243d')
  if j==0:
   for i in range(6):body+=f'<ellipse cx="117" cy="{y-8}" rx="4.4" ry="7" transform="rotate({i*60} 117 {y})" fill="#f1afc1"/>'
   body+=disc(117,y,3,'#ffe09e')
  elif j==1:body+=f'<path d="M117 {y-15}l12 24h-24zM117 {y}v13" fill="#55dac7" stroke="#48dcc4" stroke-width="2"/>'
  else:body+=txt(117,y+6,'H',20,cyan,700,'middle')
  body+=txt(153,y-1,name,18,wht,700)+txt(153,y+21,ref,15,mut)
  c=mint if j==1 else warm
  body+=rect(412,y-17,117,34,9,'#082f33' if j==1 else '#29251e')+icon('in' if j==1 else 'out',431,y,16,c,2)+txt(447,y+6,typ,16,c)
  body+=txt(618,y+6,date,18,wht)
  body+=txt(1020,y+6,qty,19,wht,700,'end')+txt(1243,y+6,cost,18,wht,400,'end')
  body+=txt(1464,y+6,dif,17,mint if j<2 else '#ff9898',700,'end')+icon('next',1505,y,17,mut)
 return svg(1600,370,body)
book=table()
def cap(n):
 body=txt(0,49,['Sổ thanh toán','Sakura Trading','Dòng tiền quốc tế'][n],42,wht,700,sp=-1.8)
 if n==0:body+=rect(315,9,187,44,11,'#071732','#254363')+icon('calendar',339,31,19,gray)+txt(359,37,'Tháng 12, 2026',16,wht)+icon('down',481,31,15)
 else:body+=txt(0,91,['','NK-001    /    Thanh toán ngày 24/12/2026','NK-001    /    Sakura Trading'][n],20,gray)
 return svg(600,110,body)
titles=[cap(j) for j in range(3)]
def value(n,j):
 label,v,unit,c,tag=[[
 ('Tổng phải trả','128.500','USD',warm,'out'),('Tổng phải thu','82.500','USD',mint,'in')],[
 ('Chưa chốt tỷ giá','20.000','USD',cyan,'cube'),('Chi thêm nếu USD tăng 100 đ','2.000.000','VND',warm,'up')],[
 ('Tuyến thanh toán','TP.HCM → Tokyo','',cyan,'world'),('Giá trị phải trả','20.000','USD',warm,'out')]][n][j]
 body=disc(14,16,14,'#112841')+icon(tag,14,16,18,c,2)+txt(41,24,label,22,'#bfd3eb')
 size=61 if not j else 51
 if not unit:size=47
 body+=txt(0,92,v,size,wht,700,sp=-2.2)
 if unit:
  offset=[[242,183],[218,260],[0,183]][n][j]
  body+=txt(offset,92,unit,round(size*.61),'#c8e3ff',700,sp=-.9)
 return svg(560,110,body)
vals=[[value(j,k) for k in range(2)]for j in range(3)]
shade=program(quad,"""in vec2 px;out vec4 frag;void main(){
 float m=1.-smoothstep(265.,854.,px.x);m=.955*m+.185*(1.-m);
 m=mix(m,1.,smoothstep(459.,600.,px.y));
 m=mix(m,.95,1.-smoothstep(14.,151.,px.y));
 frag=vec4(vec3(.0157,.047,.098)*m,m);
}""")
tag=svg(250,51,rect(1,1,248,49,13,'#05233b','#388fa6')+icon('cube',29,25,24,cyan)+txt(52,32,'NK-001',17,wht,700)+txt(128,32,'20.000 USD',17,cyan,700))
connector=program(quad,"""in vec2 px;out vec4 frag; uniform vec2 start,finish;uniform float opacity,t;
void main(){vec2 delta=finish-start;float u=clamp(dot(px-start,delta)/dot(delta,delta),0.,1.);
 float d=length(px-start-u*delta), r=length(px-start);
 float a=1.-smoothstep(.2,1.45,d);
 a=max(a,exp(-r*.122)+1.-smoothstep(4.,5.,r));
 a+=exp(-abs(r-(10.+7.*fract(t)))*1.15)*.7*(1.-fract(t));a=clamp(a,0.,1.)*opacity;
 frag=vec4(a*vec3(.57,1.,1.),a);}""")
focus=svg(1450,82,rect(0,0,1448,81,1,'#2897ff','#3f9eff',.125)+rect(0,1,4,80,2,cyan))
def mapField():
 land=json.loads((fx/'assets/land.js').read_text().split('land=')[1].strip().rstrip(';'))
 S=[]
 for x in range(0,1860,156):S.append(l(x,0,x,980,'#143658',.65))
 for y in range(0,980,129):S.append(l(0,y,1860,y,'#143658',.65))
 for x,y in zip(land[::2],land[1::2]):
  px=883+(x*.1-106.7)*13.6;py=527-(y*.1-10.8)*12.1
  if 0<px<1860 and 0<py<980:S.append(disc(round(px,2),round(py,2),2.36,'#3a95df'))
 return svg(1860,980,''.join(S))
land=mapField()
mapBack=svg(1600,900,'<defs><radialGradient id="g" cx=".67" cy=".4" r=".6"><stop stop-color="#0d3866"/><stop offset=".6" stop-color="#061932"/><stop offset="1" stop-color="#030d20"/></radialGradient></defs>'+rect(0,0,1600,900,0,'url(#g)'))
route=program(quad,"""in vec2 px;out vec4 frag;uniform vec2 src,dst;uniform float t,fade,sweep;
vec2 path(float k){vec2 v=dst-src;return mix(src,dst,k)+vec2(v.y,-v.x)*.215*4.*k*(1.-k);}
void main(){
 vec2 v=dst-src;
 float k=clamp(dot(px-src,v)/dot(v,v),0.,1.);
 float w=min(k,sweep);
 float d=length(px-path(w));
 float ds=length(px-src),de=length(px-dst);
 float ping=abs((fract(k*12.)-.5)*2.);
 float dash=(1.-smoothstep(.3,1.3,length(px-path(k))))*.45*step(ping,.52);
 float line=(1.-smoothstep(1.,2.39,d))+.48*exp(-d*.094);
 float wave=fract(t*.81);
 float hx=abs(min(ds,de)-(12.+wave*29.));
 float a=clamp((line+dash+exp(-hx*.78)*.88*(1.-wave))*fade,0.,1.);
 vec3 c=a*vec3(.15,.89,1.);
 float r=length(px-path(sweep));
 c+=vec3(.59,.94,1.)*exp(-r*.078)*fade;
 float h=1.55*exp(-min(de,ds)*.071)+1.-smoothstep(6.,8.,min(ds,de));
 c+=h*fade*(ds<de?vec3(.19,.9,1.):vec3(1.,.63,.26));
 c+=vec3(1.)*(1.-smoothstep(3.,6.,min(min(ds,de),r)))*fade;
 frag=vec4(c,min(1.,a+h*fade));}""")
city=[svg(196,50,txt(3,33,name,24,wht,700)) for name in ['TP.HCM','Tokyo']]
def ui(t,turn,lift,climb,project):
 fade=smooth(t,8.78,10.24)
 zoom=1.+.56*(1.-smooth(t,8.84,10.94))-.009*(t-10.94)
 if fade>0:
  put(mapBack,opacity=fade)
  put(land,1040-1110*zoom,345-392*zoom,opacity=.86*fade,k=zoom)
  sx,sy=(1040-227*zoom,345+135*zoom);ex,ey=(1040+221.8*zoom,345-166.3*zoom)
  use(route,t=t,fade=fade,sweep=smooth(t,9.93,12.5),src=(sx,sy),dst=(ex,ey));DrawArrays(4,0,3)
  put(city[0],sx+20,sy-18,smooth(t,9.8,10.4));put(city[1],ex+20,ey-24,smooth(t,10.58,11.05))
 use(shade);DrawArrays(4,0,3)
 put(head)
 slide=smooth(t,8.85,9.72)
 put(under,441+494*slide,79,1,1.-.18*slide)
 for phase in range(3):
  for j,item in enumerate([titles[phase],*vals[phase]]):
   start=[-.85,3.94,9.1][phase]+.094*j;end=[3.49,8.52,15.5][phase]+.057*j
   q=smooth(t,start,start+.643);u=smooth(t,end,end+.52)
   y=[[148,254,391],[135,268,399],[135,268,399]][phase][j]
   put(item,76,y+21*(1.-q)-25*u,q*(1.-u))
 if lift>.24:
  a=smooth(t,5.04,5.68)*(1.-smooth(t,7.83,8.18))
  pin=project([1.74,2.124+1.54*lift,0.])
  end=(pin[0]+94,pin[1]-64)
  use(connector,start=pin,finish=end,t=t,opacity=a);DrawArrays(4,0,3);put(tag,end[0]-6,end[1]-29+10*(1-a),a)
 put(book,0,598);put(focus,76,722,smooth(t,3.05,3.7))
