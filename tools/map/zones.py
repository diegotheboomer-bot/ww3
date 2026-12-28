"""Splits provinces into zones and writes geo.json. Reads the coast and province list from geo3.json (made by coast.py)."""
import os,json,numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
D=json.load(open('geo3.json'));W,H,q=D['w'],D['h'],4;hw,ww=H//q,W//q
def ras(polys,vals,bg=0,mode='I'):
    im=Image.new(mode,(ww,hw),bg);d=ImageDraw.Draw(im)
    for p,v in zip(polys,vals):d.polygon([(p[i]/q,p[i+1]/q) for i in range(0,len(p),2)],fill=v)
    return np.asarray(im)
# land: even-odd over rings
land=np.zeros((hw,ww),bool)
for r in D['land']:land^=ras([r],[1])>0
src=open('coast.py').read()
prov=np.full((hw,ww),-1)
for i,c in enumerate(D['cells']):
    m=np.zeros((hw,ww),bool)
    for r in c:m^=ras([r],[1])>0
    prov[m]=i
prov=prov[tuple(nd.distance_transform_edt(prov<0,return_indices=True)[1])]
# real borders: every pixel belongs to the province nearest to it inside the same real country (Natural Earth 10m).
# Countries with no province on the list and enough land get a neutral one of their own.
from math import pi,log,tan,radians,degrees,atan,exp
L0,L1,B0,B1=-133,150,4,68;Mm=lambda b:degrees(log(tan(pi/4+radians(b)/2)))
tc=json.load(open('countries-10m.json'));sc,tr=tc['transform']['scale'],tc['transform']['translate'];arcs=[np.cumsum(np.array(a),0)*sc+tr for a in tc['arcs']]
def ring(r):
    o=[]
    for i in r:
        a=arcs[i] if i>=0 else arcs[~i][::-1];o.extend(a if not o else a[1:])
    return np.array(o)
CN=[];im=Image.new('I',(ww,hw),-1);dr=ImageDraw.Draw(im)
for g in tc['objects']['countries']['geometries']:
    if g['type'] not in('Polygon','MultiPolygon'):continue
    k=len(CN);CN.append(g['properties']['name'])
    for p in ([g['arcs']] if g['type']=='Polygon' else g['arcs']):
        for j,r in enumerate(p):
            z=ring(r);z[:,0]=np.unwrap(z[:,0],period=360);z[:,0]-=360*round(z[:,0].mean()/360)
            X=(z[:,0]-L0)/(L1-L0)*W/q;Y=(Mm(B1)-np.array([Mm(max(-80,min(84,v))) for v in z[:,1]]))/(Mm(B1)-Mm(B0))*H/q
            if X.max()<0 or X.min()>ww or Y.max()<0 or Y.min()>hw:continue
            dr.polygon(list(zip(X,Y)),fill=-1 if j else k)
C=np.asarray(im).copy();C[~land]=-1
near=tuple(nd.distance_transform_edt(C<0,return_indices=True)[1]);Cn=C[near]  # nearest country, also for coast and sea pixels
pc=[int(Cn[min(hw-1,int(p['y']/q)),min(ww-1,int(p['x']/q))]) for p in D['p']]
# Natural Earth short names to flag-icons names; parts of a country join it
AL={'Central African Rep.':'Central African Republic','S. Sudan':'South Sudan',"Côte d'Ivoire":"Côte d'Ivoire",'Bosnia and Herz.':'Bosnia and Herzegovina','Dem. Rep. Congo':'Democratic Republic of the Congo','Dominican Rep.':'Dominican Republic','W. Sahara':'Western Sahara','Eq. Guinea':'Equatorial Guinea','N. Cyprus':'Cyprus','Macedonia':'North Macedonia','eSwatini':'Eswatini'}
FC={c['name'].lower():c for c in json.load(open('flag-icons-country.json'))};NEW=[]
for a_,b_ in(('Somaliland','Somalia'),('N. Cyprus','Cyprus')):
    if a_ in CN and b_ in CN:C[C==CN.index(a_)]=CN.index(b_);Cn[Cn==CN.index(a_)]=CN.index(b_)
have=set(pc);area=np.bincount(C[C>=0],minlength=len(CN))
for k in np.argsort(-area):
    if k in have or area[k]<90:continue
    m=np.pad(C==k,1);dt=nd.distance_transform_edt(m)[1:-1,1:-1];yy,xx=np.unravel_index(dt.argmax(),dt.shape);x,y=(xx+.5)*q,(yy+.5)*q
    fc=FC.get(AL.get(CN[k],CN[k]).lower())
    if not fc:print('no flag for',CN[k]);continue
    la=degrees(2*atan(exp(radians(Mm(B1)-y/H*(Mm(B1)-Mm(B0)))))-pi/2);cap={'lk':'Colombo','cd':'North Congo'}.get(fc['code'],fc['capital']);NEW.append([fc['code'].upper(),fc['name'],cap]);D['p'].append({'n':cap,'lo':round(L0+x/W*(L1-L0),1),'la':round(la,1),'x':round(x),'y':round(y),'o':'N','t':'plains'});pc.append(int(k));have.add(int(k))
pc=np.array(pc);own=pc[prov]
for k in have:
    m=(Cn==k)&(own!=k)
    if not m.any():continue
    L=np.where(pc==k)[0];pts=np.array([[D['p'][i]['x']/q,D['p'][i]['y']/q] for i in L]);w=np.where(m);prov[w]=L[cKDTree(pts).query(np.c_[w[1],w[0]])[1]]
json.dump(NEW,open('new_countries.json','w'),ensure_ascii=False,indent=0);print('new provinces',[p['n'] for p in D['p'][len(D['cells']):]])
rng=np.random.default_rng(4)
def noise(f,s):
    r=np.random.default_rng(s);out=0;a=1
    for i in range(4):
        n=int(f*2**i);m=int(n*hw/ww)+1;out=out+a*nd.zoom(r.standard_normal((m+3,n+3)),(hw/m,ww/n),order=2)[:hw,:ww];a*=.5
    return out
Y,X=np.mgrid[0:hw,0:ww].astype(float);X2=X+noise(40,1)*2.2;Y2=Y+noise(40,2)*2.2
ids=np.full((hw,ww),-1);S=[]
for i,p in enumerate(D['p']):
    m=prov==i;ml=m&land;pts=np.argwhere(ml)[:,::-1].astype(float);c=np.array([[p['x']/q,p['y']/q]]);A=len(pts)
    n=1 if p['o']=='N' or A<90 else int(np.clip(round(A/(230 if A<2600 else 420)),3,13))
    s=[c[0]]
    for _ in range(n-1): # spread seeds out, then relax them; the city keeps its place
        d=cKDTree(np.array(s)).query(pts)[0];s.append(pts[(d*(.8+.4*rng.random(len(d)))).argmax()])
    s=np.array(s)
    for _ in range(12):
        k=cKDTree(s).query(pts)[1]
        for j in range(1,n):
            if (k==j).any():s[j]=pts[k==j].mean(0)
    b=len(S);w=np.where(m);ids[w]=b+cKDTree(s).query(np.c_[X2[w],Y2[w]])[1]
    for j in range(n):S.append({'p':i,'x':s[j][0]*q,'y':s[j][1]*q})
li=np.where(land,ids,-1)
for k in range(len(S)): # absorb detached specks, except real islands
    lb,m=nd.label(ids==k)
    if m>1:
        z=nd.sum(ids==k,lb,range(1,m+1));keep=int(np.argmax(z))+1
        for t in range(1,m+1):
            if t!=keep and z[t-1]<60:ids[lb==t]=-1
ids=ids[tuple(nd.distance_transform_edt(ids<0,return_indices=True)[1])];li=np.where(land,ids,-1)
cst=nd.binary_dilation(~land,iterations=2)
for k,s in enumerate(S):
    m=li==k;s['c']=int((m&cst).any());s['a']=int(m.sum())
    if not m.any():continue
    if k and S[k-1]['p']==s['p']:
        yy,xx=np.where(m);j=((xx-xx.mean())**2+(yy-yy.mean())**2).argmin();s['x'],s['y']=float(xx[j]*q),float(yy[j]*q)
    s['x'],s['y']=round(s['x']),round(s['y'])
i0=src.index('G=np.full');i1=src.index('cells=[]')
exec(src[src.index('def rdp'):src.index("im=Image.new('L'")].replace('hypot(*d)','np.hypot(*d)'));exec(src[i0:i1])
cells=[]
for k in range(len(S)):
    segs=[p if l==k else p[::-1] for l,r,p in ARC if k in(l,r) and l!=r];rings=[]
    while segs:
        cur=list(segs.pop(0))
        while tuple(cur[0])!=tuple(cur[-1]):
            j=next((i for i,s in enumerate(segs) if tuple(s[0])==tuple(cur[-1])),None)
            if j is None:break
            cur+=list(segs.pop(j)[1:])
        rings.append([round(float(v)) for v in np.array(cur).ravel()])
    cells.append(rings)
nb=[set() for _ in S]
for a,b in((li[:,1:],li[:,:-1]),(li[1:],li[:-1])):
    m=(a!=b)&(a>=0)&(b>=0);u,cn=np.unique(np.c_[a[m],b[m]],axis=0,return_counts=True)
    for (i,j),z in zip(u.tolist(),cn):
        if z>1:nb[i].add(j);nb[j].add(i)
g=li[1::2,1::2];rle=[];f=g.ravel();e=np.flatnonzero(np.diff(f))+1;st=np.r_[0,e];ln=np.diff(np.r_[st,len(f)])
for v,n in zip(f[st],ln):rle+=[int(v),int(n)]
P=[{k:p[k] for k in('n','lo','la','x','y','o','t')} for p in D['p']]
json.dump({'w':W,'h':H,'land':[[round(v) for v in r] for r in D['land']],'cells':cells,'arcs':[[l,r,[round(float(v)) for v in p.ravel()]] for l,r,p in ARC if l>=0 and r>=0],'p':P,'z':[{**s,'nb':sorted(nb[i])} for i,s in enumerate(S)],'gw':g.shape[1],'gh':g.shape[0],'grid':rle},open(os.environ.get('OUT','../../geo.json'),'w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(len(S),Counter(Counter(s['p'] for s in S).values()),'empty',[D['p'][s['p']]['n'] for s in S if not s['a']],g.shape,len(rle)//2)
