import gen; from gen import *
import json
OUT={};SH=[];FIX={'dirt': 243, 'mud': 74, 'snowtrack': 35, 'downhill': 252, 'jumps': 217}
def pick(fn,ok,seeds=range(400)):
    b=None
    for sd in seeds:
        try:P=fn(sd)
        except Exception:continue
        Q,s,L=cr(P,ok['loop']);g,r,m=check(Q,s,L,ok['loop'])
        if g<ok.get('gap',34) or r<ok.get('r',13) or m>ok.get('mx',318) or not ok['L'][0]<L<ok['L'][1]:continue
        C=cuts(Q,s,L,ok['loop'],ok.get('cuts',3),sd,ok.get('lo',130),ok.get('hi',330))
        sc=len(C)*10+min(r,20)*.3+random.Random(sd).random()*3
        if b is None or sc>b[0]:b=(sc,sd,P,C)
    return b
def warp(P,sd,A=16):
    R=random.Random(sd*7+1);p=[R.uniform(0,6.28) for _ in range(4)]
    return [(x+A*math.sin(z/62+p[0])+A*.5*math.sin(z/29+p[1]),z+A*math.sin(x/57+p[2])+A*.5*math.sin(x/31+p[3])) for x,z in P]
def rot(P): # start on the longest straight
    Q,s,L=cr(P,1);n=len(Q);T=np.roll(Q,-6,0)-np.roll(Q,6,0);a=np.arctan2(T[:,1],T[:,0]);best=(0,0)
    for i in range(0,n,8):
        l=0
        while l<220:
            j=(i+l+4)%n;d=abs((a[j]-a[i]+np.pi)%(2*np.pi)-np.pi)
            if d>.16:break
            l+=4
        if l>best[0]:best=(l,i)
    i=(best[1]+min(40,best[0]//3))%n;q=Q[i];k=min(range(len(P)),key=lambda k:math.hypot(P[k][0]-q[0],P[k][1]-q[1]));return P[k:]+P[:k]
def lap(g,target,jit=12,sig=13,A=14,lim=296,seedoff=0):
    return lambda sd:rot(smooth(warp(loop(sd+seedoff,g,target,jit,lim),sd,A),1,sig))
def run(rows,X,sig=12,jit=12,wig=0,wl=60,off=0,A=8,z=322):
    return lambda sd:smooth(warp(snake(sd+off,rows,X,-z,z,jit,wig,wl),sd,A) if A else snake(sd+off,rows,X,-z,z,jit,wig,wl),0,sig,17 if not wig else 11)
def jumps(Q,s,L,lp,C,kinds,gapj,seed,first=110,last=110):
    R=random.Random(seed);T=np.roll(Q,-5,0)-np.roll(Q,5,0);a=np.unwrap(np.arctan2(T[:,1],T[:,0]));J=[];at=first;k=0;ends=[x for c in C for x in (s[c[1]],s[c[2]])]
    while at<L-last:
        kind,h=kinds[k%len(kinds)];pre,post,tol={"table":(24,34,.3),"big":(34,60,.3),"drop":(20,26,.35),"whoops":(20,20,.4),"rocks":(16,16,.6),"log":(10,30,.35),"roll":(8,12,.8)}[kind]
        w=(s>at-pre)&(s<at+post)
        if np.ptp(a[w])<tol and all(abs(at-e)>pre+14 for e in ends) and not any(e-20<at<e+42 for e in ends):
            if kind=="log":
                for q in (0,8):J.append([round(at+q),"log",h])
            else:J.append([round(at),kind,round(h*R.uniform(.9,1.12),2)])
            k+=1;at+=gapj*R.uniform(.8,1.3)
        else:at+=4
    return J
def spots(Q,C,n,lim,seed,minc,apart):
    R=random.Random(seed);A=np.concatenate([Q[::4]]+[c[3] for c in C]);L=[]
    for _ in range(6000):
        p=(R.uniform(-lim,lim),R.uniform(-lim,lim));c=np.hypot(A[:,0]-p[0],A[:,1]-p[1]).min()
        if c>=minc and all(math.hypot(p[0]-q[0],p[1]-q[1])>apart for q in L):L.append((round(p[0]),round(p[1]),round(float(c))))
        if len(L)==n:break
    return L
def cut(c,s):
    B=c[3];d=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(B,axis=0).T))]);m=max(4,round(d[-1]/11));t=np.linspace(0,d[-1],m+1)
    return dict(a=round(float(s[c[1]]),1),b=round(float(s[c[2]]),1),p=[[round(float(np.interp(u,d,B[:,0])),1),round(float(np.interp(u,d,B[:,1])),1)] for u in t])
def add(id,fn,ok,kinds=None,gapj=85,extra=None,seed=5):
    b=pick(fn,ok,[FIX[id]] if id in FIX else range(60))
    if not b:print(id,'none');return
    _,sd,P,C=b;Q,s,L=cr(P,ok['loop']);o=dict(path=[list(p) for p in P],cuts=[cut(c,s) for c in C],jumps=jumps(Q,s,L,ok['loop'],C,kinds,gapj,seed) if kinds else [])
    if extra:o.update(extra(Q,s,L,C))
    OUT[id]=o;SH.append((id,P,ok['loop'],C,o));print(id,sd,'L%d'%L,[round(x) for x in check(Q,s,L,ok['loop'])],'cuts',[(round(c[4]),round(c[5])) for c in C],'jumps',len(o['jumps']))
def dirtX(Q,s,L,C):
    p=spots(Q,C,1,270,3,46,1);b=spots(Q,C,30,280,9,24,60);pd=p[0] if p else None;b=[q for q in b if math.hypot(q[0]-pd[0],q[1]-pd[1])>60];barn=b[0];rs=b[1:11];R=random.Random(4)
    return dict(pond=dict(x=pd[0],z=pd[1],r=25,y=0),barn=dict(x=barn[0],z=barn[1],a=.5),fields=[[q[0],q[1],round(R.uniform(-3,3),2),round(R.uniform(1.7,2.5),1)] for q in rs])
def mudX(Q,s,L,C):
    i=int(len(Q)*.36);return dict(pond=dict(x=round(float(Q[i][0])),z=round(float(Q[i][1])+5),r=15,y=0,deep=.98))
def seaX(big,out=8):
    def f(Q,s,L,C):
        I=[[round(float(c[3][20][0])),round(float(c[3][20][1])),big,7] for c in C];h=spots(Q,C,1,300,2,72,1)
        if not h:h=[(-300,300,60)]
        h=h[0];I=[[h[0],h[1],46,9]]+I
        for q in spots(Q,C,out,335,8,44,95):
            if math.hypot(q[0]-h[0],q[1]-h[1])>110:I.append([q[0],q[1],min(38,q[2]-26),8+q[0]%5])
        far=I[-1];return dict(islands=I,jetty=[h[0]+6,h[1]-30,-1.57,20],light=[far[0],far[1]],hops=[round(L*u) for u in (.12,.24,.38,.5,.63,.77,.9)])
    return f
T="table"
add('dirt',lap(60,3650),dict(loop=1,L=(3900,4350)),[(T,1.5),("roll",.8),(T,1.9),("whoops",.35),(T,1.3),(T,2),("whoops",.36),("roll",.9)],82,dirtX)
add('mud',lap(60,3000,seedoff=1000),dict(loop=1,L=(3300,3700)),[("log",.42),(T,1.4),("roll",1.1),("whoops",.42),("log",.46),("roll",1.2),(T,1.6),("whoops",.4)],72,mudX)
add('snowtrack',lap(62,3500,seedoff=2000),dict(loop=1,L=(3700,4200)),[(T,1.6),("roll",1),(T,2),("whoops",.4),(T,1.8),("roll",1.1)],88)
add('downhill',run(7,275,10),dict(loop=0,L=(3000,3700),gap=36,r=10,mx=326,lo=180,hi=420),[("drop",1.4),("roll",.8),(T,1.6),("rocks",.32),("drop",1.8),("whoops",.4),(T,2.1),("roll",.8)],70)
gen.DMAX=140
add('jumps',run(7,285,14,8,off=50,A=5),dict(loop=0,L=(3200,3900),gap=40,r=12,mx=326,lo=180,hi=420),[("big",2.4),("big",2.9),("big",3.3),("big",2.7),("big",3.7),("big",4)],190)
gen.DMAX=230;gen.SMIN=60;gen.SMAX=200
add('slalom',run(4,215,7,2,14,34,off=90,A=0),dict(loop=0,L=(1450,1800),gap=50,r=9,mx=326,lo=200,hi=520,cuts=1))
gen.DMAX=170;gen.SMIN=60;gen.DM=20;gen.SMAX=300
add('bay',lap(92,2450,12,20,10,300,3000),dict(loop=1,L=(2400,2900),gap=58,r=18,mx=300,lo=180,hi=460,cuts=2),extra=seaX(20))
gen.DM=20
add('river',run(6,280,18,16,off=200,A=14),dict(loop=0,L=(2700,3400),gap=50,r=17,mx=330,lo=200,hi=480,cuts=2),extra=lambda Q,s,L,C:dict(hops=[round(L*u) for u in (.09,.2,.31,.43,.55,.67,.79,.9)]))
gen.SMIN=60;gen.SMAX=260;gen.DM=18
add('swell',run(5,160,20,8,off=300,A=0),dict(loop=0,L=(1350,1600),gap=62,r=16,mx=326,lo=150,hi=420,cuts=2),extra=seaX(23,9))
# circuit
exec(open('circ.py').read())
json.dump(OUT,open('out.json','w'))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f,ax=plt.subplots(3,4,figsize=(20,15));ax=ax.ravel()
for a,(t,P,lp,C,o) in zip(ax,SH):
    Q,s,L=cr(P,lp);a.plot(Q[:,0],Q[:,1],lw=6,c='#b97');a.plot(*Q[0],'go');a.plot(*Q[30],'g.')
    for c in C:a.plot(c[3][:,0],c[3][:,1],'r',lw=2)
    for j in o['jumps']:
        k=np.searchsorted(s,j[0]);a.plot(*Q[k],'b.',ms=5)
    for i in o.get('islands',[]):a.add_patch(plt.Circle(i[:2],i[2],alpha=.4,color='g'))
    for r in o.get('fields',[]):a.plot(r[0],r[1],'k^')
    if 'pond' in o:a.add_patch(plt.Circle((o['pond']['x'],o['pond']['z']),o['pond']['r'],alpha=.4))
    a.set_title(f"{t} {L:.0f}");a.set_xlim(-360,360);a.set_ylim(360,-360);a.set_aspect('equal')
plt.tight_layout();plt.savefig('b.png',dpi=55)
