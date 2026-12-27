import sys,json,os;os.chdir(os.path.dirname(os.path.abspath(__file__)));sys.argv=['x'];exec(open('draw.py').read().split("AT=('javelin'")[0])
# branch: model, view, up (rotate nose up), crop
Q={'tank':('sepv3','s',0,None),'ftr':('f22','t',1,None),'bmb':('b2','t',1,None),'heli':('ah64','s',0,None),'drn':('mq9','t',1,None),'owa':('geran','t',1,None),'mis':('brahmos','m',1,None),'car':('c17','t',1,None),'art':('m109a7','s',0,None),'aa':('patriot','s',0,None),'inf':('usriflesolo','b',0,.62),'at':('javelinsolo','b',0,None)}
out={}
for b,(k,vw,up,crop) in Q.items():
    if not os.path.exists(f'models/{k}-m.npz'):print('no model',k);continue
    V,N,U,alb,gl,M=load(k,'s' if vw=='s' else 'm');P0=V-(V.min(0)+V.max(0))/2;L=float(np.ptp(V,0).max())
    yaw,pit=(0,0) if vw in 'sm' else (.35,.05)
    P,E,(w,h),(r,u,d),s=proj(V,yaw,pit,900,False,L,None,vw=='t');Z,I,A,B=ras(P,w,h);mask=I>=0;t=I[mask];a=A[mask][:,None];bb=B[mask][:,None];n=N[t*3]*(1-a-bb)+N[t*3+1]*a+N[t*3+2]*bb;n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;n=np.where(((n@d)<0)[:,None],-n,n);Nm=np.zeros((h,w,3),np.float32);Nm[mask]=n;ed=edges(Z,I,Nm,mask,s,.78,.012,L);G_=np.zeros((h,w),bool);G_[mask]=gl[t]
    if crop:q=int(h*crop);mask=mask[:q];ed=ed[:q];G_=G_[:q]
    ys,xs=np.where(mask);mask,ed,G_=(m[ys.min():ys.max()+1,xs.min():xs.max()+1] for m in(mask,ed,G_))
    if b=='tank':q=int(mask.shape[1]*.84);mask,ed,G_=(m[:,:q] for m in(mask,ed,G_))
    if up:mask,ed,G_=(np.rot90(m).copy() for m in(mask,ed,G_))
    h,w=mask.shape;R=min(290 if w>h*1.6 else 236,236*max(h,w)/h if w>h else 236)
    q=R/max(h,w);W_,H_=int(w*q),int(h*q);f=lambda m,g:(cv2.GaussianBlur(cv2.resize(m.astype(np.float32),(W_,H_),interpolation=cv2.INTER_AREA),(0,0),g))
    pad=lambda m:np.pad(m,5);sil=pad(f(mask,1.0))>.34;sil=cv2.morphologyEx(sil.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)));inn=(pad(f(ed,.7))  >.15)&(cv2.erode(sil,np.ones((5,5)))>0)|(pad(f(G_,.8))>.5)
    ox,oy=12-(W_/2+5)*.1,12-(H_/2+5)*.1
    out[b]=f'<g transform="translate({ox:.2f} {oy:.2f}) scale(.1)" fill-rule="evenodd"><path d="{paths(sil,.7,30)}"/><path fill="var(--k,#1b1d20)" fill-opacity=".7" d="{paths(inn,.6,10)}"/></g>'
json.dump(out,open('out/icons.json','w'));print({k:len(v) for k,v in out.items()})
h='<body style="background:#334;margin:10px;font:12px sans-serif;color:#fff">'
for z in(96,30):
    h+='<div style="display:flex;gap:10px;margin:10px">'
    for b,v in out.items():h+=f'<div><svg width="{z}" height="{z}" viewBox="0 0 32 32" style="--k:#2f7fbf"><rect x="1" y="1" width="30" height="30" rx="8" fill="#2f7fbf" stroke="#fff"/><g fill="#fff" transform="translate(4 4)">{v}</g></svg><br>{b}</div>'
    h+='</div>'
open('out/icons.html','w').write(h)
