in vec2 px;
uniform vec2 center;
uniform mat3 basis;
uniform vec3 eye;
uniform sampler2D skyline;
uniform float time,pan;
out vec4 frag;
float hash(vec2 p) {
 vec3 p3=fract(p.xyx*.1031); p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
 vec3 r=basis*vec3(px.x-center.x,center.y-px.y,-1490.);
 float v=r.y*.00067;
 float horizon=exp(-abs(v)*21.);
 vec3 col=mix(vec3(.022,.072,.169),vec3(.124,.365,.635),horizon);
 float hl=px.x-pan;
 if(v>-.001){
 float ray=noise(vec2(hl*.003,v*47.))*.6+noise(vec2(hl*.006,v*84.))*.2+noise(vec2(hl*.034,v*264.))*.2;
 col+=ray*vec3(.028,.067,.09);
 col+=vec3(.11,.13,.14)*exp(-abs(hl-1160.)*.004)*horizon;
 float star=hash(floor(vec2(hl,px.y))*.4);
 col+=smoothstep(.997,1.,star)*.2;
 vec4 coast=texture(skyline,vec2((hl+1300.)/4600.,(206.-v*1510.)/214.)).bgra;
 col=col*(1.-coast.a)+coast.rgb;
 }else{
 vec2 p=(eye-r*(eye.y/r.y)).xz;
 float x=p.x, z=abs(p.y);
 vec2 q=p+vec2(time*1.2,0.);
 float swell=noise(q*vec2(.65,2.)+time*.37);
 float a=noise((q+vec2(.08,.17)*swell)*vec2(2.1,6.)-time*.63);
 float b=noise(q*vec2(9.,13.)-time*1.16);
 float c=noise(q*vec2(19.,36.)+vec2(a*.78,time*.6));
 float wave=swell*.22+a*.28+b*.30+c*.20;
 wave=mix(.465,wave,.38+.62*smoothstep(.0,.25,-v));float glit=smoothstep(.53,.87,wave);
 col=vec3(.009,.055,.129)+vec3(.019,.13,.236)*wave+vec3(.018,.12,.215)*glit;
 col+=vec3(.078,.235,.391)*horizon*(.43+wave);
 float dist=1.-smoothstep(.002,.22,-v);
 float reflect=hl+(wave-.5)*abs(v)*290.+sin(time+a)*2.;
 float light=noise(vec2(reflect*.036,41.));
 col+=vec3(1.,.59,.22)*dist*pow(max(0.,light+.13),6.)*(glit+.09)*1.6;
 col+=vec3(.12,.39,.76)*dist*pow(max(0.,1.-light),3.)*glit*.8;
 float trail=max(0.,8.06-x);
 float side=z-1.31+.107*pow(max(0.,x-4.52),2.);
 float hull=(1.-smoothstep(-.36,1.68,side+(wave-.5)*.95))*smoothstep(-11.,-6.8,x)*(1.-smoothstep(7.7,8.5,x));
 col*=1.-.63*hull;
 float pool=exp(-abs(p.x+4.65+(wave-.5))*.95)*exp(-.43*abs(p.y-1.41));
 col+=vec3(1.,.53,.21)*pool*(glit*.65+.06);
 float froth=(swell-.5)*.93+(b-.5)*.36;
 float line=exp(-abs(side+froth*.6)*2.73);
 float fan=exp(-abs(side-trail*.182+.67*froth)*3.4);
 float surf=exp(-abs(side-trail*.29+froth*1.3)*1.8)*.24;
 float wake=(1.-smoothstep(.5,2.64,z+froth))*smoothstep(6.92,8.7,-x);
 float foam=(line+fan*.61+wake*.92+surf)*(1.-smoothstep(7.84,8.25,x))*(1.-smoothstep(9.,30.,-x));
 float crest=smoothstep(.16,.84,foam*(b+.32)+(c-.5)*.55);
 col=mix(col,vec3(.041,.448,.73),max(foam*.43,crest));
 col+=vec3(.41,.48,.41)*crest*wave*1.46;
 }
 frag=vec4(col,1.);
}
