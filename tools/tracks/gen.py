import random,math,json,sys
import numpy as np
def cr(P,loop,step=.75):
    P=np.array(P,float);n=len(P);out=[]
    g=lambda i:P[i%n] if loop else P[min(max(i,0),n-1)]
    for i in range(n if loop else n-1):
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        t=np.linspace(0,1,60,endpoint=False)[:,None]
        out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q=np.concatenate(out)
    keep=[0];
    for i in range(1,len(Q)):
        if np.hypot(*(Q[i]-Q[keep[-1]]))>=step: keep.append(i)
    Q=Q[keep];d=np.hypot(*np.diff(Q,axis=0).T);s=np.concatenate([[0],np.cumsum(d)])
    L=s[-1]+(np.hypot(*(Q[0]-Q[-1])) if loop else 0)
    return Q,s,L
def loop(seed,g,target,jit,lim=296,m=None):
    R=random.Random(seed);M=m or int((2*lim+g)//(2*g));off=-(2*M-1)*g/2
    k=round(target/(4*g*.88));  # coarse cells
    tree={};start=(R.randrange(M),M-1);cells=[start];E=set()
    while len(cells)<k:
        c=R.choice(cells[-6:] if R.random()<.7 else cells);dx,dy=R.choice([(1,0),(-1,0),(0,1),(0,-1)]);q=(c[0]+dx,c[1]+dy)
        if 0<=q[0]<M and 0<=q[1]<M and q not in cells: cells.append(q);E.add((c,q));E.add((q,c))
    # walk boundary: 4 sub nodes per cell
    has=lambda c,d:(c,(c[0]+d[0],c[1]+d[1])) in E
    c=start;sub=(0,1);P=[] # sub (x,y); clockwise: bottom moves west -> etc
    # state: at sub node, order round: (0,1)->(0,0)->(1,0)->(1,1)  (y down=south)
    nxt={(0,1):((-1,0),(0,0)),(0,0):((0,-1),(1,0)),(1,0):((1,0),(1,1)),(1,1):((0,1),(0,1))}
    cross={(-1,0):lambda s:(1,s[1]),(1,0):lambda s:(0,s[1]),(0,-1):lambda s:(s[0],1),(0,1):lambda s:(s[0],0)}
    s0=(c,sub)
    while True:
        P.append((off+g*(2*c[0]+sub[0]),off+g*(2*c[1]+sub[1])))
        d,n=nxt[sub]
        if has(c,d): c=(c[0]+d[0],c[1]+d[1]);sub=cross[d](sub)
        else: sub=n
        if (c,sub)==s0: break
    P=[(x+R.uniform(-jit,jit),z+R.uniform(-jit,jit)) for x,z in P]
    return P
def snake(seed,rows,X,z0,z1,jit,wig=0,wl=60,tilt=.35):
    R=random.Random(seed);P=[];dz=(z1-z0)/rows;side=R.choice([-1,1]);x0=0
    P=[(0*side,z0),(0,z0+16)]
    pts=[]
    for r in range(rows):
        a=(-1)**r*side;xa=0 if r==0 else -a*X*R.uniform(.78,1);xb=0 if r==rows-1 else a*X*R.uniform(.78,1)
        za=z0+dz*(r+.25 if r else .22);zb=z0+dz*(r+.75 if r<rows-1 else r+1)-(0 if r<rows-1 else 40)
        n=max(3,int(abs(xb-xa)/wl))
        for i in range(n+1):
            t=i/n;pts.append((xa+(xb-xa)*t+R.uniform(-jit,jit),za+(zb-za)*t+R.uniform(-jit,jit)*.8+(wig*(1 if i%2 else -1) if 0<i<n else 0)))
    return P+pts+[(0,z1-14),(0,z1)]
def check(Q,s,L,loop):
    A=Q[::6];S=s[::6];D=np.hypot(A[:,None,0]-A[None,:,0],A[:,None,1]-A[None,:,1]);ds=np.abs(S[:,None]-S[None]);
    if loop: ds=np.minimum(ds,L-ds)
    gap=D[ds>90].min();T=np.roll(Q,-6,0)-np.roll(Q,6,0);a=np.unwrap(np.arctan2(T[:,1],T[:,0]));k=np.abs(np.roll(a,-6)-np.roll(a,6));k=np.minimum(k,abs(2*np.pi-k))/ (12*.8)
    if not loop:k=k[14:-14]
    return gap,1/k.max(),np.abs(Q).max()
DMAX=125;SMIN=70;SMAX=999;DM=13
def cuts(Q,s,L,loop,want,seed,lo=130,hi=330,avoid=None):
    n=len(Q);T=np.roll(Q,-4,0)-np.roll(Q,4,0);T/=np.hypot(*T.T)[:,None];C=[]
    for i in range(60,n-60,9):
        for j in range(i+int(lo/.76),min(n-60,i+int(hi/.76)),9):
            d=np.hypot(*(Q[j]-Q[i]))
            if d>DMAX or d<34: continue
            # bezier leaving gently
            a,b=Q[i],Q[j];u=b-a;ta,tb=T[i],T[j];h=d*.42
            if (ta@u)/d<-.25 or (tb@u)/d<-.25: continue
            t=np.linspace(0,1,40)[:,None];B=(1-t)**3*a+3*(1-t)**2*t*(a+ta*h)+3*(1-t)*t*t*(b-tb*h)+t**3*b
            l=np.hypot(*np.diff(B,axis=0).T).sum();save=(s[j]-s[i])-l
            if save<SMIN or save>SMAX: continue
            mid=B[12:28];D=np.hypot(mid[:,None,0]-Q[None,::5,0],mid[:,None,1]-Q[None,::5,1]).min()
            if D<DM: continue
            v=np.diff(B,axis=0);an=np.unwrap(np.arctan2(v[:,1],v[:,0]));r=(l/39)/max(1e-3,np.abs(np.diff(an)).max())
            if r<11: continue
            C.append((save/(l+60)*min(1,r/18)*random.Random(i*7+j+seed).uniform(.6,1),i,j,B,l,save))
    C.sort(key=lambda c:-c[0]);out=[]
    for c in C:
        if all(c[1]>o[2]+150 or c[2]<o[1]-150 for o in out): out.append(c)
        if len(out)==want: break
    return sorted(out,key=lambda c:c[1])
def smooth(P,loop,sig,every=17):
    Q,s,L=cr(P,loop);n=len(Q);w=int(3*sig/.77);k=np.exp(-.5*(np.arange(-w,w+1)*.77/sig)**2);k/=k.sum()
    if loop: E=np.concatenate([Q[-w:],Q,Q[:w]])
    else: E=np.concatenate([2*Q[0]-Q[w:0:-1],Q,2*Q[-1]-Q[-2:-w-2:-1]])
    F=np.stack([np.convolve(E[:,i],k,'valid') for i in(0,1)],1)
    d=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(F,axis=0).T))]);m=round(d[-1]/every)
    t=np.linspace(0,d[-1],m+1)
    if loop:t=t[:-1]
    return [(round(float(np.interp(u,d,F[:,0]))),round(float(np.interp(u,d,F[:,1])))) for u in t]
