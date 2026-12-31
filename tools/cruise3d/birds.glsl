// Sea birds for the 3D drive (3d/birds.js), wings out flat. Built by: node tools/cruise3d/mesh.js birds
// Starts with the helpers of city.glsl. x is forwards, y up, z to the side; 80 units are one metre. KIND: 1 seagull, 2 gannet. The colours are painted in 3d/birds.js.
float el2(vec2 p,vec2 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
float wing(vec3 q,float len,float lead,float trail,float th){ float s=(q.z-3.)/len, c=max((lead-trail)*.5,.8), d=el2(vec2(q.x-(lead+trail)*.5,q.y-2.6-1.6*(1.-pow((q.x-(lead+trail)*.5)/c,2.))*step(s,.9)*.5),vec2(c,mix(th,.75,clamp(s,0.,1.)))); return smax(smax(d,(s-1.)*len,1.),(-.02-s)*len,1.)*.7; }
#if KIND==1
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); float b=ell(p,vec3(19.5,7.4,7.)); b=smin(b,cone(p,vec3(11,2.5,0),vec3(20,5.4,0),5.6,4.6),4.); b=smin(b,ell(p-vec3(21.5,6.2,0),vec3(6.2,5.1,4.7)),2.); b=smin(b,cone(p,vec3(25.5,5.6,0),vec3(33,4.2,0),1.7,.8),1.);
 float k=clamp((-14.-p.x)/18.,0.,1.); b=smin(b,bx(p-vec3(-23,1.4,0),vec3(9.5,.8+.8*(1.-k),4.+4.*k),.7),3.);
 float t=clamp((z-3.)/49.,0.,1.); b=smin(b,wing(q,49.,8.+24.*t-42.*t*t,-8.+6.*t-10.*t*t,1.6),2.6);
 b=min(b,cone(q,vec3(-1,-6,2.6),vec3(0,-15.5,2.8),.75,.6)); b=min(b,ell(q-vec3(1.6,-15.8,2.9),vec3(3.2,.7,2.))); return vec2(b,0.); }
#else
vec2 map(vec3 p){ float z=abs(p.z); vec3 q=vec3(p.xy,z); float b=ell(p,vec3(28.,8.4,8.)); b=smin(b,cone(p,vec3(16,1.5,0),vec3(35,5.6,0),6.6,4.8),5.); b=smin(b,ell(p-vec3(38,6.2,0),vec3(7.6,5.2,4.8)),2.5); b=smin(b,cone(p,vec3(42,5.6,0),vec3(57,3.4,0),2.7,.8),1.6);
 b=smin(b,cone(p*vec3(1,1.5,1),vec3(-20,1,0),vec3(-45,2.4,0),4.6,.9),4.);
 float t=clamp((z-3.)/70.,0.,1.); b=smin(b,wing(q,70.,9.+27.*t-53.*t*t,-8.+5.*t-15.*t*t,1.8),3.); return vec2(b,0.); }
#endif
float ZN=0.; vec3 look(vec3 p,vec3 n,inout float me,inout float ro){ me=0.; ro=.7; ZN=0.; return vec3(.5); }
