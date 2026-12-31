CORN=[[300,152,46],[312,26,38],[196,14,30],[192,82,26],[104,84,27],[112,-62,36],[306,-52,46],[300,-306,62],[156,-312,44],[148,-160,34],[48,-150,34],[40,-308,46],[-124,-312,46],[-132,-112,34],[22,-66,27],[20,54,30],[-88,62,28],[-92,-26,26],[-226,-30,42],[-218,-306,46],[-314,-310,42],[-308,286,58],[-196,280,42],[-204,150,48]]
def cpath():
    n=len(CORN);out=[(0,150)];at=(0,150)
    def line(a,b):
        l=math.hypot(b[0]-a[0],b[1]-a[1]);k=max(1,round(l/6));return [(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k) for i in range(1,k+1)]
    for i in range(n):
        p,c,q=CORN[i-1],CORN[i],CORN[(i+1)%n];u=np.array(p[:2])-c[:2];v=np.array(q[:2])-c[:2];u=u/np.hypot(*u);v=v/np.hypot(*v);a=math.acos(u@v);r=c[2];t=r/math.tan(a/2);A=np.array(c[:2])+u*t;B=np.array(c[:2])+v*t;w=u+v;O=np.array(c[:2])+w/np.hypot(*w)*r/math.sin(a/2);out+=line(at,A)
        a0=math.atan2(A[1]-O[1],A[0]-O[0]);d=math.atan2(B[1]-O[1],B[0]-O[0])-a0;d=math.atan2(math.sin(d),math.cos(d));k=max(2,round(abs(d)*r/5));out+=[(O[0]+math.cos(a0+d*j/k)*r,O[1]+math.sin(a0+d*j/k)*r) for j in range(1,k+1)];at=B
    return (out+line(at,out[0]))[:-1]
P=cpath();Q,s,L=cr(P,1);gen.DMAX=150;gen.SMIN=70;gen.DM=15;C=cuts(Q,s,L,1,2,1,130,400)
OUT['circuit']=dict(corners=CORN,cuts=[cut(c,s) for c in C],jumps=[]);SH.append(('circuit',P,1,C,OUT['circuit']));print('circuit L%d'%L,[round(x) for x in check(Q,s,L,1)],[(round(c[4]),round(c[5])) for c in C])
