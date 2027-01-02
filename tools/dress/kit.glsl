// Sports clothes: a whole body in kit, one part at a time, with the same joints as the heroes in tools/heroes. Made into 3D by tools/cruise3d/mesh.js kit (3d/kit/<name>.bin), put on by 3d/kit.js.
// KIT: 1 team kit (loose shirt and shorts), 2 swimsuit (short sleeves, legs to the knee), 3 ski suit, 4 club kit (collared shirt, long trousers).  KPART: 1 torso, 2 pelvis, 4 upper arm, 5 arm of the ski suit, 6 thigh, 7 shin, 8 bare foot or ski boot
// Needs the helpers at the top of items.glsl. Torso and pelvis face +z, the limbs +x. Materials, all painted later: 1 main cloth, 2 second cloth, 3 skin or fur, 4 shorts or trousers, 5 socks; never painted: 6 black, 7 steel
float fo(vec3 p,float k){ return (.5*sin(p.y*.9+p.x*.55+3.*ns(p*.16))+.35*sin(p.y*.5-abs(p.x)*.9+2.*ns(p*.2)))*k*ns(p*.13+4.); }
float trunk(vec3 p){ vec3 q=vec3(abs(p.x),p.yz); float d=ell(p-vec3(0,22,-.4),vec3(10.7,14.5,7.2)); d=smin(d,cone(p*vec3(1.,1.,1.28),vec3(0,-1,0),vec3(0,12,0),7.4,7.8),5.); d=smin(d,ell(q-vec3(4.4,25.2,2.6),vec3(5.2,4.6,3.9)),4.); return smin(d,cone(q,vec3(2.,35.4,-1.4),vec3(11.,32.4,-.6),2.9,4.3),4.); }
float throat(vec3 p){ vec3 q=vec3(abs(p.x),p.yz); float n=cone(p,vec3(0,33,-1.),vec3(0,48,.6),3.4,3.2); return smin(n,ell(p-vec3(0,33.6,1.),vec3(5.,3.6,4.2)),2.); }
vec2 item(vec3 p){
 vec3 q=vec3(abs(p.x),p.yz); vec2 r=vec2(1e3,0.); float d;
#if KPART==1
 d=trunk(p); float nk=length((p-vec3(0,37.,1.2)).xz*vec2(.92,1.))-4.9-.16*(p.y-36.);
#if KIT==1
 float s=smin(d,cone(p*vec3(1.,1.,1.2),vec3(0,-5,0),vec3(0,25,0),9.6,9.9),5.)-.45-fo(p,.75); s=max(s,-p.y-6.5+.25*sin(p.x*.7)); s=smax(s,-nk,.4); r=vec2(s,abs(p.y-25.)<2.3||abs(p.y-20.6)<.7?2.:1.); r=U(r,max(max(abs(nk)-.55,abs(s)-.5),-p.y+30.),2.); r=U(r,max(s-.12,abs(p.y+5.6)-.45),2.);
#elif KIT==2
 float s=d-.35-fo(p,.12); s=smax(s,-nk-.6,.3); r=vec2(s,abs(p.x)>7.2+.10*abs(p.y-14.)&&p.y<31.?2.:1.); r=U(r,max(abs(p.x)-.28,max(s-.2,max(p.z,-p.y+3.))),6.);
#elif KIT==3
 float s=smin(d,cone(p*vec3(1.,1.,1.2),vec3(0,-4,0),vec3(0,26,0),9.4,10.2),5.)-.6-fo(p,.8); s-=.22*abs(sin(p.y*.42))*smoothstep(0.,6.,p.y)*smoothstep(32.,27.,p.y); r=vec2(s,p.y>26.5-.25*abs(p.x)?2.:1.); r=U(r,max(max(s-.25,abs(p.x)-.34),-p.z),6.);
 float c=cone(p,vec3(0,33,-.6),vec3(0,41.,.2),5.6,5.1); c=max(c,p.y-41.); c=max(c,-cone(p,vec3(0,33,-.6),vec3(0,44.,.3),4.7,4.2)); r=U(r,c,2.);
#else
 float s=smin(d,cone(p*vec3(1.,1.,1.2),vec3(0,-4,0),vec3(0,25,0),9.2,9.7),5.)-.4-fo(p,.6); s=max(s,-p.y-4.); s=smax(s,-nk,.4); s=max(s,-max(abs(p.x)-.10,max(-p.z,-(p.y-25.)))); r=vec2(s,1.); r=U(r,max(max(s-.18,abs(p.x)-.95),max(-p.z,-p.y+25.)),2.); for(int i=0;i<2;i++) r=U(r,length(p-vec3(0,27.+float(i)*3.6,8.1-float(i)*.9))-.42,7.);
 vec3 k=p-vec3(0,36.6,.6); float cl=length(k.xz*vec2(.9,1.))-5.1-.22*(1.6-k.y)*1.2; cl=max(abs(cl)-.32,abs(k.y)-1.9+.5*smoothstep(3.,5.,k.z)); cl=max(cl,-(k.z*.5+abs(k.x)*-1.+.0)*step(3.4,k.z)*.0-1e3); r=U(r,cl*.8,2.);
#endif
 r=U(r,throat(p),KIT==3?1.:3.); if(KIT==2||KIT==1||KIT==4) return r; r=U(r,cone(p,vec3(0,38,0),vec3(0,48,.6),3.4,3.2),3.);
#elif KPART==2
 d=ell(p-vec3(0,-4,0),vec3(9.,9.5,7.)); d=smin(d,cone(p*vec3(1,1,1.25),vec3(0,4,0),vec3(0,-3,0),7.7,8.1),4.); d=smin(d,length(q-vec3(4.4,-9,0))-5.3,4.);
#if KIT==2
 d-=.3+fo(p,.1); r=vec2(d,abs(p.x)>7.6?2.:1.);
#elif KIT==3
 d=smin(d,cone(p*vec3(1.,1.,1.12),vec3(0,3,0),vec3(0,-9,0),8.9,9.4),4.)-.5-fo(p,.7); r=vec2(d,4.); r=U(r,max(d-.35,abs(p.y-2.5)-1.5)-.1,2.);
#else
 d=smin(d,cone(p*vec3(1.,1.,1.12),vec3(0,3,0),vec3(0,-10,0),8.5,9.3),4.)-.2-fo(p,.7); r=vec2(d,KIT==1&&abs(p.x)>8.6?2.:4.); if(KIT==1) r=U(r,max(d-.1-.12*sin(atan(p.x,p.z)*60.),abs(p.y-3.2)-1.2),4.); else { r=U(r,max(d-.3,abs(p.y-2.6)-1.1)-.1,6.); r=U(r,max(max(d-.75,bx2(p.xy-vec2(0,2.6),vec2(1.6,1.3),.3)),-p.z),7.); }
#endif
#elif KPART==4
 d=cone(p,vec3(0,0,0),vec3(0,-19.5,0),4.0,3.1); d=smin(d,ell(p-vec3(.5,-7.5,0),vec3(3.9,7.4,3.9)),2.); d=smin(d,length(p-vec3(0,.3,0))-4.6,2.);
#if KIT==3
 float s=smin(d,cone(p,vec3(0,0,0),vec3(0,-20,0),5.1,4.3),2.)-.4-fo(p,.8); s-=.2*abs(sin(p.y*.5)); r=vec2(s,abs(p.y+9.)<1.4?2.:1.);
#else
 r=vec2(d,3.); float s=KIT==2?d-.4:cone(p,vec3(0,.3,0),vec3(.2,-13,0),5.2,5.7)-fo(p,.6); float e=KIT==2?-11.:-10.5; float w=max(s,e-p.y); r=U(r,w,1.); r=U(r,max(s-.14,abs(p.y-e-.7)-.7),2.);
#endif
#elif KPART==5
 float s=cone(p,vec3(0,0,0),vec3(.1,-13.5,0),4.4,3.5)-fo(p,.7); s-=.18*abs(sin(p.y*.55)); r=vec2(max(s,-p.y-13.),1.); r=U(r,max(cone(p,vec3(0,-10.5,0),vec3(0,-16.,0),4.1,3.3),p.y+10.8),6.); float h=smin(ell(p-vec3(.1,-19.6,.1),vec3(3.5,5.2,2.5)),ell(p-vec3(.6,-22.6,1.5),vec3(3.2,2.6,2.4)),1.5); h=smin(h,cone(p,vec3(1.9,-17.6,.9),vec3(3.5,-21.2,1.8),1.5,1.15),.7); r=U(r,h,6.); r=U(r,max(cone(p,vec3(0,-10.5,0),vec3(0,-16.,0),4.3,3.5),abs(p.y+12.)-.55),2.);
#elif KPART==6
 d=cone(p,vec3(0,0,0),vec3(.3,-30,0),6.2,4.1); d=smin(d,ell(p-vec3(1.3,-11,0),vec3(5.6,12,5.5)),3.); d=smin(d,length(p-vec3(-1.,-1,0))-6.3,3.);
#if KIT==1
 r=vec2(d,3.); float s=smin(cone(p,vec3(-.2,0,0),vec3(.5,-19,0),7.,7.9),d-.3,1.)-fo(p,.8); float w=max(s,-p.y-18.5+.3*sin(p.x*.8)); r=U(r,w,p.z>6.2?2.:4.); r=U(r,max(s-.12,abs(p.y+17.8-.3*sin(p.x*.8))-.5),2.);
#elif KIT==2
 float s=d-.3-fo(p,.1); r=vec2(d,3.); r=U(r,max(s,-p.y-23.),p.z>4.2?2.:1.); r=U(r,max(s-.16,abs(p.y+22.5)-.55),2.);
#elif KIT==3
 float s=smin(d,cone(p,vec3(0,0,0),vec3(.3,-30,0),7.2,5.9),2.)-.3-fo(p,.9); r=vec2(s,abs(p.z)>5.4?2.:4.);
#else
 float s=smin(d,cone(p,vec3(0,0,0),vec3(.3,-30,0),6.9,5.9),2.)-fo(p,.9); s-=.12*smoothstep(.5,0.,abs(p.z))*step(0.,p.x); r=vec2(s,4.);
#endif
#elif KPART==7
 float kn=length(p-vec3(.3,0,0))-4.4; d=smin(kn,cone(p,vec3(0,0,0),vec3(-.2,-25.5,0),4.1,2.5),2.); d=smin(d,ell(p-vec3(-1.5,-9.,0),vec3(3.5,7.5,3.9)),2.5);
#if KIT==1
 r=vec2(d,3.); float s=d-.38-.08*sin(atan(p.x,p.z)*22.); r=U(r,max(s,p.y+8.),5.); r=U(r,max(s-.16,abs(p.y+9.2)-1.3),p.y<-9.8&&p.y>-10.3?2.:5.); r=U(r,max(s-.05,abs(p.y+12.6)-.6),2.);
#elif KIT==2
 r=vec2(d,3.);
#elif KIT==3
 float s=smin(cone(p,vec3(.3,0,0),vec3(-.1,-16,0),5.9,6.1),d,1.)-fo(p,.8); r=vec2(max(s,-p.y-13.),abs(p.z)>5.2?2.:4.); float b=cone(p,vec3(-.2,-12,0),vec3(.2,-26,0),5.3,4.5); r=U(r,smax(b,p.y+11.5,.6),6.); for(int i=0;i<3;i++){ float y=-15.-float(i)*4.; r=U(r,max(max(b-.3,abs(p.y-y)-.65),-p.x)-.08,7.); }
#else
 float s=cone(p,vec3(.3,0,0),vec3(-.2,-26,0),5.9,6.2)-fo(p,1.)*smoothstep(4.,0.,abs(p.y+13.)-10.)-.14*smoothstep(.5,0.,abs(p.z))*step(0.,p.x); s=max(s,-p.y-25.-.14*p.x); r=vec2(smax(s,-1e3,.1),4.);
#endif
#elif KPART==8
#if KIT==3
 float b=bx(p-vec3(2.6,-1.2,0),vec3(8.4,3.6,4.1),2.2); b=smin(b,cone(p,vec3(-.6,4.,0),vec3(-.4,-1.,0),4.4,4.3),1.5); r=vec2(b,6.); r=U(r,bx(p-vec3(2.8,-4.4,0),vec3(9.6,.9,4.),.5),2.); for(int i=0;i<2;i++){ float x=1.5+float(i)*4.; r=U(r,max(max(b-.35,abs(p.x-x)-.7),-p.y-2.5)-.08,7.); }
#else
 d=length(p-vec3(0,.6,0))-3.; d=smin(d,ell(p-vec3(-2.2,-2.4,0),vec3(2.9,2.5,2.6)),2.); d=smin(d,cone(p,vec3(.6,-.6,0),vec3(7.,-2.9,0),2.7,1.8),2.5); d=smin(d,ell(p-vec3(6.6,-3.2,.0),vec3(3.2,1.5,3.3)),1.5);
 for(int i=0;i<5;i++){ float k=float(i),z=(k-1.9)*1.35; d=smin(d,cone(p,vec3(7.6,-3.4,z*.9),vec3(11.4-.55*k-(i==0?.3:0.),-3.7,z),1.05,i==0?1.15:.72),.45); } d=smax(d,-(p.y+4.7),.4); r=vec2(d,3.);
#endif
#endif
 return r; }
vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ int M=int(item(p).y+.5); ZN=float(M); me=0.; ro=.78; if(M==6){ ro=.45; return vec3(.03,.031,.036); } if(M==7){ ro=.3; me=.9; return vec3(.6,.62,.66); }
 if(M==3){ ro=.55; return vec3(.82)*(.94+.1*fbm(p*.8)); } float a=.84+.22*fbm(p*.5+8.); if(KIT==2) ro=.5; if(KIT==3) ro=.6; return vec3(.84)*a; }
