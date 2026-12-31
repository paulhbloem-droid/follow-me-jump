// The dolphin (ORCA 1) the orca and (ORCA 2) the shark of the sea in the 3D drive (3d/dolphins.js, 3d/shark.js). Built by: node tools/cruise3d/mesh.js dolphin (makes all three)
// Starts with the helpers of city.glsl. x is forwards, y up, z to the side; 80 units are one metre, so the dolphin is 2.5 m long; the orca is made just as long here and drawn bigger. The colours are painted in 3d/dolphins.js.
float el2(vec2 p,vec2 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
// half height and half width of the body, every 16 units from the tail stock to the shoulders
vec2 girth(float x){
#if ORCA==2
 vec2 g[11]=vec2[11](vec2(4.4,5.),vec2(6.2,5.6),vec2(9.6,8.),vec2(13.4,11.4),vec2(16.8,14.6),vec2(19.2,17.),vec2(20.6,18.4),vec2(20.8,18.8),vec2(19.6,18.),vec2(17.4,16.2),vec2(14.4,13.8));
#elif ORCA==1
 vec2 g[11]=vec2[11](vec2(5.4,2.6),vec2(8.,4.),vec2(12.,7.4),vec2(16.4,12.),vec2(20.4,17.),vec2(23.2,20.6),vec2(24.6,22.4),vec2(24.4,22.6),vec2(22.6,21.),vec2(19.8,18.4),vec2(16.6,15.4));
#else
 vec2 g[11]=vec2[11](vec2(4.6,2.),vec2(6.6,3.),vec2(9.6,5.8),vec2(13.4,9.8),vec2(17.,14.),vec2(19.6,17.2),vec2(21.,19.),vec2(21.2,19.4),vec2(20.,18.2),vec2(17.4,15.8),vec2(14.,12.6));
#endif
 float u=clamp((x+92.)/16.,0.,9.999); int i=int(u); float f=u-float(i); vec2 a=g[max(i-1,0)],b=g[i],c=g[min(i+1,10)],d=g[min(i+2,10)]; return b+.5*f*(c-a+f*(2.*a-5.*b+4.*c-d+f*(3.*(b-c)+d-a))); }
// a fin: s along it (0 to 1), u from back to front, w through it; lead and trail are its two edges at s
float fin(float s,float u,float w,float lead,float trail,float th,float len){ float c=max((lead-trail)*.5,.7),m=(lead+trail)*.5; float d=el2(vec2(u-m-c*.12,w),vec2(c,max(th*sqrt(max(1.-s,0.)),.55))); return smax(smax(d,(s-1.)*len,1.2),(-.2-s)*len,1.)*.8; }
#if ORCA==2
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 g=girth(p.x); float b=smax(el2(vec2(p.y,p.z),g),max(p.x-54.,-94.-p.x),5.)*.85;
 b=smin(b,ell(p-vec3(56,-.5,0),vec3(27.,15.6,14.8)),8.); b=smin(b,cone(p*vec3(1,1.15,1),vec3(64,-.2,0),vec3(90,2.,0),12.4,5.2),7.);   // the pointed snout
 float j=length(vec2(p.x-72.,z*.95))-8.6; if(p.y<0.) b+=.9*exp(-pow(j/.9,2.))*smoothstep(66.,71.,p.x+z*.35);   // the mouth, underneath, always closed
 for(int i=0;i<5;i++){ float x=37.+float(i)*3.6; b+=.7*exp(-pow((p.x-x-.12*p.y)/.55,2.))*smoothstep(10.,7.,abs(p.y+1.5))*step(6.,z); }   // gills
 float t=clamp((p.y-17.)/31.,0.,1.); b=smin(b,fin((p.y-17.)/31.,p.x,p.z,24.-27.*t-8.*t*t,-9.-4.*t-6.*t*t,2.7,31.),5.);
 t=clamp((p.y-7.)/7.,0.,1.); b=smin(b,fin((p.y-7.)/7.,p.x,p.z,-54.-7.*t,-64.-5.*t,1.2,7.),2.);
 t=clamp((-p.y-7.)/7.,0.,1.); b=smin(b,fin((-p.y-7.)/7.,p.x,p.z,-57.-7.*t,-66.-5.*t,1.2,7.),2.);
 { vec3 o=q-vec3(27,-9.,14.5),S=normalize(vec3(-.55,-.34,.76)),C=normalize(vec3(1,0,0)-S*S.x),N=cross(S,C); float s=dot(o,S)/46.; t=clamp(s,0.,1.); b=smin(b,fin(s,dot(o,C),dot(o,N),10.-3.*t-6.*t*t,-10.+9.*t-5.*t*t,2.5,46.),4.5); }
 { vec3 o=q-vec3(-37,-9.,7.),S=normalize(vec3(-.5,-.6,.6)),C=normalize(vec3(1,0,0)-S*S.x),N=cross(S,C); float s=dot(o,S)/15.; t=clamp(s,0.,1.); b=smin(b,fin(s,dot(o,C),dot(o,N),6.-4.*t,-6.-1.*t,1.7,15.),3.); }
 t=clamp(p.y/39.,0.,1.); b=smin(b,fin(p.y/39.,p.x,p.z,-82.-20.*t-10.*t*t,-95.-22.*t+3.*t*t,2.3,39.),3.5);   // the upright tail
 t=clamp(-p.y/31.,0.,1.); b=smin(b,fin(-p.y/31.,p.x,p.z,-82.-17.*t-8.*t*t,-95.-17.*t+3.*t*t,2.3,31.),3.5);
 float e=length(q-vec3(70.,3.4,10.6))-1.9; return U(vec2(b,0.),e,1.); }
#elif ORCA==1
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 g=girth(p.x); float b=smax(el2(vec2(p.y,p.z),g),max(p.x-52.,-92.-p.x),5.)*.85; b=smin(b,ell(p-vec3(56,-1.,0),vec3(31.,17.6,16.4)),9.); b=smin(b,ell(p-vec3(80,-5.,0),vec3(12.,7.8,9.)),7.);
 float ym=mix(-8.6,-6.,smoothstep(80.,62.,p.x)); if(p.x>58.) b+=.7*exp(-pow((p.y-ym)/.8,2.))*smoothstep(58.,63.,p.x);
 float t=clamp((p.y-20.)/25.,0.,1.); b=smin(b,fin((p.y-20.)/25.,p.x,p.z,14.-20.*t-9.*t*t,-13.-2.*t-4.*t*t,3.,25.),5.);   // the big male's fin is stretched in 3d/dolphins.js
 { vec3 o=q-vec3(36,-13.,15.),S=normalize(vec3(-.42,-.50,.76)),C=normalize(vec3(1,0,0)-S*S.x),N=cross(S,C); float s=dot(o,S)/35.; t=clamp(s,0.,1.); b=smin(b,fin(s,dot(o,C),dot(o,N),7.5+3.*t-10.*t*t*t*t,-7.-4.*t+8.*t*t*t*t,2.9,35.),4.5); }
 t=clamp(z/35.,0.,1.); b=smin(b,fin(z/35.,p.x,p.y-.3,-78.-10.*t-14.*t*t,-92.-24.*t+12.*t*t,2.9,35.),4.);
 float e=length(q-vec3(70.,-3.6,13.6))-1.5; return U(vec2(b,0.),e,1.); }
#else
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); vec2 g=girth(p.x);
 float b=smax(el2(vec2(p.y,p.z),g),max(p.x-54.,-92.-p.x),4.)*.85; b=smin(b,ell(p-vec3(55,-1,0),vec3(23.,15.4,14.4)),9.);   // the melon: the round forehead
 vec3 k=p*vec3(1,1.12,1); float beak=min(cone(k,vec3(66,-4.6,0),vec3(89,-7.2,0),7.,3.9),cone(k,vec3(64,-9.,0),vec3(87.5,-10.8,0),6.2,3.3)); b=smin(b,beak,3.4);
 float ym=mix(-8.2,-3.6,smoothstep(74.,57.,p.x)); if(p.x>56.) b+=.75*exp(-pow((p.y-ym)/.8,2.))*smoothstep(56.,60.,p.x);   // the smile
 float t=clamp((p.y-15.)/27.,0.,1.); b=smin(b,fin((p.y-15.)/27.,p.x,p.z,12.-27.*t-9.*t*t,-15.+7.*t-16.*t*t,2.7,27.),5.);
 { vec3 o=q-vec3(33,-10.5,13.5),S=normalize(vec3(-.52,-.50,.69)),C=normalize(vec3(1,0,0)-S*S.x),N=cross(S,C); float s=dot(o,S)/35.; t=clamp(s,0.,1.); b=smin(b,fin(s,dot(o,C),dot(o,N),7.5-2.*t-10.*t*t,-7.5+6.*t-3.*t*t,2.5,35.),4.5); }
 t=clamp(z/29.,0.,1.); b=smin(b,fin(z/29.,p.x,p.y-.3,-80.-10.*t-13.*t*t,-91.-23.*t+11.*t*t,2.5,29.),3.5);
 float e=length(q-vec3(59.5,-2.2,13.2))-1.9; return U(vec2(b,0.),e,1.); }
#endif
float ZN=0.; vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ me=0.; ro=.3; ZN=map(p).y+1.; return vec3(.5); }
