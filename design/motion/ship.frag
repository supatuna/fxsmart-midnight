in vec3 n,p,col,glow;
in float selectBay;
uniform vec3 eye;
uniform float lift;
out vec4 frag;
void main(){
 if(p.y<0.)discard;
 vec3 N=normalize(n),E=normalize(eye-p);
 if(dot(N,E)<0.)N=-N;
 vec3 L=normalize(vec3(-.46,1.,.38));
 float diff=max(0.,dot(N,L));
 float side=max(0.,dot(N,normalize(vec3(.9,.22,-.25))));
 float edge=pow(1.-abs(dot(N,E)),4.);
 float spec=pow(max(0.,dot(N,normalize(E+L))),23.);
 vec3 light=vec3(.039,.113,.34)+diff*vec3(.31,.41,.63)+vec3(.098,.279,.43)*side;
 vec3 base=col*light;
 float warm=1.-smoothstep(.06,1.34,abs(p.x+4.59));
 warm+=.43*(1.-smoothstep(.01,.66,abs(p.x-6.73)));
 vec3 refl=vec3(.28,.55,1.)*(spec*.21+edge*.061);
 vec3 lit=pow(max(vec3(.0),base+refl),vec3(.50))+.95*glow;
 lit+=warm*vec3(.22,.127,.054)*(1.-smoothstep(.92,2.,p.y));
 lit=mix(lit,vec3(.01,.81,.94)*(.27+lit.b*.77+diff*.22),lift*selectBay);
 lit+=vec3(.01,.54,.69)*lift*smoothstep(0.,1.,1.-abs(p.x-1.74)*.63)*(1.-smoothstep(.89,1.37,p.y));
 frag=vec4(lit,1.);
}
