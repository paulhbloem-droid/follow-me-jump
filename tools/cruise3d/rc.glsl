// The ten RC cars (Paul, 2027-01-02: "an RC Cars track with a range of 10 different RC cars"), their tyres, rims and the add-ons of the RC garage. Built by: node tools/cruise3d/mesh.js rc   (RC=hopper,zip: only those)
// Starts with the helpers of city.glsl. x is forwards, y up, z to the side; 80 units are one unit of the RC world, which is 10 cm. The ground is at y 0.
// CAR: 1 buggy, 2 short course truck, 3 monster truck, 4 crawler, 5 touring car, 6 rally car, 7 drift car, 8 muscle car, 9 formula car, 10 ice cream van. 20..: tyres, rims and add-ons, round their own origin.
// Where the wheels are (AX, TZ) must match `axle` in 3d/rccars.js.
// materials (ZN is the number plus one): 0 paint, 1 second colour, 2 glass, 3 black plastic, 4 chassis, 5 chrome, 6 headlamp, 7 tail lamp, 8 amber, 9 rubber, 10 cream, 11 motor, 12 pink, 13 waffle, 14 rim
float cap(vec3 p,vec3 a,vec3 b,float r){ return cone(p,a,b,r,r); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
#if CAR==1
const vec4 AX=vec4(-104,46,108,42); const vec4 TZ=vec4(78,19,78,13);
#elif CAR==2
const vec4 AX=vec4(-104,44,108,44); const vec4 TZ=vec4(70,20,70,20);
#elif CAR==3
const vec4 AX=vec4(-96,74,100,74); const vec4 TZ=vec4(86,34,86,34);
#elif CAR==4
const vec4 AX=vec4(-108,56,112,56); const vec4 TZ=vec4(74,22,74,22);
#elif CAR==5
const vec4 AX=vec4(-104,33,106,33); const vec4 TZ=vec4(66,14,66,14);
#elif CAR==6
const vec4 AX=vec4(-98,36,100,36); const vec4 TZ=vec4(64,14,64,14);
#elif CAR==7
const vec4 AX=vec4(-106,34,108,34); const vec4 TZ=vec4(71,17,70,15);
#elif CAR==8
const vec4 AX=vec4(-106,37,112,36); const vec4 TZ=vec4(66,17,66,15);
#elif CAR==9
const vec4 AX=vec4(-112,36,116,34); const vec4 TZ=vec4(74,22,74,17);
#else
const vec4 AX=vec4(-92,40,96,40); const vec4 TZ=vec4(62,16,62,16);
#endif
// a wing: chord c, half span w, thickness, tilted
float wing(vec3 p,float c,float w,float a){ p.xy=rot(a)*p.xy; float d=ext(ell(vec3(p.x,p.y-.006*p.x*p.x,0),vec3(c,3.4,1e3)),p.z,w,1.); return d*.75; }
// wheel arch: d is the shell, opened round both wheels, with a lip that stands out
float arches(float d,vec3 p,float gap,float lip,float in0,float zOut){ float z=abs(p.z),b=length(p.xy-AX.xy)-AX.y-gap,f=length(p.xy-AX.zw)-AX.w-gap,a=min(b,f); d=smax(d,-max(a,in0-z),2.); if(lip>0.){ float l=max(max(abs(a-2.)-2.6,z-zOut),max(zOut-16.-z,AX.y-4.-p.y)); d=smin(d,l,5.); } return d; }
vec2 lampR(vec2 r,vec3 q,float R){ vec3 e=q.zyx; r=U(r,disc(e,R+2.,5.,1.),5.); r=U(r,ell(q-vec3(3.5,0,0),vec3(4.,R,R)),6.); return r; }
// the outline of the windows from the side: below 0 is glass. Worked out per car, used for the shape (a little sunk in) and for the colour
float sideWin(vec2 p);
float shell0(vec3 p,out float cabin);

#if CAR==1
// ----- Hopper, the buggy -----
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 r=U(r,bx(p-vec3(2,27,0),vec3(124.,3.2,31.-12.*smoothstep(50.,120.,abs(p.x))),2.),4.);
 float W=mix(33.,13.,smoothstep(28.,128.,p.x))-5.*smoothstep(64.,98.,p.y)-6.*smoothstep(-50.,-90.,p.x);
 float b=ext(P8(p.xy,vec2[8](vec2(-88,34),vec2(-84,66),vec2(-42,92),vec2(-18,97),vec2(8,92),vec2(44,66),vec2(124,45),vec2(128,33))),p.z,W,7.);
 float pod=ext(P5(p.xy,vec2[5](vec2(-62,32),vec2(-58,54),vec2(8,58),vec2(44,42),vec2(40,31))),z-38.,15.,7.); b=smin(b,pod,9.);
 b+=.9*smoothstep(1.3,.1,abs(p.y-40.-.02*p.x))*step(p.x,70.); b+=1.2*smoothstep(1.4,.1,abs(abs(p.z)-9.))*step(60.,p.x)*step(40.,p.y);
 r=U(r,b*.85,0.);
 for(int i=0;i<3;i++) r=U(r,bx(q-vec3(-44.-float(i)*9.,56.,38.),vec3(2.,3.,10.),1.),3.);   // cooling slits
 // gearboxes, towers, the motor lying across with its coloured end
 r=U(r,bx(p-vec3(-104,44,0),vec3(21.,17.,17.),4.),3.); r=U(r,bx(p-vec3(108,40,0),vec3(18.,14.,15.),4.),3.);
 { vec3 e=p-vec3(-72,47,-6); r=U(r,disc(e,15.,21.,2.)+.35*sin(p.z*1.1),11.); r=U(r,disc(e-vec3(0,0,24.),13.,4.,1.5),4.); r=U(r,disc(e+vec3(0,0,24.),5.,5.,1.),5.); }
 r=U(r,ext(P4(vec2(z,p.y),vec2[4](vec2(0,44),vec2(0,92),vec2(36,96),vec2(26,44)))-1.,p.x-86.,2.2,.8),4.); r=U(r,ext(P4(vec2(z,p.y),vec2[4](vec2(0,44),vec2(0,102),vec2(38,106),vec2(28,44)))-1.,p.x+84.,2.2,.8),4.);
 // front bumper, rear bumper, wing with end plates
 { vec3 e=p-vec3(143,35,0); e.xy=rot(-.35)*e.xy; r=U(r,bx(e,vec3(13.,3.,38.-.02*p.z*p.z*.0),3.),3.); } r=U(r,bx(p-vec3(-136,34,0),vec3(6.,5.,30.),3.),3.);
 { vec3 e=p-vec3(-122,132,0); r=U(r,wing(e,32.,72.,-.22),1.); r=U(r,wing(e-vec3(-24,12,0),14.,70.,-.6),1.); r=U(r,ext(P4(p.xy,vec2[4](vec2(-160,116),vec2(-158,160),vec2(-90,146),vec2(-86,120)))-2.,z-73.,1.6,1.),0.); }
 r=U(r,cap(q,vec3(-92,88,18),vec3(-116,130,18),2.6),3.); r=U(r,cap(q,vec3(-112,58,14),vec3(-132,130,18),2.4),3.);
 r=lampR(r,q-vec3(104,60,11.),6.5);
 return r; }
#elif CAR==2
// ----- Scrapper, the short course truck -----
float sideWin(vec2 p){ return P5(p,vec2[5](vec2(-54,112),vec2(-46,143),vec2(12,143),vec2(20,138),vec2(42,112)))+1.5; }
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float W=88.-9.*smoothstep(130.,204.,p.x)-3.*smoothstep(80.,110.,p.y);
 float b=ext(P10(p.xy,vec2[10](vec2(-200,58),vec2(-200,108),vec2(-62,110),vec2(62,110),vec2(150,102),vec2(192,88),vec2(204,70),vec2(202,48),vec2(60,38),vec2(-60,38))),p.z,W,9.);
 float cw=mix(78.,60.,smoothstep(108.,154.,p.y)); float c=ext(P6(p.xy,vec2[6](vec2(-64,100),vec2(-58,148),vec2(-46,154),vec2(14,154),vec2(28,147),vec2(66,100))),p.z,cw,7.); c+=1.2*smoothstep(1.,-1.,sideWin(p.xy))*smoothstep(cw-8.,cw-3.,z); b=smin(b,c,5.);
 b=smax(b,-bx(p-vec3(-131,112,0),vec3(58.,34.,70.),4.),2.5); b=arches(b,p,12.,1.,46.,96.); b=smax(b,-bx(p-vec3(0,30,0),vec3(190.,40.,70.),4.),2.);
 b+=1.*smoothstep(1.3,.1,abs(abs(p.x+4.)-50.))*step(56.,p.y)*step(60.,z); b-=2.5*smoothstep(3.,-3.,bx(vec3(p.x-120.,0,p.z),vec3(40.,1.,30.),8.))*step(96.,p.y);
 r=U(r,b*.82,0.);
 r=U(r,bx(p-vec3(-131,72,0),vec3(56.,2.,68.),1.)+.7*step(0.,sin(p.z*.8)),3.); r=U(r,bx(p-vec3(0,30,0),vec3(150.,4.,34.),2.),4.); r=U(r,bx(p-vec3(0,46,0),vec3(150.,16.,24.),5.),3.);
 // bumpers and skid plates, lamps, number boards on the bed, spoiler
 { float t=bx(p-vec3(212,52,0),vec3(9.,13.,74.),7.); t=smax(t,-bx(p-vec3(216,52,0),vec3(12.,5.,46.),3.),1.); r=U(r,t,3.); r=U(r,bx(p-vec3(-210,58,0),vec3(10.,15.,80.),7.),3.); }
 r=U(r,bx(q-vec3(196,82,54),vec3(6.,8.,20.),4.),6.); r=U(r,bx(p-vec3(200,78,0),vec3(4.,9.,28.),2.)+.8*sin(p.y*1.4),3.); r=U(r,bx(q-vec3(-201,90,66),vec3(3.,11.,9.),2.),7.);
 { vec3 e=p-vec3(-194,120,0); r=U(r,wing(e,22.,82.,-.3),1.); r=U(r,bx(q-vec3(-188,112,70),vec3(8.,8.,2.5),1.),1.); }
 { float t=cap(q,vec3(-66,110,58),vec3(-66,158,50),3.); t=min(t,cap(p,vec3(-66,158,-50),vec3(-66,158,50),3.)); t=min(t,cap(q,vec3(-66,150,52),vec3(-150,78,60),2.8)); r=U(r,t,5.); }
 for(int i=0;i<2;i++) r=lampR(r,vec3(p.x-26.,p.y-162.,z-14.-float(i)*24.),9.); r=U(r,bx(p-vec3(18,156,0),vec3(4.,3.,52.),1.),3.);
 r=U(r,bx(q-vec3(40,112,88),vec3(6.,8.,7.),3.),3.); return r; }
#elif CAR==3
// ----- Stomper, the monster truck -----
float sideWin(vec2 p){ return min(P5(p,vec2[5](vec2(-62,182),vec2(-54,214),vec2(-10,216),vec2(0,212),vec2(20,182))),1e3)+1.5; }
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float W=72.-5.*smoothstep(90.,168.,p.x)-4.*smoothstep(150.,178.,p.y);
 float b=ext(P10(p.xy,vec2[10](vec2(-166,128),vec2(-168,176),vec2(-70,178),vec2(30,180),vec2(120,174),vec2(162,162),vec2(170,142),vec2(166,122),vec2(40,112),vec2(-60,112))),p.z,W,10.);
 float cw=mix(66.,50.,smoothstep(178.,226.,p.y)); float c=ext(P6(p.xy,vec2[6](vec2(-74,168),vec2(-68,216),vec2(-54,227),vec2(-8,227),vec2(6,219),vec2(44,168))),p.z,cw,9.); c+=1.2*smoothstep(1.,-1.,sideWin(p.xy))*smoothstep(cw-9.,cw-3.,z); b=smin(b,c,6.);
 b=smax(b,-bx(p-vec3(-120,182,0),vec3(42.,34.,56.),4.),2.5);
 // round mudguards like a truck from the 1950s
 for(int i=0;i<2;i++){ vec3 e=q-vec3(i==0?AX.x:AX.z,128.,66.); float g=ell(e,vec3(58.,36.,22.)); g=max(g,-e.y-4.); b=smin(b,g,10.); } b=smax(b,-max(min(length(p.xy-AX.xy-vec2(0,20)),length(p.xy-AX.zw-vec2(0,20)))-66.,40.-z),3.);
 b=smax(b,-bx(p-vec3(0,108,0),vec3(150.,34.,54.),6.),3.); b+=1.*smoothstep(1.3,.1,abs(abs(p.x+14.)-44.))*step(128.,p.y)*step(54.,z); r=U(r,b*.8,0.);
 r=U(r,bx(p-vec3(-120,148,0),vec3(40.,2.,54.),1.)+.7*step(0.,sin(p.z*.8)),3.);
 { float s=bx(p-vec3(82,184,0),vec3(28.,7.,20.),6.); s=smax(s,-bx(p-vec3(112,184,0),vec3(8.,3.6,15.),2.),1.); r=U(r,s,1.); }
 // the frame: two ladders of tube, axles, gearbox and motor
 { float t=cap(q,vec3(-128,96,28),vec3(130,96,28),5.); t=min(t,cap(q,vec3(-90,66,26),vec3(90,66,26),5.)); t=min(t,cap(q,vec3(-128,96,28),vec3(-90,66,26),4.6)); t=min(t,cap(q,vec3(130,96,28),vec3(90,66,26),4.6)); t=min(t,cap(q,vec3(-50,66,26),vec3(-20,96,28),4.)); t=min(t,cap(q,vec3(50,66,26),vec3(20,96,28),4.)); t=min(t,cap(q,vec3(-70,96,28),vec3(-70,120,40),4.)); t=min(t,cap(q,vec3(70,96,28),vec3(70,120,40),4.)); r=U(r,t,4.); }
 for(int i=0;i<2;i++){ float X=i==0?AX.x:AX.z; r=U(r,cap(p,vec3(X,74,-62),vec3(X,74,62),8.),3.); r=U(r,ell(p-vec3(X,74,0),vec3(20.,20.,16.)),3.); } r=U(r,bx(p-vec3(-4,80,0),vec3(30.,18.,18.),5.),3.); r=U(r,disc(p.zyx-vec3(0,84,-48),15.,22.,2.)+.35*sin(p.x*1.1),11.); r=U(r,disc(p.zyx-vec3(0,84,-74),13.,4.,1.5),4.);
 // chrome: bumpers, grille, lamps, roll bar with a row of lights
 r=U(r,bx(p-vec3(174,126,0),vec3(6.,8.,66.),5.),5.); r=U(r,bx(p-vec3(-172,132,0),vec3(6.,8.,66.),5.),5.); { float g=bx(p-vec3(166,150,0),vec3(5.,11.,34.),5.); g+=1.2*sin(p.z*.9); r=U(r,g*.8,5.); } r=lampR(r,q-vec3(164,150,50),11.); r=U(r,ell(q-vec3(-168,156,56),vec3(4.,9.,6.)),7.);
 { float t=cap(q,vec3(-82,150,50),vec3(-82,236,46),4.); t=min(t,cap(p,vec3(-82,240,-44),vec3(-82,240,44),4.)); t=min(t,cap(q,vec3(-82,230,46),vec3(-150,160,50),3.6)); r=U(r,t,5.); for(int i=0;i<2;i++) r=lampR(r,vec3(p.x+78.,p.y-250.,z-13.-float(i)*24.),9.5); }
 return r; }
#elif CAR==4
// ----- Billy, the crawler -----
float sideWin(vec2 p){ return min(max(abs(p.x-6.+.16*(p.y-130.))-26.,abs(p.y-134.)-17.),max(abs(p.x+66.)-32.,abs(p.y-134.)-17.))-1.; }
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float b=ext(P8(p.xy,vec2[8](vec2(-128,72),vec2(-130,114),vec2(42,114),vec2(140,108),vec2(150,100),vec2(150,76),vec2(60,62),vec2(-60,62))),p.z,60.,7.);
 float cw=mix(59.,53.,smoothstep(112.,164.,p.y)); float c=ext(P5(p.xy,vec2[5](vec2(-126,104),vec2(-122,164),vec2(28,164),vec2(40,158),vec2(54,104))),p.z,cw,6.); c+=1.4*smoothstep(1.,-1.,sideWin(p.xy))*smoothstep(cw-7.,cw-2.,z); b=smin(b,c,3.);
 { float a=min(length((p.xy-AX.xy-vec2(0,8))*vec2(1.,1.))-62.,length(p.xy-AX.zw-vec2(0,8))-62.); b=smax(b,-max(a,34.-z),2.); float f=max(max(abs(a-1.)-3.,abs(z-66.)-17.),70.-p.y); r=U(r,f-.6,3.); }
 b+=1.*smoothstep(1.2,.1,abs(abs(p.x+26.)-28.))*step(70.,p.y)*step(40.,z)*step(p.y,112.); b+=1.1*smoothstep(1.2,.1,abs(p.y-102.))*step(40.,z); b-=2.*smoothstep(2.5,-2.5,bx(vec3(p.x-98.,0,p.z),vec3(36.,1.,38.),6.))*step(100.,p.y); r=U(r,b*.85,0.);
 // the cream roof, a rack with a jerrycan, a box and a rolled tent
 r=U(r,bx(p-vec3(-44,166,0),vec3(80.,4.5,55.),4.),1.); { vec3 e=p-vec3(-46,182,0); float t=max(max(abs(bx(vec3(e.x,0,e.z),vec3(68.,9.,50.),8.))-1.7,abs(abs(e.y)-7.)-1.7),-9.); t=min(t,length(vec2(mod(e.x+8.,16.)-8.,e.y+7.))-1.5); t=max(t,max(abs(e.x)-70.,abs(e.z)-52.)); r=U(r,t,3.); r=U(r,bx(e-vec3(-34,5,-20),vec3(22.,12.,18.),3.)+.5*smoothstep(1.5,.2,abs(abs(e.x+34.)-9.)),8.); r=U(r,bx(e-vec3(22,3,-22),vec3(26.,9.,16.),2.),13.); r=U(r,disc(e.zyx*vec3(1,1,1)-vec3(22,2,-4),11.,40.,4.)+.4*sin(atan(e.y-2.,e.z-22.)*9.),12.); }
 // bumper, winch, round lamps, a snorkel, spare wheel on the back, ladder bars under the doors
 r=U(r,bx(p-vec3(160,76,0),vec3(9.,9.,56.),3.),4.); r=U(r,disc((p-vec3(164,90,0)).xyz,7.,18.,2.)+.5*sin(p.z*1.8),11.); r=U(r,bx(p-vec3(151,98,0),vec3(2.,8.,26.),1.)+.9*step(0.,sin(p.z*.9)),3.); r=lampR(r,q-vec3(149,97,42),9.); r=U(r,bx(q-vec3(150,82,46),vec3(3.,3.,7.),1.),8.); r=U(r,bx(p-vec3(-136,78,0),vec3(7.,8.,54.),3.),4.); r=U(r,bx(q-vec3(-131,94,48),vec3(3.,8.,5.),1.5),7.);
 { float s=cap(p,vec3(58,112,58),vec3(50,172,55),4.4); s=min(s,bx(p-vec3(54,176,55),vec3(8.,7.,6.),3.)); r=U(r,s,3.); } { vec3 e=p-vec3(-146,120,0); float L=length(e.yz); r=U(r,max(abs(L-25.)-13.,abs(e.x)-11.)-3.-1.5*step(.2,sin(atan(e.y,e.z)*18.))*step(33.,L),9.); r=U(r,disc(e.zyx,17.,8.,2.),14.); }
 r=U(r,cap(q,vec3(-44,56,64),vec3(46,56,64),4.),4.); { float t=cap(q,vec3(-120,58,22),vec3(122,58,22),6.); r=U(r,t,4.); } for(int i=0;i<2;i++){ float X=i==0?AX.x:AX.z; r=U(r,cap(p,vec3(X,56,-54),vec3(X,56,54),7.),3.); r=U(r,ell(p-vec3(X,56,8),vec3(18.,18.,14.)),3.); } r=U(r,bx(p-vec3(0,56,0),vec3(34.,14.,16.),4.),3.); r=U(r,disc(p.zyx-vec3(0,66,-46),13.,20.,2.),11.);
 for(int i=0;i<2;i++) r=lampR(r,vec3(p.x-38.,p.y-176.,z-12.-float(i)*24.),8.); r=U(r,bx(q-vec3(50,116,66),vec3(5.,8.,7.),3.),3.); return r; }
#elif CAR>=5 && CAR<=8
// ----- the four cars with a closed shell: Zip, Pebble, Sideways, Thumper -----
#if CAR==5
#define TOP 116.
#define CW0 70.
#define CW1 52.
#define BW 84.
#define WY0 82.
float body(vec2 p){ return P10(p,vec2[10](vec2(-188,30),vec2(-192,62),vec2(-180,80),vec2(-112,85),vec2(60,79),vec2(140,66),vec2(184,50),vec2(196,34),vec2(192,22),vec2(0,20))); }
float cabin(vec2 p){ return P6(p,vec2[6](vec2(-126,80),vec2(-84,109),vec2(-56,116),vec2(6,116),vec2(34,107),vec2(88,74))); }
float sideWin(vec2 p){ float w=P6(p,vec2[6](vec2(-102,86),vec2(-76,106),vec2(-52,111),vec2(2,111),vec2(26,104),vec2(62,84)))+1.; return max(w,2.2-abs(p.x+30.+.1*(p.y-90.))); }
#elif CAR==6
#define TOP 133.
#define CW0 68.
#define CW1 54.
#define BW 78.
#define WY0 96.
float body(vec2 p){ return P10(p,vec2[10](vec2(-150,28),vec2(-156,60),vec2(-152,92),vec2(-130,97),vec2(50,91),vec2(118,80),vec2(156,66),vec2(168,46),vec2(166,24),vec2(0,22))); }
float cabin(vec2 p){ return P6(p,vec2[6](vec2(-148,90),vec2(-132,124),vec2(-112,133),vec2(4,133),vec2(28,123),vec2(76,86))); }
float sideWin(vec2 p){ float w=P6(p,vec2[6](vec2(-128,98),vec2(-116,122),vec2(-104,127),vec2(0,127),vec2(20,119),vec2(54,96)))+1.; return max(w,2.4-min(abs(p.x+38.),abs(p.x+92.+.3*(p.y-110.)))); }
#elif CAR==7
#define TOP 118.
#define CW0 68.
#define CW1 49.
#define BW 82.
#define WY0 86.
float body(vec2 p){ return P10(p,vec2[10](vec2(-184,30),vec2(-190,64),vec2(-180,86),vec2(-124,90),vec2(44,80),vec2(132,68),vec2(182,50),vec2(194,32),vec2(190,18),vec2(0,18))); }
float cabin(vec2 p){ return P6(p,vec2[6](vec2(-160,84),vec2(-98,110),vec2(-66,118),vec2(-10,118),vec2(20,109),vec2(72,76))); }
float sideWin(vec2 p){ float w=P6(p,vec2[6](vec2(-112,92),vec2(-84,109),vec2(-62,113),vec2(-12,113),vec2(12,106),vec2(48,86)))+1.; return max(w,2.2-abs(p.x+52.+.3*(p.y-96.))); }
#else
#define TOP 124.
#define CW0 70.
#define CW1 54.
#define BW 82.
#define WY0 94.
float body(vec2 p){ return P10(p,vec2[10](vec2(-188,36),vec2(-194,76),vec2(-178,93),vec2(-104,94),vec2(40,90),vec2(150,85),vec2(188,78),vec2(194,52),vec2(190,30),vec2(0,26))); }
float cabin(vec2 p){ return P6(p,vec2[6](vec2(-164,90),vec2(-94,116),vec2(-64,124),vec2(-22,123),vec2(4,113),vec2(38,86))); }
float sideWin(vec2 p){ float w=P6(p,vec2[6](vec2(-112,98),vec2(-84,114),vec2(-62,118),vec2(-24,118),vec2(-4,110),vec2(18,95)))+1.; return max(w,2.2-abs(p.x+66.+.5*(p.y-106.))); }
#endif
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float W=BW-22.*pow(smoothstep(90.,200.,abs(p.x)),2.)-5.*smoothstep(50.,92.,p.y)-3.*smoothstep(36.,20.,p.y)+2.*sin(clamp((p.y-24.)/50.,0.,1.)*3.14);
 float b=ext(body(p.xy),p.z,W,CAR==8?8.:11.);
#if CAR==8
 { float rear=ell(q-vec3(-104,74,64),vec3(74.,22.,20.)); b=smin(b,rear,10.); }
#endif
 // haunches over the wheels
 for(int i=0;i<2;i++){ vec3 e=q-vec3(i==0?AX.x:AX.z,(i==0?AX.y:AX.w)+14.,BW-20.); b=smin(b,ell(e,vec3(56.,30.,CAR==7?26.:21.)),9.); }
 float cw=mix(CW0,CW1,smoothstep(WY0-6.,TOP,p.y))-8.*pow(clamp(abs(p.x+30.)/130.,0.,1.),2.); float c=ext(cabin(p.xy),p.z,cw,8.); c+=1.1*smoothstep(1.,-1.,sideWin(p.xy))*smoothstep(cw-8.,cw-3.,z); b=smin(b,c,CAR==8?4.:7.);
 b=arches(b,p,7.,1.,38.,CAR==7?93.:BW+3.); b=smax(b,-bx(p-vec3(0,20,0),vec3(168.,24.,BW-16.),4.),2.);
 // door and bonnet lines
 { float X=CAR==5?-30.:CAR==6?-38.:CAR==7?-52.:-66.,dr=min(abs(p.x-X),abs(p.x-(CAR==8?22.:46.))); b+=1.*smoothstep(1.3,.1,dr)*step(30.,p.y)*step(p.y,WY0-4.)*step(BW-26.,z); float hb=abs(bx(vec3(p.x-122.,0,p.z),vec3(CAR==8?66.:56.,1.,54.),12.)); b+=.9*smoothstep(1.2,.1,hb)*step(60.,p.y)*step(40.,p.x); }
#if CAR==5 || CAR==7
 b+=2.4*smoothstep(2.,-2.,bx(vec3(p.x-112.,0,z-24.),vec3(20.,1.,9.),4.))*step(60.,p.y);   // bonnet vents
#endif
#if CAR==8
 b=smax(b,-bx(p-vec3(196,62,0),vec3(10.,13.,68.),6.),2.);
#endif
 r=U(r,b*.82,0.);
 r=U(r,bx(p-vec3(0,24,0),vec3(150.,3.,BW-26.),1.),4.); r=U(r,bx(p-vec3(0,38,0),vec3(120.,14.,24.),4.),3.);
 { vec3 m=q-vec3(CAR==8?12.:34.,CAR==6?100.:88.,CW0+9.); r=U(r,ell(m,vec3(7.,6.4,9.)),0.); r=U(r,cap(q,vec3(CAR==8?12.:34.,CAR==6?96.:84.,CW0-4.),vec3(CAR==8?12.:34.,CAR==6?98.:86.,CW0+6.),2.),3.); }
#if CAR==5
 r=U(r,bx(p-vec3(184,18,0),vec3(26.,2.4,74.-.004*(p.x-160.)*(p.x-160.)),1.5),3.); r=U(r,bx(p-vec3(190,36,0),vec3(6.,7.,44.),4.)+.8*sin(p.y*1.6),3.);
 { vec3 e=p-vec3(-172,118,0); r=U(r,wing(e,22.,78.,-.16),1.); r=U(r,bx(q-vec3(-172,116,78),vec3(24.,11.,1.8),1.),1.); r=U(r,ext(P4(p.xy,vec2[4](vec2(-176,80),vec2(-178,116),vec2(-164,116),vec2(-152,82))),z-46.,1.6,.6),3.); }
 r=U(r,bx(p-vec3(-188,30,0),vec3(10.,8.,60.),2.)+1.6*step(.3,sin(p.z*.35)),3.); r=U(r,bx(q-vec3(-190,68,46),vec3(4.,5.,22.),2.5),7.); r=U(r,bx(vec3(rot(-.32)*(q.xy-vec2(168,56)),z-56.),vec3(17.,5.,12.-.0*z),4.),6.);
#elif CAR==6
 { vec3 e=p-vec3(-150,134,0); r=U(r,wing(e,24.,58.,-.14),1.); r=U(r,bx(q-vec3(-146,128,57),vec3(18.,8.,1.8),1.),1.); } { float s=bx(p-vec3(-28,136,0),vec3(26.,6.,20.),5.); s=smax(s,-bx(p-vec3(2,137,0),vec3(10.,3.4,15.),2.),1.); r=U(r,s,0.); }
 r=U(r,bx(p-vec3(140,86,0),vec3(8.,6.,58.),4.),3.); for(int i=0;i<2;i++) r=lampR(r,vec3(p.x-150.,p.y-90.,z-16.-float(i)*28.),11.5);
 r=U(r,bx(q-vec3(-128,26,68),vec3(1.6,16.,14.),1.),12.); r=U(r,bx(q-vec3(64,24,68),vec3(1.6,13.,13.),1.),12.); r=U(r,bx(p-vec3(168,36,0),vec3(7.,10.,48.),4.)+.9*sin(p.y*1.4),3.); r=U(r,bx(q-vec3(-154,78,62),vec3(5.,13.,8.),3.),7.); r=U(r,ell(q-vec3(158,62,54),vec3(12.,8.,14.)),6.); r=U(r,bx(p-vec3(-156,36,0),vec3(6.,10.,64.),4.),3.); r=U(r,cap(p,vec3(-96,132,30),vec3(-118,176,30),.9),3.);
#elif CAR==7
 r=U(r,bx(p-vec3(186,16,0),vec3(24.,2.2,80.),1.5),3.); r=U(r,bx(p-vec3(190,38,0),vec3(6.,8.,54.),4.)+.9*sin(p.z*.7)*sin(p.y*.9),3.); { vec3 e=p-vec3(-166,142,0); r=U(r,wing(e,28.,88.,-.2),1.); r=U(r,ext(P4(p.xy,vec2[4](vec2(-198,128),vec2(-198,156),vec2(-138,150),vec2(-136,132)))-1.,z-89.,1.8,1.),0.); r=U(r,ext(P4(p.xy,vec2[4](vec2(-166,86),vec2(-176,140),vec2(-160,140),vec2(-142,88))),z-50.,2.,.6),4.); }
 r=U(r,bx(p-vec3(-4,20,0),vec3(70.,4.,84.),2.),3.); r=U(r,bx(p-vec3(-186,30,0),vec3(12.,9.,62.),2.)+1.8*step(.3,sin(p.z*.33)),3.); for(int i=0;i<2;i++) r=U(r,disc((q-vec3(-188,70,34.+float(i)*23.)).zyx,8.5,5.,2.),7.); r=U(r,bx(vec3(rot(-.36)*(q.xy-vec2(166,58)),z-54.),vec3(18.,4.,15.),3.5),6.);
#else
 { float s=bx(p-vec3(92,92,0),vec3(36.,6.5,22.),5.); s=smax(s,-bx(p-vec3(128,93,0),vec3(8.,3.6,17.),2.),1.); r=U(r,s,1.); } r=U(r,wing(p-vec3(-182,97,0),18.,70.,-.4),0.);
 r=U(r,bx(p-vec3(188,62,0),vec3(3.,12.,66.),3.)+1.*sin(p.y*1.3),3.); r=lampR(r,q-vec3(189,63,52),11.); r=lampR(r,q-vec3(189,63,27),9.); r=U(r,bx(p-vec3(197,40,0),vec3(6.,6.,70.),4.),5.); r=U(r,bx(p-vec3(-196,46,0),vec3(6.,6.,70.),4.),5.); for(int i=0;i<3;i++) r=U(r,bx(q-vec3(-192,72,26.+float(i)*15.),vec3(4.,8.,5.6),2.),7.);
 r=U(r,cap(q,vec3(-70,28,80),vec3(70,28,80),4.),5.);
#endif
 return r; }
#elif CAR==9
// ----- Needle, the formula car -----
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 r=U(r,bx(p-vec3(-16,20,0),vec3(104.,2.6,66.-26.*smoothstep(30.,90.,p.x)-10.*smoothstep(-70.,-120.,p.x)),2.),3.);
 float W=mix(25.,9.,smoothstep(40.,196.,p.x))-12.*smoothstep(-50.,-150.,p.x); float b=ext(P10(p.xy,vec2[10](vec2(-150,30),vec2(-148,52),vec2(-60,96),vec2(-42,104),vec2(-26,100),vec2(-20,74),vec2(56,68),vec2(200,38),vec2(204,26),vec2(60,24)))+2.,p.z,W,8.);
 float pod=ext(P6(p.xy,vec2[6](vec2(-112,26),vec2(-104,42),vec2(-40,62),vec2(20,62),vec2(30,54),vec2(28,26)))+2.,z-40.,20.-9.*smoothstep(-20.,-110.,p.x),8.); pod=smax(pod,-bx(q-vec3(34,47,42),vec3(14.,9.,12.),4.),2.); b=smin(b,pod,12.);
 b=smax(b,-ell(p-vec3(8,82,0),vec3(28.,26.,17.)),2.); r=U(r,b*.82,0.); { float a=smax(ell(p-vec3(-30,98,0),vec3(12.,9.,9.)),-(p.x+28.),1.); r=U(r,a,3.); }
 r=U(r,ext(P4(p.xy,vec2[4](vec2(-146,48),vec2(-142,92),vec2(-70,98),vec2(-60,88))),p.z,1.6,.8),0.);   // shark fin
 // driver's helmet, halo, mirrors
 r=U(r,ell(p-vec3(2,84,0),vec3(14.,14.,12.)),1.); r=U(r,max(ell(p-vec3(3,85,0),vec3(14.4,13.,12.5)),max(abs(p.y-86.)-4.,2.-p.x)),2.);
 { vec3 e=p-vec3(0,98,0); float a=length(e.xz*vec2(1.,1.25))-28.; float h=max(length(vec2(a,e.y-.05*e.x))-3.4,-e.x-24.); h=min(h,cap(p,vec3(28,99,0),vec3(44,68,0),3.)); r=U(r,h,3.); } r=U(r,bx(q-vec3(34,80,34),vec3(4.,4.5,8.),2.),0.); r=U(r,cap(q,vec3(36,70,22),vec3(34,78,32),1.4),3.);
 // front wing in layers, rear wing
 for(int i=0;i<3;i++){ float fi=float(i); r=U(r,wing(vec3(p.x-206.+fi*13.,p.y-16.-fi*6.-.0012*z*z*.5,p.z),13.,86.,-.12-.16*fi),i==1?1.:0.); } r=U(r,bx(q-vec3(196,26,86),vec3(24.,11.,1.8),1.),1.); r=U(r,bx(q-vec3(194,26,8),vec3(7.,10.,1.6),.8),3.);
 r=U(r,wing(p-vec3(-172,104,0),22.,62.,-.2),0.); r=U(r,wing(p-vec3(-184,116,0),12.,62.,-.7),1.); r=U(r,wing(p-vec3(-172,56,0),14.,58.,-.15),3.); r=U(r,ext(P4(p.xy,vec2[4](vec2(-198,42),vec2(-198,124),vec2(-146,118),vec2(-148,48)))-1.,z-62.,1.8,.8),0.); r=U(r,bx(p-vec3(-160,78,0),vec3(6.,28.,2.),1.),3.); r=U(r,bx(p-vec3(-164,46,0),vec3(6.,6.,4.),1.5),7.);
 // wishbones
 { float t=1e3; for(int i=0;i<2;i++){ float X=i==0?AX.x:AX.z,Y=i==0?36.:34.,Zi=i==0?14.:13.; t=min(t,cap(q,vec3(X+24.,Y-8.,Zi),vec3(X,Y-9.,58),1.8)); t=min(t,cap(q,vec3(X-24.,Y-8.,Zi),vec3(X,Y-9.,58),1.8)); t=min(t,cap(q,vec3(X+20.,Y+14.,Zi),vec3(X,Y+9.,58),1.8)); t=min(t,cap(q,vec3(X-20.,Y+14.,Zi),vec3(X,Y+9.,58),1.8)); t=min(t,cap(q,vec3(X,Y,Zi),vec3(X,Y,60),2.4)); } r=U(r,t,3.); }
 r=U(r,bx(p-vec3(-126,38,0),vec3(28.,14.,13.),4.),4.); return r; }
#elif CAR==10
// ----- Scoops, the ice cream van that loves wheelies -----
float sideWin(vec2 p){ return min(max(abs(p.x-94.+.5*(p.y-118.))-24.,abs(p.y-120.)-18.),p.x<0.?1e3:1e3)+0.; }
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float W=75.-3.*smoothstep(90.,160.,p.y)-10.*pow(smoothstep(110.,176.,p.x),2.); float b=ext(P10(p.xy,vec2[10](vec2(-166,34),vec2(-168,140),vec2(-158,160),vec2(-140,165),vec2(70,165),vec2(96,154),vec2(134,100),vec2(166,88),vec2(176,68),vec2(172,32))),p.z,W,12.);
 b+=1.3*smoothstep(1.,-1.,sideWin(p.xy))*step(50.,z); b=arches(b,p,7.,1.,34.,80.); b=smax(b,-bx(p-vec3(0,22,0),vec3(150.,26.,58.),4.),2.); b+=1.*smoothstep(1.3,.1,abs(abs(p.x-90.)-32.))*step(40.,p.y)*step(p.y,98.)*step(50.,z); b+=1.2*smoothstep(1.4,.1,abs(p.y-92.))*step(p.x,128.);
 b=smax(b,-bx(q-vec3(-44,122,76),vec3(54.,24.,9.),4.),1.5); r=U(r,b*.85,0.); r=U(r,bx(q-vec3(-44,122,66),vec3(56.,26.,2.),1.),2.); r=U(r,bx(q-vec3(-44,97,80),vec3(58.,2.5,9.),1.5),5.);
 { vec3 e=q-vec3(-44,151,84); e.yz=rot(-.55)*e.yz; r=U(r,bx(e,vec3(58.,1.4,19.),1.)+.0,12.); for(int i=0;i<6;i++) r=U(r,ell(q-vec3(-94.+20.*float(i),141.4,100.),vec3(10.,7.,2.)),12.); }   // the striped awning
 for(int i=0;i<4;i++){ vec3 e=q-vec3(-82.+24.*float(i),101,80); r=U(r,cone(e,vec3(0),vec3(0,13,0),2.,5.),13.); r=U(r,ell(e-vec3(0,18,0),vec3(6.5)),i==1?12.:i==3?8.:10.); }   // cones on the counter
 r=U(r,bx(p-vec3(-36,167,0),vec3(122.,3.,62.),3.),1.);
 // the giant ice cream on the roof
 { vec3 e=p-vec3(-50,168,0); e.xy=rot(.0)*e.xy; float w=length(e.xz)-mix(9.,24.,clamp(e.y/50.,0.,1.)); float c=max(w*.9,max(-e.y,e.y-52.)); { float u=atan(e.z,e.x)*4.,v=e.y*.12; c+=.8*smoothstep(.32,0.,min(abs(fract(u/3.1416+v)-.5),abs(fract(u/3.1416-v)-.5))); } r=U(r,c,13.); float s=1e3; for(int i=0;i<3;i++){ float fi=float(i); s=smin(s,length(vec2(length(e.xz),(e.y-60.-13.*fi)*1.5))-27.+7.4*fi+1.3*sin(atan(e.z,e.x)*6.+e.y*.3+fi),5.); } s=smin(s,cone(e,vec3(0,86,0),vec3(3,101,0),7.,1.),5.); r=U(r,s*.8,10.); r=U(r,cap(e,vec3(14,76,-8),vec3(26,108,-14),3.6),8.); }
 r=U(r,bx(p-vec3(176,46,0),vec3(6.,9.,62.),5.),5.); r=U(r,bx(p-vec3(-172,46,0),vec3(6.,9.,66.),5.),5.); r=lampR(r,q-vec3(166,74,46),11.); r=U(r,bx(p-vec3(173,74,0),vec3(3.,7.,26.),3.)+.8*sin(p.y*1.5),5.); r=U(r,bx(q-vec3(-169,84,60),vec3(3.,13.,6.),2.),7.); r=U(r,bx(q-vec3(84,108,82),vec3(5.,9.,7.),3.),3.); r=U(r,bx(p-vec3(0,26,0),vec3(140.,4.,34.),2.),4.);
 // the wheelie bar: two little wheels that hang out behind
 { float t=cap(q,vec3(-120,30,14),vec3(-226,22,14),3.); t=min(t,cap(q,vec3(-150,52,14),vec3(-222,24,14),2.6)); r=U(r,t,4.); r=U(r,disc(q-vec3(-228,20,14),13.,4.,2.),9.); r=U(r,disc(q-vec3(-228,20,14),6.,5.,1.),5.); }
 return r; }
#elif CAR>=20 && CAR<30
// ----- tyres: outside radius 100, width (half) 40; made to fit by 3d/rccars.js. The inside radius is IN. 20 street, 21 slick, 22 pins, 23 mud, 24 spikes, 25 paddles -----
#if CAR<=21
#define IN 74.
#else
#define IN 56.
#endif
vec2 map(vec3 p){ float L=length(p.xy),a=atan(p.y,p.x),z=abs(p.z),e=CAR<=21?8.:15.; vec2 q=abs(vec2(L-(97.+IN)*.5,p.z))-vec2((97.-IN)*.5,38.)+e; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-e; float top=smoothstep(84.,92.,L);
#if CAR==20
 { float n=22.,k=6.28318/n,b=mod(a+z*.012+k*.5,k)-k*.5; float g=min(min(abs(z-4.)-1.6,abs(z-20.)-1.6),max(abs(b*L)-1.5,10.-z)); d+=2.6*smoothstep(1.,-1.,g)*top; d=max(d,-(max(abs(L-84.)-1.,36.-z))); }
#elif CAR==21
 d=max(d,-(max(abs(L-83.)-1.,36.-z)));
#elif CAR==22
 { float k=6.28318/40.; float zz=mod(p.z+5.,10.)-5.,row=floor((p.z+5.)/10.); float b=(mod(a+row*k*.5+k*.5,k)-k*.5)*96.; float s=length(vec2(b,zz))-2.9+.35*max(0.,L-96.); d=min(d,max(max(s,L-101.5),max(z-36.,90.-L))*.8); }
#elif CAR==23
 { float k=6.28318/16.,s0=sign(p.z),b=mod(a+s0*k*.25-.005*z+k*.5,k)-k*.5; float bar=max(max(abs(b*L)-4.6,L-103.),max(z-41.,1.-z)); bar=max(bar,86.-L-.0*z); d=smin(d,bar*.8,2.); }
#elif CAR==24
 { float k=6.28318/20.; float zz=mod(p.z+9.,18.)-9.,row=floor((p.z+9.)/18.); float b=(mod(a+row*k*.5+k*.5,k)-k*.5)*96.; float s=length(vec2(b,zz))-6.2+.42*max(0.,L-92.); d=min(d,max(max(s,L-106.),max(z-38.,88.-L))*.75); }
#else
 { float k=6.28318/14.,b=mod(a+k*.5,k)-k*.5; float pd=max(max(abs(b*L+.0016*p.z*p.z*1.4)-2.6,abs(L-97.)-11.),z-36.); d=min(d,pd*.8); }
#endif
 vec2 r=vec2(1e3,0); r=U(r,d*.9,9.); return r; }
#elif CAR>=30 && CAR<40
// ----- rims: outside radius 100, half width 40, the outer face at +z. 30 five spokes, 31 mesh, 32 dish, 33 bolted ring, 34 star, 35 turbine -----
vec2 map(vec3 p){ float L=length(p.xy),a=atan(p.y,p.x); vec2 r=vec2(1e3,0); float barrel=max(abs(L-95.)-3.,abs(p.z)-38.)-1.; r=U(r,barrel,14.); r=U(r,length(vec2(L-96.,p.z-38.))-4.,5.); float y=p.z-20.;
#if CAR==30
 { float k=6.28318/5.,b=mod(a+k*.5,k)-k*.5; float s=max(max(abs(b*L)-10.-4.*smoothstep(70.,95.,L),L-94.),abs(y-10.*smoothstep(20.,90.,L))-7.)-2.; r=U(r,s*.9,14.); }
#elif CAR==31
 { float k=6.28318/20.; float b=abs(mod(a+k*.5,k)-k*.5),t=b*L; float s=abs(t-mix(0.,k*.5*L,clamp((L-26.)/66.,0.,1.)))-2.8; s=max(max(s*.8,L-94.),abs(y-6.)-4.)-1.; r=U(r,s*.8,14.); }
#elif CAR==32
 { float s=max(L-94.,abs(y-14.+.0026*L*L*.6)-3.)-1.; float k=6.28318/6.,b=mod(a+k*.5,k)-k*.5; s=max(s,-(length(vec2(b*L,L-60.))-12.)); r=U(r,s*.9,14.); }
#elif CAR==33
 { float s=max(L-94.,abs(y-4.)-4.)-1.; float k=6.28318/8.,b=mod(a+k*.5,k)-k*.5; s=max(s,-(max(abs(b*L)-.20*L+2.,abs(L-60.)-20.))+2.); r=U(r,s*.9,14.); float ring=max(abs(L-88.)-9.,abs(p.z-37.)-4.)-1.; r=U(r,ring,4.); float k2=6.28318/12.,c=mod(a+k2*.5,k2)-k2*.5; r=U(r,length(vec3(c*L,L-88.,p.z-41.))-4.,5.); }
#elif CAR==34
 { float k=6.28318/6.,b=abs(mod(a+k*.5,k)-k*.5); float s=max(max(b*L-34.*(1.-L/108.)-3.,L-94.),abs(y-8.)-6.)-2.; r=U(r,s*.75,14.); }
#else
 { float k=6.28318/12.,b=mod(a+L*.008+k*.5,k)-k*.5; float s=max(max(abs(b*L)-7.,L-94.),abs(y-4.-10.*b*L*.05)-5.)-1.; r=U(r,s*.8,14.); }
#endif
 r=U(r,disc(p-vec3(0,0,18.),24.,11.,3.),14.); { float k=1.0472,h=abs(mod(a+k*.5,k)-k*.5); r=U(r,max(L*cos(h)-11.,abs(p.z-32.)-6.)-1.,5.); } r=U(r,max(L-90.,abs(p.z+20.)-3.),3.); return r; }
#else
// ----- add-ons, round the spot where they are fixed. 40 race wing, 41 giant wing, 42 duck tail, 43 light bar, 44 wind-up key, 45 shark fin, 46 googly eyes, 47 crown, 48 rubber duck, 49 front bar, 50 rockets, 51 roof box -----
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
#if CAR==40
 r=U(r,wing(p-vec3(-6,38,0),22.,74.,-.18),1.); r=U(r,bx(q-vec3(-6,36,75),vec3(25.,12.,1.8),1.),1.); r=U(r,ext(P4(p.xy,vec2[4](vec2(-6,-4),vec2(-12,38),vec2(2,38),vec2(14,-4))),z-40.,1.8,.6),3.);
#elif CAR==41
 r=U(r,wing(p-vec3(-10,66,0),34.,86.,-.2),1.); r=U(r,wing(p-vec3(-30,84,0),16.,84.,-.6),1.); r=U(r,ext(P4(p.xy,vec2[4](vec2(-52,46),vec2(-54,100),vec2(24,84),vec2(28,50)))-1.,z-87.,2.,1.),1.); r=U(r,cap(q,vec3(10,-4,34),vec3(-4,64,40),2.8),4.); r=U(r,cap(q,vec3(-14,-4,34),vec3(-18,64,40),2.4),4.);
#elif CAR==42
 { float d=ext(P4(p.xy,vec2[4](vec2(18,-6),vec2(-20,20),vec2(-28,18),vec2(-22,-6)))-1.5,p.z,64.,3.); r=U(r,d,1.); }
#elif CAR==43
 r=U(r,bx(p-vec3(0,9,0),vec3(7.,8.,48.),3.),3.); for(int i=0;i<5;i++){ float zz=p.z-(-38.+19.*float(i)); r=U(r,bx(vec3(p.x-7.,p.y-9.,zz),vec3(2.4,6.2,7.6),2.),6.); } r=U(r,bx(q-vec3(0,-2,38),vec3(4.,7.,3.),1.),4.);
#elif CAR==44
 r=U(r,cap(p,vec3(0,-6,0),vec3(0,30,0),6.),5.); r=U(r,disc(p.xzy-vec3(0,0,4),11.,3.,1.),5.); { vec3 e=p-vec3(0,56,0); float a=min(length(vec2(length(vec2(z-20.,e.y))-15.,e.x))-5.,1e3); a=smin(a,ell(e,vec3(6.,10.,10.)),5.); a=smin(a,cap(e,vec3(0,-26,0),vec3(0,-6,0),6.5),4.); r=U(r,a,5.); }
#elif CAR==45
 { float d=P5(p.xy,vec2[5](vec2(34,-4),vec2(6,26),vec2(-22,58),vec2(-30,60),vec2(-26,-4))); d=smax(d,-(length(p.xy-vec2(-54,30))-30.),4.); r=U(r,(ext(d,p.z,3.2+2.*smoothstep(30.,-4.,p.y),3.))*.9,1.); }
#elif CAR==46
 { vec3 e=q-vec3(0,20,23); r=U(r,length(e)-22.,10.); r=U(r,max(length(e-vec3(2.5,.5,-.5))-21.2,length((e-vec3(18,-3,-5)).yz)-10.),3.); r=U(r,bx(p-vec3(-4,0,0),vec3(12.,4.,34.),3.),3.); }
#elif CAR==47
 { float a=atan(p.z,p.x),L=length(p.xz),h=22.+15.*pow(abs(cos(a*3.5)),1.6); float c=max(abs(L-27.-.12*p.y)-1.8,max(-p.y,p.y-h)); r=U(r,c*.7,5.); r=U(r,max(abs(L-27.5)-3.,abs(p.y-3.)-3.)-.6,5.); float k=6.28318/7.,b=mod(a+k*.5,k)-k*.5; r=U(r,length(vec3(b*L,L-31.5,p.y-38.))-4.2,8.); r=U(r,length(vec3((mod(a,k)-k*.5)*L,L-31.,p.y-9.))-3.2,7.); r=U(r,ell(p-vec3(0,8,0),vec3(25.,14.,25.)),12.); }
#elif CAR==48
 { float b=ell(p-vec3(0,18,0),vec3(28.,18.,21.)); b=smin(b,cone(p,vec3(-22,22,0),vec3(-34,36,0),9.,2.),8.); b=smin(b,length(p-vec3(14,46,0))-16.,7.); b=smin(b,ell(q-vec3(-4,22,20),vec3(15.,8.,5.)),3.); r=U(r,b,8.); float k=ell(p-vec3(31,42,0),vec3(9.,2.6,7.)); k=smin(k,ell(p-vec3(30,45.,0),vec3(8.,2.4,6.)),1.); r=U(r,k,13.); r=U(r,ell(q-vec3(25,51,9),vec3(3.4,4.,3.)),3.); }
#elif CAR==49
 { float t=cap(q,vec3(-14,-10,34),vec3(8,4,38),4.); t=min(t,cap(q,vec3(8,4,38),vec3(10,40,30),4.)); t=min(t,cap(p,vec3(10,40,-30),vec3(10,40,30),4.)); t=min(t,cap(p,vec3(8,4,-38),vec3(8,4,38),4.)); t=min(t,cap(p,vec3(10,22,-34),vec3(10,22,34),3.)); t=min(t,cap(q,vec3(10,40,30),vec3(-10,40,34),3.6)); r=U(r,t,4.); r=lampR(r,q-vec3(12,31,13),8.); }
#elif CAR==50
 { vec3 e=q-vec3(-4,16,26); float b=cone(e,vec3(26,0,0),vec3(-30,0,0),12.,12.); b=max(b,-e.x-34.); b=smin(b,cone(e,vec3(26,0,0),vec3(50,0,0),12.,2.),6.); r=U(r,b,1.); r=U(r,max(abs(length(e.yz)-9.-.25*max(0.,-e.x-34.))-1.8,abs(e.x+40.)-9.),5.); r=U(r,max(length(e.yz)-8.,abs(e.x+36.)-1.),8.); r=U(r,max(abs(length(e.yz)-12.3)-.9,abs(abs(e.x+4.)-16.)-3.),5.); r=U(r,ext(P4(vec2(e.x,length(e.yz)),vec2[4](vec2(-10,10),vec2(-34,26),vec2(-40,26),vec2(-34,10))),min(abs(e.y),abs(e.z)),1.4,.6),4.); r=U(r,bx(p-vec3(-4,4,0),vec3(22.,4.,16.),2.),3.); }
#else
 r=U(r,bx(p-vec3(0,18,0),vec3(52.,13.-.0016*p.x*p.x,34.),9.)+.7*smoothstep(1.2,.1,abs(p.y-15.)),1.); r=U(r,bx(vec3(abs(p.x)-28.,p.y-2.,p.z),vec3(3.,2.,42.),1.),5.);
#endif
 return r; }
#endif
float ZN=0.;
vec3 look(vec3 p,vec3 n,inout float me,inout float ro){
 float m=floor(map(p).y+.5),z=abs(p.z),g=ns(p*.35); vec3 a=vec3(1); me=0.; ro=.3;
#if CAR==1
 if(m<.5&&p.y>67.&&z<30.&&p.x>-40.){ float s=P4(p.xy,vec2[4](vec2(-22,70),vec2(-20,92),vec2(8,90),vec2(36,69))); if(s<0.||(n.x>.3&&p.x>4.&&z<15.&&p.x<40.)) m=2.; } if(m<.5&&p.x>52.&&z<9.&&p.y>44.) m=1.; if(m<.5&&z>44.&&abs(p.y-47.-.05*p.x)<3.) m=1.;
#elif CAR==2
 if(m<.5&&z>54.&&sideWin(p.xy)<0.) m=2.; if(m<.5&&p.y>112.&&p.y<149.&&z<54.&&p.x>26.&&n.x>.3) m=2.; if(m<.5&&p.x<-50.&&n.x<-.5&&p.y>116.&&p.y<147.&&z<50.) m=2.; if(m<.5&&z>70.){ float s=p.y-.34*p.x; if(abs(s-78.)<9.||abs(s-58.)<3.) m=1.; } if(m<.5&&p.x>66.&&abs(z-38.)<6.&&p.y>86.) m=1.;
#elif CAR==3
 if(m<.5&&z>44.&&sideWin(p.xy)<0.) m=2.; if(m<.5&&p.y>184.&&p.y<220.&&z<46.&&p.x>2.&&n.x>.3) m=2.; if(m<.5&&p.x<-60.&&n.x<-.5&&p.y>186.&&p.y<218.&&z<42.) m=2.; if(m<.5&&p.y<146.&&p.y>140.5&&z>50.) m=5.; if(m<.5&&p.y<140.5&&z>50.) m=1.;
#elif CAR==4
 if(m<.5&&z>48.&&sideWin(p.xy)<0.) m=2.; if(m<.5&&p.y>118.&&p.y<157.&&z<48.&&p.x>34.&&n.x>.4) m=2.; if(m<.5&&p.x<-118.&&n.x<-.5&&p.y>138.&&p.y<158.&&z<46.) m=2.; if(m<.5&&z>50.&&p.y<100.&&p.y>90.) m=1.;
#elif CAR>=5 && CAR<=8
 if(m<.5){ float cw=mix(CW0,CW1,smoothstep(WY0-6.,TOP,p.y))-8.*pow(clamp(abs(p.x+30.)/130.,0.,1.),2.); if(z>cw-7.&&sideWin(p.xy)<0.) m=2.; float wy=WY0+(p.x>0.?-4.:2.); if(m<.5&&p.y>wy&&p.y<TOP-5.&&z<cw-7.&&abs(n.x)>.25&&abs(p.x)<160.) m=2.; }
#if CAR==5
 if(m<.5){ float s=p.x+1.2*p.y; if(z>60.&&p.y<78.&&(abs(s-40.)<16.||abs(s+4.)<7.)) m=1.; if(z<14.&&p.y>60.) m=1.; }
#elif CAR==6
 if(m<.5&&z>58.&&p.y>46.&&p.y<62.) m=1.; if(m<.5&&z>58.&&abs(p.y-41.)<2.) m=1.; if(m<.5&&p.x>66.&&p.y>62.&&abs(p.z+12.-p.x*.1)<10.) m=1.;
#elif CAR==7
 if(m<.5&&z>58.){ float s=p.y-.5*p.x+6.*sin(p.x*.09); if(s>70.&&p.x<40.&&p.y<88.) m=1.; } if(m<.5&&p.x>60.&&p.y>56.&&z>18.&&z<30.) m=1.;
#else
 if(m<.5&&abs(z-13.)<7.5&&p.y>66.) m=1.; if(m<.5&&z>70.&&p.y<44.&&p.y>37.) m=1.;
#endif
#elif CAR==9
 if(m<.5&&z<4.&&p.x>40.) m=1.; if(m<.5&&z>38.&&p.y>38.&&p.y<47.-.1*p.x&&p.x<24.) m=1.; if(m<.5&&p.x>176.) m=1.;
#elif CAR==10
 if(m<.5&&z>50.&&sideWin(p.xy)<0.) m=2.; if(m<.5&&p.y>104.&&p.y<150.&&z<62.&&p.x>84.&&n.x>.4) m=2.; if(m<.5&&p.y<92.&&p.x<150.&&z>50.) m=1.; if(m<.5&&p.y<90.&&p.x>130.) m=1.; if(m>11.5&&m<12.5&&p.y>130.&&z>70.&&mod(p.x+104.,40.)<20.) m=10.;
#endif
 ZN=m+1.;
 if(m<.5){ a=COL0; ro=.22; } else if(m<1.5){ a=COL1; ro=.25; } else if(m<2.5){ a=vec3(.018,.024,.032)*(.8+.02*p.y); ro=.05; me=.1; } else if(m<3.5){ a=vec3(.022,.023,.026); ro=.55; } else if(m<4.5){ a=COL2; ro=.3; me=.8; } else if(m<5.5){ a=vec3(.80,.81,.84); me=1.; ro=.12; } else if(m<6.5){ a=vec3(.90,.93,.96); ro=.06; me=.25; if(fract(p.z*.2)<.13) a*=.72; } else if(m<7.5){ a=vec3(.70,.012,.010); ro=.12; } else if(m<8.5){ a=vec3(.98,.55,.02); ro=.2; } else if(m<9.5){ a=vec3(.020,.0195,.019)*(.8+.5*g); ro=.86; } else if(m<10.5){ a=vec3(.93,.88,.76); ro=.32; } else if(m<11.5){ a=vec3(.50,.51,.54); me=.9; ro=.3; } else if(m<12.5){ a=vec3(.90,.17,.34); ro=.35; } else if(m<13.5){ a=vec3(.70,.40,.13)*(.85+.3*g); ro=.7; } else { a=COL3; ro=.28; me=.55; }
#if CAR==46
 if(m>2.5&&m<3.5&&p.x>10.) ro=.08;
#endif
#if CAR==4
 if(m>11.5&&m<12.5) a=vec3(.10,.20,.07)*(.8+.4*g); if(m>7.5&&m<8.5&&p.y>120.) a=vec3(.12,.16,.06);
#endif
#if CAR==48
 if(m>12.5&&m<13.5){ a=vec3(.95,.30,.01); ro=.25; } if(m>7.5&&m<8.5){ a=vec3(.98,.72,.02); }
#endif
 return a; }
