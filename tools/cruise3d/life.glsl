// More life for the city of the 3D drive (3d/life.js). Built by: node tools/cruise3d/mesh.js life
// Starts with the helpers of city.glsl. x is forwards, y up, z to the side; 80 units are one metre (the big things use 20 units a metre).
// KIND: 1 dog, 2 pigeon with its wings out, 3 pony of the merry-go-round, 4 giant dinosaur made of hedge, 5 digger, 6 giant donut, 7 giant ice cream, 8 giant burger.
// The zone (ZN): 1 the dog's own coat, 2 its legs, 3 its tail; 4 the wings of a pigeon.
float cap(vec3 p,vec3 a,vec3 b,float r){ return cone(p,a,b,r,r); }
float cylY(vec3 p,float r,float h,float e){ vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+e; return length(max(d,0.))+min(max(d.x,d.y),0.)-e; }
#if KIND==1
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float b=ell(p-vec3(9,36,0),vec3(13.,10.5,8.6)); b=smin(b,ell(p-vec3(-9,37,0),vec3(13.,8.,7.)),6.); b=smin(b,cone(p,vec3(16,40,0),vec3(26,53,0),6.8,5.),5.);
 vec3 h=p-vec3(29,57,0); float hd=ell(h,vec3(8.4,7.4,6.8)); hd=smin(hd,cone(h,vec3(4,-2,0),vec3(15,-3.6,0),4.2,3.),3.); b=smin(b,hd,2.5); b+=.35*(ns(p*.9)-.5); r=U(r,b,1.);
 float e=ell(q-vec3(26.,57.5,7.2),vec3(4.2,7.2,2.)); r=U(r,e,3.);
 float L=smin(ell(q-vec3(-15,31,5.),vec3(6.4,9.,3.6)),cone(q,vec3(-16,27,5.2),vec3(-20,14,5.4),3.6,2.3),2.); L=smin(L,cone(q,vec3(-20,14,5.4),vec3(-17.5,3,5.4),2.3,2.),1.4); L=smin(L,ell(q-vec3(-15.6,2.3,5.4),vec3(4.,2.3,2.6)),1.);
 float F=cone(q,vec3(14,32,5.6),vec3(13.6,3,5.8),3.7,2.1); F=smin(F,ell(q-vec3(15.4,2.3,5.8),vec3(4.,2.3,2.6)),1.); r=U(r,min(L,F),2.);
 float t=cone(p,vec3(-20,41,0),vec3(-29,50,0),2.6,2.3); t=smin(t,cone(p,vec3(-29,50,0),vec3(-32,61,0),2.3,1.),2.); r=U(r,t,4.);
 r=U(r,ell(h-vec3(16.6,-2.4,0),vec3(2.,1.8,2.2)),5.); r=U(r,ell(vec3(h.xy,abs(h.z))-vec3(6.6,1.8,3.8),vec3(1.4,1.5,1.3)),5.); { vec3 k=p-vec3(21.4,47,0); float u=dot(k,normalize(vec3(10,13,0))); vec3 w=k-u*normalize(vec3(10,13,0)); r=U(r,max(abs(length(w)-6.3)-.8,abs(u)-1.6),6.); }
 return r; }
#elif KIND==2
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0); float b=ell(p-vec3(0,10,0),vec3(9.,5.4,4.8)); b=smin(b,cone(p,vec3(6,12,0),vec3(9.4,17.5,0),3.6,2.5),2.6); b=smin(b,ell(p-vec3(10.2,18.4,0),vec3(3.1,2.7,2.5)),1.); r=U(r,b,1.);
 float t=bx(p-vec3(-12.5,10.4,0),vec3(6.5,.7,3.2+.18*max(0.,-p.x-8.)),.6); r=U(r,t,2.); float w=max(ell(q-vec3(.6-.1*(z-10.),11.8,12.),vec3(6.6-.12*z,1.1,14.5)),2.-z); r=U(r,w,3.);
 r=U(r,cone(p,vec3(12.4,18.2,0),vec3(15.6,17.4,0),.8,.35),4.); r=U(r,ell(vec3(p.xy,z)-vec3(11.4,19.,2.1),vec3(.6)),5.); r=U(r,cone(q,vec3(.6,6,1.8),vec3(1.2,.5,2.),.55,.5),4.); return r; }
#elif KIND==3
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0); float b=ell(p-vec3(14,64,0),vec3(18.,15.,12.)); b=smin(b,ell(p-vec3(-16,65,0),vec3(18.,15.5,13.)),8.); b=smin(b,cone(p,vec3(22,72,0),vec3(40,100,0),11.,6.6),8.);
 vec3 h=p-vec3(43,106,0); float hd=smin(ell(h,vec3(9.,8.4,6.2)),cone(h,vec3(4,-3,0),vec3(20,-14,0),6.,4.6),4.); b=smin(b,hd,3.); b=smin(b,cone(vec3(h.xy,abs(h.z)),vec3(-3,6,3.6),vec3(-3,14,4.4),2.4,.6),1.);
 float f=min(cone(p,vec3(20,56,7),vec3(36,44,7),6.,4.2),cone(p,vec3(36,44,7),vec3(28,26,7),4.2,3.4)); f=min(f,min(cone(p,vec3(20,56,-7),vec3(28,36,-7),6.,4.2),cone(p,vec3(28,36,-7),vec3(16,22,-7),4.2,3.4))); f=min(f,min(cone(p,vec3(-22,58,8),vec3(-32,38,8),7.,4.4),cone(p,vec3(-32,38,8),vec3(-46,24,8),4.4,3.4))); f=min(f,min(cone(p,vec3(-22,58,-8),vec3(-24,36,-8),7.,4.4),cone(p,vec3(-24,36,-8),vec3(-38,20,-8),4.4,3.4))); b=smin(b,f,3.); r=U(r,b,1.);
 float hv=min(min(cone(p,vec3(28,26,7),vec3(27,21,7),4.2,4.8),cone(p,vec3(16,22,-7),vec3(12,19,-7),4.2,4.8)),min(cone(p,vec3(-46,24,8),vec3(-50,21,8),4.2,4.8),cone(p,vec3(-38,20,-8),vec3(-42,17,-8),4.2,4.8))); r=U(r,hv,3.);
 float m=cone(p,vec3(36,112,0),vec3(20,84,0),4.6,5.6)+.5*sin(p.y*.9+p.x*.6); m=max(m,z-3.6-.8*sin(p.x*.4)); m=min(m,ell(h-vec3(4,9.,0),vec3(6.,4.6,3.))); float t=smin(cone(p,vec3(-31,74,0),vec3(-46,70,0),3.6,5.4),cone(p,vec3(-46,70,0),vec3(-52,44,0),5.4,2.),3.)+.5*sin(p.z*2.+p.x); r=U(r,min(m,t),2.);
 float sd=max(ell(p-vec3(-2,68,0),vec3(15.,14.5,14.6)),-(p.y-70.+.03*p.x*p.x*0.)); r=U(r,sd,4.); r=U(r,smin(ell(p-vec3(-15,83,0),vec3(3.,6.,8.)),ell(p-vec3(9,81,0),vec3(3.,4.6,4.)),1.),4.); r=U(r,max(abs(length(vec2(p.x-24.,p.y-66.)*vec2(1.,.6))-10.)-1.4,abs(z-10.)-3.),5.); r=U(r,ell(vec3(h.xy,abs(h.z))-vec3(4.,1.6,5.5),vec3(1.9,1.9,1.2)),6.); { vec3 k=vec3(h.xy,abs(h.z)); r=U(r,max(abs(dot(k-vec3(12,-8,0),normalize(vec3(16,-11,0))))-1.1,length(k.yz-vec2(-8.5,0))-6.8),5.); }
 r=U(r,length(p.xz-vec2(2,0))-2.2+.7*sin(atan(p.z,p.x-2.)*2.+p.y*.35),7.); return r; }
#elif KIND==4
// 20 units a metre: about 14 m long and 9 m high
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0); float b=ell(p-vec3(0,74,0),vec3(58.,38.,33.)); b=smin(b,cone(p,vec3(38,86,0),vec3(82,138,0),23.,12.),20.); b=smin(b,cone(p,vec3(82,138,0),vec3(100,164,0),12.,9.),8.); b=smin(b,smin(ell(p-vec3(111,170,0),vec3(16.,10.,10.)),ell(p-vec3(121,166,0),vec3(11.,7.,8.6)),5.),7.);
 b=smin(b,cone(p,vec3(-40,74,0),vec3(-92,46,0),25.,11.),18.); b=smin(b,cone(p,vec3(-92,46,0),vec3(-142,34,8),11.,3.5),8.); b=smin(b,cone(q,vec3(30,58,19),vec3(33,0,21),16.,13.),10.); b=smin(b,cone(q,vec3(-30,58,19),vec3(-33,0,21),18.,14.),10.);
 for(int i=0;i<9;i++){ float t=float(i)/8.; vec3 c=mix(vec3(62,128,0),vec3(-88,62,0),t); c.y+=15.*sin(t*3.14)-3.; b=smin(b,ell(p-c,vec3(7.,9.,3.4)),3.); }
 b=smax(b,-(length(vec2(p.x-124.,(p.y-164.)*2.2+.0*z))-0.),.1); b+=2.6*(ns(p*.16)-.5)+2.2*(ns(p*.42)-.5)+1.*(ns(p*1.1)-.5); r=U(r,b*.8,1.); r=U(r,ell(q-vec3(114,175,8.6),vec3(3.4,3.6,2.4)),2.); return r; }
#elif KIND==5
// a digger, 40 units a metre: 7 m long
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 { vec2 t=vec2(max(abs(p.x)-52.,0.)*sign(p.x),p.y-17.); float tr=max(length(t)-16.5+.9*step(.5,fract((abs(p.x)<52.?p.x:atan(t.y,t.x)*17.)*.14)),abs(z-38.)-11.); r=U(r,tr,3.); r=U(r,max(length(t)-11.5,abs(z-38.)-11.6),2.); } r=U(r,bx(p-vec3(0,20,0),vec3(34.,7.,30.),2.),2.); r=U(r,cylY(p-vec3(0,34,0),22.,8.,2.),2.);
 float b=bx(p-vec3(-16,58,0),vec3(52.,17.,42.),6.); b=smax(b,-(p.x+76.-abs(p.z)*.0),4.); b=smin(b,bx(p-vec3(-48,66,0),vec3(22.,17.,41.),8.),4.); r=U(r,b,1.);
 float c=bx(p-vec3(8,88,-22),vec3(25.,31.,18.),5.); r=U(r,c,1.); r=U(r,bx(p-vec3(9,94,-22),vec3(25.8,19.,14.),3.),4.); r=U(r,bx(p-vec3(8,94,-22),vec3(19.,19.,18.7),3.),4.); r=U(r,cap(p,vec3(-46,80,24),vec3(-46,100,24),3.),2.);
 vec3 a=p-vec3(0,0,8); float s1=max(cone(a,vec3(26,66,0),vec3(72,128,0),9.,10.),abs(a.z)-7.), s2=max(cone(a,vec3(72,128,0),vec3(122,104,0),10.,8.),abs(a.z)-7.), s3=max(cone(a,vec3(110,118,0),vec3(142,44,0),8.,5.),abs(a.z)-5.5); r=U(r,min(s1,min(s2,s3)),1.);
 r=U(r,min(cap(a,vec3(34,64,10.),vec3(76,112,10.),3.),cap(a,vec3(34,64,-10.),vec3(76,112,-10.),3.)),5.); r=U(r,cap(a,vec3(84,140,0),vec3(116,122,0),3.4),5.); r=U(r,cap(a,vec3(124,100,0),vec3(134,52,0),2.6),5.);
 { vec3 k=a-vec3(136,26,0); float o=length(k.xy*vec2(1.,.95))-21.; float bk=max(max(max(o,-(o+3.2)),abs(k.z)-19.),k.x*.8+k.y*.6-9.); bk=min(bk,max(max(o,abs(abs(k.z)-17.6)-1.5),k.x*.8+k.y*.6-9.)); r=U(r,bk,2.); for(int i=-2;i<3;i++) r=U(r,cone(k,vec3(16.,-8.,float(i)*8.2),vec3(23.,-5.,float(i)*8.2),2.6,1.1),5.); }
 return r; }
#elif KIND==6
// 20 units a metre: 5 m wide, standing up
vec2 map(vec3 p){ vec2 r=vec2(1e3,0); vec3 q=p-vec3(0,56,0); float L=length(q.xy),a=atan(q.y,q.x); float d=length(vec2(L-33.,q.z))-19.; r=U(r,d+.5*(ns(p*.2)-.5),1.); float d2=max(length(vec2(L-33.,q.z-1.5))-19.4,-(q.z-1.-3.6*sin(a*7.)-2.*sin(a*11.+1.))); r=U(r,smax(d2,-(q.z+4.),2.),2.);
 for(int i=0;i<3;i++){ float fi=float(i),k=6.2832/(17.+fi*4.),b=mod(a+fi*.13+k*.5,k)-k*.5,id=floor((a+fi*.13+k*.5)/k); float R=23.+fi*10.; vec2 u=vec2(b*L,L-R-2.*sin(id*2.4)); float an=id*1.9+fi; u=mat2(cos(an),-sin(an),sin(an),cos(an))*u; float zz=sqrt(max(0.,19.4*19.4-(L-33.)*(L-33.)))+1.5; vec3 s=vec3(u,q.z-zz); r=U(r,length(s-vec3(clamp(s.x,-2.6,2.6),0,0))-1.25,3.); }
 r=U(r,bx(p-vec3(0,3,0),vec3(16.,4.,9.),1.),4.); return r; }
#elif KIND==7
// 20 units a metre: 7 m high
vec2 map(vec3 p){ vec2 r=vec2(1e3,0); float a=atan(p.z,p.x); float w=length(p.xz)-mix(5.,24.,clamp((p.y-4.)/62.,0.,1.)); float c=max(w*.93,max(4.-p.y,p.y-66.)); { float u=a*6.,v=p.y*.16; c+=.7*smoothstep(.35,.0,min(abs(fract(u/3.1416+v)-.5),abs(fract(u/3.1416-v)-.5))); } r=U(r,c,1.); r=U(r,cylY(p-vec3(0,67,0),26.,4.,2.),1.5);
 float s=1e3; for(int i=0;i<3;i++){ float fi=float(i); float R=27.-7.6*fi, y=78.+17.*fi-fi*fi*1.5; float an=a+p.y*.0; s=smin(s,length(vec2(length(p.xz)*1.,(p.y-y)*1.5))-R+1.3*sin(an*6.+p.y*.32+fi),5.); } s=smin(s,cone(p,vec3(0,112,0),vec3(4,130,2),8.,1.2),6.); r=U(r,s*.8,2.); r=U(r,cylY((p-vec3(17,112,-7))-vec3((p.y-112.)*.32,0,-(p.y-112.)*.14),4.2,26.,1.),3.); r=U(r,bx(p-vec3(0,2,0),vec3(13.,4.,13.),1.),4.); return r; }
#else
// 20 units a metre: 6 m wide
vec2 map(vec3 p){ vec2 r=vec2(1e3,0); float a=atan(p.z,p.x),L=length(p.xz); r=U(r,cylY(p-vec3(0,14,0),54.,11.,8.),1.); r=U(r,cylY(p-vec3(0,34,0),57.+1.2*sin(a*23.)+(ns(p*.3)-.5)*3.,8.,6.)+.9*(ns(p*.6)-.5),2.); { vec2 k=abs(vec2(p.x*.8+p.z*.6,p.z*.8-p.x*.6)); float sag=max(0.,max(k.x,k.y)-46.); float ch=max(max(k.x,k.y)-54.,abs(p.y-44.+sag*.9)-2.); r=U(r,ch*.75,3.); }
 r=U(r,(cylY(p-vec3(0,50.+2.6*sin(a*13.)+1.6*sin(a*29.),0),61.+3.*sin(a*17.),2.6,1.4))*.6,4.); r=U(r,cylY(p-vec3(0,56,0),52.,4.,2.5),5.); float t=max(ell(p-vec3(0,58,0),vec3(58.,42.,58.)),60.-p.y); t=smax(t,60.-p.y,4.); r=U(r,t,1.);
 { float k=9.; vec2 g=p.xz+vec2(3.*sin(p.z*.3),0.); vec2 id=floor(g/k),f=fract(g/k)-.5; f+=.25*vec2(sin(id.y*3.7),cos(id.x*5.1)); vec2 c=(id+.5)*k; float l=length(c); if(l<44.){ float y=58.+42.*sqrt(max(0.,1.-dot(p.xz,p.xz)/3364.)); r=U(r,ell(vec3(f.x*k,p.y-y,f.y*k),vec3(2.4,1.2,1.5)),6.); } } return r; }
#endif
float ZN=0.;
vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ float m=floor(map(p).y+.5),z=abs(p.z); vec3 a=vec3(1); me=0.; ro=.6;
#if KIND==1
 ro=.8; float f=.75+.5*ns(p*vec3(.6,1.6,1.6)); if(m<4.5){ ZN=m<1.5?1.:m<2.5?2.:m<3.5?1.:3.; a=vec3(.95)*f; if(m==3.) a*=.55; if(m<1.5&&p.y<30.) a=mix(a,vec3(1.),.5); if(m<2.5&&p.y<9.&&m>1.5) a=vec3(1.); if(p.x>38.) a=mix(a,vec3(1.)*f,.6); } else if(m<5.5){ a=vec3(.012); ro=.15; } else { a=vec3(.75,.03,.03); ro=.4; }
#elif KIND==2
 ro=.6; if(m<1.5){ a=mix(vec3(.30,.33,.39),vec3(.08,.10,.14),smoothstep(13.,16.5,p.y)); a=mix(a,vec3(.05,.26,.20),smoothstep(12.5,14.,p.y)*smoothstep(17.,15.,p.y)); ro=.4; } else if(m<2.5) a=mix(vec3(.30,.33,.39),vec3(.05),step(p.x,-16.)); else if(m<3.5){ ZN=4.; a=mix(vec3(.42,.45,.51),vec3(.09,.10,.12),smoothstep(17.,24.,z)); if(abs(p.x+2.)<.9) a=vec3(.07); } else if(m<4.5) a=vec3(.55,.20,.16); else a=vec3(.7,.2,.02);
#elif KIND==3
 ro=.22; if(m<1.5) a=vec3(.93,.90,.84); else if(m<2.5) a=vec3(.93,.60,.12); else if(m<3.5) a=vec3(.75,.55,.12),me=.6; else if(m<4.5){ a=vec3(.72,.03,.05); if(abs(length(p.xy-vec2(-2,68))-11.5)<1.6) a=vec3(.9,.65,.12); } else if(m<5.5) a=vec3(.05,.22,.62); else if(m<6.5) a=vec3(.01),ro=.08; else a=vec3(.85,.62,.2),me=.9,ro=.25;
#elif KIND==4
 ro=.95; if(m<1.5){ float g=ns(p*.42)*.6+ns(p*1.3)*.5; a=mix(vec3(.020,.060,.010),vec3(.13,.27,.035),smoothstep(.3,.85,g)); a*=mix(.8,1.15,ns(p*.05)); float fl=ns(p*.33+40.); if(fl>.83&&ns(p*2.)>.5) a=vec3(.85,.24,.42); } else { a=length(p.xy-vec2(115,175.5))<1.7?vec3(.01):vec3(.9); ro=.2; }
#elif KIND==5
 if(m<1.5){ a=vec3(.90,.50,.012)*(.9+.2*ns(p*.2)); ro=.35; if(p.y<48.) a*=.75; if(p.x<-60.&&abs(p.y-58.)<9.&&mod(p.y,5.)<2.4&&z<30.) a=vec3(.03); } else if(m<2.5){ a=vec3(.045,.046,.05); ro=.6; } else if(m<3.5){ a=vec3(.03,.028,.026)+.05*ns(p*.3); ro=.85; } else if(m<4.5){ a=vec3(.03,.045,.055); ro=.06; } else { a=vec3(.6,.62,.65); me=.8; ro=.28; }
#elif KIND==6
 if(m<1.5){ a=vec3(.72,.40,.13)*(.85+.3*ns(p*.35)); ro=.65; } else if(m<2.5){ a=vec3(.90,.17,.36); ro=.16; } else if(m<3.5){ float k=h1(floor(p*.22)); a=k<.2?vec3(.95,.78,.05):k<.4?vec3(.05,.45,.9):k<.6?vec3(.95):k<.8?vec3(.15,.7,.2):vec3(.95,.35,.04); ro=.3; } else a=vec3(.08);
#elif KIND==7
 if(m<1.5||m==2.&&false){ a=vec3(.72,.42,.15)*(.8+.4*ns(p*.3)); ro=.75; } else if(m<2.5&&p.y>71.){ a=mix(vec3(.95,.86,.72),vec3(.93,.36,.48),smoothstep(-.1,.1,sin(atan(p.z,p.x)*3.+p.y*.16))); ro=.28; } else if(m<2.5){ a=vec3(.62,.34,.11); ro=.7; } else if(m<3.5){ a=vec3(.17,.07,.03); if(fract(p.y*.07)<.3) a=vec3(.80,.62,.4); ro=.5; } else a=vec3(.08);
#else
 if(m<1.5){ a=mix(vec3(.80,.50,.20),vec3(.62,.27,.06),smoothstep(20.,80.,p.y)*step(40.,p.y)+.35*ns(p*.1)); ro=.3; } else if(m<2.5){ a=vec3(.13,.05,.022)*(.6+.9*ns(p*.7)); ro=.55; } else if(m<3.5){ a=vec3(.96,.55,.03); ro=.3; } else if(m<4.5){ a=mix(vec3(.10,.36,.03),vec3(.42,.66,.12),ns(p*.35)); ro=.4; } else if(m<5.5){ a=vec3(.75,.05,.02); ro=.2; } else a=vec3(.93,.84,.6);
#endif
 return a; }
