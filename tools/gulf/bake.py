# Gulf Harbour for the 3D drive, from open data: heights LINZ Auckland LiDAR 1 m (2024), photo LINZ Auckland 0.075 m (2024), both CC BY 4.0; roads, piers, buildings Overture Maps / OpenStreetMap (ODbL)
import shapely.ops; from data import *; import numpy as np, struct, sys
from shapely.geometry import Polygon,LineString,Point; from shapely import affinity
from shapely.strtree import STRtree
from scipy import ndimage as ni
from PIL import Image,ImageDraw
D=np.load('dem.npy'); S=np.load('dsm.npy'); off=np.isnan(D); D[off]=-0.43; S[np.isnan(S)]=-0.43;   # far from the coast nothing was measured: open sea
OFF=0.427; PAD=20; CELL=2.5; HN=int(2*HS/CELL); HX=HS+20; NX=2*HX; PS=2; PN=2*HS*PS; WP=3072;   # HN: squares across; HX, NX: the 1 m data has 20 m more on every side; PS: photo pixels a metre; WP: width of the photo in the game
rng=np.random.default_rng(4)
W=lambda c:[(x-CX,CY-y) for x,y,*_ in c]              # to metres east, south of the middle
loc=lambda g:shapely.transform(g,lambda a:np.c_[a[:,0]-CX,CY-a[:,1]])
photo=np.load('p50.npy')           # 0.5 m
dem=D+OFF; chm=np.clip(S-D,0,60)
def at(a,x,z): return a[np.clip((z+HX).astype(int),0,NX-1),np.clip((x+HX).astype(int),0,NX-1)]
seg=[r for r in load('segment') if r['subtype']=='road']; [r.__setitem__('g',loc(r['g'])) for r in seg]
inf=load('infrastructure'); [r.__setitem__('g',loc(r['g'])) for r in inf]; bl=load('building'); [r.__setitem__('g',loc(r['g'])) for r in bl]; wat=load('water'); [r.__setitem__('g',loc(r['g'])) for r in wat]
world=shapely.box(-HS,-HS,HS,HS)
def raster(gs,n=NX,h=HX,w=None):
    k=2; im=Image.new('L',(n*k,n*k)); d=ImageDraw.Draw(im); s=n*k/(2*h)
    for g in gs:
        for q in getattr(g,'geoms',[g]):
            if q.geom_type=='Polygon':
                d.polygon([((x+h)*s,(y+h)*s) for x,y,*_ in q.exterior.coords],fill=255)
                for i in q.interiors: d.polygon([((x+h)*s,(y+h)*s) for x,y,*_ in i.coords],fill=0)
    return np.asarray(im.resize((n,n),Image.BOX),np.float32)/255
# ---- the sea: flat at the tide line in the height data and joined to the open water
flat=D<-0.37; lab,n=ni.label(flat); big=np.argsort(np.bincount(lab.ravel())[1:])[::-1][:6]+1; print('not measured',off.mean(),'sea parts',[int((lab==b).sum()) for b in big]); sea=np.isin(lab,[b for b in big if (lab==b).sum()>4000]); sea=ni.binary_opening(sea,iterations=1)
bw=raster([r['g'] for r in inf if r['class']=='breakwater']); oc=raster([r['g'].intersection(world.buffer(20)) for r in wat if r['class']=='ocean'])
sea|=(ni.binary_erosion(oc>.9,iterations=2)&(dem<1.6)&(bw<.1)); sea=ni.binary_closing(sea,iterations=2)|sea
sea&=~((bw>.5)&(dem>.1))
Image.fromarray((sea*255).astype(np.uint8)).save('sea.png')
shore=ni.distance_transform_edt(sea)
bed=-np.minimum(0.9+shore*0.22,4.6+0.006*shore); land=np.maximum(dem,0.35)
# bridges and culverts: the height data leaves them out, so the road is laid straight across
WID={'primary':8,'pedestrian':3,'bridleway':2,'secondary':7.6,'tertiary':7,'residential':6,'living_street':5.4,'unclassified':6,'service':4.6,'track':3,'footway':2,'path':2,'cycleway':2.4,'steps':1.8,'unknown':4}
roads=[]
for r in seg:
    g=r['g'].intersection(world); name=(r.get('names') or {}).get('primary') or ''; br=[f for f in (r.get('road_flags') or []) if 'is_bridge' in f['values']]
    if name.startswith('Pier') or 'etty' in name: continue
    for q in getattr(g,'geoms',[g]):
        if q.geom_type=='LineString' and q.length>3: roads.append(dict(g=q,c=r['class'],w=WID[r['class']],n=name,b=bool(br),lit=0,sc=r.get('subclass') or ''))
full=[r for r in seg]
H=np.where(sea,bed,land); bridged=np.zeros_like(sea)
for r in full:
    for f in (r.get('road_flags') or []):
        if 'is_bridge' not in f['values']: continue
        a,b=f['between'] or (0,1); L=r['g'].length; q=shapely.ops.substring(r['g'],a*L,b*L) if hasattr(shapely,'ops') else r['g']
        nm=(r.get('names') or {}).get('primary') or ''
        if nm.startswith('Pier') or q.length>90: print('skip bridge',nm,q.length); continue
        if r['class'] in('footway','path','steps') and sea[int(np.clip(q.centroid.y+HX,0,NX-1)),int(np.clip(q.centroid.x+HX,0,NX-1))]: continue   # gangways
        p0,p1=np.array(q.coords[0][:2]),np.array(q.coords[-1][:2]); u=(p1-p0)/max(1e-6,np.linalg.norm(p1-p0)); e0,e1=p0-u*4,p1+u*4
        if max(np.abs(e0).max(),np.abs(e1).max())>HX-8: continue
        h0,h1=[float(ni.maximum_filter(land,3)[int(e[1]+HX),int(e[0]+HX)]) for e in(e0,e1)]
        if min(h0,h1)<.6: print('gangway'); continue
        m=raster([q.buffer(WID[r['class']]/2+1.6)])>0.4; zz,xx=np.nonzero(m); t=np.clip(((xx-HX-e0[0])*u[0]+(zz-HX-e0[1])*u[1])/np.linalg.norm(e1-e0),0,1); v=h0+(h1-h0)*t; H[zz,xx]=np.maximum(H[zz,xx],v); bridged[zz,xx]=1; print('bridge',nm,r['class'],round(q.length),round(h0,1),round(h1,1))
# roads a little smoother than the raw heights
rm=raster([r['g'].buffer(r['w']/2+1.5) for r in roads if r['c'] not in('footway','path','steps','track')])*(~sea|bridged); sm=ni.gaussian_filter(np.where(sea&~bridged,2,H),2.2); k=ni.gaussian_filter(rm,1); H=np.where(sea&~bridged,H,H*(1-k)+sm*k)
# and level from side to side: the ground beside the middle line gets the height of the middle line, and runs out into the slope
from scipy.spatial import cKDTree
pp=[];ph=[];pw=[]
for r in roads:
    if r['c']=='steps' or r['b']: continue
    L_=r['g'].length; n_=max(2,int(L_)+1); q=np.array([r['g'].interpolate(t).coords[0] for t in np.linspace(0,L_,n_)]); h_=ni.map_coordinates(H,[q[:,1]+HX,q[:,0]+HX],order=1,mode='nearest'); pp.append(q); ph.append(ni.gaussian_filter1d(h_,3,mode='nearest')); pw.append(np.full(n_,r['w']/2))
pp=np.concatenate(pp); ph=np.concatenate(ph); pw=np.concatenate(pw); near_=raster([r['g'].buffer(r['w']/2+5) for r in roads if r['c']!='steps' and not r['b']])>0; zz,xx=np.nonzero(near_&~sea&(bridged==0)); d_,i_=cKDTree(pp).query(np.stack([xx-HX,zz-HX],1),k=6)
o_=d_-pw[i_]; b_=o_.min(1); wt=np.exp(-((o_-b_[:,None])/.7)**2)*np.exp(-(d_-d_.min(1)[:,None])**2/4); lv=(ph[i_]*wt).sum(1)/wt.sum(1); kk=np.clip((5-b_)/3,0,1); kk=kk*kk*(3-2*kk); print('levelled',len(zz),'most',np.abs((lv-H[zz,xx])*(b_<0)).max()); H[zz,xx]=H[zz,xx]*(1-kk)+lv*kk
xs=(np.arange(HN+1)*CELL-HS); X,Z=np.meshgrid(xs,xs)
f3=ni.uniform_filter(H,3); sm_=ni.uniform_filter((sea&~bridged).astype(np.float32),3); lo=np.where(sea&~bridged,H,np.nan)
g=at(f3,X,Z); isw=at((sea&~bridged).astype(np.uint8),X,Z)>0; hv=np.where(isw,at(H,X,Z),np.maximum(0.4,np.where(at(sm_,X,Z)>0.05,at(ni.maximum_filter(np.where(sea&~bridged,-9,H),3),X,Z),g)))
print('heights',hv.min(),hv.max())
# ---- what the ground is: 0 grass, 1 paved, 2 sand, 3 under trees or houses
cx=(np.arange(HN)+.5)*CELL-HS; CXg,CZg=np.meshgrid(cx,cx)
ph=np.asarray(Image.fromarray(photo).resize((HN,HN),Image.BOX),np.float32); mx,mn=ph.max(2),ph.min(2); sat=(mx-mn)/np.maximum(mx,1); hc=np.asarray(Image.fromarray(chm[20:-20,20:-20]).resize((HN,HN),Image.BOX)); seaC=at((sea&~bridged).astype(np.uint8),CXg,CZg)>0
road=raster([r['g'].buffer(r['w']/2) for r in roads if r['c'] not in('steps','track')],HN,HS); park=raster([r['g'] for r in inf if r['class']=='parking' and 'Polygon' in r['g'].geom_type],HN,HS); roof=raster([b['g'] for b in bl],HN,HS)
sandp=raster([loc(r['g']) for r in load('land') if r['class']=='beach'],HN,HS)
grey=(sat<.13)&(mx>75)&(mx<205)&(hc<1.2); grey=ni.binary_opening(grey,iterations=1)
cls=np.zeros((HN,HN),np.uint8); cls[ni.binary_closing(grey,iterations=1)&(hc<1.5)]=1; cls[(hc>2.6)]=3; cls[sandp>.4]=2; cls[park>.5]=1; cls[road>.45]=1; cls[roof>.5]=3; cls[seaC]=2
# ---- the photo on the ground, WP wide; the sea bed is painted over with sand, because the real water is drawn on top
P=np.asarray(Image.fromarray(photo).resize((WP,WP),Image.LANCZOS),np.float32); sp=np.asarray(Image.fromarray(np.uint8((sea&~bridged)[20:-20,20:-20]*255)).resize((WP,WP),Image.BILINEAR),np.float32)/255; n1=ni.gaussian_filter(rng.normal(size=(WP,WP)),6); n1/=n1.std(); sandc=np.array([120,112,88.])+n1[...,None]*7; P=P*(1-sp[...,None])+sandc*sp[...,None]; Image.fromarray(np.uint8(np.clip(P,0,255))).save('gulf2.webp',quality=58,method=6)
# ---- houses as boxes with a roof: each outline is covered by up to 5 rectangles
def rects(p):
    p=p.simplify(.4); o=p.minimum_rotated_rectangle
    if o.geom_type!='Polygon' or p.area<9: return []
    c=np.array(o.exterior.coords)[:,:2]; e=c[1]-c[0]; e2=c[2]-c[1]; e=e if np.linalg.norm(e)>np.linalg.norm(e2) else e2; A=float(np.arctan2(e[1],e[0])); q=affinity.rotate(p,-A,origin=(0,0),use_radians=True); x0,y0,x1,y1=q.bounds; st=.5; nx,ny=int(np.ceil((x1-x0)/st)),int(np.ceil((y1-y0)/st)); im=Image.new('L',(nx,ny)); ImageDraw.Draw(im).polygon([((x-x0)/st,(y-y0)/st) for x,y,*_ in q.exterior.coords],fill=1); M=np.asarray(im).astype(bool).copy(); tot=M.sum(); cov=np.zeros_like(M); out=[]
    for _ in range(5):
        F=M&~cov; best=(0,)
        if F.sum()<max(24,.06*tot): break
        h=np.zeros(nx,int); hf=np.zeros(nx,int)
        # the rectangle inside the outline that covers most of what is left
        I=np.pad(np.cumsum(np.cumsum(F,0),1),((1,0),(1,0)))
        for y in range(ny):
            h=np.where(M[y],h+1,0); stk=[]
            for x in range(nx+1):
                hh=h[x] if x<nx else 0; s=x
                while stk and stk[-1][1]>=hh:
                    s,H0=stk.pop(); v=I[y+1,x]-I[y+1-H0,x]-I[y+1,s]+I[y+1-H0,s]
                    if v>best[0] and min(x-s,H0)>=4: best=(v,s,y+1-H0,x,y+1)
                stk.append((s,hh))
        if len(best)<5: break
        _,a,b,c1,d=best; cov[b:d,a:c1]=1; mx_,my=(a+c1)/2*st+x0,(b+d)/2*st+y0; ca,sa=np.cos(A),np.sin(A); w,l=(c1-a)*st/2,(d-b)*st/2; out.append((mx_*ca-my*sa,mx_*sa+my*ca,A,w,l))
    return out
houses=[]; roofs=[]; bad=0
for b in bl:
    for p in getattr(b['g'],'geoms',[b['g']]):
        if p.geom_type!='Polygon' or not p.intersects(world.buffer(-3)) or p.area<12: continue
        c=p.centroid; x0,y0,x1,y1=[int(v) for v in p.bounds]; xx,zz=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); m=shapely.contains_xy(p,xx,zz)
        if m.sum()<6: continue
        xx,zz=xx[m],zz[m]; hs=at(chm,xx,zz); gr=at(H,xx,zz); hs=hs[hs>1.5]
        if len(hs)<5 or len(hs)<.35*m.sum(): bad+=1; continue        # nothing standing there when the heights were measured
        base=float(np.percentile(gr,10)); top=base+(np.percentile(gr,50)-base); eave,ridge=float(np.percentile(hs,18)),float(np.percentile(hs,93)); eave=max(2.3,eave); ridge=max(ridge,eave+.15)
        i=np.clip(((zz+HS)*PS).astype(int),0,PN-1); j=np.clip(((xx+HS)*PS).astype(int),0,PN-1); px=photo[i,j].astype(float); l=px.sum(1); px=px[(l>=np.percentile(l,35))&(l<=np.percentile(l,85))]; col=np.median(px,0)
        for q in rects(p): houses.append((*q,base,top-base+eave,ridge-eave,col))
print('houses',len(houses),'none standing',bad)
# ---- trees: the tops of the measured canopy
c=ni.gaussian_filter(chm,1.1); c[roofs]=0 if roofs else c[roofs]; rf=raster([b['g'].buffer(1) for b in bl]); c=np.where((rf>.2)|sea,0,c); pk=(c==ni.maximum_filter(c,7))&(c>3.2); zz,xx=np.nonzero(pk); o=np.argsort(-c[zz,xx]); trees=[]; cellt={}
rdm=raster([r['g'].buffer(r['w']/2+.7) for r in roads if r['c'] not in('footway','path','steps','track')])
for i in o:
    x,z,h=xx[i]-HX+.5,zz[i]-HX+.5,float(c[zz[i],xx[i]])
    if max(abs(x),abs(z))>HS-4 or rdm[zz[i],xx[i]]>.1: continue
    s=max(6.2,h*.78); kx,kz=int(x//12),int(z//12)
    if any((x-a)**2+(z-b)**2<s*s for a1 in(-1,0,1) for b1 in(-1,0,1) for a,b in cellt.get((kx+a1,kz+b1),())): continue
    cellt.setdefault((kx,kz),[]).append((x,z)); q=photo[min(PN-1,int((z+HS)*PS)),min(PN-1,int((x+HS)*PS))].astype(int); trees.append((x,z,h,1 if (h>13 and q.sum()<190) else 0))
print('trees',len(trees))
# ---- piers, and a boat in every berth that has one in the photo
piers=[]; sail=0; boats=[]; taken=[]
gray=photo.mean(2,dtype=np.float32)
PL_=[r['g'] for r in inf if r['class']=='pier' and r['g'].geom_type=='LineString']; mains=[]
for q in PL_:
    q=q.simplify(.3); c=q.coords
    if q.intersection(world).is_empty: continue
    w=1.25 if q.length>34 else .5
    for a,b in zip(c[:-1],c[1:]):
        if np.hypot(b[0]-a[0],b[1]-a[1])>.6: piers.append((a[0],a[1],b[0],b[1],w))
polyp=[r['g'] for r in inf if r['class']=='pier' and r['g'].geom_type=='Polygon']
for p in polyp:
    for x,z,A,w,l in rects(p): ca,sa=np.cos(A),np.sin(A); piers.append((x-ca*w,z-sa*w,x+ca*w,z+sa*w,l))
def samp(cxx,czz,A,L,B):
    u,v=np.meshgrid(np.linspace(-L/2,L/2,max(5,int(L/.5))),np.linspace(-B/2,B/2,max(3,int(B/.5)))); x=cxx+u*np.cos(A)-v*np.sin(A); z=czz+u*np.sin(A)+v*np.cos(A); i=((z+HS)*PS).astype(int); j=((x+HS)*PS).astype(int); ok=(i>=0)&(i<PN)&(j>=0)&(j<PN)
    if not ok.all(): return 0,0,0
    g_=gray[i,j]; return (g_>128).mean(),at(chm,x.ravel(),z.ravel()).max(),at(sea.astype(np.uint8),x.ravel(),z.ravel()).mean()
SG=[LineString([a,b]) for q in PL_ for a,b in zip(q.simplify(.3).coords[:-1],q.simplify(.3).coords[1:])]
for q in SG:
    c=np.array(q.coords)[:,:2]; L0=q.length
    if L0>34 or L0<5: continue
    a,b=c[0],c[-1]; A=float(np.arctan2(b[1]-a[1],b[0]-a[0])); n_=np.array([-np.sin(A),np.cos(A)]); t=np.array([np.cos(A),np.sin(A)])
    for sd in(-1,1):
        best=None
        for B in(3,3.8,4.6,5.4):
            for L in np.arange(max(6,L0*.6),L0*1.3+1,1.2):
                for s0 in(0,1.2):
                    m=a+t*(s0+L/2)+n_*sd*(.7+B/2); f,mh,w=samp(m[0],m[1],A,L,B)
                    if w<.97: continue
                    sc=(f-.42)*L*B
                    if best is None or sc>best[0]: best=(sc,m,L,B,f,mh)
        if best and best[4]>.56 and best[0]>3:
            _,m,L,B,f,mh=best; bx=shapely.box(-L/2+.4,-B/2+.3,L/2-.4,B/2-.3); bx=affinity.translate(affinity.rotate(bx,A,origin=(0,0),use_radians=True),*m)
            if any(bx.intersects(k) and bx.intersection(k).area>.25*min(bx.area,k.area) for k in taken): continue
            taken.append(bx); sl=1 if mh>6.5 or (B/L<.3 and rng.random()<.5) else 0; boats.append((m[0],m[1],A+(np.pi if rng.random()<.35 else 0),L,B,sl))
print('piers',len(piers),'boats',len(boats),'yachts',sum(b[5] for b in boats))
# ---- ponds and lakes above the sea
ponds=[]; seen=[]
for r in sorted(wat,key=lambda r:r['g'].area):
    if r['subtype'] in('pond','water') and 'Polygon' in r['g'].geom_type:
        for p in getattr(r['g'].intersection(world),'geoms',[r['g'].intersection(world)]):
            if p.area<150 or any(p.intersection(k).area>.3*min(p.area,k.area) for k in seen): continue
            xx,zz=np.meshgrid(np.arange(-HS,HS,3),np.arange(-HS,HS,3)); m=shapely.contains_xy(p,xx,zz); lv=float(np.percentile(at(dem,xx[m],zz[m]),20)); 
            if lv<.25: continue
            seen.append(p); q=p.simplify(1.2); tr=[t for t in shapely.constrained_delaunay_triangles(q).geoms]; ponds.append((lv+.12,[[v for pt in t.exterior.coords[:3] for v in pt[:2]] for t in tr])); print('pond',(r.get('names') or {}).get('primary'),round(p.area),round(lv,2))
            rr=[r['g'].buffer(r['w']/2+2.4) for r in roads if r['g'].intersects(p)]; on=raster(rr,HN+1,HS+CELL/2)>.3 if rr else np.zeros((HN+1,HN+1),bool); pm=(raster([p.buffer(-2)],HN+1,HS+CELL/2)>.6)&~on; hv[pm]=np.minimum(hv[pm],lv-1.1); on&=raster([p.buffer(3)],HN+1,HS+CELL/2)>.3; hv[on]=np.maximum(hv[on],lv+.5)   # a road over the water keeps dry
# ---- the land all round, 12.8 km wide
f=np.load('far.npy')+OFF; f=np.where(np.isnan(f),-6,f); FN=128; fh=0; fmed=np.median(f.reshape(128,8,128,8).transpose(0,2,1,3).reshape(128,128,64),2); fh=np.where(fmed<.2,-6,fmed)
pf=np.load('pfar.npy').astype(np.float32).reshape(128,10,128,10,3).mean((1,3)); pf[pf.sum(2)<30]=(86,98,62)
# ---- pack
Hq=np.round(hv*20).astype(int); print('step max',np.abs(np.diff(Hq,axis=1)).max())
b=bytearray()
def esc(a):
    o=bytearray(); p=0
    for row in a:
        p=row[0]; o+=struct.pack('<h',int(p))
        for v in row[1:]:
            d=int(v)-int(p); p=v
            if -127<=d<=127: o.append(d&255)
            else: o.append(128); o+=struct.pack('<h',int(v))
    return bytes(o)
def rle(a):
    o=bytearray(); a=a.ravel(); i=0
    while i<len(a):
        j=i
        while j<len(a) and a[j]==a[i] and j-i<64: j+=1
        o.append(int(a[i])<<6|(j-i-1)); i=j
    return bytes(o)
q=lambda v:int(round(v*20)); p16=lambda v:int(round(v*16)); ang=lambda A:int(round((A%(2*np.pi))/(2*np.pi)*65535))
R5=lambda c:(int(c[0])>>3)<<11|(int(c[1])>>2)<<5|int(c[2])>>3
parts={}
parts['h']=esc(Hq); parts['c']=rle(cls)
parts['houses']=b''.join(struct.pack('<hhHHHhHHH',p16(x),p16(z),ang(A),q(w),q(l),q(y),q(e),q(r_),R5(c_)) for x,z,A,w,l,y,e,r_,c_ in houses)
parts['trees']=b''.join(struct.pack('<hhH',p16(x),p16(z),int(h*20)*2+k) for x,z,h,k in trees)
parts['piers']=b''.join(struct.pack('<hhhhH',p16(a),p16(b_),p16(c_),p16(d),q(w)) for a,b_,c_,d,w in piers)
parts['boats']=b''.join(struct.pack('<hhHHHH',p16(x),p16(z),ang(A),q(L),q(B),s) for x,z,A,L,B,s in boats)
parts['ponds']=b''.join(struct.pack('<hH',q(y),len(t))+b''.join(struct.pack('<6h',*[p16(v) for v in s]) for s in t) for y,t in ponds)
names=[]; rd=bytearray(); KIND={'primary':0,'pedestrian':3,'bridleway':3,'secondary':0,'tertiary':0,'residential':1,'living_street':1,'unclassified':1,'service':2,'unknown':2,'track':4,'footway':3,'path':3,'cycleway':3,'steps':3}
for r in roads:
    c=np.array(r['g'].simplify(.15).coords)[:,:2]; 
    if r['n'] and r['n'] not in names: names.append(r['n'])
    for k0 in range(0,max(1,len(c)-1),200):      # a long road in pieces, each starts where the last one ended
        e=c[k0:k0+201]; rd+=struct.pack('<BBBB',KIND[r['c']],int(r['w']*10),names.index(r['n'])+1 if r['n'] else 0,len(e))
        for x,z in e: rd+=struct.pack('<hh',p16(x),p16(z))
parts['roads']=bytes(rd)
parts['far']=b''.join(struct.pack('<hH',q(fh[j,i]),R5(pf[j,i])) for j in range(128) for i in range(128))
head={'v':2,'zero':[CX,CY],'half':HS,'grid':HN,'names':names,'n':{}} ; off=0
for k_,v in parts.items(): head['n'][k_]=[off,len(v)]; off+=len(v); print(k_,len(v))
hj=json.dumps(head,ensure_ascii=False).encode(); hj+=b' '*((4-(len(hj)%4))%4)
open('gulf2.bin','wb').write(struct.pack('<I',len(hj))+hj+b''.join(parts.values())); import os; print('bin',os.path.getsize('gulf2.bin'),'webp',os.path.getsize('gulf2.webp'),names)
# picture to check by eye
im=Image.fromarray(np.uint8(np.clip(P,0,255))).resize((2*HS,2*HS)); d=ImageDraw.Draw(im)
def rc(x,z,A,w,l,col): ca,sa=np.cos(A),np.sin(A); d.polygon([(HS+x+a*ca-b_*sa,HS+z+a*sa+b_*ca) for a,b_ in((-w,-l),(w,-l),(w,l),(-w,l))],outline=col)
for h in houses: rc(h[0],h[1],h[2],h[3],h[4],(255,0,255))
for x,z,h,k in trees: d.ellipse([HS+x-2,HS+z-2,HS+x+2,HS+z+2],outline=(255,255,0) if k else (0,255,0))
for p in piers: d.line([HS+p[0],HS+p[1],HS+p[2],HS+p[3]],fill=(255,60,40))
for bb in boats: rc(bb[0],bb[1],bb[2],bb[3]/2,bb[4]/2,(0,255,255) if bb[5] else (255,255,255))
im.save('bake.png'); Image.fromarray(cls*80).resize((1600,1600)).save('cls.png')
