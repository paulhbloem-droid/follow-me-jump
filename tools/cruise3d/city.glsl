// Cars, a wheel and people for the city of the 3D drive (3d/city.js). Built by: node tools/cruise3d/mesh.js city
// x is forwards, y up, z to the side; 80 units are one metre. KIND: 0 family car, 1 small car, 2 van, 3 police car, 4 taxi, 5 bus, 6 wheel, 7 person with short hair, 8 person with long hair, 9 police officer, 10 recovery truck with its bed slid down to the road (the front end of the bed is at x=0, 168 high; the tail touches the road at x=-592).
// The zone (ZN) says what gets the car's own paint (1), and what moves or gets its own colour on a person: 1 top, 2 trousers, 3 skin, 4 hair, 5 sleeve, 6 arm and hand, 7 shoe.
precision highp float;
layout(location=0) out vec4 O;
#define PI 3.14159265
float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 q=p-a,d=b-a; float t=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*t)-mix(r1,r2,t); }
float bx(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float disc(vec3 p,float r,float h,float e){ vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h)+e; return length(max(d,0.))+min(max(d.x,d.y),0.)-e; }
float ell(vec3 p,vec3 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
float ext(float d,float z,float w,float r){ vec2 q=vec2(d,abs(z)-w)+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
#define POLY(NAME,N) float NAME(vec2 p,vec2 v[N]){ float d=dot(p-v[0],p-v[0]),s=1.; for(int i=0,j=N-1;i<N;j=i,i++){ vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; } return s*sqrt(d); }
POLY(P4,4) POLY(P5,5) POLY(P6,6) POLY(P8,8) POLY(P10,10)
vec2 U(vec2 a,float d,float m){ return d<a.x?vec2(d,m):a; }
// materials: 0 paint, 1 glass, 2 dark plastic, 3 rubber, 4 metal, 5 headlamp, 6 tail lamp, 7 white, 8 blue lamp, 9 red lamp, 10 yellow sign, 11 number plate, 12 amber
// people: 20 top, 21 trousers, 22 skin, 23 hair, 24 sleeve, 25 hand, 26 shoe, 27 eyes, 28 cap, 29 vest, 30 mouth
#if KIND<=1 || KIND==3 || KIND==4
#if KIND==1
#define FX 84.
#define BX -84.
#define HL 142.
#else
#define FX 108.
#define BX -106.
#define HL 180.
#endif
#define WY 26.
float side(vec2 p){   // the outline from the side: bonnet, boot and sills
#if KIND==1
 return P10(p,vec2[10](vec2(-140,24),vec2(-143,48),vec2(-138,72),vec2(-124,80),vec2(40,81),vec2(98,74),vec2(134,60),vec2(142,46),vec2(140,24),vec2(0,17)));
#else
 return P10(p,vec2[10](vec2(-176,26),vec2(-180,50),vec2(-176,75),vec2(-150,80),vec2(48,79),vec2(126,71),vec2(168,58),vec2(179,44),vec2(177,24),vec2(0,18)));
#endif
}
float cab(vec2 p){
#if KIND==1
 return P6(p,vec2[6](vec2(-136,76),vec2(-122,108),vec2(-96,121),vec2(6,121),vec2(32,112),vec2(80,76)));
#else
 return P6(p,vec2[6](vec2(-140,77),vec2(-96,106),vec2(-68,113),vec2(6,113),vec2(28,107),vec2(84,76)));
#endif
}
float sideWin(vec2 p){   // the side windows, with a pillar between the doors
#if KIND==1
 float d=P5(p,vec2[5](vec2(-112,83),vec2(-104,106),vec2(-90,112),vec2(14,112),vec2(56,83))); return max(d,3.4-abs(p.x+36.));
#else
 float d=P6(p,vec2[6](vec2(-112,84),vec2(-86,101),vec2(-66,106),vec2(4,106),vec2(20,101),vec2(58,84))); return max(d,3.4-abs(p.x+26.));
#endif
}
vec2 map(vec3 p){
 float z=abs(p.z); vec2 r=vec2(1e3,0); vec3 q=vec3(p.xy,z); float u=p.x/HL, u2=u*u;
 float W=71.-13.*u2*u2*u2-5.*u2-3.*smoothstep(52.,20.,p.y)-2.5*smoothstep(58.,80.,p.y)+1.4*exp(-pow((p.y-57.)/5.,2.));   // rounder at both ends, with a crease along the doors
 float b=ext(side(p.xy),p.z,W,9.); float cw=mix(66.,51.,smoothstep(74.,116.,p.y))-6.*u2; float c=ext(cab(p.xy),p.z,cw,9.);
 float gl=sideWin(p.xy); float ws=max(max(84.-p.y,p.y-(KIND==1?113.:107.)),z-(cw-9.)); c+=.9*smoothstep(1.,-1.,gl)*smoothstep(cw-8.,cw-4.,z); float d=smin(b,c,5.);
 float a=min(length(p.xy-vec2(FX,WY)),length(p.xy-vec2(BX,WY))); d+=-1.6*smoothstep(4.,0.,abs(a-33.))*smoothstep(50.,64.,z); 
#if !FAR
 d=smax(d,-max(a-30.5,46.-z),1.6);
#endif

 float dr=min(abs(p.x-(KIND==1?-36.:-26.)),abs(p.x-(KIND==1?52.:60.))); if(KIND!=1) dr=min(dr,abs(p.x+92.+.3*(p.y-60.))); float seam=max(dr-.9,max(24.-p.y,p.y-80.)); d+=.8*smoothstep(.8,-.4,seam)*step(56.,z);
 r=U(r,d*.85,0.);
#if FAR
 r=U(r,max(a-26.,z-72.),3.);
#endif
 r=U(r,max(bx(p-vec3(0,24,0),vec3(HL-6.,7.,56.),3.),-(a-31.)),2.);
 // lower grille and bumper inserts, lamps, plates, mirrors, handles
 r=U(r,bx(p-vec3(HL-3.,33,0),vec3(3.4,6.,40.),2.),2.); r=U(r,bx(p-vec3(HL-3.5,52,0),vec3(3.,3.8,24.),1.6),2.); r=U(r,bx(p-vec3(-HL+2.,32,0),vec3(3.,6.,46.),2.),2.);
 r=U(r,bx(p-vec3(HL-.6,40,0),vec3(1.4,4.6,17.),.6),11.); r=U(r,bx(p-vec3(-HL+.0,(KIND==1?58.:62.),0),vec3(1.4,4.6,17.),.6),11.);
 r=U(r,ell(q-vec3(KIND==1?56.:62.,86,74),vec3(5.,5.6,10.)),0.); r=U(r,bx(q-vec3(KIND==1?-20.:-12.,70,68.4),vec3(6.,1.5,2.4),1.),0.); if(KIND!=1) r=U(r,bx(q-vec3(-76.,70.5,68.),vec3(6.,1.5,2.6),1.),0.);
#if KIND==3
 r=U(r,bx(p-vec3(-14,117,0),vec3(9.,2.2,44.),1.4),2.); r=U(r,bx(q-vec3(-14,122,26),vec3(8.,4.6,18.),2.6),p.z>0.?8.:9.); r=U(r,bx(p-vec3(-14,121.6,0),vec3(7.,4.,7.),1.6),7.); r=U(r,bx(q-vec3(HL+3.,40,24),vec3(2.4,14.,2.4),1.4),2.); r=U(r,bx(p-vec3(HL+3.,48,0),vec3(2.2,2.2,38.),1.4),2.);
#elif KIND==4
 r=U(r,bx(p-vec3(-14,119,0),vec3(8.,6.6,24.),2.6),10.);
#endif
 return r; }
#elif KIND==2
#define FX 128.
#define BX -124.
#define HL 206.
#define WY 28.
float sideWin(vec2 p){ return P5(p,vec2[5](vec2(74,100),vec2(76,138),vec2(112,138),vec2(142,104),vec2(140,100))); }
vec2 map(vec3 p){
 float z=abs(p.z); vec2 r=vec2(1e3,0); vec3 q=vec3(p.xy,z); float W=78.-9.*smoothstep(140.,208.,p.x)-7.*smoothstep(90.,170.,p.y);
 float o=P10(p.xy,vec2[10](vec2(-204,24),vec2(-206,158),vec2(-198,170),vec2(70,171),vec2(104,163),vec2(152,102),vec2(196,86),vec2(206,64),vec2(205,24),vec2(0,20))); float d=ext(o,p.z,W,9.);
 d+=.9*smoothstep(1.,-1.,sideWin(p.xy))*step(56.,z); float a=min(length(p.xy-vec2(FX,WY)),length(p.xy-vec2(BX,WY))); d-=1.6*smoothstep(4.,0.,abs(a-35.))*smoothstep(56.,70.,z); 
#if !FAR
 d=smax(d,-max(a-32.5,52.-z),1.6);
#endif

 float seam=min(min(abs(p.x-68.),abs(p.x+44.)),max(abs(p.y-98.),max(p.x-60.,-p.x-200.))); seam=max(seam-.9,max(24.-p.y,p.y-160.)); d+=.8*smoothstep(.8,-.4,seam)*step(56.,z); d+=.8*smoothstep(1.2,0.,abs(p.z))*step(p.x,-190.);
 r=U(r,d*.85,0.);
#if FAR
 r=U(r,max(a-28.,z-79.),3.);
#endif
 r=U(r,max(bx(p-vec3(0,24,0),vec3(HL-4.,7.,64.),3.),-(a-33.)),2.); r=U(r,bx(p-vec3(HL-3.,40,0),vec3(3.6,12.,58.),3.),2.); r=U(r,bx(p-vec3(HL-4.,68,0),vec3(3.,6.,30.),1.6),2.); r=U(r,bx(p-vec3(-HL+2.,32,0),vec3(4.,6.,66.),2.),2.);
 r=U(r,bx(p-vec3(HL+.4,40,0),vec3(1.4,4.6,17.),.6),11.); r=U(r,bx(p-vec3(-HL-.4,58,0),vec3(1.4,4.6,17.),.6),11.); r=U(r,bx(q-vec3(128,112,86),vec3(3.6,10.,6.),2.6),2.); r=U(r,bx(q-vec3(-196,110,68),vec3(11.,16.,2.),1.),6.);
 return r; }
#elif KIND==5
#define FX 250.
#define BX -220.
#define HL 420.
#define WY 38.
float sideWin(vec2 p){ float d=max(abs(p.x+10.)-390.,abs(p.y-150.)-34.); float m=abs(mod(p.x+20.,96.)-48.); return max(d,3.-m); }
vec2 map(vec3 p){
 float z=abs(p.z); vec2 r=vec2(1e3,0); vec3 q=vec3(p.xy,z); float d=bx(p-vec3(0,132,0),vec3(HL,108.,99.-3.*smoothstep(120.,230.,p.y)),15.);
 d+=1.*smoothstep(1.,-1.,sideWin(p.xy))*step(80.,z); float a=min(length(p.xy-vec2(FX,WY)),length(p.xy-vec2(BX,WY))); 
#if !FAR
 d=smax(d,-max(a-44.,64.-z),2.);
#else
 r=U(r,max(a-38.,z-101.),3.);
#endif

 r=U(r,d*.9,0.); r=U(r,max(bx(p-vec3(0,30,0),vec3(HL-6.,8.,84.),3.),-(a-45.)),2.); r=U(r,bx(p-vec3(0,240,0),vec3(150.,8.,60.),4.),7.); r=U(r,bx(p-vec3(HL-1.,40,0),vec3(4.,10.,86.),3.),2.); r=U(r,bx(p-vec3(HL+.4,218,0),vec3(1.6,12.,66.),1.),2.); r=U(r,bx(q-vec3(HL+8.,170,104),vec3(4.,20.,7.),3.),2.); r=U(r,bx(p-vec3(HL+3.4,42,0),vec3(1.4,5.,18.),.6),11.);
 return r; }
#elif KIND==6
vec2 map(vec3 p){ float L=length(p.xy),a=atan(p.y,p.x); vec2 r=vec2(1e3,0); r=U(r,length(max(vec2(abs(L-22.)-2.2,abs(p.z)-7.),0.))-1.8,3.); r=U(r,max(abs(L-18.2)-1.,abs(p.z)-7.6)-.4,4.); r=U(r,max(L-18.,abs(p.z)-2.),2.);
 float k=2.*PI/5.,b=mod(a+k*.5,k)-k*.5; r=U(r,max(max(abs(b*L)-3.,L-18.),abs(abs(p.z)-5.6)-1.5)-.4,4.); r=U(r,disc(p,5.,7.6,1.),4.); return r; }
#elif KIND==10
#define TH .2766
float cabS(vec2 p){ return P8(p,vec2[8](vec2(52,46),vec2(50,160),vec2(62,171),vec2(196,171),vec2(222,162),vec2(262,102),vec2(273,88),vec2(274,40))); }
float cabW(vec2 p){ float d=P4(p,vec2[4](vec2(122,106),vec2(124,154),vec2(205,154),vec2(240,106))); return d; }
vec2 bedUV(vec3 p){ vec2 q=p.xy-vec2(0,168); return vec2(q.x*cos(TH)+q.y*sin(TH),-q.x*sin(TH)+q.y*cos(TH)); }
vec2 map(vec3 p){
 float z=abs(p.z); vec2 r=vec2(1e3,0); vec3 q=vec3(p.xy,z); vec2 b=bedUV(p); vec3 B=vec3(b,z);
 // the bed: steel deck, low rails, two beams and cross bars under it
 float d=bx(B-vec3(-308,-4.5,0),vec3(308,4.5,106),1.); d+=.5*smoothstep(.8,0.,abs(mod(b.x,77.)-38.))*step(-1.5,b.y); r=U(r,smax(d,-p.y,1.),13.);
 r=U(r,smax(bx(B-vec3(-300,-2.,105),vec3(300,7.5,3.4),1.6),-p.y,1.),4.); r=U(r,bx(B-vec3(-270,-16,36),vec3(250,8.,5.),1.),2.);
#if !FAR
 r=U(r,max(bx(vec3(mod(b.x,77.)-38.5,b.y+13.,p.z),vec3(3.5,5.,100.),1.),max(b.x+20.,-b.x-540.)),2.);
#endif
 r=U(r,smax(bx(B-vec3(-612,-5.,60),vec3(5.,4.5,30.),1.),-p.y,1.),6.); if(b.x>-590.&&b.x<-20.) r=U(r,bx(vec3(mod(b.x+30.,140.)-70.,b.y+2.5,z-108.6),vec3(5.,2.4,1.),.6),12.);
 // chassis, axles, tank, tool box, the ram that tips the bed
 r=U(r,bx(q-vec3(0,60,34),vec3(252,9.,5.),1.),2.); r=U(r,cone(q,vec3(-215,34,0),vec3(-215,34,80),7.,7.),2.); r=U(r,cone(q,vec3(205,34,0),vec3(205,34,70),6.,6.),2.);
 r=U(r,cone(q,vec3(30,62,20),vec3(-70,92,20),6.5,6.5),2.); r=U(r,cone(q,vec3(-70,92,20),vec3(-150,116,20),3.6,3.6),4.);
 r=U(r,bx(q-vec3(-60,54,82),vec3(46,17.,18.),3.),14.); r=U(r,bx(p-vec3(26,86,0),vec3(10.,16.,30.),3.),2.); r=U(r,abs(length(p.xy-vec2(26,104))-9.)-2.+max(0.,z-20.),4.);
 // wheels: twins at the back
 for(int i=0;i<2;i++){ float X=i==0?-215.:205., in0=i==0?56.:62., W=i==0?22.:12.; vec3 w=q-vec3(X,33,in0+W); float L=length(w.xy); float t=max(length(max(vec2(abs(L-26.)-4.5,abs(w.z)-W+3.),0.))-2.5,-1e3); r=U(r,t,3.); float hub=max(L-22.5,abs(w.z)-W+(L>18.?1.:5.)); hub=min(hub,max(L-8.,abs(w.z)-W-(i==0?-2.:3.))); r=U(r,hub,4.); }
 { float a=abs(length(p.xy-vec2(-215,33))-40.)-1.3; r=U(r,max(max(a,z-104.),max(54.-z,40.-p.y)),2.); }
 // the cab
 float w=86.-4.*smoothstep(100.,172.,p.y)-5.*smoothstep(200.,276.,p.x); float c=ext(cabS(p.xy),p.z,w,10.); float gl=cabW(p.xy); c+=1.1*smoothstep(1.,-1.,gl)*step(64.,z);
 float ac=length(p.xy-vec2(205,33)); 
#if !FAR
 c=smax(c,-max(ac-41.,56.-z),2.);
#endif
 float seam=max(abs(max(max(116.-p.x,p.x-250.),p.y-162.)+1.)-.9,46.-p.y); c+=.8*smoothstep(.8,-.4,seam)*step(60.,z); r=U(r,c*.85,0.);
 r=U(r,bx(p-vec3(272,48,0),vec3(8.,10.,84.),3.),7.); r=U(r,bx(p-vec3(272.5,82,0),vec3(3.,8.,48.),2.),2.); r=U(r,bx(q-vec3(270.5,82,66),vec3(4.,8.,14.),3.),5.); r=U(r,bx(p-vec3(280.5,46,0),vec3(1.4,4.6,17.),.6),11.);
 r=U(r,bx(q-vec3(236,126,97),vec3(3.,17.,7.),2.6),2.); r=U(r,cone(q,vec3(236,142,80),vec3(236,144,96),1.8,1.8),2.); r=U(r,bx(q-vec3(130,96,85),vec3(8.,1.8,2.6),1.),2.);
 r=U(r,bx(p-vec3(92,173.5,0),vec3(8.,3.,60.),1.5),2.); r=U(r,bx(q-vec3(92,180,38),vec3(8.,5.6,21.),2.6),15.); r=U(r,bx(p-vec3(92,179,0),vec3(6.,4.,15.),2.),7.);
 return r; }
#else
// ----- people, 1.7 m tall, standing with the arms a little out -----
vec2 map(vec3 p){
 float z=abs(p.z),s=sign(p.z); vec2 r=vec2(1e3,0); vec3 q=vec3(p.xy,z);
 // legs and shoes
 float leg=cone(q,vec3(-.5,68,6.2),vec3(.6,38,6.6),7.6,5.2); leg=smin(leg,cone(q,vec3(.6,38,6.6),vec3(-1.2,8,6.8),5.2,3.9),2.); leg=smin(leg,ell(p-vec3(-.8,70,0),vec3(8.6,9.,12.6)),4.); r=U(r,leg,21.);
 float sh=ell(q-vec3(3.2,3.6,7.),vec3(10.4,4.6,4.4)); sh=smax(sh,-p.y,1.); r=U(r,sh,26.);
 // top
 float t=ell(p-vec3(0,96,0),vec3(9.6,22.,15.)); t=smin(t,ell(p-vec3(0,106,0),vec3(8.8,10.,18.)),5.); t=smin(t,ell(p-vec3(-.5,78,0),vec3(9.3,9.,13.2)),6.); t=smax(t,72.-p.y,1.5);
#if KIND==8
 { float y=clamp((78.-p.y)/26.,0.,1.); float k=length(vec2(p.x*1.05,p.z*.86))-(9.4+y*6.6)-.6*sin(atan(p.z,p.x)*9.)*y; k=smax(k,max(52.-p.y,p.y-80.),1.2); t=smin(t,k,2.); }
#endif
 r=U(r,t,KIND==9?29.:20.); r=U(r,cone(p,vec3(-.4,112,0),vec3(.4,121,0),4.6,4.2),22.);
 // arms
 vec3 A=vec3(-.4,110.5,16.4),B=vec3(-1.,90.,21.4),C=vec3(3.2,71.,22.6); r=U(r,smin(cone(q,A,B,5.4,4.3),cone(q,B,mix(B,C,KIND==9?.85:.12),4.3,KIND==9?3.6:4.1),1.5),24.); r=U(r,cone(q,B,C,3.4,2.7),25.); r=U(r,ell(q-vec3(4.,66.4,22.6),vec3(3.6,5.4,2.5)),25.);
 // head
 vec3 h=p-vec3(1.2,130.,0); float hd=ell(h,vec3(8.6,10.6,7.6)); hd=smin(hd,ell(h-vec3(2.,-5.,0),vec3(6.2,5.4,5.4)),3.); hd=smin(hd,ell(h-vec3(8.6,-1.2,0),vec3(1.8,1.7,1.4)),1.2); hd=smin(hd,ell(vec3(h.xy,z)-vec3(-.4,-.6,7.6),vec3(1.8,2.6,1.1)),.6); r=U(r,hd,22.);
 r=U(r,ell(vec3(h.xy,z)-vec3(7.5,1.4,2.9),vec3(1.2,1.25,1.3)),27.); { vec3 m=h-vec3(7.9,-5.,0); float mo=max(length(vec2(m.y-.05*m.z*m.z*3.,m.x))-.9,abs(m.z)-2.4); r=U(r,mo,30.); }
#if KIND==9
 r=U(r,smin(ell(h-vec3(-.6,8.4,0),vec3(10.6,3.6,9.6)),max(ell(h-vec3(-.4,5.,0),vec3(9.6,7.4,8.6)),3.-h.y),1.),28.); r=U(r,max(ell(h-vec3(7.6,4.6,0),vec3(6.4,1.5,7.)),2.-h.x),2.); r=U(r,max(ell(h-vec3(-1.6,1.6,0),vec3(8.4,9.8,8.2)),max(h.x-2.4-.3*h.y,-5.-h.y)),23.);
#else
 float hr=ell(h-vec3(-1.2,1.6,0),vec3(9.6,11.2,8.8))+.35*sin(atan(h.z,h.x+1.)*22.); hr=max(hr,h.x-2.2-smoothstep(3.,9.,h.y)*7.6);
#if KIND==8
 hr=max(hr,-6.-h.y); float ln=ell(h-vec3(-5.4,-7.,0),vec3(4.6,15.,8.6))+.35*sin(p.z*3.); hr=smin(hr,ln,3.);
#else
 hr=max(hr,-3.4-h.y);
#endif
 r=U(r,hr,23.);
#endif
 return r; }
#endif
float ZN=0.;
vec3 look(vec3 p,vec3 n,inout float me,inout float ro){
 float m=map(p).y,z=abs(p.z); vec3 a=vec3(1); me=0.; ro=.34;
#if KIND<=5
 if(m<.5){ ZN=1.; ro=.26; a=vec3(.95);
#if KIND==5
  float g=sideWin(p.xy); if(z>84.&&g<0.) m=1.; if(p.x>HL-9.&&p.y>96.&&p.y<200.&&z<86.) m=1.; if(p.x<-HL+9.&&p.y>140.&&p.y<200.&&z<74.) m=1.; if(p.y<74.) a*=.42; if(p.x>HL-9.&&abs(p.y-62.)<8.&&z>58.&&z<88.) m=5.; if(p.x<-HL+9.&&abs(p.y-70.)<14.&&z>78.&&z<94.) m=6.; if(z>90.&&p.x>286.&&p.x<366.&&p.y<200.&&p.z<0.&&p.y>34.) m=abs(p.x-326.)<2.||p.x<290.||p.x>362.?2.:1.;
#elif KIND==2
  if(z>50.&&sideWin(p.xy)<0.) m=1.; if(p.y>105.&&p.y<157.&&z<62.&&p.x>100.&&n.x>.3) m=1.; if(p.x<-190.&&p.y>112.&&p.y<150.&&z>5.&&z<56.) m=1.; if(p.x>170.&&abs(p.y-76.)<7.5&&z>42.) m=5.;
#else
  float cw=mix(66.,51.,smoothstep(74.,116.,p.y))-6.*(p.x/HL)*(p.x/HL); if(z>cw-7.&&sideWin(p.xy)<0.) m=1.; float top=KIND==1?113.:106.; if(p.y>83.&&p.y<top&&z<cw-7.&&abs(n.x)>.28) m=1.;
  if(p.x>HL-34.&&p.y>47.+(HL-p.x)*.12&&p.y<58.+(HL-p.x)*.16&&z>38.) m=5.; if(p.x<-HL+20.&&p.y>58.&&p.y<72.&&z>(KIND==1?50.:36.)) m=6.;
#if KIND==3
  ZN=0.; a=vec3(.90,.91,.93); if(m<.5&&p.y<77.&&p.y>31.&&z>50.){ float cx=floor(p.x/20.),cy=floor((p.y-31.)/15.4); a=mod(cx+cy,2.)<.5?vec3(.85,.78,.02):vec3(.015,.07,.42); if(p.y>62.) a=vec3(.90,.91,.93); if(p.y>62.&&p.y<65.) a=vec3(.015,.07,.42); } if(m<.5&&p.x>86.&&p.y>62.&&z<44.&&abs(z-22.)>18.&&p.x<150.) a=vec3(.015,.07,.42);
#elif KIND==4
  ZN=0.; a=vec3(.96,.56,.012); if(m<.5&&z>50.&&p.y>60.&&p.y<70.){ a=mod(floor(p.x/5.)+floor((p.y-60.)/5.),2.)<.5?vec3(.02):vec3(.93); }
#endif
#endif
 }
 if(m>.5) ZN=0.;
 if(m>.5&&m<1.5){ a=vec3(.030,.042,.052)*(.9+.9*smoothstep(80.,115.,p.y)); ro=.07; } else if(m>1.5&&m<2.5){ a=vec3(.022,.023,.026); ro=.55; } else if(m>2.5&&m<3.5){ a=vec3(.02); ro=.8; if(min(length(p.xy-vec2(FX,WY)),length(p.xy-vec2(BX,WY)))<WY*.66){ a=vec3(.13,.135,.15); ro=.4; } } else if(m>4.5&&m<5.5){ a=vec3(.80,.84,.88); ro=.08; me=.35; } else if(m>5.5&&m<6.5){ a=vec3(.52,.012,.010); ro=.12; } else if(m>6.5&&m<7.5){ a=vec3(.82,.83,.85); ro=.4; } else if(m>7.5&&m<8.5){ a=vec3(.02,.12,.95); ro=.12; ZN=2.; } else if(m>8.5&&m<9.5){ a=vec3(.90,.02,.02); ro=.12; ZN=3.; } else if(m>9.5&&m<10.5){ a=vec3(.98,.70,.06); ro=.3; if(abs(p.x+14.)>6.&&p.y>115.&&p.y<123.&&z<18.) a=vec3(.03); } else if(m>10.5){ a=vec3(.86); ro=.4; if(abs(p.y-(p.x>0.?40.:(KIND==1||KIND==2)?58.:62.))<2.4&&mod(p.z+20.,5.6)>1.8&&z<13.5) a=vec3(.03); }
 if(m>4.5&&m<5.5&&fract(p.z*.09)<.16) a*=.5;
#elif KIND==10
 if(m<.5){ ZN=1.; ro=.26; a=vec3(.95); if(z>64.&&cabW(p.xy)<0.) m=1.; if(p.y>104.&&p.y<160.&&z<72.&&n.x>.35) m=1.; if(p.x<54.&&p.y>118.&&p.y<154.&&z<52.) m=1.; if(p.y>84.&&p.y<92.&&z>60.&&p.x<250.) { ZN=0.; a=vec3(.88); } if(m>.5) ZN=0.; }
 if(m>.5&&m<1.5){ a=vec3(.030,.042,.052)*(.9+.9*smoothstep(104.,158.,p.y)); ro=.07; } else if(m>1.5&&m<2.5){ a=vec3(.022,.023,.026); ro=.55; } else if(m>2.5&&m<3.5){ a=vec3(.018); ro=.85; } else if(m>3.5&&m<4.5){ a=vec3(.60,.62,.65); me=.8; ro=.32; } else if(m>4.5&&m<5.5){ a=vec3(.80,.84,.88); ro=.08; me=.35; } else if(m>5.5&&m<6.5){ a=vec3(.52,.012,.010); ro=.12; } else if(m>6.5&&m<7.5){ a=vec3(.82,.83,.85); ro=.4; } else if(m>10.5&&m<11.5){ a=vec3(.86); ro=.4; if(abs(p.y-46.)<2.4&&mod(p.z+20.,5.6)>1.8&&z<13.5) a=vec3(.03); } else if(m>11.5&&m<12.5){ a=vec3(.95,.38,.02); ro=.15; } else if(m>14.5){ a=vec3(.98,.42,.02); ro=.15; ZN=4.; } else if(m>13.5){ a=vec3(.42,.44,.47); me=.7; ro=.4; }
 else if(m>12.5){ vec2 b=bedUV(p); a=vec3(.33,.345,.36)*(.8+.4*ns(p*.05)); me=.55; ro=.5; if(b.y>-1.5){ float wear=ns(vec3(b.x*.03,p.z*.22,3.)); a*=.72+.5*wear; vec2 g=fract(vec2(b.x+p.z,b.x-p.z)/13.)-.5; a*=1.+.35*step(abs(g.x)*3.+abs(g.y),.42); if(z>92.&&z<100.) a=mix(vec3(.75,.50,.02),a,.25*wear); if(b.x<-586.) a=mod(floor((p.z+b.x*.6)/13.),2.)<.5?vec3(.70,.03,.02):vec3(.85,.85,.82); } }
#elif KIND==6
 if(m<3.5&&m>2.5){ a=vec3(.018); ro=.85; } else if(m>3.5){ a=vec3(.60,.62,.65); me=.9; ro=.28; } else { a=vec3(.02); ro=.6; }
#else
 ro=.85; if(m<20.5&&m>19.5) ZN=1.; else if(m<21.5&&m>20.5) ZN=2.; else if(m>21.5&&m<22.5){ ZN=3.; ro=.55; } else if(m>22.5&&m<23.5){ ZN=4.; ro=.5; a=vec3(.8+.4*ns(p*vec3(1.,.2,1.))); } else if(m>23.5&&m<24.5) ZN=5.; else if(m>24.5&&m<25.5){ ZN=6.; ro=.55; } else if(m>25.5&&m<26.5){ ZN=7.; ro=.6; a=p.y<2.2?vec3(.85):vec3(.16,.17,.2); } else if(m>26.5&&m<27.5){ ZN=0.; a=vec3(.02); ro=.15; } else if(m>27.5&&m<28.5){ ZN=0.; a=vec3(.012,.018,.06); if(p.y>134.2&&p.y<137.6){ a=mod(floor(atan(p.z,p.x)*4.)+step(135.9,p.y),2.)<.5?vec3(.02,.05,.3):vec3(.9); } } else if(m>28.5&&m<29.5){ ZN=1.; a=vec3(.62,.86,.03); if(abs(p.y-90.)<2.6||abs(p.y-101.)<2.6||(abs(z-8.)<2.&&p.y>90.)) a=vec3(.85,.87,.9); } else if(m>29.5){ ZN=0.; a=vec3(.42,.10,.09); }
 if(m>20.5&&m<21.5&&p.y<9.) a*=.8; if(ZN==3.&&p.x>7.&&p.y<128.&&p.y>124.&&z>3.5) a*=vec3(1.05,.86,.84);
#endif
 return a; }
