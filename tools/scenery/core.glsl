#version 300 es
precision highp float; precision highp int; out vec4 O;
uniform vec4 box; uniform vec2 pix; uniform float off; uniform vec2 tilt; uniform vec3 C[10];
#define PI 3.14159265
float h1(vec3 p){ p=fract(p*vec3(.1031,.11369,.13787)+.1); p+=dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
vec3 h3(vec3 p){ return vec3(h1(p),h1(p+31.7),h1(p+71.3)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return ns(p)*.5+ns(p*2.03+7.)*.27+ns(p*4.1+3.)*.15+ns(p*8.3)*.08; }
vec3 vor(vec3 p){ vec3 i=floor(p),f=fract(p); float a=9.,b=9.,id=0.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ vec3 g=vec3(x,y,z),r=g+h3(i+g)*.8-f; float d=dot(r,r); if(d<a){b=a;a=d;id=h1(i+g+3.3);}else if(d<b)b=d; } return vec3(sqrt(a),sqrt(b),id); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float E(vec3 p,vec3 c,vec3 r){ p-=c; float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
float K(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 q=p-a,d=b-a; float t=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*t)-mix(r1,r2,t); }
float Q(vec3 p,vec3 a,vec3 b,vec3 c,float r1,float r2){ float d=1e3; vec3 o=a; float ro=r1; for(int i=1;i<=7;i++){ float t=float(i)/7.; vec3 n=mix(mix(a,b,t),mix(b,c,t),t); float rn=mix(r1,r2,t); d=min(d,K(p,o,n,ro,rn)); o=n; ro=rn; } return d; }
float B(vec3 p,vec3 c,vec3 h,float r){ vec3 q=abs(p-c)-h+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float Cy(vec3 p,vec3 c,float r,float h,float e){ p-=c; vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e; return min(max(d.x,d.y),0.)+length(max(d,0.))-e; } // upright
float Cz(vec3 p,vec3 c,float r,float h,float e){ return Cy(p.xzy,c.xzy,r,h,e); } // facing the camera
float Cx(vec3 p,vec3 c,float r,float h,float e){ return Cy(p.yxz,c.yxz,r,h,e); } // lying along x
float To(vec3 p,vec3 c,float R,float r){ p-=c; return length(vec2(length(p.xy)-R,p.z))-r; }
vec2 rot(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }
vec2 U(vec2 a,vec2 b){ return a.x<b.x?a:b; }
vec2 U(vec2 a,float d,float m){ return d<a.x?vec2(d,m):a; }
struct M{ vec3 c; float s,g,e,t; }; // colour, shine, gloss, glow, see-through light
vec2 map(vec3 p);
M mat(float id,vec3 p,vec3 n);
//MAP
// ready-made surfaces: id = kind*10 + colour number
M surf(float id,vec3 p,vec3 n){ int k=int(floor(id/10.+.001)); vec3 c=C[clamp(int(mod(id+.01,10.)),0,9)]; M m=M(c,.12,18.,0.,0.); float f=fbm(p*.35),g=fbm(p*1.3+9.);
 if(k==1){ m.c=c*(.86+.28*g); }
 else if(k==2||k==21){ vec3 q=k==2?p:p.yxz; float r=fbm(vec3(q.x*.045,q.y*.55,q.z*.55)+4.); float w=sin((r*9.+q.y*.35)*6.); m.c=c*(.72+.30*r+.13*w)*(.9+.2*ns(vec3(q.x*.4,q.y*5.,q.z*5.))); m.s=.1; }
 else if(k==3){ float r=ns(vec3(p.x*.16,p.y*.9,p.z*.9)); float v=fbm(vec3(p.x*.12,p.y*.6,p.z*.6)+2.); m.c=c*(.45+1.0*v)*(.8+.35*r); m.c=mix(m.c,vec3(.12,.2,.05),smoothstep(.55,.75,fbm(p*.12+5.))*smoothstep(.2,.9,n.y)*.8); m.s=.05; }
 else if(k==4){ float r=length(p.xy)+1.6*fbm(p*.2); float w=.5+.5*sin(r*2.6); m.c=c*(.68+.36*w)*(.9+.2*g); float cr=abs(sin(atan(p.y,p.x)*3.5+f*2.)); m.c*=.8+.2*smoothstep(.0,.06,cr); m.s=.08; }
 else if(k==5){ float v=fbm(p*.11+3.); m.c=c*(.55+.55*v+.4*g)*(.92+.12*ns(p*4.)); m.c=mix(m.c,C[9],smoothstep(.52,.72,fbm(p*.09+11.))*smoothstep(.1,.8,n.y)*step(.001,C[9].x+C[9].y)*.75); m.s=.07; }
 else if(k==6){ m.c=c*(.55+.9*g); m.s=.12; m.t=.4; }
 else if(k==7){ m.c=c*(.82+.2*f); m.s=1.; m.g=46.; m.c*=.75+.45*smoothstep(-.3,.9,n.y); m.c=mix(m.c,vec3(.25,.11,.05),smoothstep(.6,.78,fbm(p*.2+7.))*.5); }
 else if(k==8){ m.c=c*(.95+.08*f); m.s=.85; m.g=70.; }
 else if(k==9){ m.c=c*(.7+.5*pow(1.-abs(n.z),2.)); m.s=1.6; m.g=120.; m.t=.5; }
 else if(k==10){ vec2 q=abs(n.x)>.7?p.zy:p.xy; if(abs(n.y)>.7) q=p.xz; q/=vec2(9.,4.5); q.x+=.5*mod(floor(q.y),2.); vec2 i=floor(q),e=fract(q); float h=h1(vec3(i,3.)); float b=smoothstep(0.,.07,min(e.x,1.-e.x))*smoothstep(0.,.13,min(e.y,1.-e.y)); m.c=mix(vec3(.42,.39,.35),c*(.68+.5*h)*(.8+.4*g),b); m.s=.05; }
 else if(k==11){ m.c=c*(.86+.2*f)*(.93+.07*sin(p.x*5.)*sin(p.y*5.)); m.s=.05; m.t=.25; }
 else if(k==12){ float a=ns(vec3(p.x*.5,p.y*4.2,p.z*4.2)),b=ns(vec3(p.x*3.6+p.y*1.4,p.y*.9,p.z*3.)); m.c=c*(.42+.62*a+.36*b); m.s=.12; }
 else if(k==13){ m.c=c*(.93+.09*g); m.s=.25; m.g=12.; m.t=.35; }
 else if(k==14){ m.c=c*(.84+.2*g)*(.9+.2*ns(p*6.)); m.s=.04; }
 else if(k==15){ m.c=c; m.e=1.; }
 else if(k==16){ m.c=c*(.8+.3*g); m.s=.25; }
 else if(k==17){ vec2 q=vec2(p.x+p.z*.0,p.y)/vec2(6.,4.); q.x+=.5*mod(floor(q.y),2.); vec2 i=floor(q),e=fract(q); float h=h1(vec3(i,1.)); m.c=c*(.65+.45*h)*(.55+.55*smoothstep(0.,.35,e.y))*(.8+.2*smoothstep(0.,.1,min(e.x,1.-e.x))); m.s=.08; }
 else if(k==18){ m.c=c*(.5+.6*g+.35*ns(vec3(p.x*3.,p.y*.8,p.z*3.))); m.s=.06; m.t=.3; }
 else if(k==19){ m.c=c*(.6+.5*f+.35*g); vec3 v=vor(p*.16); m.c=mix(m.c,vec3(.4,.36,.32)*(.6+.6*v.z),smoothstep(.34,.26,v.x)*step(.55,v.z)); m.s=.03; }
 else if(k==20){ m.c=mix(vec3(.05,.08,.12),c,clamp(.25+.012*(p.y*.9+p.x*.6)+.25*f,0.,1.)); m.s=1.3; m.g=90.; }
 return m; }
vec3 N(vec3 p){ vec2 e=vec2(.05,-.05)*max(1.,2./pix.x*box.z); return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
vec4 shade(vec2 xy){ vec3 ro=vec3(xy,0.),rd=vec3(0,0,-1); float D=float(DEPTH); float ct=cos(tilt.x),st=sin(tilt.x); 
 // look from a little above: things stay standing on y = 0
 rd=vec3(0,-st,-ct); vec3 up=vec3(0,ct,-st); ro=vec3(xy.x,0,0)+up*xy.y*(1./1.)-rd*D; { float cy=cos(tilt.y),sy=sin(tilt.y); ro.xz=mat2(cy,-sy,sy,cy)*ro.xz; rd.xz=mat2(cy,-sy,sy,cy)*rd.xz; }
 float t=0.; vec2 h; bool hit=false; for(int i=0;i<STEPS;i++){ h=map(ro+rd*t); if(h.x<.012){ hit=true; break; } t+=h.x*STEPK; if(t>2.*D) break; } if(!hit) return vec4(0);
 vec3 p=ro+rd*t,n=N(p); M m=mat(h.y,p,n); vec3 L=normalize(vec3(.42,.78,.62)); { float cy=cos(tilt.y),sy=sin(tilt.y); L.xz=mat2(cy,-sy,sy,cy)*L.xz; }
 float ao=0.,w=1.; for(int i=1;i<=5;i++){ float d=float(i)*float(i)*.35*AOS; ao+=max(0.,d-map(p+n*d).x)/d*w; w*=.72; } ao=clamp(1.-ao*.42,0.,1.);
 float sh=1.,s=.6*AOS; for(int i=0;i<26;i++){ float d=map(p+n*.12+L*s).x; sh=min(sh,.5+.5*d/(s*.13)); if(sh<.01) break; s+=clamp(abs(d),.5*AOS,6.*AOS); if(s>D) break; } sh=clamp(sh,0.,1.); sh=sh*sh*(3.-2.*sh);
 float df=clamp(dot(n,L),0.,1.),wr=clamp((dot(n,L)+m.t)/(1.+m.t),0.,1.); vec3 V=-rd,H=normalize(L+V); float fr=pow(1.-clamp(dot(n,V),0.,1.),4.);
 vec3 sky=mix(vec3(.30,.26,.22),vec3(.50,.62,.80),n.y*.5+.5); vec3 c=m.c*(vec3(1.75,1.6,1.36)*mix(df,wr,step(.001,m.t))*mix(sh,1.,m.t*.25)+sky*.72*ao+vec3(.10)*clamp(n.z,0.,1.)*ao);
 vec3 rf=reflect(rd,n); vec3 en=mix(vec3(.25,.22,.2),mix(vec3(.75,.85,1.),vec3(1.2),smoothstep(.3,.9,rf.y)),smoothstep(-.15,.3,rf.y));
 c+=m.s*(vec3(1.3,1.22,1.1)*pow(clamp(dot(n,H),0.,1.),m.g)*sh*1.0+en*(.05+.5*fr)*ao*.6*mix(vec3(1.),m.c*2.,step(.99,m.s)*.5)); c=mix(c,m.c*1.5,m.e);
 c=c/(1.+c*.35)*1.16; float lu=dot(c,vec3(.3,.6,.1)); c=mix(vec3(lu),c,1.04);
#ifdef DIM
 c*=vec3(.46,.48,.54);
#endif
#ifdef FADE
 return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),clamp(FADE,0.,1.));
#endif
 return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }
void main(){ vec4 a=vec4(0); vec2 f=vec2(gl_FragCoord.x,gl_FragCoord.y+off); for(int x=0;x<SS;x++)for(int y=0;y<SS;y++){ vec2 q=(f-.5+(vec2(x,y)+.5)/float(SS))/pix; vec4 s=shade(box.xy+q*box.zw); a+=vec4(s.rgb*s.a,s.a); } O=a/float(SS*SS); }
