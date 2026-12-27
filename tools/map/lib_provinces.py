"""Bakes the theatre: albedo.jpg, normal.jpg, fields.png (R height, G coast distance, B border distance), ids.png, map.json.
Coastline: Natural Earth 10m (public domain) via world-atlas. Mountains and province borders are stylised."""
import json,numpy as np
from math import *
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
L0,L1,B0,B1=-12.5,44,34.3,62.2
M=lambda b:degrees(log(tan(pi/4+radians(b)/2)))
W=2048;H=round(W*(M(B1)-M(B0))/(L1-L0))
px=lambda lo,la:((lo-L0)/(L1-L0)*W,(M(B1)-M(la))/(M(B1)-M(B0))*H)
rng=np.random.default_rng(7)
t=json.load(open('land-10m.json'));sc,tr=t['transform']['scale'],t['transform']['translate']
arcs=[]
for a in t['arcs']:
    p=np.cumsum(np.array(a),0)*sc+tr;arcs.append(p)
def ring(r):
    o=[]
    for i in r:
        a=arcs[i] if i>=0 else arcs[~i][::-1];o.extend(a if not o else a[1:])
    return o
SS=2;im=Image.new('L',(W*SS,H*SS),0);d=ImageDraw.Draw(im)
def poly(p):
    for k,r in enumerate(p):
        q=[px(x,max(-80,min(84,y))) for x,y in ring(r)]
        xs=[a for a,_ in q];ys=[b for _,b in q]
        if max(xs)<0 or min(xs)>W or max(ys)<0 or min(ys)>H:continue
        if (max(xs)-min(xs))*(max(ys)-min(ys))<14:continue
        d.polygon([(a*SS,b*SS) for a,b in q],fill=0 if k else 255)
for g in t['objects']['land']['geometries']:
    for p in ([g['arcs']] if g['type']=='Polygon' else g['arcs']):poly(p)
cov=np.asarray(im.resize((W,H),Image.BOX)).astype(float)/255
land=cov>.5
din=nd.distance_transform_edt(land);dout=nd.distance_transform_edt(~land)
sd=nd.gaussian_filter(np.where(land,din-.5,.5-dout),.8)
def noise(f,o=5,s=0,g=.5):
    r=np.random.default_rng(s);out=0;a=1;tot=0
    for i in range(o):
        n=max(2,int(f*2**i));m=max(2,int(n*H/W)+1)
        z=nd.zoom(r.standard_normal((m+3,n+3)),(H/m,W/n),order=3)[:H,:W];out=out+a*z;tot+=a*a;a*=g
    return out/sqrt(tot)
R=[ # peak, width px, polyline lon/lat
(1.0,30,[(6.3,44.2),(7,45.6),(8.5,46.3),(10.5,46.7),(12.6,47.1),(15,47.4)]),(.72,17,[(-1.6,43.1),(0,42.7),(1.8,42.5),(2.9,42.4)]),
(.6,22,[(18.5,49.4),(20.2,49.2),(22.6,49),(24.6,48),(25.6,47),(25.9,45.8),(24.5,45.5),(22.6,45.3)]),
(.55,17,[(8.6,44.4),(10.6,44.2),(12.6,43.2),(13.6,42.4),(14.6,41.6),(15.8,40.6),(16.4,39.2),(16,38.2)]),
(.55,26,[(14.6,45.4),(16.4,44.2),(18.4,43.3),(20.2,42.4),(21,41),(21.4,39.8),(22,38.6)]),
(.48,20,[(22.8,43.3),(24.5,42.8),(26.4,42.7)]),(.45,15,[(23.5,41.8),(24.6,41.6)]),
(.6,42,[(6.6,59.4),(7.6,60.6),(8.5,61.8)]),(.5,34,[(9,62),(13,62.2)]),
(.36,20,[(-5.2,56.6),(-4.2,57.3),(-4.8,58)]),(.2,9,[(-2.3,53.4),(-2.3,54.7)]),(.26,10,[(-3.8,52),(-3.8,53.1)]),
(.36,26,[(2.7,44.4),(3,45.5)]),(.42,18,[(-7,43),(-4.6,43.1)]),(.5,15,[(-4.2,36.9),(-2.6,37.2)]),(.36,17,[(-6,40.3),(-3.6,41)]),(.3,20,[(-1.6,40.4),(-1,41.4)]),
(.22,14,[(7,47.9),(8.2,48.3)]),(.2,18,[(12.6,50.4),(15.6,50.8),(17,50.2)]),(.2,16,[(13.2,49),(14,48.6)]),
(.95,28,[(37.5,44.8),(40,43.7),(42.5,43.1),(44.5,42.6)]),(.55,46,[(30,37.2),(33,37),(36,37.8),(38.5,39)]),(.5,28,[(32,41.2),(36,40.9),(40,40.7),(43,41)]),(.42,30,[(41,39),(44,39)]),
(.55,20,[(-5.4,35),(-4,34.8)]),(.42,30,[(1,35.8),(4.5,36.3),(8,36.3)]),(.35,7,[(23.8,35.3),(25.2,35.2)]),(.35,9,[(9.1,42.3)]*2),(.3,10,[(9.2,40.1)]*2),(.42,8,[(15,37.75)]*2),(.35,6,[(34,44.6),(34.6,44.8)])]
yy,xx=np.mgrid[0:H,0:W].astype(float)
wx=noise(14,4,1)*7;wy=noise(14,4,2)*7
mt=np.zeros((H,W))
for h,w,pl in R:
    pts=[px(*p) for p in pl];best=np.full((H,W),1e9)
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        dx,dy=x1-x0,y1-y0;q=np.clip(((xx+wx-x0)*dx+(yy+wy-y0)*dy)/(dx*dx+dy*dy+1e-9),0,1)
        best=np.minimum(best,np.hypot(xx+wx-x0-q*dx,yy+wy-y0-q*dy))
    mt=np.maximum(mt,h*np.exp(-(best/w)**2*.8))
rid=0;a=1
for i in range(5):rid=rid+a*(1-np.minimum(1,np.abs(noise(26*2**i,1,20+i))*1.1));a*=.52
rid/=1.95
hills=np.clip(noise(20,6,5)*.5+.35,0,2)
inland=np.clip(din/26,0,1)**.7
ht=(.035*np.clip(din/3,0,1)+.05*hills*inland+mt*(.28+1.0*rid)*np.clip(din/12,0,1)**.8)
ht=np.where(land,ht,0);ht=nd.gaussian_filter(ht,.9)
hs=np.where(sd>0,ht+np.clip(sd,0,3)*.006,np.clip(sd,-12,0)*.012) # -0.14..~1.2
# ---- provinces
C=json.load(open('cities.json'));cp=np.array([px(c[1],c[2]) for c in C])
bx=noise(30,5,11)*9;by=noise(30,5,12)*9
dd,idx=cKDTree(cp).query(np.c_[(xx+bx).ravel(),(yy+by).ravel()],k=1);ids=idx.reshape(H,W)
# keep islands coherent: component nearest to a city takes that city only when it holds none
lab,n=nd.label(land)
e=np.zeros((H,W),bool);e[:,1:]|=ids[:,1:]!=ids[:,:-1];e[1:]|=ids[1:]!=ids[:-1]
bd=nd.gaussian_filter(np.clip(nd.distance_transform_edt(~e),0,25)/25,1.1)
# ---- albedo
def mix(a,b,t):t=np.clip(t,0,1)[...,None];return a*(1-t)+b*t
c=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],float)
lat=np.degrees(2*np.arctan(np.exp(np.radians(M(B1)-yy/H*(M(B1)-M(B0)))))-pi/2);lon=L0+xx/W*(L1-L0)
dry=np.clip((45.5-lat)/7,0,1)+np.clip((lon-30)/14,0,1)*np.clip((51-lat)/5,0,1)*.8+noise(9,4,31)*.13
north=np.clip((lat-55)/5,0,1)
A=np.ones((H,W,1))*c('7d9150');A=mix(A,c('b99a5a')*np.ones(3),dry);A=mix(A,c('5f7a52')*np.ones(3),north*.8)
# field patchwork
r2=np.random.default_rng(3);fp=np.c_[r2.uniform(0,W,26000),r2.uniform(0,H,26000)]
_,fi=cKDTree(fp).query(np.c_[(xx+wx*.3).ravel(),(yy+wy*.3).ravel()]);fi=fi.reshape(H,W)
fc=np.array([c(s) for s in('c9b263','8fa355','6f8a49','a8a45c','9c8650','7b9a55')])[r2.integers(0,6,26000)]
A=mix(A,fc[fi],np.clip(.42-ht*3,0,.42)*(1-north*.7))
fo=np.clip((noise(24,5,41)+north*1.1-dry*.8+np.clip(mt*2,0,.6)-.45)*2.2,0,1)*np.clip(1.6-ht*2.4,0,1)*np.clip(din/4,0,1)
A=mix(A,c('3f5a38')*np.ones(3),fo*.6)
A=mix(A,c('8b7a62')*np.ones(3),(ht-.24)*4);A=mix(A,c('a59c90')*np.ones(3),(ht-.5)*4)
A=mix(A,c('f3f4f1')*np.ones(3),(ht-.66-(lat-46)*-.012+noise(60,3,51)*.05)*7)
A=mix(A,c('dcc791')*np.ones(3),1-din/2.6)
A*=(1+noise(200,3,61)*.035)[...,None]
gy,gx=np.gradient(ht*60)
ao=1-np.clip((nd.gaussian_filter(ht,9)-ht)*2.6,-.12,.45);A*=ao[...,None]
A[~land]=c('c9b98a')
Image.fromarray(np.clip(A,0,255).astype('uint8')).save('../albedo.jpg',quality=88)
nz=np.ones_like(gx)*1.15;l=np.sqrt(gx**2+gy**2+nz**2);N=np.stack([-gx/l,nz/l,-gy/l],-1)
Image.fromarray(((N*.5+.5)*255).astype('uint8')).save('../normal.jpg',quality=90)
f=np.stack([np.clip((hs+.2)/1.6,0,1)*255,np.clip(sd/80*.5+.5,0,1)*255,bd*255],-1).round().astype('uint8')
Image.fromarray(f).save('../fields.png',optimize=True)
Image.fromarray(np.stack([ids]*3,-1).astype('uint8')).save('../ids.png',optimize=True)
# neighbours + forest points
nb={i:set() for i in range(len(C))}
for a,b,l1 in((ids[:,1:],ids[:,:-1],land[:,1:]&land[:,:-1]),(ids[1:],ids[:-1],land[1:]&land[:-1])):
    m=(a!=b)&l1
    for p,q in set(zip(a[m].tolist(),b[m].tolist())):nb[p].add(q);nb[q].add(p)
ys,xs=np.where((fo>.5)&land&(din>4)&(ht<.42));k=r2.choice(len(ys),5200,replace=False)
json.dump({'w':W,'h':H,'cities':[{'n':c[0],'o':c[3],'x':round(float(p[0])/W,4),'y':round(float(p[1])/H,4),'big':c[4] if len(c)>4 else 0,'land':bool(land[min(H-1,int(p[1])),min(W-1,int(p[0]))]),'nb':sorted(nb[i])} for i,(c,p) in enumerate(zip(C,cp))],
 'trees':[[round(x/W,4),round(y/H,4)] for x,y in zip(xs[k].tolist(),ys[k].tolist())]},open('../map.json','w'),separators=(',',':'),ensure_ascii=False)
print(W,H,len(C),'sea cities:',[c[0] for c,p in zip(C,cp) if not land[int(p[1]),int(p[0])]],ht.max())
