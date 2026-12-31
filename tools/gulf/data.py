import json,shapely,collections
import warnings; warnings.filterwarnings("ignore")
from shapely.ops import transform
from pyproj import Transformer
T=Transformer.from_crs(4326,2193,always_xy=True).transform
CX,CY,HS=1760025,5946117,2000   # the middle of the place and half its width (metres, NZTM)
box=shapely.box(CX-HS,CY-HS,CX+HS,CY+HS)
def load(n):
    o=[]
    for r in json.load(open(n+'.json')):
        g=transform(T,shapely.from_wkt(r['geometry']))
        if g.intersects(box): r['g']=g; o.append(r)
    return o
if __name__=='__main__':
    s=load('segment'); print(collections.Counter((r['subtype'],r['class']) for r in s)); 
    print(collections.Counter(r['names']['primary'] for r in s if r.get('names')).most_common(60))
    for k in ['water','land','land_use','infrastructure']:
        d=load(k); print(k,collections.Counter((r['subtype'],r['class'],r['g'].geom_type) for r in d).most_common(40)); print([r['names']['primary'] for r in d if r.get('names')][:60])
    b=load('building'); print('b',len(b),sum(1 for r in b if r.get('height')),collections.Counter(r.get('class') for r in b)); print({x['dataset'] for r in b for x in r['sources']},{x['dataset'] for k in ['segment','water','infrastructure'] for r in load(k) for x in r['sources']})
