import rasterio,numpy as np,os
from rasterio.windows import from_bounds
from data import CX,CY,HS
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'
from concurrent.futures import ThreadPoolExecutor
def grab(kind,cx,cy,h,res):
    n=int(2*h/res); out=np.full((n,n),np.nan,np.float32)
    for k in ['BA32_10000_0101','BA32_10000_0102','AZ32_10000_0501','AZ32_10000_0502']:
        with rasterio.open(f'/vsicurl/https://nz-elevation.s3.ap-southeast-2.amazonaws.com/auckland/auckland-part-1_2024/{kind}/2193/{k}.tiff') as d:
            a=d.read(1,window=from_bounds(cx-h,cy-h,cx+h,cy+h,d.transform),boundless=True,fill_value=d.nodata,out_shape=(n,n)); m=a!=d.nodata; out[m&np.isnan(out)]=a[m&np.isnan(out)]
    return out
jobs=[('dem_1m',CX,CY,HS+20,1,'dem'),('dsm_1m',CX,CY,HS+20,1,'dsm'),('dem_1m',CX,CY,6400,12.5,'far')]
def go(j):
    a=grab(*j[:5]); np.save(j[5]+'.npy',a); print(j[5],a.shape,np.isnan(a).mean(),np.nanpercentile(a,[0,1,5,25,50,75,99,100]))
with ThreadPoolExecutor(3) as ex: list(ex.map(go,jobs))
