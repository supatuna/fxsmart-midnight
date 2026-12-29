layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 color;
layout(location=3) in vec3 emission;
layout(location=4) in float cargo;
uniform mat3 basis;
uniform vec3 eye;
uniform vec2 center;
uniform float lift,time;
out vec3 n,p,col,glow;
out float selectBay;
void main(){
 p=pos;
 selectBay=1.-smoothstep(.1,.8,abs(cargo-7.));
 p.y+=lift*selectBay*1.54;
 p.y+=.021*sin(time*1.36)+.005*sin(time*1.12)*p.x+.008*cos(time*1.18)*p.z;
 vec3 d=(p-eye)*basis;
 float w=-d.z;
 vec2 sc=vec2(1490./800.,1490./450.)*d.xy+vec2(center.x/800.-1.,1.-center.y/450.)*w;
 gl_Position=vec4(sc,w-1.,w);
 n=norm;
 col=color;
 glow=emission;
}
