// The dune buggies and dune trucks of the 3D drive (Paul, 2027-01-02). Built by: node tools/cruise3d/mesh.js rail,beach,trophy,pickup
// Starts with the helpers of city.glsl. x is forwards, y up, z to the side; 80 units are one metre; the ground is at y 0. The driver sits in the middle, hips at (-24, 72+DY), and the steering wheel is at (22, 95+DY).
// VEH: 1 sand rail (Gecko), 2 beach buggy from the 1960s (Sandfly), 3 desert race truck (Dust Devil), 4 pickup from the 1970s (Mammoth). PART: 0 body, 1 steering wheel, 2 back wheel, 3 front wheel (wheels round the origin).
// Where the wheels are (AX) must match axle in 3d/bikes.js. The arms and springs between the body and the wheels move, so they are made in 3d/dune.js.
// materials (ZN is the number plus one): 0 paint, 1 second colour, 2 tubes, 3 seat, 4 rubber, 5 rims, 6 dark plastic, 7 chrome, 8 engine, 9 lamps, 10 tail lamps, 11 bare dark metal, 12 grip, 13 lamp covers
#if VEH==1
#define DY -14.
const vec4 AX=vec4(-92,38,104,31);   // back wheels: x and radius; front wheels: x and radius
const vec2 WD=vec2(16.,8.5);          // half the width of a back and a front tyre
#elif VEH==2
#define DY -14.
const vec4 AX=vec4(-88,35,96,33);
const vec2 WD=vec2(13.5,10.);
#else
#define DY 20.
const vec4 AX=vec4(-118,44,124,44);
const vec2 WD=vec2(14.,14.);
#endif
float cap(vec3 p,vec3 a,vec3 b,float r){ return cone(p,a,b,r,r); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float tyre(vec3 p,float R,float ri,float w,int kind){   // kind: 0 ribs, 1 paddles for sand, 2 knobbly blocks
 float L=length(p.xy),a=atan(p.y,p.x),z=abs(p.z),e=min(5.5,w*.5); float hi=R-2.; vec2 q=abs(vec2(L-(hi+ri)*.5,p.z))-vec2((hi-ri)*.5,w-1.)+e; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-e; float top=smoothstep(R-7.,R-3.,L);
 if(kind==0) d-=1.5*top*smoothstep(-.3,.3,cos(p.z*1.5));
 else if(kind==1){ float n=16.,k=6.28318/n,b=mod(a+.10*z/w+k*.5,k)-k*.5; d=min(d,max(max(abs(b*L)-1.5-.5*smoothstep(R+2.,R-4.,L),abs(L-R+1.)-4.2),z-w+1.5)*.8); }
 else { float n=26.,k=6.28318/n,o=step(5.,z)*.5,b=mod(a+o*k+k*.5,k)-k*.5; float g=min(smoothstep(.0,1.3,abs(abs(b)-k*.5)*L-.7),smoothstep(0.,1.2,abs(z-5.)-.5)); d-=2.1*g*top; d-=.9*smoothstep(R-15.,R-9.,L)*smoothstep(w-4.,w-1.,z)*g; }
 return d; }
vec2 wheel(vec3 p,float R,float w,int kind){
 float ri=R*.56,L=length(p.xy),a=atan(p.y,p.x),z=abs(p.z); vec2 r=vec2(1e3,0); r=U(r,tyre(p,R,ri,w,kind),4.);
 r=U(r,max(abs(L-ri)-1.3,z-w+2.)-.5,5.); r=U(r,length(vec2(L-ri-.4,z-w+2.))-1.7,5.); float face=z-(w-6.5);   // barrel, lip
#if VEH==2
 { float b=mod(a+.62832,1.25664)-.62832; float sp=max(max(abs(b*L)-(2.2+.16*L),L-ri),abs(face+1.)-1.6)-.4; r=U(r,sp,5.); }   // five wide spokes
#elif VEH==4
 { float d=max(L-ri,abs(face+1.)-1.4)-.3; float b=mod(a+.3927,.7854)-.3927; d=max(d,-(length(vec2(b*L,L-ri*.68))-3.6)); r=U(r,d,5.); }   // steel with round holes
#elif VEH==3
 { float b=mod(a+.3927,.7854)-.3927; float sp=max(max(abs(abs(b*L)-.15*L)-1.25,L-ri),abs(face+1.)-1.7)-.3; r=U(r,sp,5.); r=U(r,max(length(vec2(L-ri-.4,z-w+1.))-2.,0.)-.2,1.); float c=mod(a,.2618)-.1309; r=U(r,length(vec3(c*L,L-ri-.4,z-w-1.))-.9,7.); }   // split spokes, a bolted ring
#else
 { float d=max(L-ri,abs(face+.5-.10*(ri-L))-1.3)-.3; float b=mod(a+.3142,.62832)-.3142; d=max(d,-(length(vec2(b*L,L-ri*.72))-2.6)); r=U(r,d,5.); }
#endif
 r=U(r,max(L-R*.19,z-w+2.5)-.6,11.); { float b=mod(a,1.0472)-.5236; r=U(r,max(length(vec2(b*L,L-R*.13))-.9,z-w+1.),7.); } r=U(r,max(L-R*.30,z-w*.4)-.5,8.); return r; }
vec2 steering(vec3 p){ vec3 q=p-vec3(22,95.+DY,0),N=normalize(vec3(-.87,.5,0)); float h=dot(q,N); vec3 f=q-N*h; float u=dot(f,vec3(.5,.87,0)),l=length(vec2(u,q.z)); vec2 r=vec2(1e3,0); r=U(r,length(vec2(l-17.,h))-2.,12.); float a=atan(q.z,u),b=mod(a+1.0472,2.0944)-1.0472;
 r=U(r,max(max(abs(b*l)-1.9+.05*l,l-16.5),abs(h+.6)-.7)-.3,7.); r=U(r,max(l-4.4,abs(h)-1.6)-.5,6.); r=U(r,max(l-2.2,max(h,-h-26.)),11.); return r; }
// a racing seat with side cushions, and belts
vec2 seat(vec2 r,vec3 p){ vec3 e=p-vec3(-24,72.+DY,0); float z=abs(e.z); float c=bx(e-vec3(3,-15.,0),vec3(21.,5.5,18.),4.); c=smin(c,bx(vec3(e.x-4.,e.y+12.,z-17.5),vec3(19.,7.,3.6),3.),3.); vec3 b=e-vec3(-22,17,0); b.xy=rot(-.17)*b.xy; float k=bx(b,vec3(4.6,34.,18.-3.*smoothstep(10.,34.,b.y)),4.); k=smin(k,bx(vec3(b.x-3.,b.y+6.,z-17.5),vec3(7.,20.,3.4),3.),3.); k=smin(k,bx(b-vec3(.5,40,0),vec3(4.6,9.,9.5),4.),4.); c=smin(c,k,3.); c+=.5*smoothstep(1.,.2,abs(abs(b.y-2.)-9.))*step(z,14.); r=U(r,c*.9,3.); return r; }
// a round driving lamp that looks forwards
vec2 lamp(vec2 r,vec3 p,float R,float cover){ vec3 e=p.zyx; float L=length(e.xy); r=U(r,smax(ell(p+vec3(1.,0,0),vec3(R*.95,R,R)),p.x-R*.2,1.),6.); r=U(r,max(length(vec2(L-R,p.x-R*.2))-1.1,-9.),7.); r=U(r,max(L-R+.6,abs(p.x-R*.2-.4)-.8+.03*L),cover>0.?13.:9.); return r; }

#if PART==1
vec2 map(vec3 p){ return steering(p); }
#elif PART==2
vec2 map(vec3 p){ return wheel(p,AX.y,WD.x,VEH==1?1:2); }
#elif PART==3
vec2 map(vec3 p){ return wheel(p,AX.w,WD.y,VEH==1?0:2); }
#elif VEH==1
// ----- the sand rail: tubes, a nose, an engine in the open at the back and a wing -----
vec2 map(vec3 p){
 float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float t=1e3; const float R=2.5;
 t=min(t,cap(q,vec3(-72,24,27),vec3(58,22,27),R)); t=min(t,cap(q,vec3(58,22,27),vec3(122,38,12),R)); t=min(t,cap(q,vec3(-48,64,35),vec3(44,64,32),R)); t=min(t,cap(q,vec3(44,64,32),vec3(120,52,13),R)); t=min(t,cap(q,vec3(122,38,12),vec3(120,52,13),R)); t=min(t,cap(p,vec3(122,38,-12),vec3(122,38,12),R));
 t=min(t,cap(q,vec3(-50,24,28),vec3(-50,98,37),R+.3)); t=min(t,cap(q,vec3(-50,98,37),vec3(-44,142,27),R+.3)); t=min(t,cap(q,vec3(-44,142,27),vec3(-43,152,18),R+.3)); t=min(t,cap(p,vec3(-43,152,-18),vec3(-43,152,18),R+.3));
 t=min(t,cap(q,vec3(44,64,32),vec3(22,138,27),R)); t=min(t,cap(q,vec3(22,138,27),vec3(18,150,18),R)); t=min(t,cap(p,vec3(18,150,-18),vec3(18,150,18),R)); t=min(t,cap(q,vec3(-44,142,27),vec3(22,138,27),R));
 t=min(t,cap(q,vec3(44,24,27),vec3(44,64,32),R)); t=min(t,cap(q,vec3(-50,98,37),vec3(8,64,34),R-.3)); t=min(t,cap(q,vec3(-50,28,28),vec3(-4,62,34),R-.4)); t=min(t,cap(q,vec3(44,26,28),vec3(-4,62,34),R-.4));
 t=min(t,cap(q,vec3(-44,142,27),vec3(-116,72,20),R)); t=min(t,cap(q,vec3(-50,98,37),vec3(-116,72,20),R-.3)); t=min(t,cap(q,vec3(-72,24,27),vec3(-120,40,20),R)); t=min(t,cap(q,vec3(-120,40,20),vec3(-116,72,20),R)); t=min(t,cap(p,vec3(-116,72,-20),vec3(-116,72,20),R)); t=min(t,cap(p,vec3(-120,40,-20),vec3(-120,40,20),R)); t=min(t,cap(p,vec3(-50,100,-36),vec3(-50,100,36),R-.3));
 // bar in front of the nose
 t=min(t,cap(q,vec3(112,40,16),vec3(134,44,15),2.)); t=min(t,cap(q,vec3(134,44,15),vec3(136,58,11),2.)); t=min(t,cap(p,vec3(136,58,-11),vec3(136,58,11),2.)); t=min(t,cap(q,vec3(136,58,11),vec3(112,58,14),2.));
 r=U(r,t,2.);
 // nose, side panels, roof, floor
 { float W=mix(29.,11.5,smoothstep(46.,126.,p.x)); float d=ext(P6(p.xy,vec2[6](vec2(46,26),vec2(44,70),vec2(56,74),vec2(96,64),vec2(127,50),vec2(122,36))),p.z,W,6.); d=smax(d,-ext(P4(p.xy,vec2[4](vec2(38,30),vec2(38,90),vec2(50,66),vec2(70,34))),p.z,23.,3.),1.5); d+=.8*smoothstep(1.,.1,abs(p.x-60.)); r=U(r,d*.85,0.); float s=max(max(abs(d)-.8,abs(z-9.)-2.6),max(58.-p.x,40.-p.y)); r=U(r,s*.8,1.); }
 { float y=(p.y-24.)/40.; float s=ext(P5(p.xy,vec2[5](vec2(-46,28),vec2(-46,60),vec2(-4,60),vec2(40,60),vec2(40,28))),z-(29.5+5.5*y),1.3,1.); s+=.5*smoothstep(.9,.1,abs(p.y-44.+.12*p.x)); r=U(r,s*.9,0.); }
 { float s=bx(p-vec3(-11,152.5-.006*p.z*p.z-.0016*(p.x+11.)*(p.x+11.),0),vec3(33.,1.5,25.),1.3); r=U(r,s*.85,0.); }
 r=U(r,bx(p-vec3(4,22.5,0),vec3(74.,1.4,27.),1.),11.); r=U(r,bx(p-vec3(52,40,0),vec3(1.4,18.,26.),1.),6.); r=U(r,bx(p-vec3(38,78,0),vec3(5.,9.,15.),3.),6.); for(int i=-1;i<2;i++){ vec3 e=p-vec3(32.6,80,float(i)*9.6); r=U(r,disc(e.zyx,4.,.9,.5),7.); r=U(r,disc((e+vec3(.5,0,0)).zyx,3.2,.9,.3),6.); }
 // engine: block, two banks with fins, blower belt, four intake horns, headers that sweep up into two silencers
 { vec3 e=p-vec3(-88,56,0); r=U(r,bx(e,vec3(22.,13.,11.),3.),8.); float f=.9*cos(p.y*2.1); r=U(r,(bx(vec3(e.x,e.y,z-20.),vec3(20.,9.,9.),2.)+f*.5)*.8,8.); r=U(r,bx(e-vec3(-3,-15,0),vec3(26.,7.,14.),4.),11.); r=U(r,disc((e-vec3(24,4,0)).zyx,10.,1.8,.8),6.); r=U(r,disc((e-vec3(-20,18,0)).zyx,13.,4.,1.5),11.); r=U(r,bx(e-vec3(0,16,0),vec3(18.,4.,9.),2.),7.);
  for(int i=0;i<4;i++){ vec3 h=vec3(e.x-(-13.5+9.*float(i)),e.y-26.,z-5.); float g=max(abs(length(h.xz)-2.8-.10*max(h.y,0.))-.7,abs(h.y)-8.); r=U(r,g*.85,7.); }
  for(int i=0;i<2;i++){ float X=-82.-float(i)*14.; float h=min(cap(q,vec3(X,54,28),vec3(X-4.,46,37),2.9),cap(q,vec3(X-4.,46,37),vec3(-112,54,37),2.9)); r=U(r,h,7.); } r=U(r,cap(q,vec3(-112,54,37),vec3(-124,66,33),4.),7.); { vec3 a=vec3(-124,66,33),b=vec3(-146,92,31); float m=cap(q,a,b,6.6); m=max(m,-cap(q,mix(a,b,.9),b+(b-a),4.6)); m=max(m,dot(q-b,normalize(b-a))-2.); r=U(r,m,7.); } }
 // wing on two legs, with end plates
 { vec3 e=p-vec3(-116,134,0); e.xy=rot(-.16)*e.xy; float w=ext(ell(vec3(e.x,e.y-.02*e.x*e.x*.35,0),vec3(19.,3.,1e3)),p.z,52.,1.); r=U(r,max(w,e.x-16.)*.7,0.); r=U(r,ext(P4(e.xy,vec2[4](vec2(-22,-9),vec2(-22,10),vec2(17,7),vec2(19,-7)))-1.,z-52.,1.1,.8),1.); r=U(r,cap(q,vec3(-114,72,16),vec3(-116,133,22),2.),2.); r=U(r,cap(q,vec3(-76,110,23),vec3(-112,132,23),1.7),2.); }
 // lamps on the roof and the nose, tail lamps, a fire bottle
 r=U(r,cap(p,vec3(24,158,-24),vec3(24,158,24),1.5),2.); r=U(r,cap(q,vec3(18,150,18),vec3(24,158,20),1.4),2.); r=lamp(r,vec3(p.x-26.,p.y-160.,abs(z-14.)-6.6),5.8,0.); r=lamp(r,q-vec3(118,62,20),6.6,0.); r=U(r,cap(q,vec3(118,60,20),vec3(106,55,16),2.),2.);
 r=U(r,bx(q-vec3(-121,76,15),vec3(2.,2.6,6.),1.),10.); r=U(r,cap(p,vec3(-44,36,26),vec3(-44,58,26),4.6),1.);
 return seat(r,p); }
#elif VEH==2
// ----- the beach buggy: a smooth glass fibre tub with round mudguards, big eyes and chrome -----
vec2 map(vec3 p){
 float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float W=40.-17.*smoothstep(52.,142.,p.x)-7.*smoothstep(-50.,-104.,p.x)-5.*smoothstep(44.,24.,p.y)+1.5*sin(clamp((p.y-30.)/50.,0.,1.)*3.1416);
 float d=ext(P10(p.xy,vec2[10](vec2(-102,42),vec2(-100,62),vec2(-62,80),vec2(-12,62),vec2(26,62),vec2(48,80),vec2(92,76),vec2(128,58),vec2(140,42),vec2(118,26)))-3.,p.z,W,11.); d=smax(d,24.-p.y,5.);
 for(int i=0;i<2;i++){ vec3 e=q-(i==0?vec3(AX.x,AX.y+1.,0):vec3(AX.z,AX.w+2.,0)); float Ro=i==0?AX.y+12.:AX.w+13.,o=i==0?80.:76.; float a=length(vec2(e.x*(e.x>0.==(i==1)?.93:.82),e.y)); float sh=Ro-7.*smoothstep(o-22.,o,z); float f=smax(a-sh,-(a-sh+4.5),1.); f=smax(f,max(z-o,-e.y-3.+(i==1?.25:-.25)*e.x),3.); f=max(f,20.-z); d=smin(d,f*.85,13.); }
 { float a=length(p.xy-vec2(AX.x,AX.y+1.)); d=smax(d,-max(a-AX.y-6.,38.-z),2.); a=length(p.xy-vec2(AX.z,AX.w+2.)); d=smax(d,-max(a-AX.w-7.,33.-z),2.); }   // room for the wheels
 float pit=smax(ext(P5(p.xy,vec2[5](vec2(-56,30),vec2(-60,110),vec2(44,110),vec2(42,70),vec2(58,30)))+3.,p.z,W-5.,7.),29.-p.y,3.); d=smax(d,-pit,2.5);
 d=smax(d,-bx(p-vec3(-112,62,0),vec3(32.,26.,25.),6.),3.);   // the open engine bay
 d+=.6*smoothstep(1.,.1,abs(max(abs(p.x-94.)-24.,z-19.)))*step(60.,p.y); r=U(r,d*.8,0.);
 { float rim=max(abs(pit)-2.2,abs(d)-2.4); r=U(r,max(rim,58.-p.y)*.7,6.); }
 // cockpit floor, dashboard with dials
 r=U(r,bx(p-vec3(0,29.5,0),vec3(54.,1.2,33.),1.)+.2*sin(p.x*1.2),11.); r=U(r,smax(bx(p-vec3(43,72,0),vec3(5.,7.,33.),3.),z-W+3.,1.),1.); for(int i=-1;i<2;i++){ vec3 e=p-vec3(37.6,73.5,float(i)*10.); r=U(r,disc(e.zyx,i==0?4.8:3.6,.9,.5),7.); r=U(r,disc((e+vec3(.6,0,0)).zyx,i==0?4.:2.8,.9,.3),6.); }
 // windscreen frame and roll bar
 float c=cap(q,vec3(46,80,33),vec3(20,134,30),1.9); c=min(c,cap(q,vec3(20,134,30),vec3(18,138,26),1.9)); c=min(c,cap(p,vec3(18,138,-26),vec3(18,138,26),1.9)); c=min(c,cap(p,vec3(46,80,-33),vec3(46,80,33),1.7)); r=U(r,c,7.);
 c=cap(q,vec3(-60,50,36),vec3(-60,128,32),3.2); c=min(c,cap(q,vec3(-60,128,32),vec3(-60,142,20),3.2)); c=min(c,cap(p,vec3(-60,142,-20),vec3(-60,142,20),3.2)); c=min(c,cap(q,vec3(-60,118,32),vec3(-96,70,27),2.6)); r=U(r,c,7.);
 // round headlamps on top, little amber lamps, bumpers, side bars
 r=U(r,cap(q,vec3(108,62,28),vec3(108,76,28),3.),7.); { vec3 e=q-vec3(108,82,28); r=U(r,smax(ell(e,vec3(12.,10.4,10.4)),e.x-5.,1.),7.); r=U(r,length(vec2(length(e.yz)-9.6,e.x-5.))-1.3,7.); r=U(r,max(ell(e-vec3(3,0,0),vec3(6.,9.2,9.2)),4.-e.x),9.); }
 r=U(r,ell(q-vec3(133,57,17),vec3(4.5,3.,3.)),13.); c=cap(q,vec3(116,36,20),vec3(150,38,19),2.4); c=min(c,cap(p,vec3(150,38,-19),vec3(150,38,19),2.8)); c=min(c,cap(p,vec3(146,54,-15),vec3(146,54,15),2.4)); c=min(c,cap(q,vec3(150,38,19),vec3(146,54,15),2.4)); r=U(r,c,7.);
 c=cap(q,vec3(-44,27,47),vec3(54,27,47),3.); c=min(c,cap(q,vec3(-44,27,47),vec3(-50,32,34),3.)); c=min(c,cap(q,vec3(54,27,47),vec3(62,32,34),3.)); r=U(r,c,7.);
 // engine: a round fan housing, flat cylinders with fins, chrome cover, belts, two pipes that curl up
 { vec3 e=p-vec3(-106,50,0); r=U(r,bx(e-vec3(2,-6,0),vec3(15.,11.,13.),4.),8.); r=U(r,(bx(vec3(e.x-2.,e.y+6.,z-19.),vec3(11.,8.,9.),2.)+.45*cos(p.z*2.4))*.8,8.); r=U(r,smin(disc((e-vec3(2,16,0)).zyx,13.,6.,3.),bx(e-vec3(3,6,0),vec3(6.,6.,20.),3.),4.),1.); r=U(r,disc((e-vec3(-6,16,0)).zyx,6.,2.6,1.),7.); r=U(r,disc((e-vec3(-16,-4,0)).zyx,7.5,2.,.8),7.); r=U(r,cap(p,vec3(-100,72,0),vec3(-100,80,0),5.),7.); r=U(r,disc((p-vec3(-100,84,0)).xzy,9.5,3.,1.4),7.);
  c=cap(q,vec3(-102,40,26),vec3(-122,34,24),3.); c=min(c,cap(q,vec3(-122,34,24),vec3(-134,42,16),3.)); r=U(r,c,7.); { vec3 a=vec3(-134,42,16),b=vec3(-146,80,15); float m=cone(q,a,b,3.4,6.); m=max(m,-cap(q,mix(a,b,.85),b+(b-a)*.5,4.3)); m=max(m,dot(q-b,normalize(b-a))-3.); r=U(r,m,7.); } }
 r=U(r,ell(q-vec3(-131,52,54),vec3(4.,5.5,5.5)),10.); r=U(r,cap(q,vec3(-131,52,54),vec3(-122,54,52),3.),7.);
 return seat(r,p); }
#else
// ----- the two trucks: an open cab with the driver in it, a bonnet, and a bed -----
vec2 tp(vec3 p,vec3 o,float a){ vec2 e=p.xy-o.xy; return rot(a)*e; }
vec2 map(vec3 p){
 float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0); float ab=length(p.xy-vec2(AX.x,AX.y)),af=length(p.xy-vec2(AX.z,AX.w));
 // the cab: a shell with open windows
 float cw=mix(VEH==3?60.:64.,VEH==3?50.:56.,smoothstep(134.,192.,p.y));
#if VEH==3
 float C=P8(p.xy,vec2[8](vec2(-62,48),vec2(-64,134),vec2(-52,186),vec2(-44,193),vec2(6,194),vec2(20,189),vec2(64,132),vec2(64,48)));
 float win=P5(p.xy,vec2[5](vec2(-52,139),vec2(-43,182),vec2(6,184),vec2(15,181),vec2(50,139)))+1.5;
#else
 float C=P8(p.xy,vec2[8](vec2(-62,48),vec2(-64,134),vec2(-58,186),vec2(-52,193),vec2(8,193),vec2(20,188),vec2(58,132),vec2(60,48)));
 float win=P5(p.xy,vec2[5](vec2(-53,138),vec2(-49,182),vec2(7,183),vec2(15,180),vec2(47,138)))+1.5;
#endif
 float d=ext(C,p.z,cw,7.); d=smax(d,-ext(C+4.5,p.z,cw-5.,5.),1.); d=smax(d,-win,1.5); d=smax(d,-max(max(140.-p.y,p.y-182.),max(z-cw+10.,-p.x)),2.); d=smax(d,-max(max(146.-p.y,p.y-180.),max(z-cw+13.,p.x+30.)),2.);
 { float door=max(max(-48.-p.x,p.x-46.),max(62.-p.y,p.y-137.)); d+=.8*smoothstep(1.,.1,abs(door))*step(40.,z); }
 r=U(r,d*.85,0.); r=U(r,bx(p-vec3(4,53,0),vec3(58.,1.4,54.),1.)+.2*sin(p.x*1.2),11.);
 { float s=bx(p-vec3(50,128,0),vec3(13.,8.,VEH==3?50.:54.),4.); r=U(r,s,6.); for(int i=-1;i<2;i++){ vec3 e=p-vec3(37.,129.,float(i)*10.); r=U(r,disc(e.zyx,i==0?4.8:3.8,.9,.5),7.); r=U(r,disc((e+vec3(.6,0,0)).zyx,i==0?4.:3.,.9,.3),9.); } }
 r=U(r,bx(q-vec3(0,54,24),vec3(156.,7.,5.),1.5),11.);   // the chassis
 r=U(r,bx(p-vec3(112,86,0),vec3(34.,24.,24.),4.),8.);
#if VEH==3
 // bonnet and wide front wings
 { float h=ext(P6(p.xy,vec2[6](vec2(56,82),vec2(58,134),vec2(92,131),vec2(146,118),vec2(182,98),vec2(180,82)))-2.,p.z,54.-8.*smoothstep(120.,186.,p.x),8.); h=smax(h,-bx(p-vec3(112,80,0),vec3(60.,26.,44.),4.),2.); float f=ext(P6(p.xy,vec2[6](vec2(62,70),vec2(70,118),vec2(92,126),vec2(140,118),vec2(182,98),vec2(190,78)))-2.,z-70.,22.,7.); f=smax(f,-ext(P6(p.xy,vec2[6](vec2(62,70),vec2(70,118),vec2(92,126),vec2(140,118),vec2(182,98),vec2(190,78)))+4.,z-62.,26.,3.),1.); h=smin(h,f,9.); h=smax(h,-max(af-53.,44.-z),2.); h=smin(h,max(max(abs(af-53.)-1.8,abs(z-90.)-3.),62.-p.y),2.5);
  h=smax(h,-max(bx(p-vec3(118,127,0),vec3(22.,10.,15.),3.),-(p.y-116.)),1.5); h+=.7*smoothstep(1.,.1,abs(z-36.))*step(100.,p.y); r=U(r,h*.8,0.); { float s=bx(p-vec3(112,124.,0),vec3(20.,1.2,15.),1.); r=U(r,s+.8*step(0.,sin(p.x*1.1)),6.); } }
 // doors in the second colour are painted in look(); nose with lamps, bumper tubes, skid plate
 r=U(r,bx(p-vec3(178,90,0),vec3(5.,9.,40.),3.),6.); r=lamp(r,vec3(p.x-184.,p.y-91.,abs(z-21.)-9.),7.6,0.);
 { float t=cap(q,vec3(148,58,24),vec3(196,70,30),3.); t=min(t,cap(p,vec3(196,70,-30),vec3(196,70,30),3.2)); t=min(t,cap(q,vec3(196,70,30),vec3(188,84,52),3.)); t=min(t,cap(q,vec3(196,70,14),vec3(192,104,14),2.6)); t=min(t,cap(p,vec3(192,104,-14),vec3(192,104,14),2.6)); t=min(t,cap(q,vec3(192,104,14),vec3(176,104,30),2.6)); r=U(r,t,2.); vec3 e=p-vec3(172,58,0); e.xy=rot(-.45)*e.xy; r=U(r,bx(e,vec3(24.,1.6,26.),1.),7.); }
 // back: side panels round the wheels, a frame of tubes, two spare wheels, a fuel tank
 { float s=ext(P6(p.xy,vec2[6](vec2(-66,76),vec2(-66,133),vec2(-120,135),vec2(-184,129),vec2(-192,112),vec2(-178,82)))-2.,z-72.,18.-3.*smoothstep(-150.,-190.,p.x),7.); s=smax(s,-ext(P6(p.xy,vec2[6](vec2(-60,70),vec2(-60,133),vec2(-120,135),vec2(-184,129),vec2(-192,112),vec2(-178,76)))+3.,z-62.,24.,3.),1.); s=smax(s,-max(ab-54.,40.-z),2.); s=smin(s,max(max(abs(ab-54.)-1.8,abs(z-88.)-3.),62.-p.y),2.5); r=U(r,s*.8,0.); }
 { float t=cap(q,vec3(-62,186,40),vec3(-176,122,46),3.2); t=min(t,cap(q,vec3(-62,130,50),vec3(-178,120,48),2.8)); t=min(t,cap(p,vec3(-178,120,-48),vec3(-178,120,48),3.)); t=min(t,cap(p,vec3(-114,157,-43),vec3(-114,157,43),2.6)); t=min(t,cap(q,vec3(-150,56,24),vec3(-184,76,40),3.)); t=min(t,cap(p,vec3(-184,76,-40),vec3(-184,76,40),3.2)); t=min(t,cap(q,vec3(-184,76,36),vec3(-178,120,44),2.8)); t=min(t,cap(q,vec3(-62,130,46),vec3(-114,157,43),2.4)); t=min(t,cap(q,vec3(-114,157,43),vec3(-130,121,48),2.4)); r=U(r,t,2.); }
 r=U(r,bx(p-vec3(-122,80,0),vec3(44.,9.,34.),4.),11.); r=U(r,bx(p-vec3(-88,98,0),vec3(18.,12.,32.),4.),7.);
 for(int i=0;i<2;i++){ vec2 e=rot(i==0?-.95:-.95)*(p.xy-vec2(-104.-float(i)*32.,122.-float(i)*7.)); vec2 w=wheel(vec3(e.x,p.z,e.y),38.,11.,2); r=U(r,w.x,w.y); }
 // lamps and a scoop on the roof, mirrors, tail lamps, mud flaps
 r=U(r,bx(p-vec3(20,196,0),vec3(3.,2.6,46.),1.),6.); for(int i=0;i<3;i++) r=lamp(r,vec3(p.x-24.,p.y-203.,z-float(i)*18.),8.,i==1?1.:0.);
 { float s=smax(ell(p-vec3(-20,192,0),vec3(26.,10.,15.)),-(p.x+44.),1.); s=max(s,-max(ell(p-vec3(-12,193,0),vec3(28.,7.,11.)),-p.x-16.)); r=U(r,s*.8,1.); }
 r=U(r,bx(q-vec3(-191,104,58),vec3(2.4,8.,5.),1.4),10.); r=U(r,bx(p-vec3(-184,98,0),vec3(1.5,12.,22.),1.),6.); r=U(r,cap(q,vec3(46,142,54),vec3(42,148,70),1.6),2.); r=U(r,bx(q-vec3(41,150,76),vec3(2.6,7.,9.),2.),6.);
 r=U(r,cap(q,vec3(-20,58,57),vec3(-98,62,57),3.4),7.); 
#else
 // square bonnet and wings in one
 { float h=ext(P6(p.xy,vec2[6](vec2(56,70),vec2(56,134),vec2(104,133),vec2(172,127),vec2(180,120),vec2(181,70)))-1.,p.z,69.,6.); h=smax(h,-bx(p-vec3(116,76,0),vec3(62.,44.,46.),4.),2.); h=smax(h,-max(af-53.,42.-z),2.); h+=.9*smoothstep(1.2,.1,abs(z-50.))*step(116.,p.y); h-=1.6*smoothstep(13.,10.,abs(z-22.))*smoothstep(168.,150.,p.x)*step(118.,p.y); h+=.7*smoothstep(1.,.1,abs(p.y-112.))*step(64.,z); r=U(r,h*.8,0.); }
 // chrome grille with round lamps, bumper, winch, tow hooks
 { float g=bx(p-vec3(181,103,0),vec3(2.6,18.,64.),2.); g=max(g,-bx(p-vec3(184,103,0),vec3(4.,14.,35.),1.)); r=U(r,g,7.); r=U(r,bx(p-vec3(179.6,103,0),vec3(2.,15.,36.),.5),6.); for(int i=0;i<4;i++) r=U(r,bx(p-vec3(182.,92.+float(i)*7.4,0),vec3(1.2,1.1,35.),.5),7.); r=lamp(r,q-vec3(182,103,50),11.5,0.); r=U(r,bx(q-vec3(181.5,81,50),vec3(2.,3.,9.),1.),13.); }
 { float b=bx(p-vec3(194.-.0016*p.z*p.z,68,0),vec3(7.,9.,74.),3.); r=U(r,b*.9,7.); r=U(r,cap(p,vec3(199,80,-14),vec3(199,80,14),6.)+.4*sin(p.z*2.6),11.); r=U(r,bx(q-vec3(199,80,17),vec3(7.,7.,2.4),1.5),6.); float t=cap(q,vec3(196,74,26),vec3(200,112,24),2.8); t=min(t,cap(p,vec3(200,112,-24),vec3(200,112,24),2.8)); r=U(r,t,2.); r=lamp(r,vec3(p.x-202.,p.y-121.,z-13.),8.4,1.); }
 // the bed
 { float b=ext(P4(p.xy,vec2[4](vec2(-188,76),vec2(-188,134),vec2(-67,134),vec2(-67,76)))-.5,p.z,69.,5.); b=smax(b,-bx(p-vec3(-127.5,136,0),vec3(55.,42.,61.),3.),1.5); b=smax(b,-max(ab-53.,42.-z),2.); b+=.7*smoothstep(1.,.1,abs(p.y-112.))*step(64.,z); b+=.8*smoothstep(1.,.1,abs(abs(p.z)-54.))*step(p.x,-180.); r=U(r,b*.8,0.); r=U(r,bx(p-vec3(-127.5,95,0),vec3(55.,1.5,61.),.8)+.6*step(0.,sin(p.z*.9)),6.); float w=max(ab-58.,-(z-40.)); w=max(w,max(z-62.,90.-p.y)); r=U(r,w,6.); r=U(r,bx(q-vec3(-127,135.5,65),vec3(60.,1.8,4.),1.),6.); }
 for(int i=0;i<2;i++){ float a=i==0?ab:af; r=U(r,max(max(abs(a-54.)-2.2,abs(z-76.)-8.),52.-p.y)-.6,6.); }   // black wheel arches
 // roll bar with lamps, a spare wheel in the bed
 { float t=cap(q,vec3(-80,94,54),vec3(-80,186,50),3.6); t=min(t,cap(q,vec3(-80,186,50),vec3(-80,204,36),3.6)); t=min(t,cap(p,vec3(-80,204,-36),vec3(-80,204,36),3.6)); t=min(t,cap(q,vec3(-80,186,50),vec3(-150,98,54),3.2)); r=U(r,t,7.); r=lamp(r,vec3(p.x+76.,p.y-215.,abs(z-22.)-11.),9.4,1.); }
 { vec2 e=rot(-.5)*(p.xy-vec2(-132,118)); vec2 w=wheel(vec3(e.x,p.z,e.y),40.,12.,2); r=U(r,w.x,w.y); }
 r=U(r,bx(p-vec3(-194,70,0),vec3(6.,8.,72.),3.),7.); r=U(r,bx(q-vec3(-189.5,101,62),vec3(1.8,13.,5.),1.2),10.); r=U(r,cap(q,vec3(48,140,60),vec3(46,148,76),1.6),7.); r=U(r,bx(q-vec3(45,153,82),vec3(2.6,10.,7.),2.),7.); r=U(r,bx(q-vec3(-38,122,67),vec3(7.,1.8,2.4),1.),7.);
 r=U(r,cap(q,vec3(-50,60,66),vec3(54,60,66),4.2),7.); r=U(r,cap(q,vec3(-40,60,66),vec3(-40,56,40),3.),7.); r=U(r,cap(q,vec3(44,60,66),vec3(44,56,40),3.),7.); r=U(r,max(abs(length(q.xz-vec2(-69.,57.))-5.)-1.,abs(p.y-146.)-58.),7.);
#endif
 return seat(r,p); }
#endif
float ZN=0.;
vec3 look(vec3 p,vec3 n,inout float me,inout float ro){
 float m=floor(map(p).y+.5),z=abs(p.z); vec3 a=vec3(1); me=0.; ro=.3; float g=ns(p*.35);
#if PART==0
#if VEH==2
 if(m<.5&&p.x>48.&&p.y>50.&&(abs(z-7.)<3.4)) m=1.;
#elif VEH==3
 if(m<.5){ float s=p.y-.34*p.x; if(z>40.&&p.x<66.&&p.x>-64.&&abs(s-84.)<9.) m=1.; if(z>40.&&abs(s-70.)<2.5&&p.x<66.&&p.x>-64.) m=1.; if(p.x>66.&&z<40.&&abs(z-24.)<5.&&p.y>96.) m=1.; if(p.x<-64.&&abs(p.y-.34*p.x-150.)<8.) m=1.; }
#elif VEH==4
 if(m<.5&&z>60.&&p.y<112.&&p.y>92.) m=1.; if(m<.5&&z>60.&&abs(p.y-88.5)<1.3) m=7.; if(m<.5&&p.x<-182.&&p.y<112.&&p.y>92.&&z<54.) m=1.;
#endif
#endif
 ZN=m+1.;
 if(m<.5){ a=COL0; ro=.24; } else if(m<1.5){ a=COL1; ro=.26; } else if(m<2.5){ a=COL2; ro=.34; me=.25; } else if(m<3.5){ a=COL3*(.85+.3*ns(p*2.)); ro=.72; } else if(m<4.5){ a=vec3(.019,.0185,.018)*(.8+.5*g); ro=.86; } else if(m<5.5){ a=COL5; me=.75; ro=.32; }
 else if(m<6.5){ a=vec3(.022,.023,.026); ro=.55; } else if(m<7.5){ a=vec3(.78,.80,.83); me=1.; ro=.14; } else if(m<8.5){ a=vec3(.36,.37,.39)*(.75+.5*g); me=.8; ro=.42; } else if(m<9.5){ a=vec3(.88,.91,.94); ro=.07; me=.25; if(fract(p.z*.22)<.14||fract(p.y*.22)<.12) a*=.72; } else if(m<10.5){ a=vec3(.62,.012,.010); ro=.13; } else if(m<11.5){ a=vec3(.075,.078,.085); me=.55; ro=.5; } else if(m<12.5){ a=vec3(.02); ro=.7; } else { a=vec3(.98,.60,.03); ro=.2; }
 return a; }
