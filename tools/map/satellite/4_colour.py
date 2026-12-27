import numpy as np,json,time
from math import *
from scipy import ndimage as nd
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None;t0=time.time()
G='../../../';W=15000;D=json.load(open(G+'geo.json'));k=W/D['w'];H=round(D['h']*k);L0,L1,B0,B1=-133,150,4,68
M=lambda b:np.degrees(np.log(np.tan(pi/4+np.radians(b)/2)))
lon=L0+(np.arange(W)+.5)/W*(L1-L0);my=M(B1)-(np.arange(H)+.5)/H*(M(B1)-M(B0));lat=np.degrees(2*np.arctan(np.exp(np.radians(my)))-pi/2)
gb=lambda a,s:nd.gaussian_filter(a,s,mode='nearest')
# reference colours: Natural Earth land cover, 60 px per degree
N=np.asarray(Image.open('ne/NE2_HR_LC_SR_W_DR.tif').crop(((-135+180)*60,(90-69)*60,(150+180)*60,90*60))).astype(np.float32)[:69*60][:22*180]/255
R=22;Q=95;S=96;sat=np.zeros((R*S,Q*S,3),np.float32);det=np.zeros((R*288,Q*288),np.float32);ok=np.zeros((R*S,Q*S),bool)
for r in range(R):
    for c in range(Q):
        x=np.load(f'sat/{66-3*r}_{-135+3*c}.npy')
        if x.shape[1]==1: continue
        v=np.clip(np.moveaxis(x,0,-1).astype(np.float32)/10000,0,1);m=(x.max(0)>0).astype(np.float32);l=np.log(np.clip(v@np.array([.35,.5,.15],np.float32),.012,.6));w=gb(m,14)+1e-3;det[r*288:r*288+288,c*288:c*288+288]=(l-gb(l*m,14)/w)*m
        q=v.reshape(S,3,S,3,3).mean((1,3));sat[r*S:r*S+S,c*S:c*S+S]=q;ok[r*S:r*S+S,c*S:c*S+S]=m.reshape(S,3,S,3).mean((1,3))>.95
ref=np.stack([nd.zoom(N[...,i],(S/180,S/180),order=1) for i in range(3)],-1)[:R*S,:Q*S];ref=nd.gaussian_filter(ref,(1.2,1.2,0))
lum=sat@np.array([.35,.5,.15],np.float32);T=ok&(lum>.02)&(lum<.45)
F=lambda x:np.concatenate([x,x**2,x[...,[0]]*x[...,[1]],x[...,[1]]*x[...,[2]],np.ones_like(x[...,:1])],-1)
sel=np.flatnonzero(T.ravel())[::7];A=F(ref.reshape(-1,3)[sel]);Y=np.log(np.clip(sat.reshape(-1,3)[sel],.01,.7));B=np.linalg.lstsq(A,Y,rcond=None)[0]
pr=np.exp(F(ref)@B).astype(np.float32)
# keep some real regional colour, blurred so tile seams vanish
w=gb(T.astype(np.float32),30)+1e-3;real=np.stack([gb(sat[...,i]*T,30) for i in range(3)],-1)/w[...,None];prb=np.stack([gb(pr[...,i]*T,30) for i in range(3)],-1)/w[...,None];pr=pr*np.clip(real/np.clip(prb,.01,1),.75,1.35)**.7
print('ref',time.time()-t0)
np.save('pr.npy',pr);np.save('det.npy',det.astype(np.float16));print(time.time()-t0)
