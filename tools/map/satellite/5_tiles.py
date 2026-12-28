import numpy as np,json,time
from math import *
from scipy import ndimage as nd
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None;t0=time.time()
import os
G=os.environ.get('G','../../../');W=27000;  # 96 px per degree, the resolution of the detail layer
D=json.load(open(G+'geo.json'));k=W/D['w'];H=round(D['h']*k);L0,L1,B0,B1=-133,150,4,68
M=lambda b:np.degrees(np.log(np.tan(pi/4+np.radians(b)/2)))
lon=L0+(np.arange(W)+.5)/W*(L1-L0);my=M(B1)-(np.arange(H)+.5)/H*(M(B1)-M(B0));lat=np.degrees(2*np.arctan(np.exp(np.radians(my)))-pi/2)
gb=lambda a,s:nd.gaussian_filter(a,s,mode='nearest')
# to the game's Mercator frame
def rs(a,ppd,lat):
    yy=((69-lat)*ppd-.5).clip(0,a.shape[0]-1);xx=((lon+135)*ppd-.5).clip(0,a.shape[1]-1);y0=np.floor(yy).astype(int).clip(0,a.shape[0]-2);x0=np.floor(xx).astype(int).clip(0,a.shape[1]-2);fy=(yy-y0).astype(np.float32)[:,None];fx=(xx-x0).astype(np.float32)[None]
    r=a[y0];r2=a[y0+1];r=r.astype(np.float32);r2=r2.astype(np.float32);t=r[:,x0]*(1-fx)+r[:,x0+1]*fx;return t*(1-fy)+(r2[:,x0]*(1-fx)+r2[:,x0+1]*fx)*fy
N=np.asarray(Image.open('ne/NE2_HR_LC_SR_W_DR.tif').crop(((-135+180)*60,(90-69)*60,(150+180)*60,90*60))).astype(np.float32)/255;WT=np.clip((N[...,2]-N[...,0]-.035)*14,0,1)*np.clip((.86-N[...,0])*6,0,1);del N;pr=np.load('pr.npy');det=np.load('det.npy',mmap_mode='r')
# height: hillshade and sea depth
Z=np.concatenate([np.concatenate([(lambda a:a[...,0]*256.+a[...,1]+a[...,2]/256-32768)(np.asarray(Image.open(f'dem/{x}_{y}.png').convert('RGB')).astype(np.float32)) for x in range(8,59)],1) for y in range(15,32)],0)
n=64*256;Z=gb(Z,.6);xz=(lon+180)/360*n-8*256;yzA=(1-np.arcsinh(np.tan(np.radians(lat)))/pi)/2*n-15*256

land=np.zeros((H,W),bool)
for r in D['land']:
    P=[(r[i]*k,r[i+1]*k) for i in range(0,len(r),2)];xs=[p[0] for p in P];ys=[p[1] for p in P];q=(max(0,int(min(xs))),max(0,int(min(ys))),min(W,int(max(xs))+2),min(H,int(max(ys))+2))
    if q[2]<=q[0] or q[3]<=q[1]:continue
    im=Image.new('1',(q[2]-q[0],q[3]-q[1]));ImageDraw.Draw(im).polygon([(x-q[0],y-q[1]) for x,y in P],fill=1);land[q[1]:q[3],q[0]:q[2]]^=np.asarray(im)

X8=np.zeros((H,W,3),np.uint8);latA=lat
for y0 in range(0,H,600):
    y1=min(H,y0+600);lat=latA[y0:y1];yz=yzA[y0:y1]
    O=np.stack([rs(pr[...,i],32,lat) for i in range(3)],-1);d=rs(det,96,lat);wt=rs(WT,60,lat)
    E=nd.map_coordinates(gb(Z,.6),np.meshgrid(yz,xz,indexing='ij'),order=1,mode='nearest').astype(np.float32);gy,gx=np.gradient(E);px=360/n*111320*np.cos(np.radians(lat))[:,None]*n/(360*W/(L1-L0));zf=5.;nx,ny=-gx/px*zf,-gy/px*zf;il=(nx*-.55+ny*-.55+.63)/np.sqrt(nx*nx+ny*ny+1)
    L=O*np.exp(np.clip(d,-1.3,1.3)*.85)[...,None]*np.clip(.38+il*.98,.35,1.6)[...,None]
    L=1-np.exp(-L*5.2);g=(L@np.array([.3,.59,.11],np.float32))[...,None];L=g+(L-g)*.92;L=np.clip(L,0,1)**.8*.94;L=np.clip((L-.30)*1.12+.29,0,1);g=(L@np.array([.3,.59,.11],np.float32))[...,None];L=np.clip(g+(L-g)*1.18,0,1);wt=np.clip(wt*1.5-.25,0,1)[...,None]*.85;L=L*(1-wt)+wt*np.array([.086,.196,.24],np.float32)
    dp=np.clip(-E,0,6500);c=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32);a=np.exp(-dp/140)[...,None];b=np.exp(-dp/2600)[...,None]
    Se=c('0b151c')+(c('122a36')-c('0b151c'))*b+(c('1e4250')-c('122a36'))*a;Se=Se*np.clip(.55+il*.72,.6,1.35)[...,None]
    m=nd.gaussian_filter(land[y0:y1].astype(np.float32),.7)[...,None];X=np.clip(Se*(1-m)+L*m,0,1)
    X8[y0:y1]=(X*255).astype(np.uint8)
X=X8;Image.fromarray(X[1000:2000,8000:9600]).save('satz.png')
im=Image.fromarray(X);lo=im.resize((4096,round(4096*H/W)),Image.LANCZOS);lo.save(G+'base.jpg',quality=80,optimize=True,progressive=True);lo.resize((1900,round(1900*H/W))).save('satw.png')
from concurrent.futures import ThreadPoolExecutor as T
TW=W//10;TH=-(-H//3)
def tl(q): x,y=q;im.crop((x*TW,y*TH,x*TW+TW,min(H,y*TH+TH))).save(G+f'map/{x}-{y}.webp',quality=74,method=4)
list(T(3).map(tl,[(x,y) for x in range(10) for y in range(3)]));print(X.shape,time.time()-t0)
