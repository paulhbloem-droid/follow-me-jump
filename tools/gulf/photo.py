import rasterio,numpy as np,os
from data import CX,CY,HS
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'
B='/vsicurl/https://nz-imagery.s3.ap-southeast-2.amazonaws.com/auckland/auckland_2024_0.075m/rgb/2193/'
def mosaic(h,res):
    X0,Y1=CX-h,CY+h; n=int(2*h/res); im=np.zeros((n,n,3),np.uint8); T=[]
    for r in range(-20,30):
        for c in range(-1,50):
            x=1756000+c*480; y=5946000-r*720
            if c>=0 and x<CX+h and x+480>X0 and y>CY-h and y-720<Y1: T.append((('BA32' if r>=0 else 'AZ32')+'_1000_%02d%02d'%(r+1 if r>=0 else r+51,c+1)))
    def f(t):
        for k in range(3):
            try:
                with rasterio.open(B+t+'.tiff') as d: return d.bounds,d.read([1,2,3],out_shape=(3,int(720/res),int(480/res)),resampling=rasterio.enums.Resampling.average)
            except Exception as e:
                if '404' in str(e): return None
        return None
    miss=0
    with ThreadPoolExecutor(16) as ex:
        for q in ex.map(f,T):
            if q is None: miss+=1; continue
            b,d=q; d=d.transpose(1,2,0); px=int(round((b.left-X0)/res)); py=int(round((Y1-b.top)/res)); w,hh=d.shape[1],d.shape[0]
            a,c=max(0,-px),max(0,-py); e,g=min(w,n-px),min(hh,n-py)
            if e>a and g>c: im[py+c:py+g,px+a:px+e]=d[c:g,a:e]
    print(h,len(T),'miss',miss); return im
import sys
if sys.argv[1]=='near': np.save('p50.npy',mosaic(HS,0.5))
else: np.save('pfar.npy',mosaic(6400,10))
