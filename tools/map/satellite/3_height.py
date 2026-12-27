import urllib.request as u,os,math,time
from concurrent.futures import ThreadPoolExecutor as T
Z=6;n=2**Z;x0,x1=int((-133+180)/360*n),int((150+180)/360*n);ty=lambda b:(1-math.asinh(math.tan(math.radians(b)))/math.pi)/2*n;y0,y1=int(ty(68)),int(ty(4))
def g(q):
    f='dem/%d_%d.png'%q
    if os.path.exists(f): return
    for _ in range(3):
        try: d=u.urlopen('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png'%(Z,*q),timeout=20).read(); open(f,'wb').write(d); return
        except Exception as e: last=e
    return str(last)
t=time.time();r=[x for x in T(24).map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]) if x];print(x0,x1,y0,y1,len(r),r[:2],time.time()-t)
