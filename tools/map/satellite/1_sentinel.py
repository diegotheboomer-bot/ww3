import os,sys,time;os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT='25',GDAL_HTTP_MAX_RETRY='3',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',GDAL_CACHEMAX='256')
import rasterio,numpy as np
from concurrent.futures import ThreadPoolExecutor as T
B='/vsicurl/https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/N%02d/ESA_WorldCover_10m_2021_v200_%s_S2RGBNIR.tif'
def get(q):
    a,o=q; f='sat1/%d_%d.npy'%q
    if os.path.exists(f): return 1
    try:
        with rasterio.open(B%(a,'N%02d%s%03d'%(a,'E' if o>=0 else 'W',abs(o)))) as d: np.save(f,d.read([1,2,3],out_shape=(3,96,96),resampling=rasterio.enums.Resampling.average)); return 1
    except Exception as e:
        if '404' in str(e) or 'not exist' in str(e) or 'not recog' in str(e): np.save(f,np.zeros((3,1,1),'uint16')); return 0
        return str(e)[:90]
Q=[(a,o) for a in range(3,69) for o in range(-135,150)]; t=time.time(); r=list(T(56).map(get,Q)); print(len(Q),r.count(1),r.count(0),[x for x in r if isinstance(x,str)][:3],time.time()-t)
