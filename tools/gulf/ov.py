import sys,io,json,re,os,requests,pyarrow.parquet as pq,shapely
from concurrent.futures import ThreadPoolExecutor
S=requests.Session(); B="https://overturemaps-us-west-2.s3.amazonaws.com/"
X0,Y0,X1,Y1=174.765,-36.642,174.815,-36.605
class R(io.RawIOBase):
    def __init__(s,k,n): s.k,s.n,s.p=k,n,0
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s,o,w=0): s.p=o if w==0 else s.p+o if w==1 else s.n+o; return s.p
    def read(s,n=-1):
        if n<0: n=s.n-s.p
        if n<=0: return b''
        for t in range(5):
            try: d=S.get(B+s.k,headers={'Range':f'bytes={s.p}-{min(s.n,s.p+n)-1}'},timeout=60); d.raise_for_status(); d=d.content; break
            except Exception as e:
                if t==4: raise
        s.p+=len(d); return d
def run(t):
    a,b=t.split('/'); p=f"release/2026-12-16.0/theme={a}/type={b}/"; ks=[];tok=''
    while True:
        x=S.get(B+f"?list-type=2&prefix={requests.utils.quote(p)}"+(f"&continuation-token={requests.utils.quote(tok,safe='')}" if tok else '')).text
        ks+=re.findall(r'<Key>([^<]*)</Key>.*?<Size>(\d+)',x); m=re.search('<NextContinuationToken>([^<]*)',x)
        if not m: break
        tok=m.group(1)
    def one(kn):
        k,n=kn; f=pq.ParquetFile(R(k,int(n)),buffer_size=0); md=f.metadata; ix={md.schema.column(i).path:i for i in range(md.num_columns)}; out=[]
        for g in range(md.num_row_groups):
            q=md.row_group(g); s=lambda c:q.column(ix[c]).statistics
            if s('bbox.xmin').min>X1 or s('bbox.xmax').max<X0 or s('bbox.ymin').min>Y1 or s('bbox.ymax').max<Y0: continue
            for r in f.read_row_group(g).to_pylist():
                e=r['bbox']
                if e['xmin']<X1 and e['xmax']>X0 and e['ymin']<Y1 and e['ymax']>Y0: r['geometry']=shapely.from_wkb(r['geometry']).wkt; out.append(r)
        return out
    with ThreadPoolExecutor(16) as ex: rows=[r for o in ex.map(one,ks) for r in o]
    json.dump(rows,open(b+'.json','w'),default=str); print(b,len(ks),'files',len(rows),'rows',flush=True)
run(sys.argv[1])
