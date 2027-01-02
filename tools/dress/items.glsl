// What heroes can put on (the dress up room). One sculpture for both: tools/dress/bake.js makes the 2D pictures, tools/cruise3d/mesh.js dress the 3D shapes.
// ITEM: 1 cap, 2 beanie, 3 cowboy hat, 4 top hat, 5 crown, 6 party hat, 7 wizard hat, 8 bunny ears; 11 cool shades, 12 round glasses, 13 star glasses, 14 goggles;
// 21 leather belt, 22 tool belt, 23 champion belt, 24 space belt, 25 rainbow belt; 31 trainers, 32 rain boots, 33 cowboy boots, 34 moon boots, 35 bunny slippers (SHAFT 1: the part round the shin);
// 41 bow tie, 42 medal, 43 scarf, 44 backpack.  HEAD: 0 person, 1 Pete, 2 Kit, 3 Owlivia, 4 Sprocket, 5 a dinosaur (one round of the glasses, seen from the side).
// Same space as the hero parts in tools/heroes: y up, face to +z; feet and shins point along +x. OCC 1 adds the body itself as material 99, which hides what is behind it and is not drawn.
#define PI 3.14159265
float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return ns(p)*.5+ns(p*2.03+7.)*.28+ns(p*4.1+3.)*.15+ns(p*8.3)*.07; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float ell(vec3 p,vec3 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 q=p-a,d=b-a; float t=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*t)-mix(r1,r2,t); }
float bx(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float bx2(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float disc(vec3 p,float r,float h,float e){ vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h)+e; return length(max(d,0.))+min(max(d.x,d.y),0.)-e; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
float star(vec2 p,float r){ float a=atan(p.x,p.y),k=PI/5.; a=abs(mod(a+k,2.*k)-k); p=length(p)*vec2(sin(a),cos(a)); vec2 A=vec2(0,r),B=r*.5*vec2(sin(k),cos(k)); vec2 e=B-A,w=p-A; return (e.x*w.y-e.y*w.x)/length(e); }
vec2 U(vec2 a,float d,float m){ return d<a.x?vec2(d,m):a; }
// an oval ring or wall round the y axis: how far from the oval with half axes r
float oval(vec3 p,vec2 r){ float k=length(p.xz/r); return (k-1.)*length(p.xz)/max(k,.01); }
// materials. Painted in the player's colour: 1 cloth, 2 shiny, 3 leather, 4 fluffy, 5 knitted, 6 cloth with a pattern. Never painted: 10 gold, 11 steel, 12 black rubber, 13 white, 14 brown leather, 15 dark glass, 16 light, 17 fluffy white, 18 rainbow, 19 black cloth, 20 pink, 21 jewel (painted), 99 the body
float torso(vec3 p){ vec3 q=vec3(abs(p.x),p.yz); float d=ell(p-vec3(0,22,-.4),vec3(11.3,14.5,7.5)); d=smin(d,cone(p*vec3(1.,1.,1.28),vec3(0,-1,0),vec3(0,12,0),7.8,8.3),5.); d=smin(d,ell(q-vec3(4.9,26.,2.9),vec3(5.6,4.4,4.2)),4.); d=smin(d,cone(q,vec3(2.,35.4,-1.4),vec3(11.4,32.4,-.6),3.,4.4),4.); return d; }
float neckD(vec3 p){ return cone(p,vec3(0,33,-1.),vec3(0,48,.6),3.6,3.4); }
float body(vec3 p){
#if ITEM<20
 vec3 q=vec3(abs(p.x),p.yz);
#if HEAD==1
 float d=ell(p-vec3(0,3.4,-1.4),vec3(7.6,7.6,8.4)); d=smin(d,cone(p,vec3(0,-.6,4.),vec3(0,-1.7,14.2),5.,2.8),3.5); return d;
#elif HEAD==2
 float d=ell(p-vec3(0,1.4,-1.),vec3(8.6,7.5,7.8)); return smin(d,ell(q-vec3(1.55,-3.7,7.1),vec3(2.1,1.7,1.8)),1.);
#elif HEAD==3
 float d=ell(p-vec3(0,1.2,-1.),vec3(9.1,8.4,8.2)); return min(d,cone(p,vec3(0,.6,7.),vec3(0,-3.,10.2),1.3,.4));
#elif HEAD==4
 return bx(p-vec3(0,1,0),vec3(8.2,8.4,7.6),4.2);
#else
 float d=ell(p-vec3(0,4,-1.2),vec3(7.4,7.8,8.6)); d=smin(d,ell(p-vec3(0,-1.3,2.3),vec3(6.1,7.4,6.)),3.); d=smin(d,ell(p-vec3(0,4.6,-2.),vec3(7.8,8.3,8.9)),1.); return min(d,cone(p,vec3(0,1.4,7.5),vec3(0,-2.8,9.3),.5,1.));
#endif
#elif ITEM<30
 return ell(p-vec3(0,1,0),vec3(9.8,30.,8.3));
#elif ITEM<40
 return 1e3;
#else
 return min(torso(p),neckD(p));
#endif
}
#if ITEM<10
float peak(vec3 h,float wide){ vec3 b=h-vec3(0,.5,6.4); b.yz=rot(.20)*b.yz; b.y+=.034*b.x*b.x; float d=max(ell(b*vec3(1,.0001,1),vec3(wide,1.,10.4)),abs(b.y)-.3)-.2; return max(d,-(b.z-.6))*.75; }
vec2 item(vec3 p){
 vec3 h=p-vec3(0,4.4,-1.2); h.yz=rot(.08)*h.yz; vec3 q=vec3(abs(h.x),h.yz); float an=atan(h.x,h.z); vec2 r=vec2(1e3,0.);
#if ITEM==9
 // swim cap: thin rubber, close to the head
 float d=ell(h-vec3(0,-.5,0),vec3(8.9,9.6,10.3)); d-=.10*smoothstep(.5,0.,abs(h.x))*smoothstep(0.,3.,h.y); d=smax(d,-(h.y+1.2+.10*h.z),.3); d=max(d,-ell(h-vec3(0,-1.1,0),vec3(8.3,9.,9.7))); r=vec2(d,2.); r=U(r,max(ell(h-vec3(0,-.5,0),vec3(8.95,9.65,10.35)),max(h.y-5.4+.08*h.z,-h.y+4.1-.08*h.z)),13.);
#elif ITEM==0
 // ski helmet: a hard shell over the ears, vents on top, a soft rim
 float d=ell(h-vec3(0,-.3,-.2),vec3(10.3,11.2,11.8)); d=smax(d,-(h.y-.3+3.6*smoothstep(3.5,-.5,h.z)*-1.-0.),.5); d=max(d,-ell(h-vec3(0,-.9,-.2),vec3(9.,9.7,10.6))); for(int i=0;i<2;i++) d=smax(d,-bx(vec3(q.x-2.4-float(i)*3.,h.y-9.4+float(i)*1.2,h.z+.6),vec3(.55,3.,2.6),.5),.3); r=vec2(d*.9,2.);
 float s=ell(h-vec3(0,-.3,-.2),vec3(10.45,11.35,11.95)); r=U(r,max(s,abs(q.x-5.2)-.45)*.9,13.); float e=h.y-.3-3.6*smoothstep(3.5,-.5,h.z); r=U(r,(max(abs(ell(h-vec3(0,-.3,-.2),vec3(9.9,10.8,11.4)))-.75,abs(e)-.55)-.15)*.8,12.);
#elif ITEM==-1
 // headband
 float c=max(abs(oval(h,vec2(9.3,10.7))-.1)-.5,abs(h.y-2.2+.03*h.z)-1.55)-.3; r=vec2(c*.85,5.); r=U(r,max(c-.1,abs(h.y-2.2+.03*h.z)-.35)*.85,13.);
#elif ITEM==1
 float d=ell(h,vec3(9.5,9.4,10.9)); float sm=abs(mod(an+PI/6.,PI/3.)-PI/6.)*length(h.xz); d+=.22*smoothstep(.34,.06,sm)*smoothstep(.5,1.4,h.y); d=smax(d,-(h.y+.5),.3); d=max(d,-ell(h-vec3(0,-.6,0),vec3(8.7,8.6,10.1))); r=vec2(d,1.);
 r=U(r,peak(h,8.9),1.); r=U(r,ell(h-vec3(0,9.3,0),vec3(1.1,.7,1.1)),1.);
 vec3 s=h-vec3(0,4.6,9.6); s.yz=rot(-.42)*s.yz; r=U(r,max(star(s.xy,2.9),abs(s.z)-.75)-.12,13.);
#elif ITEM==2
 float rb=.30*sin(an*26.); float d=ell(h-vec3(0,-.4,0),vec3(9.6,11.,11.))-rb*smoothstep(10.6,6.,h.y)*.8; d=max(d,-h.y+.3); d=max(d,-ell(h-vec3(0,-1.,0),vec3(8.8,9.8,10.1))); r=vec2(d*.8,5.);
 float c=max(abs(oval(h,vec2(9.9,11.3))-.1)-.85,abs(h.y-1.7)-2.3)-.25-rb; r=U(r,c*.75,5.);
 float f=length(h-vec3(0,12.2,0))-3.5; f+=.55*(ns(h*1.7)-.5)+.3*(ns(h*4.)-.5); r=U(r,f*.7,17.);
#elif ITEM==3
 float w=mix(1.03,.84,smoothstep(0.,11.,h.y)); float d=oval(h,vec2(9.2,10.9)*w)*.95; float top=10.4+.9*cos(h.z*.22)-2.4*exp(-h.x*h.x*.16)-1.4*smoothstep(2.,8.,h.z)*exp(-h.x*h.x*.05); d=smax(d,(h.y-top)*.8,1.6); d=smax(d,-(h.y+.5),.3); d=max(d,-ell(h-vec3(0,-.6,0),vec3(8.6,8.4,10.))); r=vec2(d*.85,3.);
 vec3 b=h; b.y-=.034*b.x*b.x*smoothstep(3.,14.,q.x)-.010*b.z*b.z*.8+.0; float br=max(ell(b*vec3(1,.0001,1),vec3(15.4,1.,18.)),abs(b.y-.1)-.42)-.2; br=max(br,-oval(h,vec2(8.6,10.2))); r=U(r,br*.62,3.);
 r=U(r,(max(abs(oval(h,vec2(9.4,11.1)))-.35,abs(h.y-1.7)-1.1)-.12)*.9,14.); vec3 k=vec3(-abs(h.z),h.y,h.x); r=U(r,max(star(vec2(h.z-1.,h.y-1.9),1.9),abs(q.x-9.7)-.45)-.1,10.);
#elif ITEM==4
 float w=1.+.10*pow(abs(h.y-7.)/8.,2.); float d=oval(h,vec2(9.,10.6)*w); d=smax(d,h.y-15.6,.7); d=smax(d,-(h.y+.5),.3); d=max(d,-ell(h-vec3(0,-.6,0),vec3(8.5,8.4,10.))); r=vec2(d*.9,1.);
 vec3 b=h; b.y-=.028*b.x*b.x*smoothstep(7.,13.,q.x); float br=max(ell(b*vec3(1,.0001,1),vec3(13.2,1.,15.)),abs(b.y)-.38)-.2; br=max(br,-oval(h,vec2(8.5,10.1))); r=U(r,br*.7,1.);
 r=U(r,(max(abs(oval(h,vec2(9.3,10.9)*w))-.3,abs(h.y-2.4)-1.7)-.12)*.9,19.); vec3 k=h-vec3(8.6,2.6,4.6); k.xz=rot(-1.05)*k.xz; r=U(r,bx(k,vec3(1.5,1.9,.5),.3),10.);
#elif ITEM==5
 vec3 c=h-vec3(0,3.2,.3); float pt=abs(mod(an+PI/8.,PI/4.)-PI/8.)/(PI/8.); float top=5.6-3.6*pt*(1.6-.6*pt); float R=oval(c,vec2(8.7,9.8)*(1.+.016*c.y)); float d=max(abs(R)-.5,max(-c.y-1.8,(c.y-top)*.62)); r=vec2((d-.12)*.8,10.);
 r=U(r,(max(abs(R)-.85,abs(abs(c.y+.3)-1.35)-.28)-.12)*.9,10.);
 float ia=floor((an+PI/8.)/(PI/4.))*(PI/4.); vec2 dr=vec2(sin(ia),cos(ia)); float kk=1./length(dr/(vec2(8.7,9.8)*1.09)); vec3 tp=vec3(dr.x*kk,5.9,dr.y*kk); r=U(r,length(c-tp)-.95,21.);
 kk=1./length(dr/vec2(9.25,10.35)); r=U(r,ell(c-vec3(dr.x*kk,-.3,dr.y*kk),vec3(1.05,1.05,1.05)),21.);
#elif ITEM==6
 vec3 c=h-vec3(0,6.2,1.); c.xy=rot(-.12)*c.xy; float k=clamp(c.y/17.,0.,1.); float d=max((length(c.xz)-mix(6.3,.5,k))*.93,max(-c.y,c.y-17.)); r=vec2(d-.1,6.);
 float f=length(c-vec3(0,17.2,0))-2.3; f+=.5*(ns(c*2.)-.5)+.3*(ns(c*4.4)-.5); r=U(r,f*.7,17.); float g=length(vec2(length(c.xz)-6.2,c.y-.2))-.75; g+=.4*(ns(c*3.)-.5); r=U(r,g*.7,17.);
#elif ITEM==7
 float u=clamp(h.y/24.,0.,1.); vec3 c=h; c.z+=7.*u*u*u; c.x+=1.5*sin(u*5.)*u; float d=oval(c,vec2(9.2,10.8)*mix(1.,.06,pow(u,.82))+.05)*.8; d-=.45*sin(c.y*1.3+1.6*sin(an*2.)+2.*ns(c*.2))*smoothstep(4.,9.,c.y)*smoothstep(24.,16.,c.y)*.5; d=smax(d,-(h.y+.5),.3); d=smax(d,h.y-23.6,.6); d=max(d,-ell(h-vec3(0,-.6,0),vec3(8.5,8.4,10.))); r=vec2(d*.7,6.);
 vec3 b=h; b.y+=.011*dot(b.xz,b.xz)*.55+.5*sin(an*3.+1.)*smoothstep(9.,16.,length(b.xz)); b.y-=.7; float br=max(ell(b*vec3(1,.0001,1),vec3(16.,1.,17.5)),abs(b.y)-.36)-.2; br=max(br,-oval(h,vec2(8.5,10.1))); r=U(r,br*.62,1.);
 r=U(r,(max(abs(oval(h,vec2(9.3,10.9)))-.35,abs(h.y-1.7)-1.2)-.12)*.85,14.); r=U(r,(max(bx2(vec2(h.x-3.2*0.,h.y-1.7),vec2(2.2,1.9),.5),-bx2(vec2(h.x,h.y-1.7),vec2(1.3,1.),.3))>0.||h.z<0.)?1e3:max(max(bx2(vec2(h.x,h.y-1.7),vec2(2.2,1.9),.5),-bx2(vec2(h.x,h.y-1.7),vec2(1.3,1.),.3)),abs(h.z-11.1)-.5),10.);
 r=U(r,max(max(bx2(vec2(h.x,h.y-1.7),vec2(2.3,2.),.5),-bx2(vec2(h.x,h.y-1.7),vec2(1.3,1.),.3)),abs(h.z-11.)-.55)-.1,10.);
#elif ITEM==8
 vec3 b=p-vec3(0,2.,-.6); float R=length(vec2(b.x,b.y*.90))-10.2; float d=max(length(vec2(R,b.z))-.95,-b.y-2.5); r=vec2(d*.9,1.);
 vec3 e=vec3(abs(p.x)-4.6,p.y-11.4,p.z+.6); float bend=p.x>0.?1.:0.; e.yz=rot(.10)*e.yz; e.xy=rot(.16)*e.xy; e.z-=bend*.05*pow(max(0.,e.y-7.),2.); float w=3.1*sqrt(max(.02,1.-pow((e.y-7.6)/9.4,2.))); float ea=ell(e-vec3(0,7.6,0),vec3(3.3,9.6,1.7)); ea+=.18*(ns(e*3.5)-.5); ea=smax(ea,-ell(e-vec3(0,7.4,1.9),vec3(2.2,7.6,1.35)),.5); r=U(r,ea*.75,4.); r=U(r,ell(e-vec3(0,7.3,.1),vec3(2.3,7.7,1.0)),20.);
#endif
 return r; }
#elif ITEM<20
#if HEAD==1
const vec3 EY=vec3(3.7,4.3,9.6); const float EW=3.2, EH=2.5, AX=8.1, CU=.07; const vec3 AR=vec3(8.3,3.4,-2.);
#elif HEAD==2
const vec3 EY=vec3(4.1,.6,9.1); const float EW=3.8, EH=3.3, AX=8.9, CU=.055; const vec3 AR=vec3(9.1,1.6,-1.);
#elif HEAD==3
const vec3 EY=vec3(4.15,.6,9.8); const float EW=3.9, EH=3.5, AX=9.3, CU=.05; const vec3 AR=vec3(9.5,2.2,-1.);
#elif HEAD==4
const vec3 EY=vec3(3.7,1.9,9.7); const float EW=3.4, EH=2.8, AX=8.9, CU=.02; const vec3 AR=vec3(9.,2.2,-.6);
#else
const vec3 EY=vec3(3.45,.05,9.0); const float EW=3.15, EH=2.45, AX=7.4, CU=.07; const vec3 AR=vec3(7.9,.9,-1.2);
#endif
// the outline of one glass, negative inside
float lens(vec2 e,float w,float h){
#if ITEM==11
 e.x*=e.y<0.?1.+.05*(-e.y):1.; return bx2(e-vec2(0,-.1),vec2(w,h*.92),1.25);
#elif ITEM==12
 return length(e)-min(w,h*1.18);
#elif ITEM==13
 return star(e-vec2(0,-.3),max(w,h)*1.42)*.9;
#else
 return bx2(e,vec2(w,h),1.6);
#endif
}
vec2 item(vec3 p){
 vec2 r=vec2(1e3,0.);
#define EX0 (EY.x-EH*1.05)
#if HEAD==5
 // for eyes at the side of a head: one glass round the eye at the origin, a bridge over the snout and an arm to the back
 float l=lens(p.xy,5.2,4.4); float z=abs(p.z-.6); float fr=ITEM==12?.55:.8;
 r=vec2(max(abs(l)-fr,z-.7)-.15,ITEM==12?10.:2.); if(ITEM==14) r=vec2(max(abs(l)-1.1,z-1.2)-.15,12.);
 if(ITEM!=12) r=U(r,max(l,z-.35)-.1,15.);
 if(ITEM>=14){ vec3 k=p-vec3(-12.,.6,-.4); r=U(r,bx(k,vec3(7.6,1.7,.5),.3),1.); } else { vec3 k=p-vec3(-10.6,1.4,-.2); r=U(r,bx(k,vec3(6.,.75,.45),.3),ITEM==12?10.:2.); }
 return r;
#else
 vec3 q=vec3(abs(p.x),p.yz); float zz=EY.z-CU*q.x*q.x*.55; 
#if ITEM==15
 // swim goggles: two small cups, a thin strap
 vec2 e=vec2(q.x-EY.x,(p.y-EY.y)*1.15); float l=length(e*vec2(.86,1.))-EH*.98, z=abs(p.z-zz+.5); r=vec2((max(abs(l)-.5,z-1.25)-.2)*.8,2.); r=U(r,(max(l,z-.75)-.1)*.8,15.); r=U(r,bx(vec3(p.x,p.y-EY.y-.5,p.z-zz),vec3(max(.5,EX0),.38,.4),.3),12.);
 vec3 c=p-vec3(0,EY.y+.4,-1.2); float R=oval(c,vec2(AR.x+.9,AR.x+2.4)); r=U(r,(max(max(abs(R)-.25,abs(c.y)-.65),p.z-zz+1.6)-.1)*.85,12.);
#elif ITEM==14
 // ski goggles: one wide glass and a strap right round the head
 float l=bx2(vec2(p.x,p.y-EY.y-.2),vec2(AX-.3,EH+.75),2.3); l=smax(l,-(length(vec2(p.x,p.y-EY.y+EH+2.2))-2.6),.8); float z=abs(p.z-zz+.3); r=vec2((max(abs(l)-.75,z-1.35)-.2)*.8,12.); r=U(r,(max(l,z-.9)-.1)*.8,15.);
 vec3 c=p-vec3(0,EY.y+.5,-1.2); float R=oval(c,vec2(AR.x+.5,AR.x+2.1)); r=U(r,(max(max(abs(R)-.35,abs(c.y)-1.5),p.z-zz+1.8)-.12)*.85,1.);
#else
 vec2 e=vec2(q.x-EY.x,p.y-EY.y); float l=lens(e,EW,EH), z=abs(p.z-zz), fr=ITEM==12?.3:ITEM==13?.55:.5; float M=ITEM==12?10.:2.;
 r=vec2((max(abs(l)-fr,z-.45)-.12)*.85,M); if(ITEM!=12) r=U(r,(max(l,z-.2)-.06)*.85,15.);
 r=U(r,cone(vec3(q.x,p.y+.10*q.x*q.x,p.z),vec3(0,EY.y+.9,EY.z+.05),vec3(1.1,EY.y+.9,EY.z-.05),ITEM==12?.32:.5,ITEM==12?.32:.5),M);
 float a=ITEM==12?.34:.5; vec3 A=vec3(EY.x+EW*(ITEM==13?1.05:.96),EY.y+(ITEM==12?.4:1.1),EY.z-CU*.55*pow(EY.x+EW,2.)), B=vec3(AR.x,AR.y+.2,AR.z+5.5); r=U(r,cone(q*vec3(1,.8,1),A*vec3(1,.8,1),B*vec3(1,.8,1),a,a),M); r=U(r,cone(q*vec3(1,.8,1),B*vec3(1,.8,1),AR*vec3(1,.8,1),a,a),M);
#endif
 return r;
#endif
}
#elif ITEM<30
vec2 item(vec3 p){
 vec3 b=p-vec3(0,2.4,0); vec3 q=vec3(abs(b.x),b.yz); float R=oval(b,vec2(10.5,9.)), an=atan(b.x,b.z), H=ITEM==23?3.1:2.9; vec2 r=vec2((max(abs(R)-.6,abs(b.y)-H)-.2)*.9,3.); vec3 f=b-vec3(0,0,9.7);
#if ITEM==21
 r=U(r,(max(abs(R)-.85,abs(abs(b.y)-2.45)-.22)-.1)*.9,14.); float k=max(bx2(f.xy,vec2(4.3,3.7),1.1),-bx2(f.xy,vec2(2.8,2.2),.7)); r=U(r,max(k,abs(f.z)-.7)-.25,10.); r=U(r,cone(f,vec3(-2.9,0,.5),vec3(2.9,0,.9),.55,.45),10.);
 vec3 l=b-vec3(6.6,0,7.3); l.xz=rot(-.72)*l.xz; r=U(r,bx(l,vec3(.9,3.5,.7),.3),14.);
#elif ITEM==22
 r.y=14.; for(int i=0;i<5;i++){ float a=i==0?.62:i==1?1.25:i==2?-.62:i==3?-1.25:2.4; vec3 d=vec3(sin(a),0,cos(a)); float k=1./length(d.xz/vec2(10.5,9.)); vec3 u=b-d*(k+1.3); u.xz=rot(a)*u.xz; r=U(r,bx(u-vec3(0,-.9,0),vec3(2.2,3.3,1.5),.8),1.); r=U(r,bx(u-vec3(0,1.6,.35),vec3(2.5,1.2,1.5),.6),3.); r=U(r,length(u-vec3(0,1.1,2.))-.5,11.); }
 r=U(r,bx(f,vec3(3.,2.8,.8),.5),11.); r=U(r,bx(f-vec3(0,0,.6),vec3(1.9,1.7,.7),.3),12.);
#elif ITEM==23
 vec3 g=f-vec3(0,0,.2); g.z+=.045*g.x*g.x; float k=ell(vec3(g.xy,0.),vec3(7.,5.6,1.)); r=U(r,(max(k,abs(g.z)-.7)-.2)*.8,10.); r=U(r,(max(abs(k+.6)-.35,abs(g.z)-1.15)-.12)*.8,10.); r=U(r,(max(star(g.xy,3.9),abs(g.z)-1.3)-.15)*.8,21.);
 for(int i=0;i<2;i++){ float a=i==0?1.18:-1.18; vec3 d=vec3(sin(a),0,cos(a)); float kk=1./length(d.xz/vec2(10.5,9.)); vec3 u=b-d*(kk+.5); u.xz=rot(a)*u.xz; r=U(r,disc(u,3.1,.7,.3),10.); r=U(r,length(u-vec3(0,0,.7))-1.2,21.); }
#elif ITEM==24
 r.y=13.; r=U(r,(max(abs(R)-.85,abs(abs(b.y)-2.3)-.45)-.1)*.9,2.); float s=mod(an+PI/12.,PI/6.)-PI/12.; float R1=length(vec2(s*9.8,b.y)); r=U(r,(max(abs(R-.5)-.55,R1-.85))*.8,16.); r=U(r,disc(f,4.1,1.,.5),2.); r=U(r,disc(f-vec3(0,0,.7),2.9,.7,.3),12.); r=U(r,max(star(f.xy,2.2),abs(f.z-1.3)-.4),16.);
#elif ITEM==25
 r.y=18.; r=U(r,(max(abs(R)-.8,abs(abs(b.y)-2.9)-.3)-.1)*.9,2.); r=U(r,max(star(f.xy,5.2),abs(f.z)-.8)-.3,10.); r=U(r,max(star(f.xy,3.),abs(f.z)-1.2)-.2,2.);
#endif
 return r; }
#elif ITEM<40
#ifndef SHAFT
#define SHAFT 0
#endif
vec2 item(vec3 p){
 vec3 q=vec3(p.xy,abs(p.z)); vec2 r=vec2(1e3,0.);
#if SHAFT
#if ITEM==32
 float R=length(p.xz-vec2(-.5-.02*(p.y+14.),0))-mix(5.,6.1,smoothstep(-24.,-8.,p.y)); float d=smax(max(R,-(R+1.1)),max(p.y+6.6,-p.y-27.),.4); r=vec2(d,2.); r=U(r,max(abs(R)-.35,abs(p.y+8.)-1.)-.15,13.); r=U(r,bx(p-vec3(-6.4,-9.,0),vec3(.5,2.,1.1),.4),13.);
#elif ITEM==33
 float top=-6.4-2.6*exp(-pow(abs(p.z),2.)*.12)*0.+1.6*cos(atan(p.z,p.x)*2.); float R=length(p.xz-vec2(-.5,0))-mix(4.6,6.2,smoothstep(-24.,-8.,p.y)); float d=smax(max(R,-(R+1.)),max(p.y-top,-p.y-27.),.4); r=vec2(d*.9,3.); r=U(r,(max(abs(R)-.3,abs(p.y-top+.5)-.55)-.1)*.8,14.); r=U(r,bx(vec3(p.x+.5,p.y-top+1.4,q.z-6.2),vec3(.9,2.2,.35),.3),14.);
#elif ITEM==34
 for(int i=0;i<4;i++){ float y=-10.8-float(i)*4.6; vec3 k=p-vec3(-.4,y,0); float R=length(vec2(length(k.xz)-3.9,k.y*1.02))-2.75; R=min(R,max(length(k.xz)-5.,abs(k.y)-2.)); r=U(r,R*.9,i==0?17.:2.); }
#endif
#else
#if ITEM==31
 float u=length((p-vec3(-.2,2.,0))*vec3(1,.72,1))-4.1; u=smin(u,ell(p-vec3(-1.5,-1.,0),vec3(4.2,3.8,3.7)),1.5); u=smin(u,cone(p,vec3(.5,-.2,0),vec3(8.4,-1.8,0),3.5,2.8),2.5); u=smin(u,ell(p-vec3(9.2,-2.1,0),vec3(3.6,2.4,3.5)),1.2); u=smax(u,-(p.y+3.2),.4); u=smax(u,p.y-4.9-.1*p.x,.5); r=vec2(u,2.);
 r=U(r,max(u-.25,7.7-p.x),13.); r=U(r,max(u-.3,abs(p.y-4.)-.7),12.);
 for(int i=0;i<4;i++){ float x=2.4+float(i)*1.5; r=U(r,max(max(u-.45,abs(p.x-x-.25*p.y)-.38),max(abs(p.z)-2.1,-p.y-1.2)),13.); }
 float s=abs(p.x-.3+1.1*(p.y+.6))*.67; r=U(r,max(max(u-.3,min(s,abs(s-2.))-.5),max(abs(p.y+.6)-2.2,2.2-q.z)),13.); r=U(r,max(u-.35,max(abs(p.x+5.)-1.2,abs(p.y-1.)-2.)),12.);
 vec3 w=p-vec3(3.6,-3.5,0); float o=max(ell(w*vec3(1,.0001,1),vec3(10.1,1.,4.4)),abs(w.y)-.95)-.2; o+=.1*sin(p.x*4.)*step(p.y,-3.9); r=U(r,o,13.);
#elif ITEM==32
 float u=length(p-vec3(-.3,1.6,0))-5.; u=smin(u,ell(p-vec3(-1.6,-1.,0),vec3(4.6,4.2,4.1)),2.); u=smin(u,cone(p,vec3(.5,-.1,0),vec3(8.4,-1.1,0),3.7,3.3),2.5); u=smin(u,ell(p-vec3(9.,-1.4,0),vec3(4.,3.2,3.9)),1.5); u=smax(u,-(p.y+3.4),.4); r=vec2(u,2.);
 vec3 w=p-vec3(3.5,-3.6,0); float o=max(ell(w*vec3(1,.0001,1),vec3(10.6,1.,4.8)),abs(w.y)-.9)-.2; r=U(r,o,13.);
#elif ITEM==33
 float u=length(p-vec3(-.3,1.6,0))-4.4; u=smin(u,ell(p-vec3(-1.8,-.8,0),vec3(3.8,3.8,3.4)),2.); u=smin(u,cone(p,vec3(.5,-.1,0),vec3(9.,-2.1,0),3.3,2.),2.5); u=smin(u,cone(p,vec3(8.,-2.2,0),vec3(14.,-2.3,0),2.2,.6),1.5); u=smax(u,-(p.y+3.2),.4); r=vec2(u,3.); r=U(r,max(max(u-.28,8.6-p.x),-1e2),14.);
 vec3 w=p-vec3(5.4,-3.3,0); float o=max(ell(w*vec3(1,.0001,1),vec3(9.4,1.,3.6)),abs(w.y)-.4)-.15; r=U(r,o,14.); r=U(r,bx(p-vec3(-2.9,-3.6,0),vec3(2.3,1.3,2.9),.4),12.);
#elif ITEM==34
 float u=ell(p-vec3(-.6,0.,0),vec3(5.8,5.4,5.2)); u=smin(u,ell(p-vec3(6.,-.8,0),vec3(7.2,4.,5.)),2.5); u=smax(u,-(p.y+3.2),.5); u+=.3*smoothstep(.35,.0,abs(p.x-4.)*.8)+.3*smoothstep(.35,0.,abs(p.y-1.8+.2*p.x)); r=vec2(u*.85,2.); vec3 w=p-vec3(3.3,-3.5,0); float o=max(ell(w*vec3(1,.0001,1),vec3(11.,1.,5.7)),abs(w.y)-1.1)-.2; o+=.14*sin(p.x*3.)*step(p.y,-3.4); r=U(r,o,12.);
 r=U(r,bx(vec3(p.x-4.2,p.y-1.2+.28*p.x-.9,q.z-4.2),vec3(3.2,.5,.9),.3),13.);
#elif ITEM==35
 float u=ell(p-vec3(-1.,-.2,0),vec3(5.2,4.6,4.7)); u=smin(u,ell(p-vec3(7.,-.6,0),vec3(6.4,4.6,5.)),3.); u=smax(u,-(p.y+3.4),.5); u+=.4*(ns(p*2.2)-.5)+.22*(ns(p*5.)-.5); r=vec2(u*.75,4.);
 vec3 w=p-vec3(3.5,-3.5,0); r=U(r,max(ell(w*vec3(1,.0001,1),vec3(10.4,1.,4.8)),abs(w.y)-.7)-.2,13.);
 vec3 e=vec3(p.x-5.,p.y-3.2,q.z-2.3); e.xy=rot(-.95)*e.xy; e.xy=rot(1.9)*e.xy; e.yz=rot(.15)*e.yz; float ea=ell(e-vec3(0,4.,0),vec3(1.1,5.,1.7)); ea+=.2*(ns(p*4.)-.5); r=U(r,ea*.8,4.); r=U(r,ell(e-vec3(.65,4.,0),vec3(.7,3.8,1.05)),20.);
 r=U(r,length(vec3(p.x-10.7,p.y-1.9,q.z-2.1))-.85,12.); r=U(r,ell(p-vec3(13.2,.2,0),vec3(.8,.75,1.1)),20.); r=U(r,length(p-vec3(-6.4,.2,0))-2.3+.5*(ns(p*2.6)-.5),17.);
#endif
#endif
 return r; }
#else
vec2 item(vec3 p){
 vec3 q=vec3(abs(p.x),p.yz); vec2 r=vec2(1e3,0.);
#if ITEM==41
 vec3 b=p-vec3(0,35.2,7.7); b.yz=rot(.25)*b.yz; vec3 k=vec3(abs(b.x),b.yz); float w=.55+k.x*.56; float d=bx(k-vec3(3.6,0,0),vec3(3.7,min(w,3.)+.2,1.1),.5); d=max(d,(k.y-w-.3)*.85); d=max(d,(-k.y-w-.3)*.85); d+=.16*sin(k.y*2.6)*smoothstep(4.5,1.5,k.x); r=vec2(d*.8,6.); r=U(r,bx(b-vec3(0,0,.4),vec3(1.15,1.45,1.2),.6),2.);
 vec3 c=p-vec3(0,37.2,-.6); c.yz=rot(-.26)*c.yz; r=U(r,(max(abs(length(c.xz)-5.9)-.35,abs(c.y)-.9)-.12)*.9,19.);
#elif ITEM==42
 float d=torso(p); float x=7.2*smoothstep(16.5,36.,p.y)+.15; float s=max(max(abs(q.x-x)*.93-1.05,abs(d-.55)-.3),max(15.5-p.y,-p.z-1.)); s=max(s,p.y-37.5); r=vec2(s*.75,6.);
 vec3 b=p-vec3(0,13.6,10.2); r=U(r,disc(b,4.6,.75,.4),10.); r=U(r,(max(abs(length(b.xy)-4.1)-.35,abs(b.z)-1.05)-.1),10.); r=U(r,max(star(b.xy,3.),abs(b.z)-1.15)-.12,10.); r=U(r,bx(b-vec3(0,5.1,-.1),vec3(1.5,.8,.7),.3),10.);
#elif ITEM==43
 vec3 c=p-vec3(0,37.2,.2); c.yz=rot(-.22)*c.yz; float an=atan(c.x,c.z); float rb=.16*sin(an*34.+c.y*1.5); float a=length(vec2(length(c.xz*vec2(1.,.96))-6.3,(c.y-.9*sin(an+.6)*.5)*.85))-2.35; a=smin(a,length(vec2(length(c.xz*vec2(1.,.96))-6.9,(c.y+2.2+.6*sin(an*1.+2.))*.9))-1.7,.7); r=vec2((a-rb)*.8,5.);
 float d=torso(p); float t=max(max(abs(p.x-3.6-.05*(34.-p.y))-2.35,abs(d-1.1)-.75),max(p.y-36.,15.-p.y)); t=max(t,-p.z)-.2-.14*sin(p.x*8.); r=U(r,t*.7,5.); float fr=max(max(abs(p.x-4.6)-2.3,abs(d-1.1)-.5),max(p.y-15.2,12.2-p.y)); fr=max(fr,.3-abs(sin(p.x*3.4))*.55); r=U(r,max(fr,-p.z)*.5,13.); r=U(r,ell(p-vec3(3.2,35.2,7.9),vec3(2.5,2.2,1.9))-rb*.6,5.);
#elif ITEM==44
 float d=torso(p); float s=max(max(abs(q.x-7.2)-1.25,abs(d-.6)-.45),max(14.-p.y,-p.z-5.))-.12; r=vec2(s*.75,1.); s=max(max(abs(q.x-7.2)-.9,abs(d-.7)-.5),abs(p.y-21.)-.9)-.1; r=U(r,s*.75,11.);
 vec3 b=p-vec3(0,21.,-14.6); float f=bx(b,vec3(9.2,12.6,5.6),3.6); f-=.25*sin(b.y*.7+b.x*.3)*ns(b*.2); r=U(r,f,1.); r=U(r,(max(abs(f)-.35,abs(b.y-6.4+.10*b.z)-.35)-.1)*.9,19.); float g=bx(b-vec3(0,-4.6,-5.4),vec3(6.6,5.2,2.8),1.8); r=U(r,g,3.); r=U(r,(max(abs(g)-.3,abs(b.y+2.2)-.3)-.1)*.9,10.); r=U(r,bx(vec3(q.x-9.6,b.y+5.,b.z),vec3(1.7,4.6,3.4),1.4),3.);
 r=U(r,(length(vec2(length(b.xy-vec2(0,12.4))-2.3,b.z-2.))-.55)*.9,19.); r=U(r,max(star(b.xy-vec2(0,-4.8),2.4),abs(b.z+8.2)-.35)-.1,10.);
#endif
 return r; }
#endif
// how a material looks. alb: linear colour (white where the player's colour goes), sp and gl: how shiny (pictures), met, ro: for 3D, glow, zone: 1 = painted
void look0(int M,vec3 p,inout vec3 alb,inout float sp,inout float gl,inout float met,inout float ro,inout float glow,inout float zone){
 alb=vec3(.80); sp=.1; gl=10.; met=0.; ro=.8; glow=0.; zone=0.; float an=atan(p.x,p.z+1.2);
 if(M<=6||M==21) zone=1.;
 if(M==1) alb*=.86+.28*fbm(p*.6+8.); else if(M==2){ sp=.8; gl=46.; ro=.28; } else if(M==3){ alb*=.78+.45*fbm(p*1.3); sp=.38; gl=22.; ro=.5; } else if(M==4) alb*=.72+.5*ns(p*3.5); else if(M==5){ alb*=.80+.3*ns(p*2.5); ro=.95; }
 else if(M==6){ alb*=.9+.2*fbm(p*.6);
#if ITEM==6
  float u=sin(an*3.+p.y*.62); if(u>.1){ alb=vec3(.88); zone=0.; }
#elif ITEM==7
  vec2 g=vec2(an*3.2,(p.y-4.)*.235); float id=floor(g.x)+7.*floor(g.y); vec2 f=fract(g)-.5; f+=.22*vec2(sin(id*12.9),cos(id*7.7)); f.x*=mix(1.,.25,clamp((p.y-5.)/22.,0.,1.)); if(p.y>9.&&star(f*4.,.95)<0.){ alb=vec3(.84,.56,.11); met=.6; ro=.35; sp=.6; gl=30.; zone=0.; }
#elif ITEM==41
  vec2 f=fract(vec2(p.x*.55+.5,p.y*.62+.5*floor(p.x*.55+.5)))-.5; if(length(f)<.25){ alb=vec3(.9); zone=0.; }
#elif ITEM==42
  float x=7.2*smoothstep(16.5,36.,p.y)+.15; if(abs(abs(p.x)-x)*.93<.36){ alb=vec3(.88); zone=0.; }
#endif
 }
 else if(M==10){ alb=vec3(.84,.52,.12); met=1.; sp=.85; gl=36.; ro=.28; } else if(M==11){ alb=vec3(.60,.63,.68); met=1.; sp=.9; gl=36.; ro=.3; } else if(M==12){ alb=vec3(.022,.023,.027); sp=.4; gl=26.; ro=.5; }
 else if(M==13){ alb=vec3(.84,.84,.82)*(.94+.1*fbm(p)); sp=.35; gl=28.; ro=.45; } else if(M==14){ alb=vec3(.23,.105,.038)*(.7+.6*fbm(p*1.4)); sp=.34; gl=22.; ro=.55; } else if(M==15){ alb=vec3(.012,.014,.020)+vec3(.02,.05,.09)*smoothstep(-3.,4.,p.y); sp=1.2; gl=80.; ro=.07; met=.1; }
 else if(M==16){ alb=vec3(.35,.95,1.); glow=1.; ro=.3; } else if(M==17){ alb=vec3(.88,.87,.84)*(.75+.4*ns(p*3.)); } else if(M==18){ float u=(p.y-2.4+2.9)/5.8*5.; alb=u<1.?vec3(.25,.06,.62):u<2.?vec3(.03,.22,.80):u<3.?vec3(.05,.55,.10):u<4.?vec3(.95,.66,.03):vec3(.80,.03,.02); sp=.3; }
 else if(M==19){ alb=vec3(.025,.025,.03); } else if(M==20){ alb=vec3(.93,.42,.52); sp=.15; } else if(M==21){ sp=1.3; gl=60.; ro=.1; }
#if ITEM==43
 if(M==5){ float s=p.y<34.?sin(p.y*1.05):sin(atan(p.x,p.z)*7.); if(s>.55){ alb=vec3(.88); zone=0.; } }
#elif ITEM==2
 if(M==5&&p.y>10.3&&p.y<12.){ alb=vec3(.88); zone=0.; }
#endif
}
