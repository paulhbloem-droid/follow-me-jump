// A cat and a duck for the RC world (3d/rclife.js). Built by: node tools/cruise3d/mesh.js rclife. Starts with the helpers of city.glsl. x is forwards, y up, 80 units are one metre.
// KIND 1: a cat as big as the dog, so the dog's walk fits it (hips at x 15 and -15, y 32); rclife.js draws it smaller. KIND 2: a swimming duck, the water is y 0. Zones as in life.glsl: 1 coat, 2 legs, 3 tail.
#if KIND==1
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0);
 float b=ell(p-vec3(10,36,0),vec3(13.,9.,7.4)); b=smin(b,ell(p-vec3(-10,37,0),vec3(13.,8.6,7.6)),7.); b=smin(b,cone(p,vec3(17,40,0),vec3(25,50,0),5.6,4.6),5.);
 vec3 h=p-vec3(29,54,0); float hd=ell(h,vec3(8.,7.6,8.2)); hd=smin(hd,ell(h-vec3(6.,-2.6,0),vec3(4.2,3.2,4.4)),2.); b=smin(b,hd,2.5); { vec3 k=vec3(h.xy,abs(h.z)); float e=max(cone(k,vec3(-1,5,4.6),vec3(-1.6,13.4,6.4),3.8,.5),-(ell(k-vec3(1.6,9,5.4),vec3(1.8,4.,2.2)))); b=smin(b,e,1.); } b+=.3*(ns(p*.9)-.5); r=U(r,b,1.);
 float L=smin(ell(q-vec3(-14,31,4.6),vec3(7.,9.,3.6)),cone(q,vec3(-16,27,4.8),vec3(-19,13,5.),3.2,2.1),2.); L=smin(L,cone(q,vec3(-19,13,5.),vec3(-17,3,5.),2.1,1.8),1.4); L=smin(L,ell(q-vec3(-15.2,2.2,5.),vec3(3.8,2.2,2.5)),1.);
 float F=cone(q,vec3(14,32,5.),vec3(13.8,3,5.2),3.1,1.9); F=smin(F,ell(q-vec3(15.4,2.2,5.2),vec3(3.8,2.2,2.5)),1.); r=U(r,min(L,F),2.);
 float t=cone(p,vec3(-21,40,0),vec3(-31,47,0),2.4,2.2); t=smin(t,cone(p,vec3(-31,47,0),vec3(-36,60,0),2.2,2.),2.); t=smin(t,cone(p,vec3(-36,60,0),vec3(-31,72,0),2.,1.5),2.); r=U(r,t,4.);
 r=U(r,ell(h-vec3(10.,-1.,0),vec3(1.2,.9,1.3)),5.); r=U(r,ell(vec3(h.xy,abs(h.z))-vec3(5.9,1.6,3.8),vec3(2.1,2.1,1.9)),6.); { vec3 k=vec3(h.xy,abs(h.z)); r=U(r,min(cone(k,vec3(8,-3,3),vec3(8.6,-2.4,13),.22,.1),cone(k,vec3(8,-3.8,3),vec3(8.,-5.,12.6),.22,.1)),7.); }
 return r; }
#else
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 r=vec2(1e3,0); float b=ell(p-vec3(-2,3,0),vec3(17.,7.6,8.6)); b=smin(b,cone(p,vec3(-12,6,0),vec3(-22,10,0),5.,1.6),4.); r=U(r,b,1.); r=U(r,ell(q-vec3(-4,6.2,6.4),vec3(13.,5.,3.)),2.);
 float n=cone(p,vec3(10,7,0),vec3(12.6,17,0),4.4,3.); n=smin(n,ell(p-vec3(14,20,0),vec3(5.2,4.4,4.)),2.); r=U(r,n,3.); r=U(r,smin(ell(p-vec3(19.6,18.8,0),vec3(4.,1.3,2.)),ell(p-vec3(22.6,18.3,0),vec3(2.2,.9,2.2)),.8),4.); r=U(r,ell(vec3(p.xy,z)-vec3(16,21.2,3.),vec3(.9)),5.); return r; }
#endif
float ZN=0.;
vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ float m=floor(map(p).y+.5),z=abs(p.z); vec3 a=vec3(1); me=0.; ro=.75;
#if KIND==1
 float f=.78+.44*ns(p*vec3(.6,1.6,1.6)), st=m<1.5?sin(p.x*.72+2.2*ns(p*.13)+.05*p.y):sin(p.y*.75+p.x*.2); if(m<4.5){ ZN=m<1.5?1.:m<2.5?2.:3.; a=vec3(.95)*f; a*=mix(1.,.42,smoothstep(.25,.75,st)*smoothstep(28.,36.,p.y+(m>1.5?20.:0.))); if(m<1.5&&p.y<30.) a=mix(a,vec3(1.),.6); if(m>1.5&&m<2.5&&p.y<7.) a=vec3(1.); if(m<1.5&&p.x>32.&&p.y<53.) a=vec3(1.)*f; } else if(m<5.5){ a=vec3(.75,.25,.24); ro=.4; } else if(m<6.5){ ro=.1; a=vec3(.42,.58,.08); if(z>3.9&&abs(p.x-35.9)<.9||p.x>36.4&&abs(z-4.1)<.55) a=vec3(.008); } else { a=vec3(.9); }
#else
 ro=.5; float f=.85+.3*ns(p*vec3(.5,1.4,1.4)); if(m<1.5){ a=mix(vec3(.62,.60,.56),vec3(.16,.07,.035),smoothstep(6.,10.,p.x)); if(p.x<-15.) a=p.y>8.5?vec3(.03):vec3(.85); a*=f; } else if(m<2.5){ a=vec3(.34,.29,.24)*f; if(p.x<-7.&&p.x>-12.) a=vec3(.05,.10,.45); } else if(m<3.5){ a=vec3(.01,.16,.07)*f; ro=.25; if(p.y<12.6) a=vec3(.9); if(p.y<11.2) a=vec3(.16,.07,.035); } else if(m<4.5){ a=vec3(.80,.55,.04); ro=.35; } else a=vec3(.01),ro=.1;
#endif
 return a; }
