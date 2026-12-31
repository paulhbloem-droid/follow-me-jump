// The bikes that only exist in the 3D drive. mesh.js puts each block in the place of the Volt's (VEH 6) in tools/wheels/sculpt.html, and the wheels next to its wheels.
// Every bike keeps the Volt's axles (-62,31 and 72,32), steering line, grips (33,121.5), seat height (about 88 at x=-20) and foot pegs (-3,27), so that every rider fits. Lines marked /*steer*/ turn with the bars.
//== wheels
#elif WK==40
 // knobbly tyre, light wire spokes, black rim and hub (MAX)
 float t=length(vec2(max(abs(L-(WR-6.6))-1.5,0.),p.z)*vec2(1.,.80))-4.0; { float k=2.*PI/30.,ro=floor(a/k),b=(mod(a,k)-k*.5)*L; float kn=bx(vec3(b,L-(WR-1.9),abs(p.z)-1.3),vec3(1.5,1.9,.95),.3); float b2=(mod(a+k*.5,k)-k*.5)*L; vec3 e=vec3(b2,L-(WR-3.),abs(p.z)-4.5); e.yz=rot(.5)*e.yz; kn=min(kn,bx(e,vec3(1.4,2.1,.9),.3)); t=min(t,kn*.85); } r=U(r,t*.85,RUB);
 r=U(r,max(abs(L-(WR-11.6))-1.3,abs(p.z)-3.8)-.4,PLA); r=U(r,spokes(p,5.,WR-12.6,16.,.5,.4),ENAM); r=U(r,disc(p,4.4,5.2,1.),PLA);
 float dk=max(abs(L-9.0)-2.4,abs(p.z-4.6)-.4); dk=max(dk,-(length(vec2((mod(a+.314,.628)-.314)*L,L-9.4))-.95)); r=U(r,dk,CHR); r=U(r,disc(p,2.2,6.8,.6),CHR);
#elif WK==41
 // smooth street tyre and a solid black disc wheel (the orange street bike)
 float t=length(vec2(max(abs(L-(WR-5.4))-1.6,0.),p.z)*vec2(1.,.70))-4.3; t+=.3*smoothstep(.5,.2,abs(mod(a*9./PI+abs(p.z)*.16,1.)-.5)*L*PI/9.)*smoothstep(WR-3.6,WR-2.,L)*smoothstep(1.2,2.,abs(p.z)); r=U(r,t*.9,RUB);
 { float z=3.4+1.5*smoothstep(WR-11.,3.,L)-.5*smoothstep(1.,.0,abs(L-(WR-13.))); float w=max(L-(WR-9.6),abs(p.z)-z)-.4; r=U(r,w*.8,PLA); } for(int i=0;i<6;i++){ float g=float(i)*PI/3.; r=U(r,disc(p-vec3(cos(g)*8.,sin(g)*8.,0),1.1,5.6,.4),CHR); } r=U(r,disc(p,3.2,6.4,1.),DARK); r=U(r,disc(p,1.7,7.2,.5),CHR);
#elif WK==42
 // fat quad tyre with big blocks, dished rim (Boulder)
 float t=length(max(vec2(abs(L-(WR-7.6))-3.6,abs(p.z)-7.4),0.))-3.4; { float k=2.*PI/17.,b=(mod(a+(p.z>0.?k*.5:0.)+abs(p.z)*.018,k)-k*.5)*L; t=min(t,bx(vec3(b,L-(WR-1.6),abs(p.z)-4.9),vec3(2.7,1.9,4.1),.5)); float c=(mod(a+(p.z>0.?0.:k*.5),k)-k*.5)*L; t=min(t,bx(vec3(c,L-(WR-3.6),abs(p.z)-9.6),vec3(1.9,2.8,1.3),.5)); } r=U(r,t*.85,RUB);
 { float z=6.6-3.4*smoothstep(WR-13.,WR-19.,L); float w=max(L-(WR-11.6),abs(p.z)-z)-.4; w=max(w,-(length(vec2((mod(a,PI/4.)-PI/8.)*L,L-(WR-17.)))-1.9)); r=U(r,w*.7,ENAM); r=U(r,abs(length(vec2(L-(WR-12.),abs(p.z)-7.))-.2)-.9,CHR); } for(int i=0;i<4;i++){ float g=float(i)*PI/2.+.4; r=U(r,disc(p-vec3(cos(g)*5.,sin(g)*5.,0),.9,4.8,.3),CHR); } r=U(r,disc(p,3.,5.4,.9),DARK);
#elif WK==46
 // sport bike: wide smooth tyre, thin five-spoke cast wheel, two discs
 float t=length(vec2(max(abs(L-(WR-5.2))-1.2,0.),p.z)*vec2(1.,.64))-4.2; t+=.3*smoothstep(.5,.2,abs(mod(a*7./PI+abs(p.z)*.12,1.)-.5)*L*PI/7.)*smoothstep(WR-3.6,WR-2.,L)*smoothstep(1.4,2.4,abs(p.z)); r=U(r,t*.9,RUB); r=U(r,max(abs(L-(WR-10.8))-1.7,abs(p.z)-4.4)-.4,ENAM);
 { float k=2.*PI/5.,b=mod(a+k*.5,k)-k*.5; float w=bx2(vec2((abs(b)-.13*smoothstep(4.,WR-12.,L))*L,p.z),vec2(1.15,1.7),.6); r=U(r,max(w,L-(WR-12.))*.75,ENAM); } r=U(r,disc(p,4.8,4.8,1.2),ENAM); float dk=max(abs(L-10.)-2.8,abs(abs(p.z)-5.4)-.35); dk=max(dk,-(length(vec2((mod(a+.262,.524)-.262)*L,L-10.4))-.9)); r=U(r,dk,CHR); r=U(r,disc(p,2.2,6.8,.6),CHR);
#elif WK==47
 // cruiser: fat tyre with a white wall, many chrome spokes
 float t=length(vec2(max(abs(L-(WR-6.4))-2.2,0.),p.z)*vec2(1.,.66))-4.3; t+=.3*smoothstep(.16,.0,abs(abs(p.z)-2.2)-.1)*smoothstep(WR-2.6,WR-1.4,L); r=U(r,t*.9,RUB); r=U(r,max(max(abs(L-(WR-8.4))-1.7,t-.22),2.-abs(p.z)),ENAM); r=U(r,max(abs(L-(WR-12.6))-1.4,abs(p.z)-4.4)-.4,CHR); r=U(r,spokes(p,5.,WR-13.4,20.,.4,.5),CHR); r=U(r,disc(p,5.,5.6,1.4),CHR); float dk=max(abs(L-8.6)-2.8,abs(p.z-5.6)-.4); r=U(r,dk,ALU); r=U(r,disc(p,2.4,7.4,.8),CHR);
#elif WK==45
 // cafe racer: classic street tyre and polished spokes
 float t=length(vec2(max(abs(L-(WR-5.9))-1.5,0.),p.z)*vec2(1.,.76))-4.3; float gv=abs(mod(a*13./PI+abs(p.z)*.2,1.)-.5)*L*PI/13.; t+=.4*smoothstep(.5,.25,gv)*smoothstep(WR-4.6,WR-2.6,L)*smoothstep(.9,1.6,abs(p.z)); r=U(r,t*.9,RUB); r=U(r,max(abs(L-(WR-11.6))-1.5,abs(p.z)-3.6)-.4,CHR); r=U(r,spokes(p,5.,WR-12.6,18.,.36,.5),CHR); r=U(r,disc(p,5.4,4.8,1.4),ALU); r=U(r,disc(p,2.2,6.8,.6),CHR);
#elif WK==43||WK==44||WK==64
 // slick racing tyre and thin forged spokes (the race bikes). The back tyre is wide
#if LAYER==4
 float tw=1.; 
#else
 float tw=.74;
#endif
 float t=length(vec2(max(abs(L-(WR-6.4))-1.2,0.),p.z*tw)*vec2(1.,.74))-5.2; r=U(r,t*.85,RUB); r=U(r,max(abs(L-(WR-10.4))-1.5,abs(p.z)-5.4/tw*.92)-.4,ENAM);
 { float k=2.*PI/7.,b=(mod(a,k)-k*.5); vec2 v=vec2(cos(b),sin(b))*L; float w=mix(1.7,1.1,smoothstep(4.,WR-12.,L)); float y=min(length(v-vec2(clamp(v.x,3.,WR-16.),0.))-w,min(seg(v,vec2(WR-17.,0.),vec2(WR-11.,3.6)),seg(v,vec2(WR-17.,0.),vec2(WR-11.,-3.6)))-1.1); r=U(r,ext(y,p.z,2.3+1.5*smoothstep(WR-12.,4.,L),.7)*.85,ENAM); }
#if LAYER==4
 { float dk=max(abs(L-13.4)-3.6,abs(abs(p.z)-6.4)-.45); dk=max(dk,-(length(vec2((mod(a+.2,.4)-.2)*L,L-13.4+2.2*sin(a*31.4)))-1.)); r=U(r,dk*.9,CHR); }
#else
 { float dk=max(abs(L-8.)-2.4,abs(p.z-5.6)-.4); r=U(r,dk,CHR); float sp1=max(abs(L-9.4)-1.6-.5*sin(a*36.),abs(p.z+6.2)-.6); r=U(r,sp1*.8,DARK); }
#endif
 r=U(r,disc(p,3.6,6.6,1.),DARK); r=U(r,disc(p,2.,8.,.6),CHR);
#elif WK==60
 // the oldest bike: thin cream tyres, narrow painted rims, many thin spokes
 r=U(r,length(vec2(L-(WR-3.6),p.z)*vec2(1.,.94))-3.6+.12*smoothstep(.5,.2,abs(mod(a*20./PI,1.)-.5))*smoothstep(WR-1.6,WR-.6,L),RUB); r=U(r,max(abs(L-(WR-7.6))-1.,abs(p.z)-3.)-.4,ENAM); r=U(r,spokes(p,3.4,WR-8.4,20.,.3,.5),CHR); r=U(r,disc(p,3.4,5.2,1.),CHR); r=U(r,disc(p,1.8,7.,.5),DARK); { float bp=max(abs(L-(WR-13.))-.9,abs(p.z+5.4)-.9); r=U(r,bp,CHR); }
#elif WK==61
 // scooter: fat little tyre with a white wall and a pressed steel disc with slots
 float t=length(vec2(max(abs(L-(WR-6.6))-2.,0.),p.z)*vec2(1.,.72))-4.6; t+=.3*smoothstep(.5,.2,abs(mod(a*12./PI+abs(p.z)*.16,1.)-.5))*smoothstep(WR-3.4,WR-1.8,L); r=U(r,t*.9,RUB); r=U(r,max(max(abs(L-(WR-9.4))-1.9,t-.24),2.-abs(p.z)),ENAM);
 { float z=3.6+1.8*smoothstep(WR-13.,WR-18.,L); float w=max(L-(WR-12.),abs(p.z)-z)-.4; w=max(w,-(length(vec2((mod(a,PI/4.)-PI/8.)*L,(L-(WR-16.4))*1.5))-1.9)); r=U(r,w*.75,PLA); } r=U(r,ell(vec3(p.xy,abs(p.z)-5.),vec3(6.4,6.4,3.)),CHR); r=U(r,disc(p,2.,8.,.6),CHR);
#elif WK==62
 // balloon tyre in cream with a bright rim (the beach cruiser)
 r=U(r,length(vec2(L-(WR-5.6),p.z)*vec2(1.,.96))-5.6+.25*smoothstep(.35,.0,abs(abs(mod(a*18./PI+p.z*.12,1.)-.5)-.25))*smoothstep(WR-3.,WR-1.4,L),RUB); r=U(r,max(abs(L-(WR-11.4))-1.2,abs(p.z)-4.2)-.4,ENAM); r=U(r,spokes(p,4.,WR-12.4,18.,.32,.5),CHR); r=U(r,disc(p-vec3(0,0,0),6.6,4.,1.4),CHR); r=U(r,disc(p,1.9,6.8,.6),CHR);
#elif WK==63
 // wheels from the future. The back one has no middle: you can look right through it. The front one is a smooth disc
 float t=length(vec2(max(abs(L-(WR-5.4))-1.6,0.),p.z)*vec2(1.,.62))-4.2; t+=.35*smoothstep(.4,.15,abs(mod(a*8./PI+abs(p.z)*.18,1.)-.5))*smoothstep(WR-3.4,WR-1.8,L)*smoothstep(1.2,2.,abs(p.z)); r=U(r,t*.9,RUB);
#if LAYER==4
 { float w=max(L-(WR-9.6),abs(p.z)-2.6-1.6*smoothstep(WR-11.,5.,L))-.4; w=max(w,-(bx2(vec2((mod(a,2.*PI/3.)-PI/3.)*L,L-(WR-17.)),vec2(8.,1.6),1.2))); r=U(r,w*.75,ENAM); } r=U(r,max(abs(L-(WR-10.6))-.7,abs(abs(p.z)-3.6)-.7),LAMP); r=U(r,disc(p,3.4,6.6,1.),DARK);
#else
 r=U(r,max(abs(L-(WR-10.6))-1.9,abs(p.z)-5.)-.4,ENAM); r=U(r,max(abs(L-(WR-11.))-.8,abs(abs(p.z)-5.4)-.6),LAMP);
#endif
#elif WK==65
 { float y=-29.6+.0125*pow(max(0.,p.x-22.),2.)+.004*pow(max(0.,-34.-p.x),2.); float w=6.6-2.6*smoothstep(38.,58.,p.x); r=U(r,(max(max(abs(p.y-y)*.8-1.2,abs(p.z)-w),max(-50.-p.x,p.x-58.))-.4)*.75,PAINT); r=U(r,bx(p-vec3(-6,-31.4,0),vec3(32.,1.2,.9),.4),CHR);
  for(int i=0;i<3;i++){ float k=float(i); float ys=-14.-k*2.6-.0085*p.x*p.x*(1.+k*.0); r=U(r,(max(max(abs(p.y-ys)-.8,abs(p.z)-3.4),abs(p.x)-(36.-k*9.))-.3)*.75,CHR); } r=U(r,cap(vec3(p.xy,abs(p.z)),vec3(-36,-27,0),vec3(-36,-26,4.),1.8),DARK); r=U(r,cap(vec3(p.xy,abs(p.z)),vec3(36,-26,0),vec3(36,-26,4.),1.8),DARK); r=U(r,bx(p-vec3(0,-14,0),vec3(6.,4.,5.),1.6),DARK); r=U(r,cap(p,vec3(0,-14,0),vec3(-3,14,0),3.4),DARK); r=U(r,disc((p-vec3(-1.4,5,0)).xzy,5.,3.,1.),CHR); }
//== max
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 float sw=ext(P7(p.xy,vec2[7](vec2(-68,34),vec2(-40,41),vec2(-8,48),vec2(-1,41),vec2(-8,35),vec2(-40,31),vec2(-68,28)))-1.,abs(p.z)-6.8,2.,1.); sw=max(sw,-ext(P4(p.xy,vec2[4](vec2(-44,34.6),vec2(-18,41.),vec2(-18,39),vec2(-44,33.6)))-.6,p.z,20.,.3)); r=U(r,sw,DARK); r=U(r,disc(p-A,2.4,10.4,.6),CHR); r=U(r,ext(P4(p.xy,vec2[4](vec2(-14,46),vec2(-28,50),vec2(-30,46),vec2(-16,42)))-1.,p.z,5.,1.),DARK);
 { float g=min(seg(p.xy,A.xy+vec2(0,7.),vec2(-2,42.)),seg(p.xy,A.xy-vec2(0,7.),vec2(-2,32.4))); r=U(r,max(g-.8,abs(p.z+5.8)-.8),CHAIN); }
 float lg=ext(P7(p.xy,vec2[7](vec2(66,30),vec2(67,40),vec2(58,62),vec2(61,68),vec2(69,64),vec2(77,42),vec2(77,30)))-1.,abs(p.z)-8.6,2.9,1.4); r=U(r,lg,PLA); r=U(r,bx(q-F-vec3(-8.,5,5.6),vec3(3.,4.6,2.),1.),DARK); r=U(r,disc(p-F,2.4,12.2,.6),CHR);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,8.6),vec3(44.6,111,8.6),3.5),GOLD); r=U(r,bx(vec3(rot(.34)*(p.xy-vec2(55.4,81.4)),p.z),vec3(4.6,2.6,12.2),1.),DARK); r=U(r,bx(vec3(rot(.34)*(p.xy-vec2(46.6,105.6)),p.z),vec3(4.6,1.8,12.2),.9),DARK); r=U(r,tube(p,vec3(49,82,0),vec3(41,103,0),3.2),DARK);
 // slim frame and motor behind one big flat panel
 r=U(r,ext(P6(p.xy,vec2[6](vec2(-12,30),vec2(30,25),vec2(46,40),vec2(50,84),vec2(36,90),vec2(-14,76)))-1.,p.z,5.6,1.6),PLA); r=U(r,disc(p-vec3(0,41,0),10.,9.6,1.6),ALU); r=U(r,disc(p-vec3(0,41,9.6),6.4,1.2,.6),DARK); for(int i=0;i<5;i++){ float g=float(i)*PI*.4; r=U(r,length(q-vec3(cos(g)*8.2,41.+sin(g)*8.2,9.6))-.8,CHR); }
 r=U(r,ext(P5(p.xy,vec2[5](vec2(-12,27),vec2(34,22.6),vec2(47,36),vec2(39,31),vec2(-8,32)))-.8,p.z,8.4,1.),PLA);
 { float o=P9(p.xy,vec2[9](vec2(-32,86),vec2(-22,64),vec2(2,55),vec2(12,31),vec2(36,29),vec2(48,45),vec2(53,72),vec2(51,86),vec2(36,97)))-1.; float z=9.4+1.4*smoothstep(-24.,24.,p.x)-1.6*smoothstep(5.,0.,-o); float d=ext(o,p.z,z,.9); float se=min(seg(p.xy,vec2(-14,82),vec2(47,90)),seg(p.xy,vec2(8,56),vec2(50,52))); d+=.55*smoothstep(.7,.1,se); r=U(r,d*.85,PAINT); }
 r=U(r,cap(p,vec3(-27,46,0),vec3(-17,76,0),1.7),CHR); r=U(r,sp(p,vec3(-26.4,48,0),vec3(-18.6,71,0),4.6,1.2,6.),SPRING); r=U(r,cap(q,vec3(-12,70,5),vec3(-60,92,4.6),1.5),DARK);
 // flat seat and a short tail that points up
 float se2=ext(P8(p.xy,vec2[8](vec2(-60,96),vec2(-44,91),vec2(-20,87.6),vec2(12,89),vec2(39,100),vec2(42,96),vec2(10,83),vec2(-46,86)))-1.2,p.z,5.4,2.2); r=U(r,se2,SEAT);
 float ta=ext(P7(p.xy,vec2[7](vec2(-98,121),vec2(-74,107),vec2(-56,95),vec2(-30,87),vec2(-24,78),vec2(-48,81),vec2(-78,99)))-.8,p.z,2.4+5.4*smoothstep(-98.,-44.,p.x),1.); ta+=.5*smoothstep(.7,.1,seg(p.xy,vec2(-86,110.6),vec2(-38,85.6))); r=U(r,ta*.9,PAINT); r=U(r,bx(vec3(rot(-.5)*(p.xy-vec2(-91,112.2)),p.z),vec3(3.4,.9,2.2),.5),TAIL);
/*steer*/ { float t=clamp((p.x-44.)/68.,0.,1.); float y=87.+5.*sin(t*2.2)-t*t*25.; float w=mix(8.8,.8,t*t*.6+.4*t); float g=max(abs(p.y-y-.22*(w-abs(p.z)))*.85-mix(1.7,.8,t),max(44.-p.x,p.x-112.)); g=max(g,abs(p.z)-w)-.4; r=U(r,g*.7,PAINT); }
/*steer*/ r=U(r,ext(P6(p.xy,vec2[6](vec2(47,127),vec2(53,125),vec2(60,104),vec2(63,92),vec2(57,89),vec2(49,108)))-.9,p.z,7.6-1.4*smoothstep(112.,126.,p.y)-1.6*smoothstep(98.,88.,p.y),1.2),PAINT); r=U(r,bx(vec3(rot(.28)*(p.xy-vec2(62.4,97.6)),p.z),vec3(1.5,4.8,4.6),1.),ENAM);
/*steer*/ r=U(r,cap(q,vec3(44,108,4),vec3(43,117,4),1.8),DARK); r=U(r,cap(q,vec3(43,118,0),vec3(40,121,10),1.7),DARK); r=U(r,cap(q,vec3(40,121,10),vec3(32,121.5,25),1.7),DARK); r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.7)+.15*sin(p.z*4.),RUB); r=U(r,bx(p-vec3(43,120,0),vec3(3.,2.4,7.),1.2),PLA); r=U(r,cap(q,vec3(43,120,14),vec3(39,117.4,25),.8),ALU); r=U(r,bx(q-vec3(40,121,13.4),vec3(2.4,2.2,1.6),.8),PLA);
 r=U(r,bx(q-vec3(-3,27,14),vec3(4.4,1.1,3.8),.6),ALU);
 #endif
//== base
 // the plain Stark Varg from Paul's photo: white plastics, one black block below, no lettering, ready to build on. The Volt's shape with other side panels, motor and wheels
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 float sw=ext(P7(p.xy,vec2[7](vec2(-68,34),vec2(-44,40),vec2(-8,47),vec2(-1,40),vec2(-8,35),vec2(-44,29),vec2(-68,28)))-1.,abs(p.z)-6.6,2.4,1.2); r=U(r,sw,DARK); r=U(r,bx(p-A-vec3(-1,0,8.6),vec3(4.4,2.6,.8),.6),PLA); r=U(r,disc(p-A-vec3(0,0,9.4),2.,.9,.4),CHR);
 { float g=min(seg(p.xy,A.xy+vec2(0,7.6),vec2(-2,42.4)),seg(p.xy,A.xy-vec2(0,7.6),vec2(-2,31.6))); r=U(r,max(g-.8,abs(p.z+5.8)-.8),CHAIN); }
 r=U(r,smin(cone(q,F+vec3(0,0,8.),vec3(62.6,62,8.),3.4,4.6),bx(q-F-vec3(-1,1,8.),vec3(3.6,5.,2.2),1.4),2.),PLA); r=U(r,ext(P4(p.xy,vec2[4](vec2(67,37),vec2(72.6,40),vec2(66,66),vec2(58,64)))-1.,abs(p.z)-10.4,.9,.6),PLA); r=U(r,bx(p-F-vec3(-9.4,4,6.),vec3(3.,4.6,2.),1.),DARK); r=U(r,disc(p-F,2.,11.4,.5),ALU);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,8.),vec3(44.6,111,8.),3.9),GOLD); r=U(r,bx(vec3(rot(.34)*(p.xy-vec2(55.4,81.4)),p.z),vec3(5.,2.2,12.),1.2),DARK); r=U(r,bx(vec3(rot(.34)*(p.xy-vec2(46.6,103.6)),p.z),vec3(5.,1.8,12.),1.),DARK); r=U(r,tube(p,vec3(49,82,0),vec3(41,103,0),3.2),DARK);
 // frame, one big black battery and motor block with a round silver cover
 float bt=ext(P8(p.xy,vec2[8](vec2(-10,31),vec2(6,25),vec2(34,23),vec2(46,32),vec2(50,56),vec2(44,76),vec2(-9,74),vec2(-13,52)))-1.6,p.z,10.4,2.4); r=U(r,bt*.85,PLA); { float c=ext(P7(p.xy,vec2[7](vec2(-8,34),vec2(8,29),vec2(32,27),vec2(41,35),vec2(43,52),vec2(26,62),vec2(-7,67)))-1.4,p.z,11.4,1.2); c=max(c,-max(abs(seg(p.xy,vec2(16,34),vec2(34,54)))-.5,10.9-abs(p.z))); r=U(r,c*.9,PLA); }
 r=U(r,disc(p-vec3(0,45,5.),11.,7.6,1.6),DARK); r=U(r,disc(p-vec3(0,45,12.6),7.4,1.5,.9),CHR); for(int i=0;i<6;i++){ float a=float(i)*PI/3.; r=U(r,length(p-vec3(cos(a)*9.2,45.+sin(a)*9.2,12.4))-.7,CHR); }
 r=U(r,ext(P5(p.xy,vec2[5](vec2(-14,28),vec2(38,24),vec2(48,35),vec2(40,31),vec2(-10,33)))-.8,p.z,10.4,1.),PLA);
 // spring
 r=U(r,cap(p,vec3(-27,44,2),vec3(-17,76,2),1.7),CHR); r=U(r,sp(p,vec3(-26.4,46,2),vec3(-18.6,70,2),4.8,1.15,6.),SPRING); r=U(r,cap(p,vec3(-28,38,6),vec3(-23,49,2),2.),DARK);
 r=U(r,cap(q,vec3(-12,70,5),vec3(-62,86,5),1.5),ALU); r=U(r,cap(q,vec3(-14,50,6),vec3(-52,80,5),1.4),ALU);
 // plastics: shroud and side panels, seat, tail, mudguards
 float sh=ext(P8(p.xy,vec2[8](vec2(-24,79.5),vec2(6,83.5),vec2(30,91.5),vec2(56,80),vec2(53,50),vec2(43,45),vec2(33,60),vec2(-14,73.5)))-1.4,p.z,9.+2.8*smoothstep(-14.,26.,p.x)-.05*abs(p.y-78.),2.); { float c=seg(p.xy,vec2(-4,78),vec2(48,71)); sh+=.5*smoothstep(.8,.1,c); } r=U(r,sh*.9,PAINT);
 float sd=ext(P6(p.xy,vec2[6](vec2(-70,91),vec2(-46,84),vec2(-14,78.5),vec2(-17,55),vec2(-30,64),vec2(-62,84)))-1.2,p.z,8.4-1.6*smoothstep(-30.,-62.,p.x),2.); r=U(r,sd*.9,PAINT);
 float se=ext(P8(p.xy,vec2[8](vec2(-86,97.5),vec2(-56,91),vec2(-20,87.4),vec2(10,89),vec2(38,99),vec2(42,88),vec2(8,79),vec2(-52,80)))-1.2,p.z,7.4-3.6*smoothstep(-44.,-70.,p.x),2.8); r=U(r,se,SEAT);
 float ta=ext(P6(p.xy,vec2[6](vec2(-108,105),vec2(-84,99),vec2(-62,88),vec2(-46,81),vec2(-62,83.6),vec2(-88,95)))-.9,p.z,3.+4.*smoothstep(-108.,-60.,p.x),1.4); r=U(r,ta,PAINT); r=U(r,bx(p-vec3(-101,99.6,0),vec3(3.,1.,2.6),.5),TAIL);
/*steer*/ { float t=clamp((p.x-46.)/66.,0.,1.); float y=85.+7.*sin(t*2.3)-t*t*19.; float th=mix(2.6,1.1,t)+1.6*exp(-pow((t-.35)*3.6,2.)); float g=max(abs(p.y-y)*.85-th,max(46.-p.x,p.x-112.)); g=max(g,abs(p.z)-8.4*(1.-.5*t*t)); g=max(g,-(length(vec2(p.y-y+th*1.9,p.z))-5.4*(1.-.5*t*t))*.6); g-=.4; r=U(r,g*.7,PAINT); }
/*steer*/ r=U(r,ext(P5(p.xy,vec2[5](vec2(50,110),vec2(57,107),vec2(61,92),vec2(56,88),vec2(50,98)))-1.,p.z,7.,1.8),PAINT); 
/*steer*/ r=U(r,cap(q,vec3(44,110,4),vec3(43,117,4),1.7),DARK); r=U(r,cap(q,vec3(43,118,0),vec3(39,121,10),1.6),DARK); r=U(r,cap(q,vec3(39,121,10),vec3(31,121,23),1.6),DARK); r=U(r,cap(q,vec3(35,121,16),vec3(29,121,26),2.5)+.15*sin(p.z*5.),RUB); r=U(r,cap(p,vec3(43,119.5,-6),vec3(43,119.5,6),3.),PLA); r=U(r,cap(q,vec3(42,120,13),vec3(38,117.4,23),.75),ALU);
 r=U(r,bx(q-vec3(-3,27,14),vec3(4.4,1.1,3.6),.6),ALU);
 #endif
//== street
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 r=U(r,tube(q,vec3(-63,31,8.4),vec3(-8,51,7.4),2.1),PU); r=U(r,tube(q,vec3(-63,31,8.4),vec3(-4,33,7.4),2.1),PU); r=U(r,tube(q,vec3(-10,51,7.4),vec3(-4,33,7.4),2.),PU); r=U(r,cap(p,vec3(-9,50,-7.4),vec3(-9,50,7.4),2.2),PU); r=U(r,bx(q-A-vec3(-.6,0,8.4),vec3(4.,3.2,1.5),1.),PU); r=U(r,disc(p-A,2.2,11.,.5),CHR);
 { float g=min(seg(p.xy,A.xy+vec2(0,6.4),vec2(-2,41.)),seg(p.xy,A.xy-vec2(0,6.4),vec2(-2,32.4))); r=U(r,max(g-.7,abs(p.z+5.4)-.7),CHAIN); }
 r=U(r,tube(q,F+vec3(-.6,-2,8.6),vec3(61.8,62,8.6),4.),GOLD); r=U(r,bx(q-F-vec3(0,0,8.8),vec3(4.4,5.,3.),1.6),GOLD); r=U(r,disc(p-F,2.6,12.8,.7),DARK); r=U(r,bx(q-F-vec3(-8.6,5,5.4),vec3(2.8,4.4,1.8),1.),DARK);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,8.6),vec3(46.2,106.6,8.6),3.4),GOLD); for(int i=0;i<2;i++){ vec2 c=i==0?vec2(56,79.6):vec2(48.4,101.2); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(4.8,2.2,12.6),1.),DARK); } r=U(r,tube(p,vec3(50,80,0),vec3(43,100,0),3.4),DARK);
 // open tube frame
 { float d=1e3; vec3 h=vec3(46,91,3.4),b=vec3(-16,86,7.6); d=min(d,tube(q,h,b,2.2)); d=min(d,cap(q,vec3(50,80,3.),vec3(43.6,40,6.),1.5)); d=min(d,cap(q,vec3(43.6,40,6.),vec3(27,24.6,6.6),1.5)); d=min(d,tube(q,b+vec3(4,-1,0),vec3(-14,60,7.8),2.2)); d=min(d,tube(q,vec3(-15,62,7.8),vec3(14,25,7.4),2.4)); d=min(d,tube(q,vec3(4,85,7.8),vec3(-13,56,7.8),2.1)); d=min(d,tube(q,vec3(12,25,7.2),vec3(26,24,6.6),2.4)); d=min(d,tube(q,vec3(-15,64,7.8),vec3(-76,98,5.6),2.)); d=min(d,tube(q,b,vec3(-46,90,6.6),1.9)); d=min(d,tube(q,vec3(-46,90,6.6),vec3(-78,99,5.6),1.9)); d=min(d,tube(q,vec3(-46,90,6.6),vec3(-40,78,6.8),1.7)); d=min(d,cap(p,vec3(-77,98.6,-5.6),vec3(-77,98.6,5.6),2.)); d=min(d,cap(p,vec3(24,24.4,-6.6),vec3(24,24.4,6.6),2.4)); d=min(d,cap(p,vec3(-15,63,-7.8),vec3(-15,63,7.8),2.2)); r=U(r,d,PU); }
 { float o=P8(p.xy,vec2[8](vec2(-6,83),vec2(42,85),vec2(46,66),vec2(37,33),vec2(28,28),vec2(17,28),vec2(6,42),vec2(-9,62)))-1.2; float d=ext(o,p.z,5.9+1.6*smoothstep(0.,8.,-o),1.2); d+=.5*smoothstep(.7,.1,min(seg(p.xy,vec2(4,60),vec2(42,63)),seg(p.xy,vec2(10,42),vec2(38,45)))); r=U(r,d*.85,PAINT); }
 r=U(r,disc(p-vec3(-4,42,0),9.4,7.,1.4),DARK); r=U(r,disc(p-vec3(-4,42,7.),5.,1.2,.5),CHR); r=U(r,cap(p,vec3(-30,50,0),vec3(-18,74,0),1.5),CHR); r=U(r,sp(p,vec3(-28.6,52,0),vec3(-19.6,70,0),4.2,1.1,5.),SPRING);
 // stepped seat
 float se=ext(P9(p.xy,vec2[9](vec2(-82,106),vec2(-76,109),vec2(-52,104),vec2(-38,93),vec2(-14,90),vec2(12,91),vec2(33,95),vec2(32,91),vec2(-46,92)))-1.4,p.z,8.4-2.8*smoothstep(-10.,30.,p.x),2.4); r=U(r,se,SEAT); r=U(r,bx(p-vec3(-82.6,102,0),vec3(1.,1.6,5.),.5),TAIL);
 // square front plate, tall bars, orange grips
/*steer*/ { vec3 k=vec3(rot(.30)*(p.xy-vec2(61.6,90)),p.z); float o=max(bx2(k.yz,vec2(12.6,9.4),.6),(abs(k.y)+abs(k.z)-17.6)*.7071); float d=max(o,abs(k.x)-1.3)-.4; r=U(r,d,PAINT); r=U(r,cap(q,vec3(54,94,6),vec3(61,94,6),1.4),DARK); r=U(r,cap(q,vec3(57,84,6),vec3(63,85,6),1.4),DARK); r=U(r,bx(k-vec3(1.6,-7.4,0),vec3(.6,1.5,5.),.5),LAMP); }
/*steer*/ r=U(r,cap(q,vec3(46,102,4.6),vec3(43,119.6,8.6),2.),DARK); r=U(r,cap(q,vec3(43,119.8,8.6),vec3(34,121.5,20),1.8),DARK); r=U(r,cap(p,vec3(43,118.4,-6),vec3(43,118.4,6),3.),PLA); r=U(r,cap(q,vec3(35.6,121.2,17.6),vec3(30,121.5,29),2.8)+.14*sin(p.z*4.),GRIP); r=U(r,disc((q-vec3(36,121.2,17.)).xyz,4.,.9,.5),GRIP); r=U(r,cap(q,vec3(42,120,13.6),vec3(39,117.6,25),.8),ALU); r=U(r,bx(q-vec3(40,120.4,13.),vec3(2.4,2.4,1.8),.8),PLA);
 r=U(r,bx(q-vec3(-3,27,14),vec3(4.6,1.3,4.),.6),ALU); r=U(r,cap(q,vec3(6,27,6),vec3(-3,27,12),1.6),DARK);
 #endif
//== quad
 // four wheels at z 36 either side; the front ones turn by themselves (bikes.js), so there is no fork
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 float sw=ext(P5(p.xy,vec2[5](vec2(-70,37),vec2(-34,44),vec2(-2,46),vec2(-2,34),vec2(-66,25)))-1.,p.z,5.6,1.6); r=U(r,sw,ALU); r=U(r,disc(p-A,3.4,30.,.8),DARK); r=U(r,disc(p-A,6.6,9.,1.2),DARK); r=U(r,disc(p-A-vec3(0,0,-9.6),9.,.8,.3),CHR); r=U(r,disc(q-A-vec3(0,0,27.),5.4,2.6,.8),DARK);
 { float g=min(seg(p.xy,A.xy+vec2(0,8.),vec2(-2,43.)),seg(p.xy,A.xy-vec2(0,8.),vec2(-2,33.))); r=U(r,max(g-.8,abs(p.z+9.6)-.8),CHAIN); }
 #else
 // frame, motor
 { float d=tube(q,vec3(-34,28,9),vec3(60,28,9),2.2); d=min(d,tube(q,vec3(-34,28,9),vec3(-34,72,9),2.)); d=min(d,tube(q,vec3(60,28,9),vec3(66,70,8),2.)); d=min(d,cap(q,vec3(-34,70,9),vec3(-84,74,9),1.9)); d=min(d,cap(q,vec3(-34,46,9),vec3(-80,73,9),1.7)); d=min(d,cap(q,vec3(34,28,9),vec3(40,80,6),1.9)); r=U(r,d,PU); }
 r=U(r,ext(P6(p.xy,vec2[6](vec2(-26,31),vec2(30,31),vec2(36,46),vec2(26,70),vec2(-4,72),vec2(-26,58)))-1.,p.z,8.4,2.),PLA); r=U(r,disc(p-vec3(-2,44,0),12.,12.,1.8),ALU); r=U(r,disc(p-vec3(-2,44,12.),7.4,1.3,.6),DARK); for(int i=0;i<6;i++){ float g=float(i)*PI/3.; r=U(r,length(q-vec3(-2.+cos(g)*9.8,44.+sin(g)*9.8,11.9))-.9,CHR); } for(int i=0;i<5;i++) r=U(r,bx(p-vec3(20,46.+float(i)*4.2,0),vec3(9.,.9,11.),.5),DARK);
 // foot rests and side bars
 r=U(r,bx(q-vec3(-3,27,17.5),vec3(12.,1.2,7.6),.7)+.35*step(.5,fract(p.x*.22)),ALU); r=U(r,tube(q,vec3(-28,28,24.6),vec3(33,28,24.6),2.),PU); r=U(r,cap(q,vec3(-26,28,9),vec3(-26,28,24.6),1.7),PU); r=U(r,cap(q,vec3(31,28,9),vec3(31,28,24.6),1.7),PU);
 // front arms and springs
 r=U(r,cap(q,vec3(60,29,9),vec3(72,28,29),1.6),PU); r=U(r,cap(q,vec3(82,29,9),vec3(72,28,29),1.6),PU); r=U(r,cap(q,vec3(60,42,8),vec3(72,38,28),1.4),PU); r=U(r,cap(q,vec3(80,42,8),vec3(72,38,28),1.4),PU); r=U(r,tube(q,vec3(60,28,9),vec3(88,29,8),2.),PU); r=U(r,cap(q,vec3(72,34,24),vec3(68,68,11),1.5),CHR); r=U(r,sp(q,vec3(71.6,38,22.4),vec3(68.6,62,13.4),4.2,1.2,5.),SPRING); r=U(r,bx(q-vec3(72,33,28.6),vec3(4.,7.,2.),1.),DARK);
 r=U(r,cap(p,vec3(-46,46,0),vec3(-24,76,0),1.8),CHR); r=U(r,sp(p,vec3(-44,49,0),vec3(-26,73,0),5.2,1.4,5.),SPRING);
 // bumper
 { float d=cap(q,vec3(86,30,8),vec3(103,38,13),1.9); d=min(d,cap(q,vec3(103,38,13),vec3(104,58,12),1.9)); d=min(d,cap(q,vec3(104,58,12),vec3(86,64,8),1.9)); d=min(d,cap(p,vec3(104,58,-12),vec3(104,58,12),1.9)); d=min(d,cap(p,vec3(103,40,-13),vec3(103,40,13),1.9)); r=U(r,d,PU); }
 // tank and nose
 { float o=P8(p.xy,vec2[8](vec2(6,86),vec2(20,97),vec2(38,101),vec2(58,96),vec2(92,78),vec2(93,68),vec2(62,66),vec2(14,74)))-2.; float d=ext(o,p.z,13.6-2.*smoothstep(90.,102.,p.y),2.6); d+=.7*smoothstep(1.1,.3,seg(p.xy,vec2(12,79.5),vec2(92,72.5))); r=U(r,d*.85,PAINT); }
 r=U(r,ext(P4(p.xy,vec2[4](vec2(74,72),vec2(93,68),vec2(94,56),vec2(80,56)))-1.,p.z,11.,1.6),PLA); { vec3 e=q-vec3(94.4,75.4,8.2); e.xy=rot(-.42)*e.xy; r=U(r,bx(e,vec3(2.4,2.8,4.4),1.2),LAMP); r=U(r,bx(e+vec3(1.,0,0),vec3(2.4,3.8,5.6),1.2),DARK); }
 // wide mudguards over all four wheels
 for(int i=0;i<2;i++){ vec2 c=i==0?vec2(-62,35):vec2(72,35); float R=i==0?41.:41.5,sx=i==0?-1.:1.; vec2 v=p.xy-c; float l=length(v),u=atan(v.y,v.x*sx); float z=abs(p.z); float d=abs(l-R-.03*max(0.,24.-z)*max(0.,24.-z)*.12)-1.1; float lim=max(.36-u,u-(i==0?2.35:2.45))*l; d=max(d,lim); d=max(d,z-48.); d=max(d,8.-z); float lipd=max(max(abs(l-R+1.6)-2.4,abs(z-47.4)-1.),lim); r=U(r,min(d,lipd)*.75,PAINT); }
 r=U(r,ext(P5(p.xy,vec2[5](vec2(-98,80),vec2(-94,84),vec2(-54,84),vec2(-50,76),vec2(-90,74)))-1.,p.z,20.,2.),PAINT); r=U(r,bx(q-vec3(-98.6,78.6,13.),vec3(1.4,2.2,5.),.8),TAIL); { float d=tube(q,vec3(-96,91,15),vec3(-58,91,15),1.6); d=min(d,cap(p,vec3(-96,91,-15),vec3(-96,91,15),1.6)); d=min(d,cap(q,vec3(-90,83,15),vec3(-90,91,15),1.4)); d=min(d,cap(q,vec3(-62,83,15),vec3(-62,91,15),1.4)); r=U(r,d,PU); }
 // seat
 r=U(r,ext(P8(p.xy,vec2[8](vec2(-54,95),vec2(-46,97),vec2(-34,91),vec2(-14,87.6),vec2(6,89),vec2(20,97),vec2(16,84),vec2(-50,82)))-1.4,p.z,9.6-2.6*smoothstep(-14.,18.,p.x),2.8),SEAT);
/*steer*/ r=U(r,cap(p,vec3(47,92,0),vec3(43,116,0),2.6),DARK); r=U(r,cap(q,vec3(43,118,0),vec3(40,121,10),1.8),DARK); r=U(r,cap(q,vec3(40,121,10),vec3(32,121.5,25),1.8),DARK); r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.8)+.15*sin(p.z*4.),RUB); r=U(r,cap(q,vec3(43,120,14),vec3(39,117.4,25),.8),ALU); r=U(r,bx(q-vec3(40,121,13.4),vec3(2.4,2.2,1.6),.8),PLA);
/*steer*/ { vec3 k=vec3(rot(.5)*(p.xy-vec2(50,116)),p.z); r=U(r,bx(k,vec3(2.4,8.,8.4-.25*max(k.y,0.)),1.8),PAINT); r=U(r,bx(k-vec3(-2.2,2.,0),vec3(1.,3.6,5.4),.6),DARK); }
 #endif
//== snow
 // the body of the MAX, with a ski in front and a driven track behind
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 { float o=P7(p.xy,vec2[7](vec2(-2,49),vec2(-9,34),vec2(-40,4.4),vec2(-112,3.6),vec2(-121,12),vec2(-113,22),vec2(-26,54)))-1.; float bot=smoothstep(6.,2.,p.y)+.8*smoothstep(20.,26.,p.y+(-p.x-112.)*.0); float lug=.5+.5*sin((p.x*.86+p.y*.5)*.95); float d=max(abs(o)-1.5-1.5*step(.55,lug)*step(-.2,o),abs(p.z)-10.6); r=U(r,d*.75,RUB);
  r=U(r,tube(q,vec3(-44,9.4,6.2),vec3(-108,8.6,6.2),1.9),ALU); r=U(r,disc(p-vec3(-12,43.6,0),7.2,8.4,1.),DARK); r=U(r,disc(p-vec3(-111,12.6,0),7.4,8.4,1.),PLA); r=U(r,disc(p-vec3(-111,12.6,0),2.4,11.8,.6),CHR); r=U(r,disc(p-vec3(-46,11.6,0),5.6,8.,1.),PLA); for(int i=0;i<2;i++) r=U(r,disc(p-vec3(-68.-float(i)*21.,11.2,0),4.8,8.,1.),PLA); r=U(r,disc(p-vec3(-60,33.4,0),4.6,8.,1.),PLA);
  r=U(r,cap(q,vec3(-14,44,11.6),vec3(-60,20,11.6),2.),PU); r=U(r,cap(q,vec3(-60,20,11.6),vec3(-108,12.6,11.6),2.),PU); r=U(r,cap(q,vec3(-60,20,11.6),vec3(-66,9.,8.),1.7),PU); r=U(r,cap(p,vec3(-36,20,0),vec3(-76,30,0),1.5),CHR); r=U(r,sp(p,vec3(-42,21.6,0),vec3(-70,28.4,0),4.,1.1,5.),SPRING); r=U(r,ext(P4(p.xy,vec2[4](vec2(2,48),vec2(-4,33),vec2(-24,36),vec2(-22,50)))-1.,p.z,9.4,1.4),DARK); }
 float lg=ext(P5(p.xy,vec2[5](vec2(67,14),vec2(58,62),vec2(61,68),vec2(69,64),vec2(77,14)))-1.,abs(p.z)-8.6,2.7,1.4); r=U(r,lg,PLA); r=U(r,bx(p-vec3(72,13,0),vec3(5.4,6.,11.6),1.6),DARK); r=U(r,disc(p-vec3(72,12,0),2.2,13.,.6),CHR);
 { float y=2.4+.0135*pow(max(0.,p.x-86.),2.)+.006*pow(max(0.,44.-p.x),2.); float w=8.4-3.*smoothstep(100.,124.,p.x); float d=max(max(abs(p.y-y)*.8-1.3,abs(p.z)-w),max(26.-p.x,p.x-122.))-.4; r=U(r,d*.75,PAINT); r=U(r,bx(p-vec3(64,.2,0),vec3(30.,1.6,1.),.4),CHR); r=U(r,bx(p-vec3(72,5.6,0),vec3(13.,2.8,6.),1.2),PLA); float h=tube(p,vec3(100,6,0),vec3(117,22,0),1.4); h=min(h,cap(p,vec3(118,16.6,0),vec3(117,22,0),1.4)); r=U(r,h,DARK); }
 #else
//== racer
 // race bikes: full fairing, low bars (43,102), pegs set back (-30,41). WK 43: the big one with wings; WK 44: the light one, slimmer and rounder
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0); float big=WK==43?1.:0.;
 #if LAYER==2
 float sw=ext(P8(p.xy,vec2[8](vec2(-70,36),vec2(-56,43),vec2(-30,55),vec2(-4,50),vec2(-1,40),vec2(-10,33),vec2(-34,38),vec2(-68,26)))-1.,abs(p.z)-8.4,2.4,1.3); sw=max(sw,-ext(P4(p.xy,vec2[4](vec2(-46,41),vec2(-24,48.6),vec2(-20,44),vec2(-42,37)))-.6,p.z,20.,.3)); r=U(r,sw,PU); r=U(r,ext(P4(p.xy,vec2[4](vec2(-10,34),vec2(-10,50),vec2(-24,51),vec2(-26,40)))-1.,p.z,7.4,1.),PU); r=U(r,disc(p-A,3.,12.4,.7),CHR); r=U(r,bx(q-A-vec3(0,0,10.6),vec3(5.4,3.6,1.),.8),ALU);
 { float g=min(seg(p.xy,A.xy+vec2(0,9.),vec2(-2,43.)),seg(p.xy,A.xy-vec2(0,9.),vec2(-2,33.4))); r=U(r,max(g-.8,abs(p.z+6.2)-.8),CHAIN); }
 { vec2 v=p.xy-A.xy; float l=length(v),u=atan(v.y,v.x); float d=max(max(abs(l-34.2)-.7,abs(p.z)-7.4),max(.45-u,u-1.75)*l); r=U(r,d*.85,CARB); }
 r=U(r,tube(q,F+vec3(-.6,-2,9.6),vec3(62.4,60,9.6),3.),DARK); r=U(r,bx(q-F-vec3(0,0,9.6),vec3(4.,5.4,3.),1.4),DARK); r=U(r,disc(p-F,2.4,13.4,.7),CHR); r=U(r,bx(vec3(rot(.45)*(q.xy-vec2(58.6,37.)),q.z-8.6),vec3(3.4,6.4,2.4),1.2),GOLD);
 { vec2 v=p.xy-F.xy; float l=length(v),u=atan(v.y,v.x); u=u<-1.5708?u+6.2832:u; float d=max(max(abs(l-35.2-.05*p.z*p.z*.4)-.8,abs(p.z)-8.4+2.4*smoothstep(1.5,.95,u)),max(.98-u,u-2.6)*l); r=U(r,d*.8,PAINT); r=U(r,ext(P4(p.xy,vec2[4](vec2(58,50),vec2(66,49),vec2(70,66),vec2(60,66)))-1.,abs(p.z)-8.4,1.,.7),PAINT); }
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,9.6),vec3(48.8,99,9.6),4.),GOLD); for(int i=0;i<2;i++){ vec2 c=i==0?vec2(55.6,80.):vec2(50.2,95.4); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(5.2,1.9,13.4),1.),DARK); }
/*steer*/ r=U(r,disc((q-vec3(48.6,99.6,9.6)).xzy,4.8,1.6,.6),DARK); r=U(r,cap(q,vec3(48,100.4,11),vec3(40.6,99.4,31.4),1.7),DARK); r=U(r,cap(q,vec3(44.6,100.,19.6),vec3(40.4,99.4,31.),2.6)+.12*sin(p.z*4.),GRIP); r=U(r,disc((q-vec3(45.4,100.,18.4)),3.8,.8,.4),GRIP); r=U(r,cap(q,vec3(49,101,16.),vec3(48.2,99.,28.4),.75),ALU); r=U(r,bx(q-vec3(47.,100.6,15.4),vec3(2.4,2.2,1.6),.8),PLA);
 // engine, gearbox and the light metal frame beams
 r=U(r,ext(P6(p.xy,vec2[6](vec2(-16,28),vec2(30,26),vec2(38,44),vec2(30,72),vec2(-6,70),vec2(-18,50)))-1.,p.z,9.4,2.),DARK); r=U(r,disc(p-vec3(-4,42,0),9.6,11.4,1.4),ALU); r=U(r,disc(p-vec3(-4,42,11.4),5.8,1.1,.5),DARK);
 { float o=P8(p.xy,vec2[8](vec2(50,95),vec2(52,84),vec2(24,72),vec2(2,58),vec2(-4,34),vec2(-17,34),vec2(-15,64),vec2(10,86)))-1.; float d=ext(o,abs(p.z)-10.4,2.3,1.3); d+=.5*smoothstep(.7,.1,abs(o+3.4)); r=U(r,d*.85,PU); }
 r=U(r,cap(p,vec3(-26,48,0),vec3(-14,74,0),1.7),CHR); r=U(r,sp(p,vec3(-25,50,0),vec3(-15.6,70.6,0),4.8,1.3,5.),SPRING);
 // fairing: the big side panels, with cooling slots, down to a belly pan
 { float o=P10(p.xy,vec2[10](vec2(57,99),vec2(72,84),vec2(56,71),vec2(41,56),vec2(35,38),vec2(31,24),vec2(8,19.6),vec2(-20,25),vec2(-8,47),vec2(26,72)))-2.; float w=12.4+2.6*smoothstep(20.,46.,p.y)-2.2*smoothstep(76.,100.,p.y)-1.6*(1.-big); float sh=ext(o,p.z,w,2.6); sh=max(sh,-ext(o+2.6,p.z,w-1.6,1.)); sh=max(sh,p.y>30.?-(abs(p.z)-6.):-1e3);
  vec2 v=rot(-.62)*(p.xy-vec2(18.,49.)); float sl=min(bx2(v-vec2(0,6.),vec2(11.,1.5),1.2),min(bx2(v-vec2(-1.,1.),vec2(10.,1.5),1.2),bx2(v-vec2(-2.4,-4.),vec2(8.4,1.5),1.2))); sh=max(sh,-max(sl,8.-abs(p.z))); sh+=.5*smoothstep(.8,.1,abs(seg(p.xy,vec2(-10,40),vec2(36,47))))*step(.5,1.-step(0.,-sl)); r=U(r,sh*.75,PAINT); r=U(r,ext(P4(p.xy,vec2[4](vec2(6,40),vec2(34,42),vec2(38,62),vec2(18,66))),p.z,9.8,1.),PLA); }
 // nose, screen
 { float k=clamp((p.x-50.)/(big>.5?49.:44.),0.,1.); float top=mix(110.,big>.5?84.:88.,k*k*.5+k*.5), bot=mix(82.,big>.5?79.:76.,k); float c=(top+bot)*.5,hh=(top-bot)*.5; float w=(big>.5?14.4:13.2)*sqrt(max(.02,1.-pow(k,big>.5?2.6:3.2))); vec2 e=vec2((p.y-c)/max(hh,1.),p.z/w); float d=(pow(pow(abs(e.x),2.6)+pow(abs(e.y),2.6),1./2.6)-1.)*min(hh,w)*.8; d=max(d,50.-p.x); d=max(d,p.x-(big>.5?97.:93.)); d=max(d,-((pow(pow(abs(e.x),2.6)+pow(abs(e.y),2.6),1./2.6)-1.)*min(hh,w)*.8+2.)-1e3*step(80.,p.x)); d=max(d,-(length(vec2(p.y-83.6,p.z)*vec2(1.3,.8))-(big>.5?3.2:2.4))-1e3*step(p.x,90.)); r=U(r,d*.6,PAINT); r=U(r,ext(P4(p.xy,vec2[4](vec2(52,86),vec2(52,97),vec2(60,97),vec2(66,86))),p.z,9.6,1.),PLA); }
 { float sc1=P6(p.xy,vec2[6](vec2(79,98.6),vec2(68,111.),vec2(56,119.6),vec2(47,122.4),vec2(47,119.6),vec2(62,104)))-.4; float w=10.6-.05*pow(max(0.,p.y-104.),1.6)-.006*pow(max(0.,p.x-56.),2.); float d=ext(sc1,p.z,w,2.); r=U(r,d*.7,CARB); }
 if(big>.5){ vec3 k=q-vec3(78.,83.,16.4); k.y+=k.z*.1; float w=ext(P4(k.xy,vec2[4](vec2(-7,-1.),vec2(6,-.2),vec2(7,.6),vec2(-7,1.))),k.z,6.4,.4); w=min(w,bx(q-vec3(77.,86.,22.6),vec3(7.4,5.,.7),.5)); w=min(w,ext(P4(k.xy-vec2(1.,8.),vec2[4](vec2(-6,-1.),vec2(4,-.2),vec2(5,.6),vec2(-6,1.))),k.z+.6,5.8,.4)); r=U(r,w*.8,PAINT); }
 // tank, seat and tail
 { float o=P7(p.xy,vec2[7](vec2(45,97),vec2(36,107),vec2(20,110),vec2(2,104),vec2(-10,91),vec2(-6,80),vec2(38,84)))-3.; float d=ext(o,p.z,11.6-3.4*smoothstep(8.,-10.,p.x)-.018*pow(max(0.,p.y-92.),2.),5.); d+=.5*smoothstep(.8,.1,seg(p.xy,vec2(-8,87),vec2(42,93))); r=U(r,d*.85,PAINT); r=U(r,disc((p-vec3(22,112.4,0)).xzy,4.6,1.1,.5),CHR); }
 r=U(r,ext(P6(p.xy,vec2[6](vec2(-6,92),vec2(-14,89.6),vec2(-40,91.4),vec2(-48,100),vec2(-50,86),vec2(-8,83)))-1.,p.z,8.6-1.6*smoothstep(-24.,-4.,p.x),2.2),SEAT);
 { float o=P8(p.xy,vec2[8](vec2(-42,86),vec2(-45,97),vec2(-52,103),vec2(-66,106),vec2(-92,big>.5?110.:106.),vec2(-94,big>.5?107.:103.),vec2(-72,97),vec2(-56,86)))-1.2; float w=mix(2.6,9.4,smoothstep(-97.,-52.,p.x)); float d=ext(o,p.z,w,2.2); if(big>.5) d=max(d,-ext(P4(p.xy,vec2[4](vec2(-60,97),vec2(-84,105.),vec2(-84,103.),vec2(-62,94))),p.z,30.,.3)-step(abs(p.z),3.)*1e3); r=U(r,d*.8,PAINT); r=U(r,bx(p-vec3(-93.8,big>.5?108.4:104.4,0),vec3(1.2,1.4,2.),.5),TAIL); }
 r=U(r,cap(q,vec3(-12,68,7.),vec3(-58,90,5.),1.6),DARK);
 // pegs, set back and high, and a short exhaust under the engine
 r=U(r,ext(P4(p.xy,vec2[4](vec2(-14,56),vec2(-20,58),vec2(-34,42),vec2(-29,38)))-.6,abs(p.z)-10.8,.8,.4),ALU); r=U(r,cap(q,vec3(-30,40,11),vec3(-30,40,20.4),1.5)+.12*sin(p.z*5.),ALU); r=U(r,ext(P4(p.xy,vec2[4](vec2(-26,44),vec2(-33,43),vec2(-36,58),vec2(-28,58)))-.5,abs(p.z)-10.,.5,.3),CARB);
 r=U(r,cap(p,vec3(20,25,-4),vec3(-16,25,-9),3.),CHR); { vec3 a1=vec3(-16,25,-9.4),b1=vec3(-40,33.4,-14.6); r=U(r,cone(p,a1,b1,3.6,5.2),CHR); r=U(r,cone(p,b1-vec3(-3.,-1.05,.65),b1+vec3(-2.4,.84,-.5),5.4,5.4),CARB); r=U(r,length(p-b1-vec3(-3.6,1.2,-.8))-3.4,INSIDE); }
 #endif
//== jet
 // jet ski (Splash): the water line is at y 17, the foot wells at y 28. No wheels; only the bars turn
 #if LAYER==0
 { float x=p.x,az=q.z; float b=clamp((x-22.)/108.,0.,1.), W=45.*sqrt(max(0.,1.-b*b*.985))*(1.-.10*smoothstep(-60.,-126.,x)), up=b*b; float keel=2.+34.*up*up+10.*up, bot=keel+az*(.34+.55*b)-3.*smoothstep(1.6,0.,abs(az-20.))*(1.-b); float gun=40.+18.*up;
  float side=(az-W)*.80, end=max(-126.-x,x-132.); float hull=smax(smax(side,(bot-p.y)*.80,5.),smax(p.y-gun,end,3.),4.);
  float low=max(hull,p.y-(gun-9.)); r=U(r,low*.8,ENAM);
  float deck=max(hull-.5,(gun-8.)-p.y); float well=max(max(abs(x+36.)-66.,29.-p.y),abs(az-22.)-9.4)-1.6; deck=smax(deck,-well,2.); float back=max(max(x+96.,34.-p.y),az-30.)-1.; deck=smax(deck,-back,2.); r=U(r,deck*.8,PAINT);
  float rub=max(abs(hull-.6)-1.5,abs(p.y-(gun-8.))-1.7)-.3; r=U(r,rub*.7,PLA);
  r=U(r,max(max(abs(x+36.)-66.,abs(p.y-28.6)-.8),abs(az-22.)-9.)+.35*step(.5,fract(x*.18)),RUB); r=U(r,max(max(abs(x+110.)-13.,abs(p.y-34.)-.8),az-29.)+.35*step(.5,fract(x*.18)),RUB);
  // the pedestal under the seat, and the seat with a step for a friend
  float pd=ext(P7(p.xy,vec2[7](vec2(-100,30),vec2(-94,66),vec2(-52,78),vec2(-20,78),vec2(22,84),vec2(44,84),vec2(44,30)))-1.,p.z,10.5+4.*smoothstep(-30.,40.,x)+4.*smoothstep(62.,34.,p.y),4.); r=U(r,pd*.85,PAINT2);
  float st=ext(P9(p.xy,vec2[9](vec2(-98,86),vec2(-92,92),vec2(-54,89.6),vec2(-44,84),vec2(-14,84.4),vec2(14,92),vec2(24,90),vec2(16,77),vec2(-92,74)))-1.6,p.z,12.6-3.6*smoothstep(-20.,20.,x),4.); st+=.5*smoothstep(.8,.1,min(abs(x+50.),abs(az-7.6)+max(0.,x-10.))); r=U(r,st*.9,SEAT);
  // the hood: high in front of the rider, running down to the bow
  float o=P9(p.xy,vec2[9](vec2(14,84),vec2(30,103),vec2(48,107),vec2(64,99),vec2(98,74),vec2(126,57),vec2(128,48),vec2(96,44),vec2(18,44)))-2.; float hw=27.*sqrt(max(0.,1.-pow(clamp((x-20.)/110.,0.,1.),2.2)))-.16*max(0.,p.y-60.)-3.*smoothstep(30.,14.,x); float hd=smax(o,(az-hw)*.85,7.); hd+=1.1*smoothstep(1.6,.4,abs(az-.55*hw))*smoothstep(20.,40.,x); r=U(r,hd*.8,PAINT);
  float gr=length(vec2((x-(84.+.6*(p.y-60.)))*.35,p.y-61.))-6.; r=U(r,max(gr,max(abs(hd)-1.,-(az-8.)))*.8,PLA);
  // windscreen, mirrors, lamps, jet nozzle
  { vec3 e=p-vec3(56,108,0); e.xy=rot(.62)*e.xy; float v=max(abs(e.y+.02*e.z*e.z)-1.,max(abs(e.x)-10.,abs(e.z)-13.+.25*max(0.,e.x)))-.6; r=U(r,v*.8,DARK); }
  r=U(r,cap(q,vec3(52,100,17),vec3(48,108,28),1.5),PLA); { vec3 e=q-vec3(48,111,32.6); r=U(r,ell(e,vec3(6.,4.6,7.6)),PAINT); r=U(r,ell(e+vec3(3.4,0,0),vec3(3.2,3.6,6.4)),CHR); }
  r=U(r,ell(q-vec3(104,67.6,9.5),vec3(9.,3.2,4.6)),LAMP); r=U(r,disc((p-vec3(-126,18,0)).zyx,8.5,5.,1.5),PLA); r=U(r,disc((p-vec3(-131,18,0)).zyx,5.4,3.,1.),CHR); r=U(r,bx(q-vec3(-126.6,37,22),vec3(1.6,2.,6.),.8),TAIL);
  r=U(r,cap(q,vec3(-100,79,14.),vec3(-84,80,15.),1.8),PLA); r=U(r,cap(p,vec3(-101,79,-14.),vec3(-101,79,14.),1.8),PLA);
/*steer*/ r=U(r,cap(p,vec3(52,96,0),vec3(43,116,0),6.),PLA); r=U(r,bx(p-vec3(42.6,120,0),vec3(6.,3.4,11.),2.4),PAINT2); r=U(r,cap(q,vec3(42,120.6,6),vec3(33,121.5,20),2.3),DARK); r=U(r,cap(q,vec3(35.6,121.3,16.6),vec3(30,121.5,30),2.9)+.15*sin(p.z*4.),RUB); r=U(r,cap(q,vec3(42,120,12),vec3(38,118,26),.9),CHR); r=U(r,bx(p-vec3(39.6,123.6,0),vec3(3.6,.6,6.),.5),DARK);
 }
 #endif
//== foil
 // foil board (Glide): a short thick board, a mast with a motor, and two wings under water. The deck is at y 4
 #if LAYER==0
 { float x=p.x,az=q.z; float k=clamp(abs(x-2.)/74.,0.,1.); float W=27.*pow(max(0.,1.-pow(k,2.7)),.62)*(1.-.10*smoothstep(20.,-70.,x)); float ro=3.6*smoothstep(28.,76.,x)*smoothstep(28.,76.,x)*2.2; float e=max(abs(p.y+2.4-ro)-6.2,(az-W)*.8); float bd=smax(abs(p.y+2.4-ro)-6.4+.10*max(0.,az-W+8.)*.5,(az-W)*.8,5.); float cut=p.y+2.6-ro;
  r=U(r,max(bd,-cut)*.8,PAINT); r=U(r,max(bd,cut)*.8,PAINT2); r=U(r,max(abs(bd+.1)-.5,abs(cut)-.7)*.8,PLA);
  r=U(r,max(max(abs(bd-.1)-.5,-(p.y-1.)),max(abs(x+4.)-44.,az-20.))*.8+.2*sin(x*1.6)*sin(p.z*1.6),RUB); r=U(r,bx(p-vec3(-46,4.4,0),vec3(7.,1.1,6.),1.),DARK); r=U(r,bx(p-vec3(-46,5.5,0),vec3(3.,.3,2.4),.2),LAMP);
  float ms=ext(max(abs(x+18.+.06*(p.y+8.))-6.6,-1e3),p.z,1.5,1.3); r=U(r,max(ms,max(-68.-p.y,p.y+4.))*.9,DARK);
  r=U(r,cap(p,vec3(-52,-68,0),vec3(16,-68,0),2.7),DARK); r=U(r,cap(p,vec3(-30,-60,0),vec3(-10,-60,0),4.2),ALU); r=U(r,disc((p-vec3(-37,-60,0)).zyx,7.4,2.4,.8),PLA);
  { float sp=az/52.; float cx=12.-13.*sp*sp, ch=11.5*sqrt(max(0.,1.-sp*sp*.97)), t=2.*sqrt(max(0.,1.-sp*sp))*(.55+.45*smoothstep(-ch,ch,x-cx)); float w=max(max(abs(x-cx)-ch,abs(p.y+67.5+3.*sp*sp)-t),az-52.); r=U(r,w*.6,PAINT); }
  { float sp=az/24.; float cx=-50.-6.*sp*sp, ch=6.4*sqrt(max(0.,1.-sp*sp*.95)); float w=max(max(abs(x-cx)-ch,abs(p.y+67.5)-1.1),az-24.); r=U(r,w*.6,PAINT); }
 }
//== shapes
// shared by the petrol bikes: a mudguard round a wheel (centre, radius, from angle, to angle, half width) and a finned cylinder
float fend(vec3 p,vec2 c,float R,float a0,float a1,float w){ vec2 d=p.xy-c; float L=length(d),a=atan(d.y,d.x); if(a<-1.4) a+=2.*PI; float am=(a0+a1)*.5,ah=(a1-a0)*.5; float g=max(max(abs(L+.045*p.z*p.z-R)-.6,abs(p.z)-w),(abs(a-am)-ah)*L*.85); return (g-.45)*.75; }
float fins(vec3 p,vec3 a,vec3 b,float r,float n){ vec3 q=p-a,d=b-a; float L=length(d); d/=L; float t=dot(q,d); vec3 o=q-d*t; float e=bx2(vec2(dot(o,normalize(cross(vec3(0,0,1),d))),o.z),vec2(r,r+.8),3.); e-=1.5*smoothstep(-.25,.25,sin(t/L*n*2.*PI))-1.5; return max(e*.6,abs(t-L*.5)-L*.5); }
//== comet
 // sport bike: full fairing, two lamps, low screen, pointed tail
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 float sw=ext(P7(p.xy,vec2[7](vec2(-68,35),vec2(-40,45),vec2(-8,50),vec2(-1,41),vec2(-8,34),vec2(-40,30),vec2(-68,27)))-1.,abs(p.z)-6.8,2.2,1.); sw=max(sw,-ext(P4(p.xy,vec2[4](vec2(-46,38.),vec2(-16,43.),vec2(-16,38),vec2(-46,34)))-.8,p.z,20.,.3)); r=U(r,sw,DARK); r=U(r,disc(p-A,2.4,10.4,.6),CHR); { float g=min(seg(p.xy,A.xy+vec2(0,7.),vec2(-2,42.)),seg(p.xy,A.xy-vec2(0,7.),vec2(-2,32.4))); r=U(r,max(g-.8,abs(p.z+5.8)-.8),CHAIN); }
 r=U(r,tube(q,F+vec3(-.6,-2,8.6),vec3(61.8,62,8.6),3.8),GOLD); r=U(r,bx(q-F-vec3(0,0,8.8),vec3(4.,5.,2.8),1.6),DARK); r=U(r,disc(p-F,2.4,12.4,.7),CHR); r=U(r,bx(q-F-vec3(-8.6,4,5.6),vec3(3.,5.4,2.),1.),GOLD); r=U(r,fend(p,F.xy,36.2,.75,2.75,6.6),PAINT); r=U(r,cap(q,vec3(64,58,7.4),vec3(58,65,5.6),1.6),PAINT); r=U(r,fend(p,A.xy,35.6,.55,1.7,6.),PLA);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,8.6),vec3(46.2,106.6,8.6),3.3),GOLD); for(int i=0;i<2;i++){ vec2 c=i==0?vec2(56,79.6):vec2(48.4,101.2); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(4.6,2.,12.2),1.),DARK); } r=U(r,tube(p,vec3(50,80,0),vec3(43,100,0),3.2),DARK);
/*steer*/ r=U(r,cap(q,vec3(45,103,4),vec3(43,117,6),1.9),DARK); r=U(r,cap(q,vec3(43,118,0),vec3(40,121,10),1.7),DARK); r=U(r,cap(q,vec3(40,121,10),vec3(32,121.5,25),1.7),DARK); r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.7)+.15*sin(p.z*4.),RUB); r=U(r,cap(q,vec3(43,120,14),vec3(39,117.4,25),.8),ALU); r=U(r,bx(q-vec3(40,121,13.4),vec3(2.4,2.2,1.6),.8),PLA);
 // engine and frame, seen through the gaps
 r=U(r,ext(P5(p.xy,vec2[5](vec2(-12,34),vec2(28,30),vec2(40,62),vec2(26,78),vec2(-8,66)))-1.,p.z,7.4,1.6),PLA); r=U(r,disc(p-vec3(-2,42,0),9.6,11.,1.4),ALU); r=U(r,disc(p-vec3(-2,42,10.4),6.6,1.2,.6),DARK); r=U(r,tube(q,vec3(45,88,6.4),vec3(-13,56,8.4),4.2),DARK); r=U(r,cap(q,vec3(-13,56,8.4),vec3(-9,38,7.4),3.4),DARK); r=U(r,tube(q,vec3(-12,66,6.),vec3(-62,95,4.6),1.7),DARK);
 // the big side panel sweeps from the nose down under the engine
 { float o=P10(p.xy,vec2[10](vec2(66,94),vec2(55,72),vec2(49,46),vec2(38,27),vec2(-6,23.6),vec2(-14,29),vec2(8,38),vec2(20,56),vec2(24,76),vec2(40,95)))-1.2; float z=9.6+2.2*smoothstep(20.,56.,p.y)-2.4*smoothstep(6.,0.,-o)-1.6*smoothstep(44.,66.,p.x); float d=ext(o,p.z,z,1.2); r=U(r,d*.8,PAINT); }
 // nose with two slanted lamps and a dark low screen
 { float o=P8(p.xy,vec2[8](vec2(91,90),vec2(87,97),vec2(70,109),vec2(52,113),vec2(47,98),vec2(52,84),vec2(66,80),vec2(82,83)))-1.4; float z=mix(12.4,3.,smoothstep(56.,95.,p.x))+.8*smoothstep(108.,90.,p.y); float d=ext(o,p.z,z,2.6); d=smax(d,-ext(P4(p.xy,vec2[4](vec2(40,76),vec2(40,118),vec2(58,114),vec2(62,76)))-1.,p.z,9.6,1.),1.); r=U(r,d*.8,PAINT); vec3 k=q-vec3(80.6,92.6,6.6); k.xy=rot(-.42)*k.xy; k.xz=rot(-.62)*k.xz; r=U(r,ell(k,vec3(9.4,3.5,3.)),LAMP); r=U(r,ext(P4(p.xy,vec2[4](vec2(88,88),vec2(84,90),vec2(72,85),vec2(78,83.6)))-.6,p.z,5.6,1.),INSIDE); }
 { vec2 k=p.xy-vec2(75,105.5); float u=dot(k,vec2(-.671,.742)),v=dot(k,vec2(.742,.671))+.05*p.z*p.z; float w=11.5-.17*u; float d=max(max(abs(v+.004*u*u)-.55,abs(u-13.)-15.),abs(p.z)-w)-.3; r=U(r,d*.7,INSIDE); }
 // tank, seat and tail
 { float o=P8(p.xy,vec2[8](vec2(-12,86),vec2(-4,96),vec2(10,103.6),vec2(30,105),vec2(44,99),vec2(44,88),vec2(20,80),vec2(-10,80)))-1.4; float z=mix(6.4,10.8,smoothstep(-12.,18.,p.x))-1.6*smoothstep(94.,105.,p.y); r=U(r,ext(o,p.z,z,3.4)*.85,PAINT); r=U(r,disc((p-vec3(24,106,0)).xzy,4.2,.8,.4),CHR); }
 r=U(r,ext(P7(p.xy,vec2[7](vec2(-50,97),vec2(-42,92),vec2(-24,88),vec2(-10,89),vec2(-8,83),vec2(-28,81),vec2(-50,88)))-1.3,p.z,7.4,2.4),SEAT);
 { float o=P8(p.xy,vec2[8](vec2(-99,115),vec2(-74,112),vec2(-54,105),vec2(-46,97),vec2(-34,87),vec2(-30,78),vec2(-46,80),vec2(-76,101)))-1.; float z=mix(2.6,8.8,smoothstep(-98.,-52.,p.x)); float d=ext(o,p.z,z,1.6); d=max(d,-(ext(P4(p.xy,vec2[4](vec2(-60,93),vec2(-80,104),vec2(-76,105.4),vec2(-56,97)))-.6,abs(p.z)-9.,2.4,.3))); r=U(r,d*.85,PAINT); r=U(r,bx(vec3(rot(-.5)*(p.xy-vec2(-95.6,110.6)),p.z),vec3(3.8,1.1,3.),.6),TAIL); }
 r=U(r,cap(p,vec3(-27,48,0),vec3(-17,76,0),1.7),CHR); r=U(r,sp(p,vec3(-26.4,50,0),vec3(-18.6,71,0),4.4,1.2,6.),SPRING); r=U(r,bx(q-vec3(-3,27,14),vec3(4.4,1.1,3.8),.6),ALU); r=U(r,cap(q,vec3(-9,36,8),vec3(-3,27,12),1.5),ALU);
 #endif
//== thunder
 // cruiser: V-twin with fins, teardrop tank, long mudguards, wide seat, lots of chrome
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 r=U(r,tube(q,vec3(-64,31,10.2),vec3(-6,40,9.6),2.6),DARK); r=U(r,tube(q,vec3(-34,36,9.8),vec3(-12,50,8.),1.8),DARK); r=U(r,bx(q-A-vec3(-1,0,10.4),vec3(5.,3.4,1.6),1.2),CHR); r=U(r,disc(p-A,2.4,13.,.7),CHR); { float g=min(seg(p.xy,A.xy+vec2(0,7.),vec2(-2,46.)),seg(p.xy,A.xy-vec2(0,7.),vec2(-2,34.))); r=U(r,max(g-1.,abs(p.z+7.4)-1.),RUB); }
 r=U(r,fend(p,A.xy,37.4,.25,3.0,10.4),PAINT); r=U(r,bx(vec3(rot(.12)*(p.xy-vec2(-98,40)),p.z),vec3(1.6,2.4,4.4),1.),TAIL); r=U(r,cap(q,vec3(-62,33,11.2),vec3(-66,66,10.4),1.2),CHR);
 r=U(r,tube(q,F+vec3(-.6,-3,9.6),vec3(62.4,60,9.6),4.6),ALU); r=U(r,tube(q,vec3(63.4,57,9.6),vec3(59.6,68,9.6),3.),CHR); r=U(r,disc(p-F,3.,13.6,.9),CHR); r=U(r,fend(p,F.xy,37.8,.3,2.85,8.8),PAINT); r=U(r,cap(q,vec3(66,52,9.),vec3(62,67,6.),1.3),CHR); r=U(r,bx(q-F-vec3(-8.6,5,6.),vec3(3.,4.8,2.),1.),CHR);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,9.6),vec3(46.2,106.6,9.6),3.2),CHR); r=U(r,tube(q,vec3(58.4,72,9.6),vec3(48.6,99.6,9.6),4.6),DARK); for(int i=0;i<2;i++){ vec2 c=i==0?vec2(56,79.6):vec2(48.4,101.2); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(4.8,2.,13.4),1.2),CHR); } r=U(r,tube(p,vec3(50,80,0),vec3(43,100,0),3.4),DARK);
/*steer*/ { vec3 k=p-vec3(66,94,0); k.xy=rot(.08)*k.xy; float d=max(ell(k,vec3(12,9.6,9.6)),k.x-6.); r=U(r,d*.9,CHR); r=U(r,max(ell(k-vec3(4.6,0,0),vec3(4.4,8.6,8.6)),4.6-k.x)*.9,LAMP); r=U(r,tor((k-vec3(5.4,0,0)).zyx,8.8,.9),CHR); r=U(r,cap(p,vec3(54,92,0),vec3(62,93,0),2.4),DARK); r=U(r,cap(q,vec3(56,86,8),vec3(60,86,17),1.1),CHR); r=U(r,ell(q-vec3(60,86,19),vec3(3.6,3.,3.)),AMBER); }
/*steer*/ r=U(r,cap(q,vec3(46,102,5),vec3(46,114,6),2.),CHR); r=U(r,cap(q,vec3(46,114,6),vec3(44,123.4,17),1.7),CHR); r=U(r,cap(q,vec3(44,123.4,17),vec3(33,121.5,25),1.7),CHR); r=U(r,cap(q,vec3(37,122.2,20.),vec3(30,121.2,30),2.9)+.15*sin(p.z*4.),RUB); r=U(r,disc((p-vec3(48,105.6,0)).xzy,5.4,1.8,.8),CHR); r=U(r,cap(q,vec3(45,121,17),vec3(38,118,27),.9),CHR); r=U(r,cap(q,vec3(44,123,17),vec3(47,132,22),.7),CHR); r=U(r,ell(q-vec3(47,134,24),vec3(1.6,4.,5.4)),CHR);
 // frame
 { float d=min(tube(q,vec3(47,92,3.4),vec3(39,32,7.),2.),cap(q,vec3(39,32,7.),vec3(-12,27.4,7.6),2.)); d=min(d,cap(q,vec3(-12,27.4,7.6),vec3(-17,80,7.6),2.)); d=min(d,tube(q,vec3(-15,78,7.4),vec3(-52,72,10.8),1.8)); r=U(r,d,DARK); }
 // engine: two cylinders in a V on a round crankcase
 { r=U(r,smin(disc(p-vec3(12,40,0),12.6,8.6,2.),disc(p-vec3(-8,41,0),9.4,8.2,2.),5.),ALU); r=U(r,fins(p,vec3(8,48,0),vec3(-1,72,0),7.4,7.),DARK); r=U(r,fins(p,vec3(18,48,0),vec3(29,71,0),7.4,7.),DARK); r=U(r,bx(vec3(rot(.36)*(p.xy-vec2(-2.6,76)),p.z),vec3(8.8,3.6,8.8),2.6),CHR); r=U(r,bx(vec3(rot(-.44)*(p.xy-vec2(31,75)),p.z),vec3(8.8,3.6,8.8),2.6),CHR);
 r=U(r,disc(p-vec3(12,40,9.4),9.8,2.4,1.2),CHR); r=U(r,disc(p-vec3(-8,41,8.8),7.4,2.2,1.),CHR); for(int i=0;i<6;i++){ float g=float(i)*PI/3.; r=U(r,length(q-vec3(12.+cos(g)*7.6,40.+sin(g)*7.6,11.8))-.9,ALU); } r=U(r,disc(p-vec3(13,63,9.),7.6,4.4,1.6),CHR); r=U(r,disc(p-vec3(13,63,13.4),4.6,.8,.4),PAINT); r=U(r,cap(q,vec3(4,48,8.6),vec3(-5,72,8.6),.9),CHR); r=U(r,cap(q,vec3(21,48,8.6),vec3(32,70,8.6),.9),CHR); }
 r=U(r,cap(p,vec3(34,68,7),vec3(39,58,11),2.7),CHR); r=U(r,cap(p,vec3(39,58,11),vec3(30,36,12.4),2.7),CHR); r=U(r,cap(p,vec3(30,36,12.4),vec3(23,28,13.6),2.8),CHR);
 r=U(r,disc(p-vec3(-19,62,0),9.,8.6,2.4),PLA); r=U(r,disc(p-vec3(-19,62,8.6),5.4,.9,.5),CHR);
 // tank, seat, chrome shocks on both sides
 { vec3 k=p-vec3(18,92,0); float t=clamp((k.x+32.)/58.,0.,1.); float w=mix(4.6,12.8,smoothstep(0.,.72,t)); float d=ell(k,vec3(30,11.6,w+1.2)); d=smin(d,ell(k-vec3(8,.6,0),vec3(20,12,13.4)),4.); d=smax(d,-(k.y+8.),2.); r=U(r,d*.75,PAINT); r=U(r,bx(k-vec3(4,11.6,0),vec3(12,1.6,3.4),1.2),CHR); r=U(r,disc((k-vec3(8,13.4,0)).xzy,3.4,.7,.4),CHR); }
 { float o=P9(p.xy,vec2[9](vec2(-8,90),vec2(-20,87),vec2(-34,87.6),vec2(-44,95),vec2(-62,94),vec2(-72,88),vec2(-68,80),vec2(-40,76),vec2(-10,81)))-1.6; float z=mix(6.4,10.4,smoothstep(-6.,-28.,p.x))-2.*smoothstep(-48.,-72.,p.x); r=U(r,ext(o,p.z,z,3.4)+.16*sin(p.x*.9)*smoothstep(88.,92.,p.y+.0),SEAT); }
 r=U(r,cap(q,vec3(-52,44,12.4),vec3(-42,78,11.6),1.6),CHR); r=U(r,sp(q,vec3(-51,48,12.2),vec3(-43.6,72,11.8),3.4,1.,7.),SPRING); r=U(r,cap(q,vec3(-45.4,66,11.8),vec3(-42,78,11.6),3.8),CHR);
 r=U(r,bx(q-vec3(-1,26.6,14.6),vec3(9.,1.2,4.4),.8),CHR); r=U(r,bx(q-vec3(-1,28.,14.6),vec3(8.,.6,3.6),.4),RUB);
 #endif
//== rascal
 // petrol dirt bike: tall and thin, one finned cylinder, shrouds over the radiators, long flat seat
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 float sw=ext(P7(p.xy,vec2[7](vec2(-68,34),vec2(-40,41),vec2(-8,48),vec2(-1,41),vec2(-8,35),vec2(-40,31),vec2(-68,28)))-1.,abs(p.z)-6.8,2.,1.); r=U(r,sw,ALU); r=U(r,disc(p-A,2.4,10.4,.6),CHR); { float g=min(seg(p.xy,A.xy+vec2(0,8.),vec2(-2,42.)),seg(p.xy,A.xy-vec2(0,8.),vec2(-2,32.4))); r=U(r,max(g-.8,abs(p.z+5.8)-.8),CHAIN); }
 float lg=ext(P7(p.xy,vec2[7](vec2(66,30),vec2(67,40),vec2(58,62),vec2(61,68),vec2(69,64),vec2(77,42),vec2(77,30)))-1.,abs(p.z)-8.6,2.7,1.4); r=U(r,lg,PAINT); r=U(r,bx(q-F-vec3(-8.,5,5.6),vec3(3.,4.6,2.),1.),DARK); r=U(r,disc(p-F,2.4,12.2,.6),CHR);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,8.6),vec3(44.6,111,8.6),3.5),GOLD); r=U(r,bx(vec3(rot(.34)*(p.xy-vec2(55.4,81.4)),p.z),vec3(4.6,2.6,12.2),1.),DARK); r=U(r,bx(vec3(rot(.34)*(p.xy-vec2(46.6,105.6)),p.z),vec3(4.6,1.8,12.2),.9),DARK); r=U(r,tube(p,vec3(49,82,0),vec3(41,103,0),3.2),DARK);
 { float d=min(tube(q,vec3(46,88,3.),vec3(38,34,4.6),2.2),cap(q,vec3(38,34,4.6),vec3(-8,27,6.6),2.)); d=min(d,cap(q,vec3(-8,27,6.6),vec3(-13,76,6.),2.4)); d=min(d,tube(q,vec3(46,92,3.),vec3(-14,76,6.),2.4)); d=min(d,tube(q,vec3(-12,62,5.6),vec3(-60,91,4.4),1.6)); d=min(d,tube(q,vec3(-14,77,5.4),vec3(-62,93,4.4),1.6)); r=U(r,d,DARK); }
 r=U(r,smin(disc(p-vec3(4,42,0),11.6,8.,1.8),bx(p-vec3(-8,46,0),vec3(7,8,7.4),2.),4.),ALU); r=U(r,disc(p-vec3(4,42,8.4),8.2,1.8,.9),CHR); r=U(r,disc(p-vec3(4,42,-8.6),6.4,1.8,.9),DARK); r=U(r,fins(p,vec3(12,50,0),vec3(20,70,0),7.,6.),ALU); r=U(r,bx(vec3(rot(-.36)*(p.xy-vec2(21,74)),p.z),vec3(8.4,4.,7.6),1.8),DARK); r=U(r,cap(p,vec3(20,79,0),vec3(18,72,0),2.),CHR);
 { float d=cap(p,vec3(27,72,3),vec3(37,64,8.),2.6); d=min(d,cap(p,vec3(37,64,8.),vec3(35,50,11.4),2.6)); d=min(d,cap(p,vec3(35,50,11.4),vec3(20,46,12.),2.6)); d=min(d,cap(p,vec3(20,46,12.),vec3(-6,45,10.),2.5)); r=U(r,d,CHR); }
 r=U(r,ext(P5(p.xy,vec2[5](vec2(-10,24),vec2(34,22.6),vec2(44,36),vec2(38,33),vec2(-8,28)))-.6,p.z,8.,1.),PLA);
 { vec3 k=q-vec3(40,72,8.6); k.xy=rot(.12)*k.xy; r=U(r,bx(k,vec3(3.,13.,3.8),.8)+.3*sin(p.y*3.),DARK); }
 // shrouds: wide at the front
 { float o=P9(p.xy,vec2[9](vec2(53,88),vec2(50,66),vec2(36,52),vec2(28,58),vec2(22,74),vec2(2,82),vec2(-14,85),vec2(6,93),vec2(38,99)))-1.; float z=8.4+4.6*smoothstep(-6.,46.,p.x)-1.4*smoothstep(4.,0.,-o); float d=ext(o,p.z,z,.9); d=max(d,-ext(o+3.,p.z,6.,.5)); r=U(r,d*.8,PAINT); }
 r=U(r,ext(P7(p.xy,vec2[7](vec2(-6,88),vec2(6,95),vec2(34,100),vec2(42,96),vec2(36,90),vec2(0,80),vec2(-8,80)))-1.,p.z,6.4,2.),PAINT);
 r=U(r,ext(P8(p.xy,vec2[8](vec2(-68,101),vec2(-44,94),vec2(-20,88.4),vec2(8,95.4),vec2(30,102),vec2(32,98),vec2(4,86),vec2(-64,93)))-1.2,p.z,5.6-.9*smoothstep(0.,30.,p.x),2.),SEAT);
 { float o=P6(p.xy,vec2[6](vec2(-64,95),vec2(-46,90),vec2(-14,84),vec2(-14,64),vec2(-28,62),vec2(-52,80)))-1.; float d=ext(o,p.z,8.4,1.); d=max(d,-ext(o+2.4,p.z,6.6,.4)); r=U(r,d*.85,PAINT2); }
 { float o=P6(p.xy,vec2[6](vec2(-103,113),vec2(-78,105),vec2(-60,97),vec2(-50,88),vec2(-62,89),vec2(-84,102)))-.9; r=U(r,ext(o,p.z,3.4+4.8*smoothstep(-100.,-62.,p.x),1.)*.9,PAINT); r=U(r,bx(vec3(rot(-.36)*(p.xy-vec2(-94,105.8)),p.z),vec3(3.,.9,2.4),.5),TAIL); }
 r=U(r,cap(p,vec3(-27,46,0),vec3(-17,76,0),1.7),CHR); r=U(r,sp(p,vec3(-26.4,48,0),vec3(-18.6,71,0),4.4,1.2,6.),SPRING);
/*steer*/ { float t=clamp((p.x-42.)/72.,0.,1.); float y=88.+6.*sin(t*2.4)-t*t*22.; float w=mix(9.2,3.,t*t); float g=max(abs(p.y-y-.16*(w-abs(p.z)))*.85-mix(1.5,.7,t),max(42.-p.x,p.x-114.)); g=max(g,abs(p.z)-w)-.4; r=U(r,g*.7,PAINT); }
/*steer*/ r=U(r,ext(P6(p.xy,vec2[6](vec2(48,123),vec2(54,121),vec2(61,102),vec2(63,93),vec2(57,91),vec2(50,106)))-.8,p.z,8.4-1.8*smoothstep(104.,92.,p.y),1.4),PAINT2);
/*steer*/ r=U(r,cap(q,vec3(44,108,4),vec3(43,117,4),1.8),DARK); r=U(r,cap(q,vec3(43,118,0),vec3(40,121,10),1.7),ALU); r=U(r,cap(q,vec3(40,121,10),vec3(32,121.5,25),1.7),ALU); r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.7)+.15*sin(p.z*4.),RUB); r=U(r,cap(p,vec3(42.6,120.,-8),vec3(42.6,120.,8),3.2),PAINT); r=U(r,cap(q,vec3(43,120,14),vec3(39,117.4,25),.8),ALU); r=U(r,bx(q-vec3(40,121,13.4),vec3(2.4,2.2,1.6),.8),PLA);
 r=U(r,bx(q-vec3(-3,27,14),vec3(4.4,1.1,3.8),.6),ALU);
 #endif
//== flash
 // cafe racer: long tank with knee dents, stitched brown seat with a round tail, round lamp
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 r=U(r,tube(q,vec3(-64,31,9.4),vec3(-6,41,8.4),2.3),DARK); r=U(r,bx(q-A-vec3(-1,0,9.6),vec3(4.6,2.8,1.4),1.),ALU); r=U(r,disc(p-A,2.2,11.6,.6),CHR); { float g=min(seg(p.xy,A.xy+vec2(0,7.),vec2(-2,42.)),seg(p.xy,A.xy-vec2(0,7.),vec2(-2,32.4))); r=U(r,max(g-.8,abs(p.z+6.)-.8),CHAIN); } r=U(r,fend(p,A.xy,35.8,.9,2.5,6.6),PAINT);
 r=U(r,tube(q,F+vec3(-.6,-3,8.8),vec3(62.4,60,8.8),4.),ALU); r=U(r,cap(q,vec3(63.4,57,8.8),vec3(59.8,67,8.8),3.6),RUB); r=U(r,disc(p-F,2.6,12.6,.7),CHR); r=U(r,fend(p,F.xy,36.4,.75,2.4,6.4),PAINT); r=U(r,cap(q,vec3(67,48,8.),vec3(64,66,5.6),1.),CHR); r=U(r,bx(q-F-vec3(-8.6,5,5.8),vec3(2.8,4.4,1.8),1.),DARK);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,8.8),vec3(46.2,106.6,8.8),3.1),CHR); for(int i=0;i<7;i++){ float t=float(i)/6.; r=U(r,cap(q,mix(vec3(62.6,60,8.8),vec3(57.4,75,8.8),t)-vec3(.3,0,0),mix(vec3(62.6,60,8.8),vec3(57.4,75,8.8),t)+vec3(.3,0,0),4.2),RUB); } for(int i=0;i<2;i++){ vec2 c=i==0?vec2(56,79.6):vec2(48.4,101.2); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(4.4,1.8,12.4),1.),ALU); } r=U(r,tube(p,vec3(50,80,0),vec3(43,100,0),3.2),DARK);
/*steer*/ { vec3 k=p-vec3(65,92,0); float d=max(ell(k,vec3(12,8.6,8.6)),k.x-5.); r=U(r,d*.9,PAINT); r=U(r,max(ell(k-vec3(4.,0,0),vec3(4.,7.8,7.8)),4.-k.x)*.9,LAMP); r=U(r,tor((k-vec3(4.8,0,0)).zyx,8.,.8),CHR); r=U(r,cap(q,vec3(53,90,8.8),vec3(64,92,8.4),1.3),DARK); r=U(r,disc((q-vec3(50,107.4,4.8)).xzy,4.,2.4,.9),CHR); }
/*steer*/ r=U(r,cap(q,vec3(46,102,5),vec3(43,118,7),1.8),DARK); r=U(r,cap(q,vec3(43,118.6,0),vec3(41,121,10),1.6),DARK); r=U(r,cap(q,vec3(41,121,10),vec3(32,121.5,25),1.6),DARK); r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.6)+.2*sin(p.z*2.6),TAN); r=U(r,cap(q,vec3(43,120,14),vec3(39,117.4,25),.8),CHR); r=U(r,disc((q-vec3(30,118.,31.)).zxy.yzx,3.4,.8,.4),CHR);
 { float d=min(tube(q,vec3(47,91,3.4),vec3(40,34,6.4),1.9),cap(q,vec3(40,34,6.4),vec3(-10,28,7.),1.9)); d=min(d,cap(q,vec3(-10,28,7.),vec3(-15,82,7.),1.9)); d=min(d,tube(q,vec3(46,89,3.4),vec3(-68,86.4,5.4),1.6)); d=min(d,tube(q,vec3(-14,56,7.),vec3(-58,88,6.),1.6)); r=U(r,d,DARK); }
 // parallel twin
 r=U(r,smin(disc(p-vec3(16,40,0),10.6,9.6,2.),bx(p-vec3(-3,42,0),vec3(11,8.4,9.),3.),4.),ALU); r=U(r,disc(p-vec3(16,40,9.8),7.6,1.6,.8),CHR); r=U(r,disc(p-vec3(-6,42,9.2),6.,1.6,.8),CHR); r=U(r,fins(p,vec3(14,49,0),vec3(18,70,0),8.4,7.),ALU); r=U(r,bx(vec3(rot(-.18)*(p.xy-vec2(18.6,74)),p.z),vec3(9.,3.6,10.),2.2),CHR);
 for(int i=0;i<2;i++){ float z=i==0?5.:-5.; float d=cap(p,vec3(26,69,z),vec3(35,62,z*1.5),2.3); d=min(d,cap(p,vec3(35,62,z*1.5),vec3(33,38,z*2.),2.3)); d=min(d,cap(p,vec3(33,38,z*2.),vec3(24,29,z*2.6),2.3)); r=U(r,d,CHR); } r=U(r,cone(p,vec3(-3,63,5.4),vec3(-10,63.6,5.4),3.2,4.6),DARK); r=U(r,cone(p,vec3(-3,63,-5.4),vec3(-10,63.6,-5.4),3.2,4.6),DARK); r=U(r,cap(q,vec3(8,63,5.4),vec3(-3,63,5.4),2.8),ALU);
 { vec3 k=p-vec3(16,92,0); float o=P8(p.xy,vec2[8](vec2(-14,86),vec2(-10,95),vec2(6,100),vec2(30,103.4),vec2(44,99),vec2(45,90),vec2(38,84),vec2(-12,82)))-1.6; float z=mix(7.4,11.6,smoothstep(-14.,24.,p.x)); float d=ext(o,p.z,z,4.4); d=smax(d,-ell(q-vec3(-2,90,14.4),vec3(17,8.4,5.)),2.); r=U(r,d*.85,PAINT); r=U(r,disc((p-vec3(22,104.4,0)).xzy,3.8,.9,.4),CHR); float w=abs(P4(p.xy,vec2[4](vec2(22,89),vec2(24,98),vec2(38,97),vec2(40,89)))-1.)-.5; }
 { float o=P7(p.xy,vec2[7](vec2(-13,90),vec2(-24,88),vec2(-50,90),vec2(-58,97),vec2(-62,90),vec2(-52,84.4),vec2(-12,83)))-1.4; r=U(r,ext(o,p.z,7.8,2.6)-.35*abs(sin(p.x*.62)),TAN); }
 { float o=P6(p.xy,vec2[6](vec2(-56,99),vec2(-66,102),vec2(-80,96),vec2(-84,89),vec2(-76,85),vec2(-54,85)))-1.8; r=U(r,ext(o,p.z,8.2-2.4*smoothstep(-62.,-86.,p.x),4.)*.85,PAINT); r=U(r,disc((p-vec3(-86,91,0)).zyx,3.4,1.6,.8),TAIL); }
 r=U(r,cap(q,vec3(-54,44,11.),vec3(-44,84,8.8),1.4),CHR); r=U(r,sp(q,vec3(-53,48,10.8),vec3(-45.4,77,9.2),3.2,.9,8.),SPRING); r=U(r,ext(P4(p.xy,vec2[4](vec2(-14,74),vec2(-34,78),vec2(-18,54),vec2(-13,54)))-1.4,p.z,7.4,1.2),PAINT);
 r=U(r,bx(q-vec3(-3,27,14),vec3(4.4,1.2,3.8),.6),CHR); r=U(r,bx(q-vec3(-3,28.4,14),vec3(3.6,.5,3.),.3),RUB);
 #endif
//== pioneer
 // about 1915: hardly more than a bicycle with a big V engine. Slim tank between the tubes, leather saddle on springs, brass lamp
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 r=U(r,cap(q,vec3(-62,31,6.6),vec3(-6,33,5.6),1.5),PU); r=U(r,cap(q,vec3(-62,31,6.6),vec3(-24,76,4.6),1.3),PU); r=U(r,bx(q-A-vec3(0,0,6.8),vec3(3.4,3.,1.),.8),PU); r=U(r,disc(p-A,1.9,8.6,.5),CHR); { float g=min(seg(p.xy,A.xy+vec2(0,14.),vec2(-2,41.)),seg(p.xy,A.xy-vec2(0,14.),vec2(-2,31.))); r=U(r,max(g-1.1,abs(p.z+5.4)-1.),TAN); }
 r=U(r,fend(p,A.xy,34.6,.7,2.9,5.),PAINT); r=U(r,cap(q,vec3(-62,31,7.),vec3(-90,55,5.),.7),CHR);
 r=U(r,cap(q,F+vec3(-.6,0,6.4),vec3(61.8,63,6.4),1.6),PU); r=U(r,cap(q,F+vec3(-4,3,6.4),vec3(57,62,6.4),1.2),PU); r=U(r,bx(q-F-vec3(-1,1,6.4),vec3(4.4,3.,1.2),.9),PU); r=U(r,disc(p-F,1.9,8.8,.5),CHR); r=U(r,fend(p,F.xy,35.4,.75,2.7,4.6),PAINT);
 #else
/*steer*/ r=U(r,cap(q,vec3(63.6,57,6.4),vec3(48,101,5.6),1.7),PU); r=U(r,cap(q,vec3(58.4,57,6.4),vec3(53,75,6.),1.2),PU); r=U(r,sp(p,vec3(56,72,0),vec3(50,88,0),3.4,.9,5.),SPRING); for(int i=0;i<2;i++){ vec2 c=i==0?vec2(55,80.):vec2(48.4,101.); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(3.4,1.4,8.),1.),PU); } r=U(r,tube(p,vec3(51,79,0),vec3(44,101,0),2.8),PU);
/*steer*/ { vec3 k=p-vec3(66,97,0); float d=max(ell(k,vec3(9.4,8.2,8.2)),k.x-3.); r=U(r,d*.9,GOLD); r=U(r,tor((k-vec3(3.4,0,0)).zyx,7.8,1.),GOLD); r=U(r,max(ell(k-vec3(2.,0,0),vec3(3.6,7.2,7.2)),2.-k.x)*.9,LAMP); r=U(r,tube(p,vec3(64,103,0),vec3(64,109.4,0),3.),GOLD); r=U(r,cap(p,vec3(52,92,0),vec3(60,96,0),1.4),GOLD); }
/*steer*/ r=U(r,cap(q,vec3(46,100,0),vec3(45,113,0),1.7),CHR); r=U(r,cap(q,vec3(45,113,0),vec3(49,118.5,12),1.5),CHR); r=U(r,cap(q,vec3(49,118.5,12),vec3(43,121.4,24),1.5),CHR); r=U(r,cap(q,vec3(43,121.4,24),vec3(28,121.4,28.4),1.5),CHR); r=U(r,cap(q,vec3(37,121.4,26),vec3(27,121.4,28.8),2.6)+.2*sin(p.x*2.6),TAN); r=U(r,cap(q,vec3(46,119,17),vec3(37,117.6,27.4),.7),GOLD);
 // tubes
 { float d=cap(p,vec3(47,94,0),vec3(-21,85,0),1.8); d=min(d,cap(p,vec3(50,82,0),vec3(-18,72,0),1.8)); d=min(d,cap(p,vec3(50,82,0),vec3(38,33,0),1.9)); d=min(d,cap(p,vec3(38,33,0),vec3(26,25.4,0),1.9)); d=min(d,cap(p,vec3(26,25.4,0),vec3(-9,25.4,0),1.9)); d=min(d,cap(p,vec3(-9,25.4,0),vec3(-22,86,0),1.8)); d=min(d,cap(q,vec3(-22,80,0),vec3(-24,76,5),1.5)); r=U(r,d,PU); }
 // tank: a flat box with round edges and a second colour in the middle
 { float o=P6(p.xy,vec2[6](vec2(45,92.4),vec2(47,84),vec2(20,79),vec2(-17,74.4),vec2(-19,83.6),vec2(14,88.6)))-.8; float d=ext(o,p.z,6.6,2.6); r=U(r,d*.9,PAINT); float d2=ext(o+2.4,p.z,7.5,.6); r=U(r,d2*.9,PAINT2); r=U(r,tube(p,vec3(30,88,3),vec3(29,93.4,3),2.2),GOLD); r=U(r,tube(p,vec3(4,86,3),vec3(3.4,90,3),2.),GOLD); }
 // V engine on a round crankcase
 { r=U(r,disc(p-vec3(14,41,0),13.4,6.4,2.),ALU); r=U(r,disc(p-vec3(14,41,6.4),9.,1.2,.6),CHR); r=U(r,disc(p-vec3(-4,38,-1.),6.4,6.8,1.6),ALU); r=U(r,fins(p,vec3(9,51,0),vec3(-1,70,0),5.4,8.),DARK); r=U(r,fins(p,vec3(19,51,0),vec3(30,70,0),5.4,8.),DARK); r=U(r,cap(p,vec3(-1.4,70.4,0),vec3(-1.8,71.6,0),4.4),CHR); r=U(r,cap(p,vec3(30.2,70.4,0),vec3(30.6,71.6,0),4.4),CHR);
 r=U(r,cap(p,vec3(5,48,6.4),vec3(-6,70,6.4),.8),CHR); r=U(r,cap(p,vec3(23,48,6.4),vec3(35,69,6.4),.8),CHR); r=U(r,cap(p,vec3(-2,67,-3),vec3(30,67,-3),1.7),GOLD); r=U(r,tube(p,vec3(14,58,-5),vec3(14,68,-5),3.6),GOLD); r=U(r,disc(p-vec3(33,42,0),6.,4.4,1.4),DARK); r=U(r,cap(p,vec3(33,60,5),vec3(37,48,9),1.7),CHR); r=U(r,cap(p,vec3(37,48,9),vec3(28,28,12),1.7),CHR); }
 // saddle and tool roll
 { vec3 k=p-vec3(-21,89.4,0); float w=mix(3.,10.6,smoothstep(16.,-10.,k.x)); float d=smax(ell(k-vec3(-2,-1,0),vec3(18.,4.6,w+.4)),-(ell(k-vec3(-3,6.4,0),vec3(15.,4.6,9.))),2.); r=U(r,d*.7,TAN); r=U(r,sp(q,vec3(-31,76,5.6),vec3(-31,87,5.6),2.6,.7,5.),CHR); r=U(r,cap(p,vec3(-22,84,0),vec3(-31,75.4,0),1.4),CHR); r=U(r,cap(p,vec3(-31,75.4,-6),vec3(-31,75.4,6),1.2),CHR); }
 r=U(r,cap(p,vec3(-35,70,-7),vec3(-35,70,7),4.)+.3*smoothstep(1.,.3,abs(abs(p.z)-4.)),TAN);
 r=U(r,disc(p-vec3(-3,31,7.),7.6,.8,.3),CHR); r=U(r,cap(p,vec3(-3,31,8),vec3(-3,27,9),1.4),CHR); r=U(r,cap(q,vec3(-3,27,8),vec3(-3,27,17),1.4),CHR); r=U(r,bx(q-vec3(-3,27,14),vec3(4.4,1.4,3.6),.6),RUB);
 #endif
//== scooter
 // about 1955: a steel scooter. Leg shield with a curl, flat floor for the feet, round cheeks over the motor
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 r=U(r,ext(P4(p.xy,vec2[4](vec2(-66,27),vec2(-66,36),vec2(-24,44),vec2(-22,32)))-1.,p.z+9.4,2.4,1.4),ALU); r=U(r,disc(p-A+vec3(0,0,9.),8.4,4.,1.6),ALU); r=U(r,disc(p-A,2.,11.,.6),CHR);
 r=U(r,cap(q,F+vec3(-1,0,12.),vec3(61.6,62,11.6),2.4),PAINT); r=U(r,disc(p-F,5.,13.,1.),ALU); r=U(r,disc(p-F,2.,14.6,.6),CHR);
 { vec2 v=p.xy-F.xy; float l=length(v),u=atan(v.y,v.x); if(u<-1.6) u+=2.*PI; float g=max(length(max(vec2(l-35.6,abs(p.z)-7.6),0.))-2.6,-(max(l-35.4,abs(p.z)-8.6))); g=max(g,max(.35-u,u-2.75)*l*.8); r=U(r,g*.75,PAINT); r=U(r,cap(p,vec3(82,68.4,0),vec3(98,58,0),1.2),CHR); }
 #else
/*steer*/ r=U(r,cap(p,vec3(62,60,0),vec3(46,108,0),4.),PAINT); r=U(r,cap(q,vec3(61.4,60,7.),vec3(59,68,0),3.),PAINT);
/*steer*/ { vec3 k=p-vec3(46,117,0); float d=ell(k,vec3(11,8.6,14.)); d=smin(d,cap(q,vec3(44,119,8),vec3(35,121.2,20),2.6),5.); r=U(r,d*.85,PAINT); vec3 h=p-vec3(56,117.6,0); r=U(r,max(ell(h,vec3(5.,7.4,7.4)),-h.x-1.)*.9,LAMP); r=U(r,tor((h-vec3(.4,0,0)).zyx,7.4,1.1),CHR); r=U(r,disc((p-vec3(40,125.,0)).xzy,4.,1.,.4),CHR); }
/*steer*/ r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.8)+.2*sin(p.z*3.),GRIP); r=U(r,cap(q,vec3(42,120,14),vec3(38,117.6,26),.8),CHR); r=U(r,cap(q,vec3(42,123,15),vec3(45,133,23),.7),CHR); r=U(r,ell(q-vec3(45,134.4,25),vec3(1.6,4.6,5.2)),CHR);
 // leg shield, floor, tunnel
 { float y=p.y; float X=44.-.34*(y-60.)+smoothstep(52.,28.,y)*-7.; float w=mix(17.,21.5,smoothstep(30.,64.,y))*sqrt(max(.05,1.-pow(clamp((y-78.)/30.,0.,1.),3.))); float d=max(max(abs(p.x-X-.011*p.z*p.z*-1.)*.9-1.7,abs(p.z)-w),max(26.-y,y-107.))-.8; r=U(r,d*.7,PAINT); float e=max(max(abs(p.x-X+.011*p.z*p.z)*.9-2.6,abs(abs(p.z)-w)-1.4),max(30.-y,y-106.))-.8; r=U(r,e*.7,CHR); }
 r=U(r,ext(P5(p.xy,vec2[5](vec2(44,26),vec2(38,21.4),vec2(-28,21.4),vec2(-28,25.4),vec2(38,25.4)))-.8,p.z,18.6,1.6),PAINT); for(int i=0;i<4;i++) r=U(r,bx(q-vec3(8,26.6,4.6+float(i)*3.8),vec3(27.,.7,1.),.4),RUB); r=U(r,bx(p-vec3(43,72,8.),vec3(3.,9.,8.),2.6),PAINT);
 { vec3 k=p-vec3(34,79,-1); r=U(r,cap(p,vec3(37,84,0),vec3(32,80,0),1.1),CHR); }
 // body round the seat: rises from the floor, runs back over the wheel
 { float o=P9(p.xy,vec2[9](vec2(-16,26),vec2(-12,52),vec2(-14,78),vec2(-40,81),vec2(-74,76),vec2(-98,58),vec2(-104,40),vec2(-97,38),vec2(-32,30)))-2.; float w=13.6-4.*smoothstep(-60.,-104.,p.x)-2.*smoothstep(-24.,-10.,p.x); float d=ext(o,p.z,w,4.); d=max(d,-max(length(p.xy-A.xy)-35.2,abs(p.z)-9.4)); r=U(r,d*.8,PAINT);
  // the cheeks
  vec3 k=q-vec3(-56,51,13.); k.xy=rot(-.10)*k.xy; float c=ell(k,vec3(33.,18.6,10.6)); c=smax(c,-(p.y-37.-.1*(p.x+56.)),3.); c=max(c,-max(length(p.xy-A.xy)-35.2,q.z-9.4)); r=U(r,c*.8,PAINT); for(int i=0;i<5;i++){ vec3 e=k-vec3(-6.+float(i)*5.,0.,10.2-.009*pow(float(i)*5.-6.,2.)); e.xy=rot(-.3)*e.xy; r=U(r,bx(e,vec3(1.,6.,1.9),.6),INSIDE); } float tr=max(abs(c)-.7,abs(k.y+.5*k.x*.0+11.5)-.9); r=U(r,tr*.7,CHR); }
 // two-part seat
 { float o=P8(p.xy,vec2[8](vec2(-4,86),vec2(-16,88),vec2(-36,88.4),vec2(-42,91),vec2(-68,91.4),vec2(-74,86),vec2(-70,81),vec2(-6,81)))-1.4; float w=mix(6.,11.6,smoothstep(-4.,-24.,p.x)); float d=ext(o,p.z,w,3.2); d+=.5*smoothstep(.9,.2,abs(p.x+39.)); r=U(r,d*.85,SEAT); r=U(r,ext(P4(p.xy,vec2[4](vec2(-8,82),vec2(-70,82),vec2(-70,80),vec2(-8,79)))-.4,p.z,w+.3,1.),CHR); }
 r=U(r,cap(p,vec3(-20,24,-12),vec3(-44,22,-14),2.),CHR); r=U(r,cap(p,vec3(-48,22,-14),vec3(-84,25,-14),4.),CHR); r=U(r,cap(p,vec3(-86,25,-14),vec3(-94,26,-14),1.8),CHR);
 r=U(r,ell(p-vec3(-101,55,0),vec3(4.,4.6,5.4)),TAIL); r=U(r,ell(p-vec3(-99.6,55,0),vec3(4.,5.8,6.8)),CHR); { float d=cap(q,vec3(-72,80,10),vec3(-96,84,9),1.2); d=min(d,cap(p,vec3(-96,84,-9),vec3(-96,84,9),1.2)); d=min(d,cap(q,vec3(-94,84,6),vec3(-92,64,5),1.1)); r=U(r,d,CHR); }
 r=U(r,bx(q-vec3(-3,27,14),vec3(5.,.8,4.),.5),RUB);
 #endif
//== atlas
 // today: a travel bike for every road and no road. Beak, tall screen, guards round the engine, metal cases
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 r=U(r,ext(P7(p.xy,vec2[7](vec2(-68,35),vec2(-40,43),vec2(-8,49),vec2(-1,41),vec2(-8,34),vec2(-40,30),vec2(-68,27)))-1.,abs(p.z)-6.8,2.2,1.),DARK); r=U(r,disc(p-A,2.4,10.6,.6),CHR); { float g=min(seg(p.xy,A.xy+vec2(0,7.),vec2(-2,42.)),seg(p.xy,A.xy-vec2(0,7.),vec2(-2,32.4))); r=U(r,max(g-.8,abs(p.z+5.8)-.8),CHAIN); } r=U(r,fend(p,A.xy,36.,.8,2.2,6.4),PLA);
 r=U(r,tube(q,F+vec3(-.6,-2,8.8),vec3(61.8,62,8.8),3.9),GOLD); r=U(r,bx(q-F-vec3(0,0,8.8),vec3(4.,5.,2.8),1.6),DARK); r=U(r,disc(p-F,2.4,12.4,.7),CHR); r=U(r,bx(q-F-vec3(-8.6,4,5.8),vec3(3.,5.4,2.),1.),DARK); r=U(r,fend(p,F.xy,36.6,1.0,2.6,6.4),PLA);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,8.8),vec3(45.4,109,8.8),3.4),GOLD); for(int i=0;i<2;i++){ vec2 c=i==0?vec2(56,79.6):vec2(47.4,104.); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(4.8,2.2,12.6),1.),DARK); } r=U(r,tube(p,vec3(50,80,0),vec3(42,103,0),3.4),DARK);
/*steer*/ r=U(r,cap(q,vec3(44,105,5),vec3(43,117,6),2.),DARK); r=U(r,cap(q,vec3(43,118,0),vec3(41,121.6,11),1.8),ALU); r=U(r,cap(q,vec3(41,121.6,11),vec3(32,121.5,25),1.8),ALU); r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.8)+.15*sin(p.z*4.),RUB); r=U(r,cap(q,vec3(43,120,14),vec3(39,117.4,25),.8),ALU); { vec3 k=q-vec3(46,120.6,23.); r=U(r,bx(k+vec3(.02*k.z*k.z,0,0),vec3(1.1,5.4,8.6),1.),PLA); } r=U(r,cap(q,vec3(42,122,14),vec3(44,134,21),.8),PLA); r=U(r,bx(q-vec3(44,135,24.4),vec3(1.4,4.,6.),1.2),PLA);
 // engine and frame
 { float d=min(cap(q,vec3(46,90,3.4),vec3(38,36,6.4),2.1),cap(q,vec3(38,36,6.4),vec3(-10,28,7.),2.1)); d=min(d,cap(q,vec3(-10,28,7.),vec3(-15,80,6.6),2.4)); d=min(d,tube(q,vec3(46,90,3.4),vec3(-14,70,7.4),2.4)); d=min(d,tube(q,vec3(-12,64,6.6),vec3(-78,92,6.),1.8)); d=min(d,tube(q,vec3(-14,82,6.6),vec3(-80,94,6.),1.8)); r=U(r,d,PU); }
 r=U(r,smin(disc(p-vec3(10,41,0),12.4,9.6,2.),bx(p-vec3(-6,44,0),vec3(9,9,8.6),2.),4.),ALU); r=U(r,disc(p-vec3(10,41,9.6),8.6,1.8,.9),DARK); r=U(r,disc(p-vec3(10,41,-9.6),8.,1.8,.9),DARK); r=U(r,fins(p,vec3(15,50,0),vec3(22,70,0),8.,6.),DARK); r=U(r,bx(vec3(rot(-.32)*(p.xy-vec2(23,74)),p.z),vec3(9.,4.,8.6),1.8),ALU);
 { float d=ext(P6(p.xy,vec2[6](vec2(-8,23),vec2(30,21.4),vec2(46,38),vec2(43,42),vec2(30,28),vec2(-8,27)))-.6,p.z,10.,1.2); r=U(r,d,ALU); }
 { float d=cap(q,vec3(44,74,9),vec3(45,60,19),1.7); d=min(d,cap(q,vec3(45,60,19),vec3(38,38,19),1.7)); d=min(d,cap(q,vec3(38,38,19),vec3(24,30,9),1.7)); d=min(d,cap(q,vec3(45,60,19),vec3(14,57,18),1.7)); d=min(d,cap(q,vec3(14,57,18),vec3(10,48,9),1.7)); r=U(r,d,PU); }
 // tank with side wings, beak, lamps, screen
 { float o=P9(p.xy,vec2[9](vec2(-13,86),vec2(-6,96),vec2(10,105),vec2(32,107.4),vec2(47,102),vec2(54,86),vec2(48,64),vec2(34,62),vec2(14,79)))-1.4; float w=mix(6.6,13.6,smoothstep(-12.,30.,p.x))-2.*smoothstep(96.,107.,p.y); float d=ext(o,p.z,w,3.); d+=.6*smoothstep(1.,.2,seg(p.xy,vec2(12,88),vec2(52,84))); r=U(r,d*.85,PAINT); r=U(r,ext(P4(p.xy,vec2[4](vec2(16,84),vec2(46,81),vec2(44,68),vec2(35,66))),p.z,14.,.8),PAINT2); r=U(r,disc((p-vec3(18,108.4,0)).xzy,4.4,1.,.5),DARK); }
 { float t=clamp((p.x-52.)/52.,0.,1.); float y=90.-6.*t-10.*t*t; float w=mix(10.4,2.2,t*t*.5+t*.5); float g=max(max(abs(p.y-y-.2*(w-abs(p.z)))*.85-mix(2.8,.9,t),max(50.-p.x,p.x-104.)),abs(p.z)-w)-.4; r=U(r,g*.7,PAINT); }
 { float o=P6(p.xy,vec2[6](vec2(74,92),vec2(72,103),vec2(60,112),vec2(48,110),vec2(48,92),vec2(60,88)))-1.; float d=ext(o,p.z,11.-3.*smoothstep(62.,76.,p.x),2.4); r=U(r,d*.85,PAINT); r=U(r,ell(q-vec3(73.4,98.6,4.8),vec3(3.6,3.8,3.8)),LAMP); }
 { float x=66.-.62*(p.y-108.)-.034*p.z*p.z; float d=max(max(abs(p.x-x)*.85-.5,abs(p.z)-11.4+.05*max(0.,p.y-122.)*max(0.,p.y-122.)*.3),max(107.-p.y,p.y-137.))-.3; r=U(r,d*.7,INSIDE); }
 r=U(r,ext(P8(p.xy,vec2[8](vec2(-78,100),vec2(-44,97.4),vec2(-38,91),vec2(-14,88.6),vec2(-4,93),vec2(-6,85),vec2(-36,83),vec2(-76,93)))-1.4,p.z,8.6-3.*smoothstep(-22.,-4.,p.x),2.6),SEAT); r=U(r,ext(P5(p.xy,vec2[5](vec2(-94,101),vec2(-76,95),vec2(-44,85),vec2(-18,80),vec2(-24,90)))-1.2,p.z,8.,1.6),PAINT); r=U(r,bx(p-vec3(-95.6,99,0),vec3(1.4,1.6,5.),.6),TAIL);
 // cases and rack
 { vec3 k=q-vec3(-73,76,24.6); float d=bx(k,vec3(20.,15.,8.6),2.4); d+=.5*smoothstep(.9,.2,abs(k.y-7.)); r=U(r,d,CHR); for(int i=0;i<2;i++) r=U(r,bx(k-vec3(-11.+float(i)*22.,7.,8.8),vec3(1.8,3.4,.9),.5),DARK); r=U(r,cap(q,vec3(-60,84,6),vec3(-60,84,17),1.4),DARK); r=U(r,cap(q,vec3(-84,84,6),vec3(-84,84,17),1.4),DARK); float g=max(length(max(vec2(abs(p.x+84.)-9.,q.z-7.),0.))-1.6,abs(p.y-105.4)-1.2); g=max(g,-max(abs(p.x+84.)-8.,abs(q.z-3.4)-2.2)); r=U(r,g,DARK); r=U(r,cap(q,vec3(-90,98,6),vec3(-90,105,6),1.2),DARK); r=U(r,cap(q,vec3(-78,96,6),vec3(-78,105,6),1.2),DARK); }
 r=U(r,cap(p,vec3(-27,48,0),vec3(-17,76,0),1.7),CHR); r=U(r,sp(p,vec3(-26.4,50,0),vec3(-18.6,71,0),4.4,1.2,6.),SPRING); r=U(r,bx(q-vec3(-3,27,14),vec3(4.8,1.2,4.),.6)+.3*step(.5,fract(p.x*.4)),ALU);
 #endif
//== sunny
 // a beach cruiser from the 1950s with a hidden electric motor: curved tubes, tank with the battery, wide saddle, basket
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 r=U(r,cap(q,vec3(-62,31,7.4),vec3(-6,33,6.),1.7),PU); r=U(r,cap(q,vec3(-62,31,7.4),vec3(-24,72,5.4),1.4),PU); r=U(r,bx(q-A-vec3(0,0,7.4),vec3(3.4,3.,1.),.8),PU); r=U(r,disc(p-A,2.,9.,.6),CHR); { float g=min(seg(p.xy,A.xy+vec2(0,5.),vec2(-3,40.)),seg(p.xy,A.xy-vec2(0,5.),vec2(-3,25.))); r=U(r,max(g-.7,abs(p.z-6.6)-.7),CHAIN); } r=U(r,ext(P4(p.xy,vec2[4](vec2(-50,38),vec2(-4,45),vec2(8,38),vec2(-48,33)))-1.,p.z-9.2,.8,.5),PAINT);
 r=U(r,fend(p,A.xy,35.6,.5,3.0,7.2),PAINT); r=U(r,cap(q,vec3(-62,31,8.),vec3(-88,57,7.),.7),CHR); { float d=cap(q,vec3(-62,32,8.6),vec3(-64,76,7.4),1.1); d=min(d,cap(q,vec3(-30,77,6.),vec3(-90,76,7.4),1.2)); for(int i=0;i<4;i++) d=min(d,cap(p,vec3(-44.-float(i)*14.,76.6,-7.4),vec3(-44.-float(i)*14.,76.6,7.4),1.)); r=U(r,d,CHR); } r=U(r,ell(p-vec3(-97,49,0),vec3(3.,4.,4.)),TAIL);
 r=U(r,cap(q,F+vec3(-.6,0,7.4),vec3(62,63,7.),1.9),PU); r=U(r,disc(p-F,2.,9.4,.6),CHR); r=U(r,fend(p,F.xy,36.2,.55,2.8,7.),PAINT); r=U(r,cap(q,vec3(72,33,8.2),vec3(96,58,6.6),.7),CHR);
 #else
/*steer*/ r=U(r,cap(q,vec3(63.6,57,7.),vec3(56,79,6.4),2.),PU); r=U(r,bx(vec3(rot(.34)*(p.xy-vec2(55.6,80.)),p.z),vec3(3.6,1.8,8.4),1.2),CHR); r=U(r,tube(p,vec3(55,80,0),vec3(47,103,0),3.),PU);
/*steer*/ { vec3 k=p-vec3(64,86,0); k.xy=rot(.1)*k.xy; r=U(r,smax(ell(k,vec3(11,5.6,5.6)),k.x-6.,1.)*.9,CHR); r=U(r,max(ell(k-vec3(5.,0,0),vec3(3.,5.,5.)),5.-k.x)*.9,LAMP); }
/*steer*/ r=U(r,cap(p,vec3(47,100,0),vec3(45,113,0),1.7),CHR); r=U(r,cap(q,vec3(45,113,0),vec3(50,120.6,11),1.5),CHR); r=U(r,cap(q,vec3(50,120.6,11),vec3(44,122,23),1.5),CHR); r=U(r,cap(q,vec3(44,122,23),vec3(28,121.4,28.6),1.5),CHR); r=U(r,cap(q,vec3(37,121.7,25.6),vec3(27,121.3,28.8),2.7)+.2*sin(p.x*2.6),GRIP); r=U(r,ell(p-vec3(47,125,-15),vec3(3.6,3.,3.6)),CHR);
/*steer*/ { vec3 k=p-vec3(74,107,0); float w=1.+.012*k.y; float o=bx(vec3(k.x/w,k.y,k.z/w),vec3(13.,10.,17.),3.); float d=max(abs(o)-.9,k.y-9.); d+=.45*sin(k.y*2.)*sin((k.x+k.z)*1.1); r=U(r,d*.6,TAN); r=U(r,max(abs(o)-1.6,abs(k.y-9.)-1.2)*.7,TAN); r=U(r,cap(q,vec3(49,112,4),vec3(63,108,6),1.1),CHR); }
 // curved frame
 { float d=1e3; for(int i=0;i<6;i++){ float t=float(i)/6.,u=float(i+1)/6.; vec3 a=vec3(mix(49.,-22.,t),mix(94.,80.,t)+7.*sin(t*PI),0),b=vec3(mix(49.,-22.,u),mix(94.,80.,u)+7.*sin(u*PI),0); d=min(d,cap(p,a,b,2.)); a=vec3(mix(51.,-4.,t),mix(86.,34.,t)-9.*sin(t*PI),0); b=vec3(mix(51.,-4.,u),mix(86.,34.,u)-9.*sin(u*PI),0); d=min(d,cap(p,a,b,2.4)); } d=min(d,cap(p,vec3(-4,34,0),vec3(-24,84,0),2.)); d=min(d,cap(p,vec3(50,88,0),vec3(-18,68,0),1.7)); r=U(r,d,PU); }
 // tank between the tubes: the battery sits in it
 { float o=P6(p.xy,vec2[6](vec2(46,92),vec2(46,85),vec2(10,74),vec2(-16,69),vec2(-19,80),vec2(12,90)))-1.4; r=U(r,ext(o,p.z,6.4,3.)*.9,PAINT); r=U(r,ext(P5(p.xy,vec2[5](vec2(40,90),vec2(40,86),vec2(6,76.4),vec2(-12,73),vec2(6,81)))-.6,p.z,7.4,.6),PAINT2); }
 r=U(r,disc(p-vec3(-4,34,0),10.4,7.,2.4),PLA); r=U(r,disc(p-vec3(-4,34,7.6),7.,.9,.4),CHR);
 { vec3 k=p-vec3(-22,90,0); float w=mix(3.2,12.6,smoothstep(17.,-9.,k.x)); r=U(r,ell(k-vec3(-1,-1.4,0),vec3(18.,5.8,w+.4))*.75,TAN); r=U(r,sp(q,vec3(-31,77,6.6),vec3(-31,86,6.6),2.8,.8,4.),CHR); r=U(r,cap(p,vec3(-24,82,0),vec3(-32,76.4,0),1.5),CHR); r=U(r,cap(p,vec3(-31,76.4,-7),vec3(-31,76.4,7),1.2),CHR); }
 r=U(r,cap(q,vec3(-4,34,8),vec3(-3,27.4,9.6),1.5),CHR); r=U(r,bx(q-vec3(-3,27,14),vec3(5.,1.6,4.),.8),RUB);
 #endif
//== halo
 // tomorrow: one smooth shell, light lines, a back wheel without a middle
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 { vec2 v=p.xy-A.xy; float l=length(v),u=atan(v.y,v.x); float rg=max(abs(l-15.4)-1.7,abs(p.z)-4.6)-.5; r=U(r,rg*.9,CHR); float o=P6(p.xy,vec2[6](vec2(-2,50),vec2(-24,52),vec2(-46,42),vec2(-47,25),vec2(-24,29),vec2(-2,33)))-1.4; float d=max(ext(o,abs(p.z)-8.6,2.4,1.4),-1e3); r=U(r,d*.9,PAINT); r=U(r,max(max(ext(o,p.z,7.,1.),abs(p.z)-7.),-(length(v)-0.)+16.8-1e3*step(l,16.8)*0.)*.9+step(l,16.)*0.,l<31.6&&l>17.4?DARK:DARK); r=U(r,cap(q,vec3(-10,41,11.2),vec3(-40,35,11.2),.8),LAMP); }
 { float o=P6(p.xy,vec2[6](vec2(77,30),vec2(74,42),vec2(66,66),vec2(57,64),vec2(63,42),vec2(68,28)))-1.6; r=U(r,ext(o,abs(p.z)-8.4,2.,1.4)*.9,PAINT); r=U(r,cap(q,vec3(71,36,10.6),vec3(62.4,60,10.6),.7),LAMP); r=U(r,disc(p-F,3.,11.4,1.),CHR); }
 #else
/*steer*/ r=U(r,cap(q,vec3(61.6,60,8.4),vec3(47.6,101,7.),3.),PAINT); r=U(r,bx(vec3(rot(.34)*(p.xy-vec2(55.6,80.)),p.z),vec3(4.4,2.4,10.6),1.6),DARK); r=U(r,tube(p,vec3(54,80,0),vec3(46,102,0),3.2),DARK);
/*steer*/ { float d=smin(cap(p,vec3(46,103,0),vec3(43.6,117,0),3.4),cap(q,vec3(43.6,118,0),vec3(33,121.4,22),2.4),4.); r=U(r,d,PLA); r=U(r,cap(q,vec3(36,120.8,17),vec3(30,121.5,29),2.7)+.12*sin(p.z*4.),RUB); r=U(r,bx(vec3(rot(-.4)*(p.xy-vec2(42,121.6)),p.z),vec3(5.,.8,6.4),.6),LAMP); r=U(r,disc(q-vec3(30.2,121.5,30.2),3.,.8,.4),LAMP); }
 // the shell
 { float o=P10(p.xy,vec2[10](vec2(66,86),vec2(56,100),vec2(34,104),vec2(8,98),vec2(-14,84),vec2(-18,56),vec2(-10,30),vec2(28,24),vec2(47,38),vec2(52,66)))-2.6; float w=11.6-2.4*smoothstep(40.,68.,p.x)-3.*smoothstep(0.,-20.,p.x)-1.6*smoothstep(92.,106.,p.y); float d=ext(o,p.z,w,5.); d=smax(d,-ext(P5(p.xy,vec2[5](vec2(34,70),vec2(6,72),vec2(-4,56),vec2(4,44),vec2(30,48)))-3.,abs(p.z)-14.,7.6,2.),2.); r=U(r,d*.8,PAINT); r=U(r,ext(P5(p.xy,vec2[5](vec2(34,70),vec2(6,72),vec2(-4,56),vec2(4,44),vec2(30,48)))-4.,p.z,6.6,1.),DARK); r=U(r,abs(ext(P5(p.xy,vec2[5](vec2(34,70),vec2(6,72),vec2(-4,56),vec2(4,44),vec2(30,48)))-2.6,p.z,7.6,.5))-.55,LAMP); r=U(r,ext(P4(p.xy,vec2[4](vec2(28,64),vec2(8,65),vec2(6,53),vec2(26,53)))-1.,p.z,7.6,1.),PAINT2); }
 { vec3 k=p-vec3(66,88,0); k.xy=rot(.5)*k.xy; r=U(r,bx(k,vec3(2.6,7.4,8.4),2.4),DARK); r=U(r,max(abs(length(k.yz*vec2(1.,.9))-5.6)-.8,abs(k.x-3.)-1.2),LAMP); }
 // seat and floating tail
 r=U(r,ext(P7(p.xy,vec2[7](vec2(-52,98),vec2(-36,91.4),vec2(-18,88),vec2(2,94),vec2(4,90),vec2(-16,82),vec2(-46,90)))-1.2,p.z,7.4-2.*smoothstep(-14.,4.,p.x),2.),SEAT);
 { float o=P7(p.xy,vec2[7](vec2(-92,110),vec2(-66,103),vec2(-46,93),vec2(-14,85),vec2(-14,74),vec2(-36,80),vec2(-66,96)))-1.4; r=U(r,ext(o,p.z,mix(2.2,8.,smoothstep(-94.,-44.,p.x)),1.8)*.9,PAINT); r=U(r,bx(vec3(rot(-.28)*(p.xy-vec2(-84,106.2)),p.z),vec3(9.,.8,3.2),.6),TAIL); r=U(r,max(abs(ext(o,p.z,mix(2.2,8.,smoothstep(-94.,-44.,p.x)),1.8))-.9,max(seg(p.xy,vec2(-24,80),vec2(-66,99.6))-1.,2.-abs(p.z)))*.8,LAMP); }
 r=U(r,ext(P4(p.xy,vec2[4](vec2(-8,40),vec2(-14,42),vec2(-8,27),vec2(-1,27)))-1.,abs(p.z)-10.,1.6,1.),DARK); r=U(r,bx(q-vec3(-3,27,14),vec3(4.6,1.1,4.),.7),ALU);
 #endif
//== bullet
 // about 1955: a race bike in a full round fairing that covers the front wheel, long hammered tank, one big cylinder
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 r=U(r,tube(q,vec3(-64,31,9.),vec3(-6,41,8.),2.2),PU); r=U(r,bx(q-A-vec3(-1,0,9.2),vec3(4.6,2.8,1.4),1.),ALU); r=U(r,disc(p-A,2.2,11.4,.6),CHR); { float g=min(seg(p.xy,A.xy+vec2(0,8.),vec2(-2,42.)),seg(p.xy,A.xy-vec2(0,8.),vec2(-2,32.4))); r=U(r,max(g-.8,abs(p.z+6.)-.8),CHAIN); } r=U(r,fend(p,A.xy,35.4,.8,2.5,6.),PAINT);
 r=U(r,tube(q,F+vec3(-.6,-3,8.),vec3(62.4,60,8.),3.2),DARK); r=U(r,disc(p-F,2.6,11.,.7),CHR);
 #else
/*steer*/ r=U(r,tube(q,vec3(63.6,57,9.6),vec3(48.8,99,9.6),4.),GOLD); for(int i=0;i<2;i++){ vec2 c=i==0?vec2(55.6,80.):vec2(50.2,95.4); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(5.2,1.9,13.4),1.),DARK); }
/*steer*/ r=U(r,disc((q-vec3(48.6,99.6,9.6)).xzy,4.8,1.6,.6),DARK); r=U(r,cap(q,vec3(48,100.4,11),vec3(40.6,99.4,31.4),1.7),DARK); r=U(r,cap(q,vec3(44.6,100.,19.6),vec3(40.4,99.4,31.),2.6)+.12*sin(p.z*4.),GRIP); r=U(r,disc((q-vec3(45.4,100.,18.4)),3.8,.8,.4),GRIP); r=U(r,cap(q,vec3(49,101,16.),vec3(48.2,99.,28.4),.75),ALU); r=U(r,bx(q-vec3(47.,100.6,15.4),vec3(2.4,2.2,1.6),.8),PLA);
 // the fairing: an egg, hollow, open below and behind
 { vec3 k=p-vec3(38,60,0); float X=k.x>0.?76.:62.; float Y=k.y>0.?46.:47.; vec2 e=vec2(k.x/X,k.y/Y); float l2=pow(abs(e.x),2.3)+pow(abs(e.y),2.5); float w=19.5*pow(max(.0,1.-l2),.42)*(1.-.10*smoothstep(20.,76.,k.x)); float d=max((abs(p.z)-w)*.62,(pow(l2,.42)-1.)*40.); float in1=max((abs(p.z)-w+2.4)*.62,(pow(l2,.42)-1.)*40.+2.4); d=max(d,-in1); d=max(d,-(p.x+13.+.35*(p.y-60.))); d=max(d,15.-p.y);
  d=max(d,-(length(vec2(p.y-70.,p.z))-7.)-1e3*step(p.x,96.)); d=max(d,-(bx(vec3(p.x-46.,p.y-100.,abs(p.z)-14.),vec3(10.,6.,9.),4.))); r=U(r,d*.8,PAINT); float st=max(max(abs(max((abs(p.z)-w)*.62,(pow(l2,.42)-1.)*40.))-.8,abs(p.y-58.-.10*(p.x-40.))-3.4),-(p.x+11.+.35*(p.y-60.))); r=U(r,st*.7,PAINT2); }
 { float x=66.-.70*(p.y-104.)-.05*p.z*p.z; float d=max(max(abs(p.x-x)*.8-.5,abs(p.z)-10.),max(99.-p.y,p.y-119.+.05*p.z*p.z))-.3; r=U(r,d*.7,INSIDE); }
 // engine: one upright cylinder with fins, gearbox
 r=U(r,smin(disc(p-vec3(12,40,0),12.,8.4,2.),bx(p-vec3(-8,42,0),vec3(10,8.4,8.),3.),4.),ALU); r=U(r,disc(p-vec3(-8,42,8.4),6.2,1.6,.8),CHR); r=U(r,fins(p,vec3(12,50,0),vec3(16,72,0),8.6,7.),DARK); r=U(r,cone(p,vec3(-2,64,5.4),vec3(-13,65,8.),3.,5.4),GOLD);
 { float d=min(tube(q,vec3(47,90,3.4),vec3(38,34,6.4),1.9),cap(q,vec3(38,34,6.4),vec3(-10,28,7.),1.9)); d=min(d,cap(q,vec3(-10,28,7.),vec3(-16,80,7.),2.)); d=min(d,tube(q,vec3(46,89,3.4),vec3(-60,84,5.4),1.8)); d=min(d,tube(q,vec3(-14,56,7.),vec3(-54,86,6.),1.6)); r=U(r,d,PU); }
 // tank, seat, round tail with the number
 { float o=P8(p.xy,vec2[8](vec2(-16,86),vec2(-10,97),vec2(6,103),vec2(30,105),vec2(46,99),vec2(46,90),vec2(38,84),vec2(-12,82)))-1.6; float z=mix(7.,12.4,smoothstep(-14.,24.,p.x)); float d=ext(o,p.z,z,4.4); d=smax(d,-ell(q-vec3(0,91,15.6),vec3(17,8.,5.4)),2.); r=U(r,d*.85,PAINT); r=U(r,disc((p-vec3(18,106.4,0)).xzy,4.,1.,.4),CHR); r=U(r,max(abs(d)-.7,abs(p.x-34.)-1.4)*.7,TAN); r=U(r,max(abs(d)-.7,abs(p.x-2.)-1.4)*.7,TAN); }
 r=U(r,ext(P6(p.xy,vec2[6](vec2(-13,89),vec2(-24,87.6),vec2(-44,88.4),vec2(-52,95),vec2(-52,85),vec2(-12,82)))-1.4,p.z,8.,2.6),SEAT);
 { vec3 k=p-vec3(-60,90,0); k.xy=rot(.05)*k.xy; float d=ell(k,vec3(36.,15.,11.4)); d=smax(d,k.x-10.,2.); d=smax(d,-(k.y+9.),2.); d=max(d,-(length(p.xy-A.xy)-37.)); r=U(r,d*.75,PAINT); }
 r=U(r,cap(q,vec3(-54,44,10.6),vec3(-44,82,8.6),1.4),CHR); r=U(r,sp(q,vec3(-53,48,10.4),vec3(-45.4,75,9.),3.2,.9,8.),SPRING);
 r=U(r,ext(P4(p.xy,vec2[4](vec2(-14,50),vec2(-20,54),vec2(-33,42),vec2(-28,38)))-.6,abs(p.z)-9.4,.9,.5),ALU); r=U(r,cap(q,vec3(-30,40,10),vec3(-30,40,20.4),1.6),RUB);
 #endif
//== pulse
 // today: an electric race bike. No tank and no exhaust, one big battery with cooling fins, sharp nose with two light lines, wings on the sides
/*steer*/ r=U(r,tube(q,vec3(63.6,57,9.6),vec3(48.8,99,9.6),4.),GOLD); for(int i=0;i<2;i++){ vec2 c=i==0?vec2(55.6,80.):vec2(50.2,95.4); r=U(r,bx(vec3(rot(.34)*(p.xy-c),p.z),vec3(5.2,1.9,13.4),1.),DARK); }
/*steer*/ r=U(r,disc((q-vec3(48.6,99.6,9.6)).xzy,4.8,1.6,.6),DARK); r=U(r,cap(q,vec3(48,100.4,11),vec3(40.6,99.4,31.4),1.7),DARK); r=U(r,cap(q,vec3(44.6,100.,19.6),vec3(40.4,99.4,31.),2.6)+.12*sin(p.z*4.),GRIP); r=U(r,disc((q-vec3(45.4,100.,18.4)),3.8,.8,.4),GRIP); r=U(r,cap(q,vec3(49,101,16.),vec3(48.2,99.,28.4),.75),ALU); r=U(r,bx(q-vec3(47.,100.6,15.4),vec3(2.4,2.2,1.6),.8),PLA);
 { float o=P8(p.xy,vec2[8](vec2(-12,30),vec2(6,24),vec2(34,24),vec2(42,42),vec2(46,74),vec2(30,82),vec2(-8,78),vec2(-16,52)))-1.4; float d=ext(o,p.z,11.6,2.); d+=1.1*smoothstep(-.2,.6,sin(p.y*1.5))*smoothstep(4.,3.,abs(abs(p.x-16.)-0.)-14.)*smoothstep(9.,11.,abs(p.z)); r=U(r,d*.75,DARK); r=U(r,disc(p-vec3(-6,40,0),10.4,13.,1.8),ALU); r=U(r,disc(p-vec3(-6,40,13.),6.6,1.,.5),LAMP); r=U(r,disc(p-vec3(-6,40,13.6),4.8,1.2,.5),DARK); }
 { float o=P8(p.xy,vec2[8](vec2(50,95),vec2(52,84),vec2(24,76),vec2(0,66),vec2(-8,40),vec2(-17,40),vec2(-16,68),vec2(8,86)))-1.; r=U(r,ext(o,abs(p.z)-11.4,1.9,1.2)*.85,PU); }
 r=U(r,cap(p,vec3(-26,48,0),vec3(-14,74,0),1.7),CHR); r=U(r,sp(p,vec3(-25,50,0),vec3(-15.6,70.6,0),4.8,1.3,5.),SPRING);
 // side panels: upper wing and a separate belly, the battery shows between
 { float o=P9(p.xy,vec2[9](vec2(57,99),vec2(76,85),vec2(60,70),vec2(50,58),vec2(30,63),vec2(4,66),vec2(-8,74),vec2(14,80),vec2(36,92)))-1.4; float w=15.4-2.6*smoothstep(76.,100.,p.y); float d=ext(o,p.z,w,1.6); d=max(d,-ext(o+2.4,p.z,w-1.6,1.)); d=max(d,p.y>30.?-(abs(p.z)-6.):-1e3); r=U(r,d*.75,PAINT);
   float o2=P7(p.xy,vec2[7](vec2(47,46),vec2(38,24),vec2(6,18.6),vec2(-30,24),vec2(-26,30),vec2(4,30),vec2(28,36)))-1.4; r=U(r,ext(o2,p.z,13.6-2.*smoothstep(0.,-30.,p.x),2.4)*.85,PAINT); r=U(r,cap(q,vec3(-18,26.6,13.4),vec3(30,28,14.6),.8),LAMP); }
 // nose
 { float k=clamp((p.x-50.)/50.,0.,1.); float top=mix(112.,82.,k), bot=mix(80.,78.,k); float c=(top+bot)*.5,hh=(top-bot)*.5; float w=15.*(1.-pow(k,2.2)*.86); float e=max(abs(p.y-c)-hh,(abs(p.z)-w+.22*max(0.,p.y-c))*.9); e=smax(e,max(50.-p.x,p.x-100.),1.5); e=max(e,-(max(max(abs(p.y-c)-hh,abs(p.z)-w)+2.2,p.x-80.))); r=U(r,(e-.6)*.7,PAINT); vec3 h=q-vec3(88.,86.4,6.6); h.xz=rot(-.75)*h.xz; h.xy=rot(.12)*h.xy; r=U(r,bx(h,vec3(9.,1.1,1.6),.7),LAMP); r=U(r,ext(P4(p.xy,vec2[4](vec2(52,86),vec2(52,97),vec2(60,97),vec2(66,86))),p.z,10.,1.),PLA); }
 { float sc1=P5(p.xy,vec2[5](vec2(78,99),vec2(62,113.),vec2(47,121.),vec2(47,118.),vec2(62,106)))-.4; r=U(r,ext(sc1,p.z,10.4-.05*pow(max(0.,p.y-104.),1.6),2.)*.7,CARB); }
 { vec3 k=q-vec3(70.,76.,20.); float w=ext(P4(k.xy,vec2[4](vec2(-11,-1.6),vec2(9,-.4),vec2(10,.8),vec2(-11,1.4))),k.z,7.,.5); w=min(w,ext(P4(k.xy,vec2[4](vec2(-12,-2.),vec2(8,-1.),vec2(4,11.),vec2(-13,11.))),k.z-6.6,.9,.5)); w=min(w,ext(P4(k.xy-vec2(-3.,10.),vec2[4](vec2(-9,-1.2),vec2(6,-.4),vec2(7,.6),vec2(-9,1.))),k.z+.6,7.,.5)); r=U(r,w*.8,PAINT2); }
 // top cover, seat, split tail with a wing
 { float o=P7(p.xy,vec2[7](vec2(45,97),vec2(34,108),vec2(18,110),vec2(0,102),vec2(-10,91),vec2(-8,80),vec2(38,84)))-2.; float d=ext(o,p.z,11.4-3.4*smoothstep(8.,-10.,p.x)-.02*pow(max(0.,p.y-92.),2.),2.6); r=U(r,d*.85,PAINT); r=U(r,cap(p,vec3(34,110,0),vec3(6,107,0),1.1),LAMP); }
 r=U(r,ext(P6(p.xy,vec2[6](vec2(-6,92),vec2(-14,89.6),vec2(-40,91.4),vec2(-48,100),vec2(-50,86),vec2(-8,83)))-1.,p.z,8.6-1.6*smoothstep(-24.,-4.,p.x),2.2),SEAT);
 { float o=P6(p.xy,vec2[6](vec2(-42,86),vec2(-46,99),vec2(-58,103),vec2(-92,113),vec2(-70,100),vec2(-54,87)))-1.2; r=U(r,ext(o,abs(p.z)-4.6,mix(1.4,3.6,smoothstep(-94.,-54.,p.x)),1.2)*.8,PAINT); r=U(r,ext(P4(p.xy,vec2[4](vec2(-96,113),vec2(-78,110),vec2(-78,111.4),vec2(-96,116)))-.4,p.z,13.,.6),PAINT2); r=U(r,bx(p-vec3(-88,108.4,0),vec3(1.2,1.4,3.),.6),TAIL); }
 r=U(r,cap(q,vec3(-12,68,7.),vec3(-58,90,5.),1.6),DARK);
 r=U(r,ext(P4(p.xy,vec2[4](vec2(-14,56),vec2(-20,58),vec2(-34,42),vec2(-29,38)))-.6,abs(p.z)-10.8,.8,.4),ALU); r=U(r,cap(q,vec3(-30,40,11),vec3(-30,40,20.4),1.5)+.12*sin(p.z*5.),ALU);
 #endif
//== badger
 // about 1985: the first sport quads. Open tubes, one finned cylinder, square plastic, long flat seat, two round lamps
 // four wheels at z 36 either side; the front ones turn by themselves (bikes.js), so there is no fork
 vec3 A=vec3(-62,31,0),F=vec3(72,32,0);
 #if LAYER==2
 float sw=ext(P5(p.xy,vec2[5](vec2(-70,37),vec2(-34,44),vec2(-2,46),vec2(-2,34),vec2(-66,25)))-1.,p.z,5.6,1.6); r=U(r,sw,ALU); r=U(r,disc(p-A,3.4,30.,.8),DARK); r=U(r,disc(p-A,6.6,9.,1.2),DARK); r=U(r,disc(p-A-vec3(0,0,-9.6),9.,.8,.3),CHR); r=U(r,disc(q-A-vec3(0,0,27.),5.4,2.6,.8),DARK);
 { float g=min(seg(p.xy,A.xy+vec2(0,8.),vec2(-2,43.)),seg(p.xy,A.xy-vec2(0,8.),vec2(-2,33.))); r=U(r,max(g-.8,abs(p.z+9.6)-.8),CHAIN); }
 #else
 { float d=tube(q,vec3(-36,27,9),vec3(60,27,9),2.2); d=min(d,tube(q,vec3(-36,27,9),vec3(-20,78,9),2.1)); d=min(d,tube(q,vec3(60,27,9),vec3(66,68,8),2.)); d=min(d,tube(q,vec3(66,68,8),vec3(46,88,5),2.1)); d=min(d,tube(q,vec3(46,88,5),vec3(-20,78,9),2.3)); d=min(d,cap(q,vec3(-20,78,9),vec3(-92,84,9),1.9)); d=min(d,cap(q,vec3(-32,40,9),vec3(-78,83,9),1.7)); d=min(d,cap(q,vec3(38,27,9),vec3(44,86,5),1.9)); r=U(r,d,PU); }
 r=U(r,smin(disc(p-vec3(8,42,0),12.4,9.,2.),bx(p-vec3(-9,45,0),vec3(9,10,8.4),2.4),4.),ALU); r=U(r,disc(p-vec3(8,42,9.),8.6,2.,1.),CHR); r=U(r,disc(p-vec3(8,42,-9.),7.6,2.,1.),CHR); r=U(r,fins(p,vec3(14,50,0),vec3(21,72,0),8.6,7.),ALU); r=U(r,bx(vec3(rot(-.30)*(p.xy-vec2(22,75)),p.z),vec3(9.6,3.6,9.),1.6),DARK); r=U(r,cap(p,vec3(30,70,-5),vec3(40,60,-13),2.6),CHR); r=U(r,cap(p,vec3(40,60,-13),vec3(20,50,-14),2.6),CHR); r=U(r,cap(p,vec3(20,50,-14),vec3(-20,50,-14),2.6),CHR); r=U(r,cone(p,vec3(8,60,0),vec3(-6,62,0),3.,5.),DARK);
 r=U(r,bx(q-vec3(-3,27,17.),vec3(4.6,1.3,7.),.7)+.35*step(.5,fract(p.x*.3)),ALU); r=U(r,cap(q,vec3(-3,26,8),vec3(-3,26,22),1.7),PU);
 r=U(r,cap(q,vec3(60,29,9),vec3(72,28,29),1.6),PU); r=U(r,cap(q,vec3(82,29,9),vec3(72,28,29),1.6),PU); r=U(r,cap(q,vec3(60,42,8),vec3(72,38,28),1.4),PU); r=U(r,cap(q,vec3(80,42,8),vec3(72,38,28),1.4),PU); r=U(r,tube(q,vec3(60,28,9),vec3(88,29,8),2.),PU); r=U(r,cap(q,vec3(72,34,24),vec3(66,70,11),1.5),CHR); r=U(r,sp(q,vec3(71.4,38,22.4),vec3(66.8,64,13.4),4.2,1.2,6.),SPRING); r=U(r,bx(q-vec3(72,33,28.6),vec3(4.,7.,2.),1.),DARK);
 r=U(r,cap(p,vec3(-46,46,0),vec3(-24,76,0),1.8),CHR); r=U(r,sp(p,vec3(-44,49,0),vec3(-26,73,0),5.2,1.4,6.),SPRING);
 { float d=cap(q,vec3(86,29,8),vec3(100,34,10),1.9); d=min(d,cap(q,vec3(100,34,10),vec3(102,62,9),1.9)); d=min(d,cap(q,vec3(102,62,9),vec3(66,68,8),1.9)); d=min(d,cap(p,vec3(102,62,-9),vec3(102,62,9),1.9)); d=min(d,cap(p,vec3(101,46,-9.6),vec3(101,46,9.6),1.7)); r=U(r,d,CHR); }
 for(int i=0;i<1;i++){ vec3 k=q-vec3(86,78,8.6); r=U(r,max(ell(k,vec3(9.,7.4,7.4)),k.x-3.)*.9,DARK); r=U(r,max(ell(k-vec3(2.,0,0),vec3(3.4,6.6,6.6)),2.-k.x)*.9,LAMP); r=U(r,tor((k-vec3(3.,0,0)).zyx,6.8,.8),CHR); r=U(r,cap(q,vec3(66,70,7),vec3(80,77,8.6),1.6),DARK); }
 // tank, square hood, flat mudguards with folded edges
 r=U(r,ext(P7(p.xy,vec2[7](vec2(0,85),vec2(10,95),vec2(26,101),vec2(42,99),vec2(48,90),vec2(38,82),vec2(4,80)))-1.4,p.z,11.6,3.),PAINT);
 { float o=P5(p.xy,vec2[5](vec2(46,98),vec2(60,96),vec2(84,88),vec2(84,86),vec2(46,88)))-1.; float d=ext(o,p.z,16.,1.); r=U(r,d*.85,PAINT); float f=max(max(abs(p.y-(88.-.10*max(0.,p.x-72.)*1.2-.18*max(0.,56.-p.x)))*.9-1.,abs(q.z-29.)-17.),max(42.-p.x,p.x-104.))-.4; f=min(f,max(max(abs(q.z-46.)-1.,abs(p.y-85.6+.10*max(0.,p.x-72.)*1.2+.18*max(0.,56.-p.x))-2.4),max(42.-p.x,p.x-104.))-.4); f=min(f,max(max(abs(p.x-41.+.36*(p.y-86.)*-1.)-1.1,abs(p.y-76.)-9.6),abs(q.z-30.)-16.)-.4); r=U(r,f*.8,PAINT); r=U(r,bx(vec3(rot(.32)*(p.xy-vec2(68,94.6)),p.z),vec3(12.,1.2,10.),.5),PAINT2); }
 { float Y=86.+.14*max(0.,-60.-p.x); float f=max(max(abs(p.y-Y)*.9-1.,abs(p.z)-46.),max(-104.-p.x,p.x+30.))-.4; f=max(f,-(max(abs(p.z)-7.,-40.-p.x))); f=min(f,max(max(abs(q.z-45.6)-1.,abs(p.y-Y+2.6)-2.6),max(-104.-p.x,p.x+30.))-.4); f=min(f,max(max(abs(p.x+30.-.3*(p.y-86.))-1.1,abs(p.y-75.)-11.),abs(q.z-28.)-18.)-.4); r=U(r,f*.8,PAINT); r=U(r,bx(p-vec3(-104.6,91.,0),vec3(1.2,2.4,8.),.8),TAIL); { float d=tube(q,vec3(-108,93,12),vec3(-84,88,12),1.6); d=min(d,cap(p,vec3(-108,93,-12),vec3(-108,93,12),1.6)); r=U(r,d,CHR); } }
 r=U(r,ext(P7(p.xy,vec2[7](vec2(-84,95),vec2(-56,93),vec2(-16,88.6),vec2(6,91),vec2(4,84),vec2(-20,80),vec2(-82,87)))-1.4,p.z,9.4,2.4)+.4*smoothstep(.8,.2,abs(abs(p.x+36.)-16.)),SEAT);
/*steer*/ r=U(r,cap(p,vec3(47,92,0),vec3(43,116,0),2.6),DARK); r=U(r,cap(q,vec3(43,118,0),vec3(40,121,10),1.8),DARK); r=U(r,cap(q,vec3(40,121,10),vec3(32,121.5,25),1.8),DARK); r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.8)+.15*sin(p.z*4.),RUB); r=U(r,cap(q,vec3(43,120,14),vec3(39,117.4,25),.8),ALU); r=U(r,bx(q-vec3(40,121,13.4),vec3(2.4,2.2,1.6),.8),PLA);
/*steer*/ r=U(r,bx(p-vec3(43.6,120.4,0),vec3(2.8,2.8,8.),1.6),PAINT);
 #endif
//== husky
 // about 1965: one of the first snowmobiles for everybody. Round cowl with one lamp, low screen, long bench over the track. Two skis (WK 65)
 #if LAYER==2
 { float o=P6(p.xy,vec2[6](vec2(30,30),vec2(20,20),vec2(4,4.4),vec2(-100,3.6),vec2(-112,16),vec2(-98,30)))-1.4; float lug=.5+.5*sin((p.x*.94+p.y*.34)*.9); float d=max(abs(o)-1.5-1.6*step(.55,lug)*step(-.2,o),abs(p.z)-15.); r=U(r,d*.75,RUB); r=U(r,tube(q,vec3(4,9.4,8.),vec3(-96,8.6,8.),1.9),CHR); for(int i=0;i<4;i++) r=U(r,disc(p-vec3(-6.-float(i)*26.,11.6,0),5.6,11.,1.),PLA); r=U(r,disc(p-vec3(-99,16.6,0),9.6,12.,1.),PLA); r=U(r,disc(p-vec3(-99,16.6,0),2.6,17.8,.6),CHR); r=U(r,disc(p-vec3(20,29,0),7.,12.,1.),DARK); }
 #else
 // tunnel over the track, foot boards, bench
 { float o=P6(p.xy,vec2[6](vec2(-116,36),vec2(-114,58),vec2(-20,62),vec2(14,60),vec2(14,30),vec2(-104,33)))-1.4; float d=ext(o,p.z,18.6,2.); d=max(d,-max(p.y-36.,abs(p.z)-16.6)); r=U(r,d*.85,PAINT); r=U(r,max(abs(d)-.8,abs(p.y-47.)-1.8)*.7,CHR); }
 r=U(r,bx(q-vec3(-22,25.6,26.),vec3(58.,1.4,9.),.8)+.4*step(.5,fract(p.x*.2)),ALU); r=U(r,cap(q,vec3(-80,27,34.6),vec3(34,27,34.6),1.7),PU); r=U(r,bx(q-vec3(-22,31.,17.4),vec3(58.,6.,1.2),.8),ALU);
 { float o=P7(p.xy,vec2[7](vec2(-112,60),vec2(-112,92),vec2(-104,95),vec2(-52,90),vec2(-20,87),vec2(8,86),vec2(12,62)))-2.; float d=ext(o,p.z,16.6-1.6*smoothstep(70.,60.,p.y),4.); d+=.6*smoothstep(1.,.2,min(abs(abs(p.z)-6.),abs(mod(p.x+4.,24.)-12.))*1.)*smoothstep(80.,86.,p.y); d+=.6*smoothstep(1.,.2,abs(p.y-79.)); r=U(r,d*.85,SEAT); }
 { float d=cap(q,vec3(-112,62,15),vec3(-122,84,15),1.7); d=min(d,cap(p,vec3(-122,84,-15),vec3(-122,84,15),1.7)); r=U(r,d,CHR); r=U(r,bx(q-vec3(-117.4,50,11.),vec3(1.4,3.,4.6),1.),TAIL); }
 // cowl: round, high at the back, low in front
 { float x=p.x; float k=clamp((x-12.)/98.,0.,1.); float top=mix(97.,44.,pow(k,1.7)), W=33.*pow(max(0.,1.-pow(k,3.4)),.5); float d=smax(smax((p.y-top)*.8,(abs(p.z)-W)*.85,14.),max(28.+10.*k*k-p.y,max(12.-x,x-111.)),3.); r=U(r,d*.75,PAINT); r=U(r,max(abs(d)-.9,abs(p.y-40.-6.*k)-2.4)*.7,PAINT2); for(int i=0;i<5;i++){ vec2 v=vec2(x-34.-float(i)*6.,p.y-56.); v=rot(-.3)*v; r=U(r,max(max(abs(d)-1.,bx2(v,vec2(1.3,7.),1.)),10.-abs(p.z))*.7,INSIDE); }
   vec3 h=p-vec3(76,75,0); r=U(r,smax(ell(h,vec3(17.,12.4,12.4)),h.x-9.,1.)*.9,PAINT); r=U(r,max(ell(h-vec3(8.,0,0),vec3(4.,10.,10.)),8.-h.x)*.9,LAMP); r=U(r,tor((h-vec3(9.,0,0)).zyx,10.2,1.3),CHR); r=U(r,cap(q,vec3(98,38,20),vec3(110,34,16),2.),CHR); r=U(r,cap(p,vec3(110,34,-16),vec3(110,34,16),2.2),CHR); }
 { float x=52.-.52*(p.y-92.)-.018*p.z*p.z; float d=max(max(abs(p.x-x)*.85-.6,abs(p.z)-24.+.012*pow(max(0.,p.y-92.),2.)),max(84.-p.y,p.y-114.+.012*p.z*p.z))-.4; r=U(r,d*.7,INSIDE); }
 r=U(r,cap(q,vec3(62,34,14),vec3(72,37,30),2.4),DARK); r=U(r,cap(q,vec3(82,34,14),vec3(72,37,30),2.),DARK);
/*steer*/ r=U(r,cap(p,vec3(50,88,0),vec3(43,116,0),2.8),DARK); r=U(r,cap(q,vec3(43,117,0),vec3(40,121,11),1.8),CHR); r=U(r,cap(q,vec3(40,121,11),vec3(32,121.5,25),1.8),CHR); r=U(r,cap(q,vec3(36,121.3,17),vec3(30,121.5,29),2.8)+.2*sin(p.z*3.),RUB); r=U(r,cap(q,vec3(42,119.4,14),vec3(38,117.2,26),.8),CHR); r=U(r,bx(p-vec3(43,118,0),vec3(3.4,2.6,8.),1.6),SEAT);
 #endif
//== hydro
 // water bike (Ripple): a pedal bike on two wings, with a slim float for when it stands still. The front leg turns with the bars; the cranks are a mesh of their own (layer 2), round (-3,33)
 #if LAYER==2
 { vec3 e=p-vec3(-3,33,0); r=U(r,disc(e-vec3(0,0,5.4),8.2,1.,.3),DARK); { float g=abs(length(e.xy)-6.6)-1.5; g=max(g,-(length(vec2((mod(atan(e.y,e.x)+.628,1.256)-.628)*6.6,length(e.xy)-6.6))-1.)); r=U(r,max(g,abs(e.z-5.4)-1.3),CHR); } r=U(r,disc(e,2.4,8.4,.6),CHR);
  for(int i=0;i<2;i++){ float s=i==0?1.:-1.; r=U(r,cap(e,vec3(0,0,s*8.6),vec3(s*9.,0,s*9.4),1.5),ALU); r=U(r,bx(e-vec3(s*9.,0,s*15.4),vec3(4.8,1.1,4.6),.7)+.2*sin(e.x*3.)*sin(e.z*3.),RUB); r=U(r,cap(e,vec3(s*9.,0,s*9.),vec3(s*9.,0,s*19.),.8),CHR); } }
 #elif LAYER==0
 { float x=p.x,az=q.z;
  // the float
  float k=clamp(abs(x-2.)/68.,0.,1.), W=10.*pow(max(0.,1.-pow(k,3.2)),.6), top=17.-3.*k*k, bot=-1.+9.*pow(k,3.); float fl=smax(smax((az-W)*.85,p.y-top,3.),bot-p.y+.35*az,3.); float cut=p.y-(6.+3.*k); r=U(r,max(fl,cut)*.8,ENAM); r=U(r,max(fl,-cut)*.8,PAINT); r=U(r,max(max(abs(fl)-.7,abs(cut)-.8),abs(x-2.)-65.)*.8,PLA);
  // the frame
  r=U(r,tube(p,vec3(53,84,0),vec3(-1,33,0),5.2),PAINT); r=U(r,tube(p,vec3(50,95,0),vec3(-13,62,0),3.8),PAINT); r=U(r,tube(p,vec3(-2,30,0),vec3(-19,80,0),3.6),PAINT); r=U(r,tube(p,vec3(60,68,0),vec3(49,99,0),5.),PAINT); r=U(r,tube(p,vec3(-3,33,0),vec3(-3,14,0),4.6),DARK); r=U(r,cap(p,vec3(34,64,0),vec3(42,14,0),2.6),DARK); r=U(r,disc(p-vec3(-3,33,0),7.4,4.6,1.4),PLA);
  r=U(r,cap(q,vec3(-14,64,3.),vec3(-44,14,6.),1.9),PAINT);
  r=U(r,ext(P4(p.xy,vec2[4](vec2(2,46),vec2(28,69),vec2(22,76),vec2(-7,60)))-1.6,p.z,5.4,1.8),PLA); r=U(r,bx(p-vec3(11,62,0),vec3(3.,1.6,6.2),.5),LAMP);
  r=U(r,cap(p,vec3(-18,76,0),vec3(-20.6,83,0),2.3),CHR);
  { float o=P7(p.xy,vec2[7](vec2(-37,90),vec2(-24,87.6),vec2(-4,88),vec2(0,86),vec2(-6,84),vec2(-24,82.6),vec2(-36,84)))-1.4; float z=2.6+8.4*smoothstep(-10.,-32.,x); r=U(r,ext(o,p.z,z,2.2)*.85,SEAT); }
  // the leg under the float, the motor and the big wing
  { float mx=-3.+.10*(p.y-10.); float ms=ext(abs(x-mx)-6.2,p.z,1.4,1.2); r=U(r,max(ms,max(-52.-p.y,p.y-6.))*.9,DARK); }
  r=U(r,cap(p,vec3(-32,-52,0),vec3(12,-52,0),3.),DARK); r=U(r,disc((p-vec3(-35,-52,0)).zyx,8.6,1.6,.5),PLA); r=U(r,ell(p-vec3(-37,-52,0),vec3(4.,2.4,2.4)),CHR);
  { float sp=az/60.; float cx=-2.-12.*sp*sp, ch=10.5*sqrt(max(0.,1.-sp*sp*.97)), t=2.*sqrt(max(0.,1.-sp*sp))*(.55+.45*smoothstep(-ch,ch,x-cx)); r=U(r,max(max(abs(x-cx)-ch,abs(p.y+51.5+4.*sp*sp)-t),az-60.)*.6,PAINT); }
  // the bars, and the front leg with the small wing
/*steer*/ r=U(r,cap(p,vec3(63,60,0),vec3(43,116,0),2.9),DARK); r=U(r,bx(p-vec3(44,114.6,0),vec3(4.6,3.,4.2),1.4),PLA); r=U(r,cap(q,vec3(42,117.6,0),vec3(37,120.6,14),1.9),CHR); r=U(r,cap(q,vec3(37,120.6,14),vec3(32.6,121.5,22),1.9),CHR); r=U(r,cap(q,vec3(35.4,121.2,16.8),vec3(30.4,121.5,29),2.7)+.15*sin(p.z*4.),RUB); r=U(r,cap(q,vec3(40,119,12),vec3(37,117.6,25),.8),CHR); r=U(r,bx(p-vec3(41,120.,0),vec3(3.6,.6,5.),.5),DARK);
/*steer*/ r=U(r,ext(P4(p.xy,vec2[4](vec2(59,72),vec2(66,72),vec2(86,10),vec2(77,10)))-1.4,p.z,2.8,1.6),PAINT); { float mx=81.5-.36*(p.y-10.); r=U(r,max(ext(abs(x-mx)-4.4,p.z,1.2,1.),max(-44.-p.y,p.y-14.))*.85,DARK); } r=U(r,cap(p,vec3(92,-44,0),vec3(112,-44,0),2.2),DARK);
/*steer*/ { float sp=az/28.; float cx=102.-5.*sp*sp, ch=6.4*sqrt(max(0.,1.-sp*sp*.96)); r=U(r,max(max(abs(x-cx)-ch,abs(p.y+43.6)-1.1),az-28.)*.6,PAINT); } r=U(r,ell(p-vec3(63,84,0),vec3(4.,3.4,4.6)),LAMP);
 }
 #endif
//== standup
 // stand-up jet ski (WK 56): narrow, no seat. The rider stands in the open tray behind (floor at y 27) and holds a handlebar on a long pole. The water line is at y 17
 #if LAYER==0
 { float x=p.x,az=q.z; float b=clamp((x-14.)/92.,0.,1.), W=29.*sqrt(max(0.,1.-b*b*.985))*(1.-.10*smoothstep(-50.,-108.,x)), up=b*b; float keel=2.+30.*up*up+9.*up, bot=keel+az*(.36+.55*b)-2.4*smoothstep(1.5,0.,abs(az-14.))*(1.-b); float gun=36.+12.*up;
  float side=(az-W)*.82, end=max(-108.-x,x-107.); float hull=smax(smax(side,(bot-p.y)*.80,4.),smax(p.y-gun,end,3.),3.5);
  float low=max(hull,p.y-(gun-8.)); r=U(r,low*.8,ENAM);
  float deck=max(hull-.4,(gun-7.)-p.y); float tray=max(max(-120.-x,x-8.),max(27.-p.y,az-19.5))-1.4; low=max(low,-tray); deck=smax(deck,-tray,2.); r=U(r,deck*.8,PAINT);
  float rub=max(abs(hull-.5)-1.3,abs(p.y-(gun-7.))-1.5)-.3; r=U(r,max(rub,-tray)*.7,PLA);
  r=U(r,max(max(abs(x+50.)-57.,abs(p.y-26.9)-1.2),az-19.4)*.9+.3*step(.5,fract(x*.16+az*.05)),RUB);
  // padded walls beside the feet, the bonnet in front
  r=U(r,cap(q,vec3(-92,37.4,23.),vec3(2,38.4,24.4),2.6),DARK);
  float o=P8(p.xy,vec2[8](vec2(2,30),vec2(6,54),vec2(20,66),vec2(44,68),vec2(66,62),vec2(98,48),vec2(103,40),vec2(90,34)))-2.; float hw=20.*sqrt(max(0.,1.-pow(clamp((x-14.)/92.,0.,1.),2.2)))-.18*max(0.,p.y-46.)+1.5; float hd=smax(o,(az-hw)*.85,6.); hd+=1.*smoothstep(1.5,.4,abs(az-.5*hw))*smoothstep(10.,26.,x); r=U(r,hd*.8,PAINT);
  r=U(r,ell(q-vec3(88,51.4,7.),vec3(7.,2.4,3.4)),LAMP);
  // the pole: two arms from the nose up to the handlebar
  r=U(r,cap(q,vec3(80,60,5.4),vec3(49,109,4.2),2.5),PAINT2); r=U(r,cap(p,vec3(80,60,-8.),vec3(80,60,8.),3.4),DARK); r=U(r,cap(p,vec3(66,82,-5.),vec3(66,82,5.),1.8),CHR); r=U(r,cap(p,vec3(74,62,0),vec3(60,87,0),1.7),CHR);
  r=U(r,disc((p-vec3(-108,18,0)).zyx,7.4,4.6,1.4),PLA); r=U(r,disc((p-vec3(-112.4,18,0)).zyx,4.8,2.8,1.),CHR); r=U(r,bx(q-vec3(-107.4,31.4,23.),vec3(1.5,1.7,3.4),.7),TAIL);
/*steer*/ r=U(r,bx(p-vec3(44.6,115.4,0),vec3(6.6,5.,7.4),2.6),PAINT2); r=U(r,cap(q,vec3(43,118.6,4),vec3(33,121.5,20),2.3),DARK); r=U(r,cap(q,vec3(35.6,121.3,16.6),vec3(30,121.5,30),2.9)+.15*sin(p.z*4.),RUB); r=U(r,bx(p-vec3(38,122,0),vec3(3.4,2.6,8.),1.6),DARK);
 }
 #endif
//== boat
 // three boats on one hull: WK 53 jet boat (Thunder), 54 ski boat (Breeze), 55 fishing boat (Pelican). 5 metres long, the water line is at y 20. The driver sits in the middle at (-22,71), the wheel is at (22,95)
 #if LAYER==0
 { float x=p.x,az=q.z; float b=clamp((x-30.)/155.,0.,1.), W=80.*sqrt(max(0.,1.-b*b*b*.99))*(1.-.07*smoothstep(-90.,-212.,x)), up=b*b*b; float gun=60.+15.*b*b, keel=1.+46.*up*b+6.*b, bot=keel+az*(.27+.42*b)-3.4*smoothstep(2.,0.,abs(az-34.))*(1.-b)-3.*smoothstep(2.,0.,abs(az-58.))*(1.-b);
  float side=(az-W+.12*max(0.,gun-p.y))*.82, end=max(-212.-x,x-186.); float hull=smax(smax(side,(bot-p.y)*.86,5.),max(p.y-gun,end),4.);
  // the deck in front, the open cockpit, the engine cover behind
  float crown=gun+9.*(1.-(az*az)/max(60.,W*W))*smoothstep(40.,80.,x); float solid=smax(smax(side,(bot-p.y)*.86,5.),smax(p.y-crown,end,3.),4.);
  float pit=smax(max(max(-104.-x,x-62.+.004*az*az),30.-p.y),az-W+11.,6.); float bay=smax(max(max(-206.-x,x+110.),44.-p.y),az-W+14.,4.);
  float d=smax(solid,-pit,2.5); 
  #if WK==53
  d=smax(d,-bay,2.);
  #elif WK==55
  d=smax(d,-smax(max(max(-196.-x,x+100.),48.-p.y),az-W+13.,5.),2.5);
  #endif
  float cut=p.y-(gun-24.+.05*x);
  #if WK==57
  // varnished wood: planks with light seams, a dark red bottom
  cut=p.y-(gun-38.+.05*x); r=U(r,max(d,cut)*.75,PAINT2); r=U(r,max(d,-cut)*.75,PAINT); { float e=abs(mod(az+11.,22.)-11.); r=U(r,max(max(max(abs(solid)-1.2,e-1.9),-(p.y-gun-.6)),min(66.-x,x+112.))*.7,WOOD); r=U(r,max(max(abs(d)-.6,abs(mod(p.y-gun,11.)-5.5)-.6),max(-cut,p.y-gun+5.))*.7,PLA); }
  #else
  r=U(r,max(d,cut)*.75,ENAM); r=U(r,max(d,-cut)*.75,PAINT);
  #endif
  float st=WK>=57?1e3:max(max(d-.6,abs(cut-3.)-3.2),-(az-W+16.)); r=U(r,st*.7,PAINT2); float rub=max(abs(hull-.3)-2.,abs(p.y-gun+3.)-2.)-.4; rub=max(rub,-(az-W+18.)); r=U(r,rub*.7,PLA);
  r=U(r,max(max(max(-103.-x,x-61.),abs(p.y-29.6)-.9),az-W+13.)+.25*sin(x*1.1)*sin(p.z*1.1),RUB);
  #if WK==53
  // two stripes along the front deck and an air scoop
  r=U(r,max(max(abs(solid)-.7,abs(az-15.)-6.),66.-x)*.7,PAINT2); { float s=smax(ell(p-vec3(96,70,0),vec3(26.,11.,17.)),-(p.y-62.),2.); s=max(s,-max(bx(p-vec3(118,76,0),vec3(20.,5.,12.),2.),-(x-100.))); r=U(r,s*.8,PAINT); }
  // engine: cover, two rows of pipes and a big intake
  r=U(r,ext(P5(p.xy,vec2[5](vec2(-196,46),vec2(-190,66),vec2(-150,74),vec2(-118,72),vec2(-114,46)))-3.,p.z,30.,6.),PAINT2); r=U(r,ext(P4(p.xy,vec2[4](vec2(-172,72),vec2(-164,92),vec2(-140,92),vec2(-134,72)))-2.,p.z,15.,4.),PLA); r=U(r,max(max(abs(x+138.)-5.,abs(p.y-83.)-6.),az-12.)-.6+.8*step(.5,fract(p.y*.3)),CHR);
  for(int i=0;i<4;i++){ float X=-126.-float(i)*17.; r=U(r,smin(cap(q,vec3(X,66,28),vec3(X-4.,72,42),3.6),cap(q,vec3(X-4.,72,42),vec3(X-13.,62,47),3.6),2.),CHR); } r=U(r,tube(q,vec3(-128,60,48),vec3(-216,54,48),5.),CHR); r=U(r,max(tube(q,vec3(-214,54,48),vec3(-228,54,48),6.),-tube(q,vec3(-210,54,48),vec3(-240,54,48),4.4)),CHR);
  // the bars over the cockpit, with lights
  { float h=min(cap(q,vec3(-98,56,66),vec3(-108,126,46),3.2),cap(p,vec3(-108,126,-46),vec3(-108,126,46),3.2)); h=min(h,cap(q,vec3(-108,126,44),vec3(-168,62,56),2.8)); r=U(r,h,CHR); for(int i=0;i<2;i++){ vec3 e=q-vec3(-105,134,14.+float(i)*20.); r=U(r,disc(e.zyx,6.4,4.,1.4),PLA); r=U(r,disc((e-vec3(3.6,0,0)).zyx,5.,1.2,.4),LAMP); } }
  #elif WK==54
  // ski boat: a tower to pull from, a soft deck at the back, a bench, a platform to climb out on and two boards on the tower
  { vec3 t=vec3(-14,158,0); float h=min(cap(q,vec3(34,64,68),vec3(-4,152,44),3.4),cap(q,vec3(-62,62,72),vec3(-22,152,44),3.4)); h=min(h,cap(q,vec3(-4,152,44),vec3(-22,152,44),3.4)); h=min(h,min(cap(p,vec3(-4,152,-44),vec3(-4,156,44),3.),cap(p,vec3(-22,152,-44),vec3(-22,156,44),3.))); h=min(h,cap(q,vec3(16,106,58),vec3(-42,106,58),2.4)); r=U(r,h,CHR); r=U(r,cap(p,vec3(-13,154,0),vec3(-13,166,0),2.6),CHR); r=U(r,length(p-vec3(-13,168,0))-4.6,CHR);
    for(int i=0;i<2;i++){ vec3 e=q-vec3(-1,160,14.+float(i)*17.); r=U(r,disc(e.zyx,6.,4.6,1.4),PLA); r=U(r,disc((e-vec3(4.4,0,0)).zyx,4.6,1.2,.4),LAMP); }
    vec3 e=q-vec3(-14,118,66); e.xy=rot(.16)*e.xy; float k=clamp(abs(e.x)/56.,0.,1.); float w=max(length(vec2(max(abs(e.x)-38.,0.),e.y))-16.,abs(e.z-.004*e.x*e.x)-1.5)-.5; r=U(r,w*.8,p.z>0.?PAINT:PAINT2); r=U(r,bx(vec3(abs(e.x)-16.,e.y,e.z-3.4),vec3(5.,8.,2.2),1.),PLA); r=U(r,cap(e,vec3(0,-10,-8),vec3(0,14,1),1.6),CHR); }
  { float c=smax(ext(P4(p.xy,vec2[4](vec2(-198,56),vec2(-196,72),vec2(-118,74),vec2(-110,56)))-3.,p.z,64.,7.),az-W+10.,5.); c+=.6*smoothstep(1.2,.2,min(abs(abs(p.z)-22.),abs(x+156.))); r=U(r,c*.85,SEAT); float b=smax(ext(P6(p.xy,vec2[6](vec2(-104,30),vec2(-110,82),vec2(-100,84),vec2(-92,58),vec2(-66,57),vec2(-66,30)))-2.4,p.z,62.,6.),az-W+12.,4.); b+=.6*smoothstep(1.2,.2,abs(abs(p.z)-21.)); r=U(r,b*.85,SEAT); }
  r=U(r,max(bx(p-vec3(-232,30,0),vec3(22.,2.6,62.),2.),0.-p.y)+.25*sin(x*1.1)*step(29.,p.y),RUB); r=U(r,cap(q,vec3(-208,22,40),vec3(-232,28,40),2.4),CHR); r=U(r,max(max(abs(solid)-.7,abs(az-30.+.10*(x-66.))-3.),66.-x)*.7,PAINT2);
  #elif WK==57
  // 1930s runabout: long closed deck, engine hatches with chrome hinges, chrome on the bow, a flag pole
  r=U(r,max(max(abs(solid)-1.4,az-2.2),62.-x)*.7,CHR); r=U(r,max(abs(hull)-1.6,max(166.-x,az-3.4))*.7,CHR); for(int i=0;i<2;i++){ float X=-128.-float(i)*46.; float h=max(max(abs(solid)-1.2,abs(max(abs(x-X)-20.,az-34.))-.8),-(p.y-gun)); r=U(r,h*.7,PLA); for(int j=0;j<2;j++) r=U(r,bx(q-vec3(X-10.+float(j)*20.,gun+8.,6.),vec3(3.,1.4,3.),.6),CHR); }
  for(int i=0;i<4;i++) r=U(r,ell(q-vec3(-120.-float(i)*18.,gun+5.,46.),vec3(6.,4.,3.4)),CHR); r=U(r,cap(p,vec3(-206,64,0),vec3(-214,106,0),1.6),CHR); r=U(r,length(p-vec3(-214.4,108,0))-2.6,CHR); r=U(r,cap(p,vec3(178,72,0),vec3(181,92,0),1.4),CHR); r=U(r,smax(ell(p-vec3(128,81,0),vec3(13.,5.6,5.6)),p.x-136.,1.),CHR); r=U(r,ell(p-vec3(134,81,0),vec3(5.,4.6,4.6)),LAMP);
  { float b2=smax(ext(P6(p.xy,vec2[6](vec2(-104,30),vec2(-110,80),vec2(-100,82),vec2(-92,56),vec2(-66,55),vec2(-66,30)))-2.4,p.z,62.,6.),az-W+12.,4.); b2+=.6*smoothstep(1.4,.3,abs(mod(p.z+6.,12.)-6.)); r=U(r,b2*.85,SEAT); }
  #elif WK==58
  // electric boat on foils: sharp dark deck, light lines, sun bed, three legs down to the wings
  r=U(r,max(max(abs(solid)-.8,(az-W*.62)),70.-x)*.7,PLA); { float l1=max(abs(hull)-1.8,abs(p.y-gun+11.)-1.8); l1=max(l1,-(az-W*.4)); r=U(r,l1*.7,LAMP); }
  { float c=smax(ext(P4(p.xy,vec2[4](vec2(-200,56),vec2(-198,68),vec2(-120,72),vec2(-112,56)))-3.,p.z,62.,7.),az-W+10.,5.); c+=.6*smoothstep(1.4,.3,min(abs(abs(p.z)-21.),abs(x+156.))); r=U(r,c*.85,SEAT); }
  { float g=ext(max(abs(x-34.-.10*(p.y+10.))-9.,max(-64.-p.y,p.y-54.)),az-84.,2.2,1.6); r=U(r,g*.8,DARK); r=U(r,bx(q-vec3(36,44,84.),vec3(15.,13.,6.),3.),PLA); float sp=az/86.; float ch=11.-3.*sp*sp; float w=max(max(abs(x-28.+5.*sp*sp)-ch,abs(p.y+63.-4.*sp*sp)-2.4*(.5+.5*smoothstep(-ch,ch,x-28.))),az-87.); r=U(r,w*.7,PAINT2);
    float b3=max(ext(abs(x+184.)-9.,p.z,2.2,1.6),max(-64.-p.y,p.y-26.)); r=U(r,b3*.8,DARK); r=U(r,ell(p-vec3(-188,-56,0),vec3(26.,7.,7.)),PLA); for(int i=0;i<3;i++){ vec3 u=p-vec3(-215,-56,0); u.yz=rot(float(i)*2.094)*u.yz; r=U(r,ell(u-vec3(0,9,0),vec3(2.4,10.,4.)),CHR); } float s2=az/50.; r=U(r,max(max(abs(x+178.+4.*s2*s2)-8.*(1.-.4*s2*s2),abs(p.y+63.)-1.9),az-50.)*.7,PAINT2); }
  { float X=70.-.0062*p.z*p.z-1.5*(p.y-72.); float w=max(max(abs(x-X)*.55-.9,az-58.),max(70.-p.y,p.y-104.+.008*p.z*p.z)); r=U(r,w*.8-.2,INSIDE); }
  #else
  // fishing boat: a roof over the wheel, an outboard motor, a work deck with a bench box, rods in their holders and a round net
  { float h=min(cap(q,vec3(58,62,46),vec3(40,196,42),2.8),cap(q,vec3(-66,56,58),vec3(-58,196,46),2.8)); h=min(h,cap(q,vec3(44,176,43),vec3(-59,176,46),2.)); r=U(r,h,CHR); float rf=bx(p-vec3(-10,200.-.0048*p.z*p.z,0),vec3(66.,2.6,56.),2.6); r=U(r,rf,PAINT); r=U(r,bx(p-vec3(-10,195.6-.0048*p.z*p.z,0),vec3(62.,1.4,52.),1.),ENAM); for(int i=0;i<4;i++){ vec3 e=p-vec3(-74,203,(float(i)-1.5)*24.); r=U(r,max(cap(e,vec3(0,-8,0),vec3(-8,14,0),3.2),-cap(e,vec3(0,0,0),vec3(-12,26,0),2.2)),CHR); } }
  { vec3 e=p-vec3(-236,78,0); float c=smax(ell(e-vec3(0,6,0),vec3(25.,24.,17.)),-(e.y+8.),4.); r=U(r,c*.85,PAINT2); r=U(r,max(abs(c)-.8,abs(e.y-2.)-2.)*.8,PAINT); r=U(r,ext(P4(p.xy,vec2[4](vec2(-250,72),vec2(-222,72),vec2(-226,8),vec2(-244,8)))-1.,p.z,6.,3.),PLA); r=U(r,bx(p-vec3(-216,56,0),vec3(8.,14.,12.),2.),PLA); r=U(r,cap(p,vec3(-250,4,0),vec3(-222,4,0),5.4),PLA); r=U(r,bx(p-vec3(-236,16,0),vec3(16.,1.,11.),.6),PLA); for(int i=0;i<3;i++){ vec3 u=p-vec3(-254,4,0); u.yz=rot(float(i)*2.094)*u.yz; r=U(r,ell(u-vec3(0,9,0),vec3(2.2,9.,4.6)),CHR); } r=U(r,cap(p,vec3(-214,76,0),vec3(-188,86,10),2.),PLA); }
  r=U(r,max(max(max(-195.-x,x+102.),abs(p.y-47.8)-.9),az-W+15.)+.25*sin(x*1.1)*sin(p.z*1.1),RUB); r=U(r,bx(p-vec3(-122,56,0),vec3(18.,12.,40.),4.)+.4*smoothstep(1.,.2,abs(p.y-60.)),ENAM); r=U(r,bx(p-vec3(-122,70,0),vec3(17.,2.6,39.),2.4),SEAT);
  { float z=-60.; vec3 e=p-vec3(-160,66,z); r=U(r,max(max(tube(p,vec3(-160,50,z),vec3(-160,76,z),13.),-tube(p,vec3(-160,54,z),vec3(-160,90,z),11.)),p.y-76.),PAINT); vec3 n=p-vec3(-186,96,52); r=U(r,length(vec2(length(n.xy)-15.,n.z))-1.3,CHR); float web=max(abs(n.z+6.*(1.-dot(n.xy,n.xy)/225.))-.5,length(n.xy)-15.); web=max(web,min(abs(fract(n.x*.22)-.5),abs(fract(n.y*.22)-.5))*4.-1.); r=U(r,web*.5,ENAM); r=U(r,cap(p,vec3(-184,82,52),vec3(-176,48,52),1.6),ALU); }
  for(int i=0;i<2;i++){ vec3 a=vec3(-150.-float(i)*30.,56,64), t=vec3(-196.-float(i)*30.,206,78); r=U(r,cone(q,a,t,1.9,.5),DARK); r=U(r,cap(q,mix(a,t,.02),mix(a,t,.2),2.6),PLA); r=U(r,disc(q-mix(a,t,.24)-vec3(5,0,0),5.,3.,1.),CHR); }
  #endif
  // seats: the driver in the middle, two friends behind in the jet boat
  for(int i=0;i<(WK==53?2:1);i++){ vec3 e=i==0?p:vec3(p.x+52.,p.y,q.z-36.); float w=17.+3.*smoothstep(40.,80.,e.y); float c=ext(P5(e.xy,vec2[5](vec2(-40,30),vec2(-38,56),vec2(4,58),vec2(6,48),vec2(0,30)))-2.,e.z,17.,4.); c=smin(c,ext(P4(e.xy,vec2[4](vec2(-36,50),vec2(-52,104),vec2(-44,107),vec2(-26,56)))-3.,e.z,17.-3.*smoothstep(80.,106.,e.y),5.),4.); c=smax(c,-cap(e,vec3(-4,69,0),vec3(-34,69,0),12.5),4.); c+=.5*smoothstep(1.,.2,abs(abs(e.z)-8.)); r=U(r,c*.85,SEAT); }
  // dash, windscreen, nozzle, cleats, lamps
  r=U(r,smax(ext(P5(p.xy,vec2[5](vec2(44,40),vec2(38,76),vec2(46,88),vec2(66,84),vec2(72,60)))-2.,p.z,60.,6.),az-W+12.,3.),PLA); for(int i=0;i<3;i++){ vec3 e=p-vec3(40.,82.,float(i-1)*15.); e.xy=rot(-.5)*e.xy; r=U(r,disc(e.zyx,5.6,3.4,.8),CHR); r=U(r,disc((e+vec3(3.,0,0)).zyx,4.4,1.2,.3),LAMP); }
  #if WK!=58
  { float X=74.-.0062*p.z*p.z-.55*(p.y-72.); float w=max(max(abs(x-X)*.8-.9,az-60.),max(70.-p.y,p.y-(97.-.004*p.z*p.z))); r=U(r,w*.8-.2,DARK); float t=max(max(abs(x-X)*.8-1.4,az-61.),abs(p.y-(97.-.004*p.z*p.z))-1.2); r=U(r,t*.8-.2,CHR); }
  #endif
  #if WK==53
  r=U(r,disc((p-vec3(-216,18,0)).zyx,13.,8.,2.),PLA); r=U(r,disc((p-vec3(-226,18,0)).zyx,8.6,4.,1.4),CHR);
  #endif
  r=U(r,bx(q-vec3(-212.6,44,40),vec3(1.4,3.,9.),1.),TAIL); r=U(r,ell(q-vec3(150,64,24),vec3(9.,3.4,5.)),LAMP);
  // the wheel turns round its own middle
/*steer*/ { vec3 e=p-vec3(22,95,0); vec3 n=normalize(vec3(.87,-.5,0)); float a=dot(e,n), l=length(e-n*a); float t=length(vec2(l-17.,a))-1.9; r=U(r,t,RUB); vec3 u=vec3(.5,.87,0); float y=dot(e,u); float s=max(min(abs(y)-1.6,max(abs(e.z)-1.8,y)),max(l-16.,abs(a)-.8))-.3; r=U(r,s*.8,CHR); r=U(r,max(l-4.4,abs(a)-1.6)-.5,PAINT2); r=U(r,cap(p,vec3(24,94,0),vec3(46,81,0),2.6),DARK); }
 }
 #endif

