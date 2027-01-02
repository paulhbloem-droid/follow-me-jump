// The camel of the desert places in the 3D drive (3d/camels.js). Built by: node tools/cruise3d/mesh.js camel
// Starts with the helpers of city.glsl. x is forwards, y up, z to the side; 80 units are one metre: 1.85 m at the shoulder, the hump 2.15 m. It stands straight; 3d/camels.js bends it at the joints named in BONES there, so joints and lengths must stay the same in both.
// KIND: 1 the camel, 2 its saddle with the woven rug. The zone (ZN) is 1 for fur, which gets each camel's own shade, 2 for everything else
float cu(vec3 p,vec3 a,vec3 b,vec3 c,vec3 d,float r1,float r2,float sq){ float m=1e3; vec3 o=a; float ro=r1; for(int i=1;i<=9;i++){ float t=float(i)/9.,s=1.-t; vec3 n=s*s*s*a+3.*s*s*t*b+3.*s*t*t*c+t*t*t*d; float rn=mix(r1,r2,pow(t,.7)); m=smin(m,cone(vec3(p.xy,p.z*sq),o,n,ro,rn),2.); o=n; ro=rn; } return m/max(1.,sq); }
float strands(vec3 p,float f){ return ns(vec3(p.x*f+p.y*.12,p.y*f*.22,p.z*f)); }
float barrel(vec3 p){ float b=ell(p-vec3(10,119,0),vec3(50,27,22)); b=smin(b,ell(p-vec3(37,118,0),vec3(25,31,19.5)),12.); b=smin(b,ell(p-vec3(-38,124,0),vec3(27,23,18.5)),14.); return b; }
float humpD(vec3 p){ vec3 q=p-vec3(-6,143,0); q.x+=.10*max(q.y,0.); return ell(q,vec3(33.,30.,14.5)); }
#if KIND==1
#define EYE vec3(112.,194.5,6.9)
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); float b=smin(barrel(p),humpD(p),15.);
 b=smin(b,cu(p,vec3(50,116,0),vec3(84,92,0),vec3(88,136,0),vec3(98,186,0),17.,7.4,1.22),13.);   // the neck: down from the chest, then up in a curve
 b=smin(b,ell(p-vec3(46,90,0),vec3(11,10,9)),9.);   // the pad on the chest it lies on
 // head: long and low, the nose split above the lips
 float h=ell(p-vec3(106,191,0),vec3(14.,9.6,8.)); h=smin(h,cone(p*vec3(1,1,1.06),vec3(112,189.5,0),vec3(131,184.5,0),7.6,5.9),5.); h=smin(h,ell(p-vec3(134,183.4,0),vec3(7.6,6.3,5.9)),4.); h=smin(h,ell(p-vec3(127,178.2,0),vec3(10.5,4.6,4.9)),3.4); h=smin(h,ell(q-vec3(110,197.3,6.2),vec3(6.5,2.6,2.6)),3.);
 h+=.45*exp(-pow((p.y-mix(180.4,179.6,smoothstep(122.,138.,p.x)))/.7,2.))*smoothstep(116.,121.,p.x);   // the mouth
 h+=1.1*exp(-pow(p.z/.7,2.))*smoothstep(138.,140.5,p.x)*step(180.,p.y); h+=1.3*exp(-pow(length((q.xy-vec2(135.5,187.)-vec2(z-3.)*.3)*vec2(.55,1.4))/1.3,2.))*step(1.8,z);   // lip and nostrils
 b=smin(b,h,6.);
 { vec3 e=q-vec3(97.5,199.,6.2); e.xy=mat2(.88,.47,-.47,.88)*e.xy; b=smin(b,smax(ell(e,vec3(3.6,7.2,3.4)),-ell(e-vec3(2.6,.9,1.6),vec3(2.,4.6,1.7)),1.),2.); }   // small round ears
 // front leg: straight, with a broad knee
 float l=cone(q,vec3(34,106,11.5),vec3(33,86,12.),12.5,8.6); l=smin(l,cone(q,vec3(33,86,12.),vec3(35.5,52,11.6),8.2,5.1),5.); l=smin(l,ell(q-vec3(36.4,51,11.6),vec3(6.9,8.4,6.5)),4.); l=smin(l,cone(q,vec3(35.8,46,11.6),vec3(34.6,13,11.6),4.6,3.7),4.); l=smin(l,ell(q-vec3(34.8,12.5,11.6),vec3(5.4,5.2,5.1)),3.);
 b=smin(b,l,7.);
 // back leg: a big thigh, high and narrow, then the hock
 l=cone(vec3(q.xy,(q.z-10.)*1.25+10.),vec3(-42,119,10.),vec3(-33,88,11.5),17.5,9.6)*.85; l=smin(l,cone(q,vec3(-33,88,11.5),vec3(-51,54,11.),8.6,4.9),6.); l=smin(l,ell(q-vec3(-51.5,53,11.),vec3(6.6,7.8,5.2)),4.); l=smin(l,cone(q,vec3(-51,50,11.),vec3(-47.5,13,11.),4.7,3.7),4.); l=smin(l,ell(q-vec3(-47.3,12.5,11.),vec3(5.2,5.,4.9)),3.);
 b=smin(b,l,7.);
 for(int i=0;i<2;i++){ vec3 f=q-vec3(i==0?38.5:-43.,0.,i==0?11.6:11.); float pd=smax(ell(f-vec3(0,3.2,0),vec3(10.4,5.,8.8)),.25-f.y,1.); pd+=.9*exp(-pow(f.z/.8,2.))*smoothstep(3.,7.,f.x); b=smin(b,pd,3.); }   // wide soft feet with two toes
 { float t=cone(p,vec3(-62,127,0),vec3(-71,108,0),3.8,2.4); t=smin(t,cone(p,vec3(-71,108,0),vec3(-72,84,0),2.2,1.6),2.); t=smin(t,ell(p-vec3(-72,77,0),vec3(3.2,9.5,3.2)),2.5); b=smin(b,t,3.); }
 // shaggy: the top of the hump, the throat, the shoulders, the brow
 float fz=smoothstep(20.,0.,abs(length(p.xy-vec2(-6,168))-4.))*.9+smoothstep(0.,16.,p.x-66.)*smoothstep(184.,150.,p.y)*smoothstep(4.,-9.,(p.x-84.)*-.9+(p.y-130.)*.25)+.55*smoothstep(22.,6.,length(p.xy-vec2(38,122)))+.8*smoothstep(8.,2.,length(p.xy-vec2(101,201))); b+=(.5-strands(p,.85))*1.5*clamp(fz,0.,1.)+(.5-strands(p+9.,.6))*.55*smoothstep(10.,30.,p.y)*step(p.x,104.);
 vec2 r=vec2(b*.8,1.); r=U(r,length(q-EYE)-2.5,2.); return r; }
float ZN=0.;
vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ vec2 m=map(p); vec3 q=vec3(p.xy,abs(p.z)); me=0.; ro=.92; ZN=m.y<1.5?1.:2.; if(m.y>1.5){ ro=.08; return vec3(.012,.007,.004); }
 float s=strands(p,1.1),g=ns(p*.13)*.6+ns(p*.05+4.)*.4; vec3 c=vec3(.52,.335,.175)*(.72+.34*s+.34*(g-.5)+.1);
 c=mix(c,vec3(.25,.135,.06)*(.7+.6*s),.75*clamp(smoothstep(154.,172.,p.y)*step(p.x,40.)+smoothstep(192.,201.,p.y)*step(p.x,106.)*step(70.,p.x)+smoothstep(70.,82.,p.x)*smoothstep(-.1,-.75,n.y-n.x*.6)*step(p.y,178.)+smoothstep(88.,76.,p.y)*step(p.x,-66.),0.,1.));   // darker on the hump, the crown, the beard and the tail
 c=mix(c,vec3(.68,.52,.34)*(.8+.3*s),.7*smoothstep(-.15,-.7,n.y)*step(70.,p.y)*step(p.x,66.)+.45*smoothstep(70.,20.,p.y)*step(p.y,70.)); c=mix(c,vec3(.72,.57,.40),.55*smoothstep(122.,134.,p.x));
 float kn=min(length((q-vec3(42,51,11.6))*vec3(1,.7,1)),min(length(q-vec3(46,80,0)),length((q-vec3(-57,55,11))*vec3(1,.7,1)))); c=mix(c,vec3(.20,.13,.085),.75*smoothstep(7.,3.,kn)); c=mix(c,vec3(.16,.11,.08),smoothstep(3.6,1.6,p.y)*.8);   // bare pads on the joints
 float e=length((q-EYE)*vec3(1,1.15,1)); c=mix(c,vec3(.07,.04,.022),smoothstep(5.,2.7,e)*.9); c=mix(c,vec3(.05,.03,.02),smoothstep(.1,.9,smoothstep(1.3,.4,abs(p.y-mix(180.4,179.6,smoothstep(122.,138.,p.x))))*step(120.,p.x)*.8));
 c=mix(c,vec3(.05,.03,.025),smoothstep(1.9,.6,length((q.xy-vec2(135.5,187.)-vec2(q.z-3.)*.3)*vec2(.55,1.4)))*step(1.8,q.z)); return c; }
#else
// a riding saddle on the hump: thick woven rugs hanging down both sides, a cushion, a wooden horn in front and behind, tassels
float cloak(vec3 p){ return min(smin(barrel(p),humpD(p),15.),1e3); }
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); float d=cloak(p); vec2 r=vec2(1e3,0);
 float wv=.35*sin(p.x*.9)*sin(p.y*.7); float rug=smax(abs(d-2.2)-1.1+wv*.3,max(abs(p.x+6.)-33.-.05*(150.-p.y),98.+1.2*sin(p.x*.5)-p.y),1.); r=U(r,rug,1.);
 float up=smax(abs(d-4.4)-1.3,max(abs(p.x+6.)-23.,128.-p.y),1.2); r=U(r,up,2.);
 { float cu2=smax(ell(p-vec3(-7,172.5,0),vec3(25.,8.,15.5)),-ell(p-vec3(-7,190,0),vec3(19.,14.,30.)),4.); r=U(r,cu2,3.); }
 r=U(r,cone(p,vec3(15,168,0),vec3(21,189,0),3.1,2.),4.); r=U(r,length(p-vec3(21.4,191,0))-3.5,5.); r=U(r,smax(ell(p-vec3(-31.5+.1*(p.y-172.),174,0),vec3(3.2,15.5,13.)),168.-p.y,1.),4.);
 r=U(r,smax(abs(d-5.6)-.8,max(abs(p.x-3.)-2.6,-(p.y-96.)),.6),6.);   // the girth
 for(int i=0;i<6;i++){ float x=-34.+11.2*float(i); vec3 t=q-vec3(x,96.5,0.); float dz=cloak(vec3(x,98.,z))-3.; r=U(r,max(length(vec2(t.x,dz))-1.9-.05*(-t.y),abs(t.y+5.)-5.5)*.8,5.); }
 r.x*=.75; return r; }
float ZN=0.;
vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ float m=map(p).y; me=0.; ro=.95; ZN=2.; float w=.85+.25*ns(p*2.1); vec3 red=vec3(.42,.035,.028),ink=vec3(.022,.032,.10),cream=vec3(.72,.58,.36),gold=vec3(.72,.38,.045),teal=vec3(.02,.20,.20);
 if(m<1.5){ float y=p.y-98.; vec3 c=red; float k=mod(y,26.); if(k<3.) c=cream; else if(k<5.) c=ink; else if(k>10.&&k<20.){ float u=abs(mod(p.x+6.,10.)-5.)+abs(k-15.); c=u<2.?cream:u<3.6?gold:u<5.?ink:red; } else if(k>22.5) c=teal; if(abs(p.x+6.)>29.+.05*(150.-p.y)) c=mix(cream,ink,step(.5,fract(y*.17))); return c*w; }
 if(m<2.5){ float k=mod(p.x+6.,9.); return (k<1.4?gold:k<2.6?cream:ink*1.3)*w; }
 if(m<3.5){ ro=.6; return vec3(.24,.085,.03)*(.8+.4*ns(p*.5)); }
 if(m<4.5){ ro=.45; return vec3(.20,.085,.032)*(.7+.5*ns(vec3(p.x*1.5,p.y*.2,p.z*1.5))); }
 if(m<5.5){ ro=p.y>150.?.35:.95; me=p.y>150.?.9:0.; return p.y>150.?vec3(.80,.52,.16):(mod(p.x+34.,22.4)<11.2?gold:red)*w; } ro=.7; return vec3(.14,.06,.025)*w; }
#endif
