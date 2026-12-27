"""Bakes the flat map: ../base.jpg (sea colour + pale land relief) and ../geo.json (vector coast, province cells, borders).
Coast: Natural Earth 10m (public domain). Relief and province borders are stylised."""
import os,json,re,numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from math import *
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
src=open('lib_provinces.py').read()
L0,L1,B0,B1=-133,150,4,68
M=lambda b:degrees(log(tan(pi/4+radians(b)/2)))
W=5000;H=round(W*(M(B1)-M(B0))/(L1-L0));K=1.25
px=lambda lo,la:((lo-L0)/(L1-L0)*W,(M(B1)-M(la))/(M(B1)-M(B0))*H)
t=json.load(open('land-10m.json'));sc,tr=t['transform']['scale'],t['transform']['translate']
arcs=[np.cumsum(np.array(a),0)*sc+tr for a in t['arcs']]
def ring(r):
    o=[]
    for i in r:
        a=arcs[i] if i>=0 else arcs[~i][::-1];o.extend(a if not o else a[1:])
    return o
def rdp(p,e):
    p=np.asarray(p,float);keep=np.zeros(len(p),bool);keep[0]=keep[-1]=1;st=[(0,len(p)-1)]
    while st:
        a,b=st.pop()
        if b-a<2:continue
        d=p[b]-p[a];q=p[a+1:b]-p[a];l=hypot(*d);h=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/l if l>1e-9 else np.hypot(*q.T);i=int(h.argmax())
        if h[i]>e:keep[a+1+i]=1;st+=[(a,a+1+i),(a+1+i,b)]
    return p[keep]
im=Image.new('L',(W*2,H*2),0);d=ImageDraw.Draw(im);LAND=[]
for g in t['objects']['land']['geometries']:
    for p in ([g['arcs']] if g['type']=='Polygon' else g['arcs']):
        for k,r in enumerate(p):
            z=np.array(ring(r));z[:,0]=np.unwrap(z[:,0],period=360);z[:,0]-=360*round(z[:,0].mean()/360);q=np.array([px(x,max(-80,min(84,y))) for x,y in z]);lo,hi=q.min(0),q.max(0)
            if hi[0]<0 or lo[0]>W or hi[1]<0 or lo[1]>H:continue
            if (hi-lo).prod()<130:continue
            q[:,0]=q[:,0].clip(-60,W+60);q[:,1]=q[:,1].clip(-60,H+60)
            h=len(q)//2;s=np.vstack([rdp(q[:h+1],.7),rdp(q[h:],.7)[1:]])
            LAND.append([round(float(v),1) for v in s.ravel()]);d.polygon([(a*2,b*2) for a,b in s],fill=0 if k else 255)
land=np.asarray(im.resize((W,H),Image.BOX))>127
din=nd.distance_transform_edt(land)/K;dout=nd.distance_transform_edt(~land)/K
def noise(f,o=5,s=0,g=.5):
    r=np.random.default_rng(s);out=0;a=1;tot=0
    for i in range(o):
        n=max(2,int(f*2**i));m=max(2,int(n*H/W)+1);z=nd.zoom(r.standard_normal((m+3,n+3)),(H/m,W/n),order=2)[:H,:W];out=out+a*z;tot+=a*a;a*=g
    return out/sqrt(tot)
R=[(.95,30,[(-132,60),(-124,56),(-117,51),(-113.5,47),(-110,43),(-106.5,39),(-106,35)]),(.6,15,[(-122,49),(-121.5,44),(-120,39),(-118,36)]),(.35,16,[(-84,35),(-80,38.5),(-74,43),(-70,45.5)]),(.6,20,[(-107,29),(-104,24),(-99,19),(-93,16)]),(.7,14,[(-76,5),(-73,8)]),
(.85,12,[(6.5,44.8),(9,46.4),(14,47)]),(.55,9,[(-1.5,43),(2.5,42.5)]),(.5,10,[(19.5,49.3),(24.5,48),(25.5,45.6),(22.8,45.2)]),(.6,16,[(7,60),(10,62.3),(15,66),(19,68)]),(.4,9,[(9.5,44.4),(14,41.8),(16,39.5)]),(.45,11,[(17,44),(20.5,42),(21.8,39.5)]),
(.85,12,[(39.5,43.8),(44,42.6),(48,41)]),(.6,20,[(31,38),(38,39),(44,38)]),(.7,20,[(45,37),(49,33),(53,30),(57,28)]),(.55,14,[(58,52),(59.5,58),(60,64),(66,68)]),
(1.1,34,[(73,36),(79,33),(85,29.5),(91,29),(97,30)]),(.9,40,[(80,34),(88,34),(96,34),(101,32)]),(.85,22,[(71,41),(77,42),(83,42.7),(90,43.4)]),(.7,22,[(84,50),(90,49),(97,47)]),(.8,20,[(77,37),(86,37),(95,38.5),(102,37)]),(.45,22,[(100,53),(108,55),(116,56),(126,56)]),(.5,24,[(129,68),(130,64),(137,61),(146,63)]),
(.6,22,[(37,14),(39,9),(41,6)]),(.6,12,[(-8,31.3),(-3,33),(5,35.5)]),(.35,9,[(74,20),(75.5,14),(77,9)]),(.6,8,[(137,35),(138.5,36.5),(140.5,39.5)]),(.4,12,[(103,21),(106,17),(108.5,13)]),(.45,12,[(105,34),(110,34)]),(.5,18,[(98,27),(101,24),(97,20)]),(.4,12,[(127,42),(129,39),(129,37)]),(.45,18,[(43,14),(43,19),(40,24)])]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);wx=noise(50,5,1)*11*K;wy=noise(50,5,2)*11*K;mt=np.zeros((H,W))
for h,w,pl in R:
    w*=K;pts=[px(*p) for p in pl];best=np.full((H,W),1e9)
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        dx,dy=x1-x0,y1-y0;q=np.clip(((xx+wx-x0)*dx+(yy+wy-y0)*dy)/(dx*dx+dy*dy+1e-9),0,1);best=np.minimum(best,np.hypot(xx+wx-x0-q*dx,yy+wy-y0-q*dy))
    mt=np.maximum(mt,h*np.exp(-(best/w)**2*.8))
# ---- provinces at quarter size, kept on their own landmass
C=json.load(open('provinces.json'));q=4;hw,ww=H//q,W//q;l4=land[::q,::q][:hw,:ww];lab,n=nd.label(l4,np.ones((3,3)));P=np.array([px(p[1],p[2]) for p in C])/q
comp=[]
for x,y in P:
    b=np.argwhere(l4);k=((b-[y,x])**2).sum(1).argmin();comp.append(lab[tuple(b[k])])
comp=np.array(comp);Y,X=np.mgrid[0:hw,0:ww].astype(float);X2=X+noise(16,4,11)[::q,::q][:hw,:ww]*3.2;Y2=Y+noise(16,4,12)[::q,::q][:hw,:ww]*3.2
ids=np.full((hw,ww),-1)
for k in range(1,n+1):
    m=lab==k;w=np.where(comp==k)[0]
    if not len(w):w=np.arange(len(C))
    ids[m]=w[cKDTree(P[w]).query(np.c_[X2[m],Y2[m]])[1]]
ii=nd.distance_transform_edt(ids<0,return_indices=True)[1];ids=ids[tuple(ii)]
for k in range(len(C)): # absorb stray specks
    lb,m=nd.label(ids==k)
    if m>1:
        z=nd.sum(ids==k,lb,range(1,m+1));keep=int(np.argmax(z))+1;ids[(lb>0)&(lb!=keep)]=-1
ii=nd.distance_transform_edt(ids<0,return_indices=True)[1];ids=ids[tuple(ii)]
G=np.full((hw+2,ww+2),-1);G[1:-1,1:-1]=ids;E={}
def ae(a,b,l,r):E.setdefault(a,[]).append((b,l,r));E.setdefault(b,[]).append((a,r,l))
for y in range(hw+1):
    for x in np.where(G[y,1:-1]!=G[y+1,1:-1])[0]:ae((int(x),y),(int(x)+1,y),int(G[y,x+1]),int(G[y+1,x+1]))
for x in range(ww+1):
    for y in np.where(G[1:-1,x]!=G[1:-1,x+1])[0]:ae((x,int(y)),(x,int(y)+1),int(G[y+1,x+1]),int(G[y+1,x]))
node={v for v,e in E.items() if len(e)!=2};seen=set();ARC=[]
def walk(s,e):
    path=[s];cur=s;nx,l,r=e
    while True:
        seen.add(frozenset((cur,nx)));path.append(nx)
        if nx in node or nx==s:break
        o=[f for f in E[nx] if f[0]!=cur][0];cur,nx=nx,o[0]
    return path,l,r
for s in list(node)+list(E):
    for e in E[s]:
        if frozenset((s,e[0])) not in seen:
            p,l,r=walk(s,e);p=np.array(p,float)*q
            if len(p)>5:
                z=p.copy()
                for _ in range(6):z[1:-1]=(z[:-2]+2*z[1:-1]+z[2:])/4
                p=rdp(z,.6) if tuple(z[0])!=tuple(z[-1]) else np.vstack([rdp(z[:len(z)//2+1],.6),rdp(z[len(z)//2:],.6)[1:]])
            ARC.append((l,r,p))
cells=[]
for k in range(len(C)):
    segs=[p if l==k else p[::-1] for l,r,p in ARC if k in(l,r) and l!=r];rings=[]
    while segs:
        cur=list(segs.pop(0))
        while tuple(cur[0])!=tuple(cur[-1]):
            j=next((i for i,s in enumerate(segs) if tuple(s[0])==tuple(cur[-1])),None)
            if j is None:break
            cur+=list(segs.pop(j)[1:])
        rings.append([round(float(v),1) for v in np.array(cur).ravel()])
    cells.append(rings)
nb={k:set() for k in range(len(C))};li=np.where(l4,ids,-1)
for a,b in((li[:,1:],li[:,:-1]),(li[1:],li[:-1])):
    m=(a!=b)&(a>=0)&(b>=0);u,cn=np.unique(np.c_[a[m],b[m]],axis=0,return_counts=True)
    for (i,j),z in zip(u.tolist(),cn):
        if z>3:nb[i].add(j);nb[j].add(i)
nm=[p[0] for p in C];sea=[[nm.index(a),nm.index(b)] for a,b in json.load(open('sealinks.json'))]
def hill(k):m=li==k;return float(mt[::q,::q][:hw,:ww][m].mean()) if m.any() else 0
json.dump({'w':W,'h':H,'land':LAND,'cells':cells,'arcs':[[l,r,[round(float(v),1) for v in p.ravel()]] for l,r,p in ARC if l>=0 and r>=0],'sea':sea,
 'p':[{'n':p[0],'lo':p[1],'la':p[2],'x':round(float(P[i][0]*q)),'y':round(float(P[i][1]*q)),'o':p[3],'t':p[4] if len(p)>4 else ('hills' if hill(i)>.2 else 'plains'),'nb':sorted(nb[i])} for i,p in enumerate(C)]},open('geo3.json','w'),ensure_ascii=False,separators=(',',':'))
print(W,H,len(C),len(ARC),[(p[0],hill(i).__round__(2)) for i,p in enumerate(C) if hill(i)>.2],'lonely',[nm[k] for k in nb if not nb[k]])
