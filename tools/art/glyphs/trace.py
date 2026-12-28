import numpy as np,potrace,json,sys
from PIL import Image
from scipy import ndimage as nd
out={}
for k in "inf at tank art aa ftr bmb heli drn owa mis car".split():
    a=np.asarray(Image.open(k+'.png').convert('RGBA'))[...,3].astype(float)/255
    m=nd.gaussian_filter(a,3)>.45;m=nd.binary_fill_holes(m);lb,n=nd.label(m);z=nd.sum(m,lb,range(1,n+1));m=np.isin(lb,[i+1 for i,v in enumerate(z) if v>z.max()*.02])
    ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();s=min(27/(x1-x0),22/(y1-y0));ox=12-(x0+x1)/2*s;oy=12-(y0+y1)/2*s
    pl=potrace.Bitmap(~m).trace(turdsize=200,alphamax=1.1,opticurve=True,opttolerance=.4)
    f=lambda p:f'{p.x*s+ox:.2f} {p.y*s+oy:.2f}'
    d=''
    for c in pl:
        d+='M'+f(c.start_point)
        for g in c.segments:
            d+=('C'+f(g.c1)+' '+f(g.c2)+' '+f(g.end_point)) if not g.is_corner else ('L'+f(g.c)+' L'+f(g.end_point))
        d+='Z'
    out[k]=d;print(k,len(d))
json.dump(out,open('gl.json','w'))
