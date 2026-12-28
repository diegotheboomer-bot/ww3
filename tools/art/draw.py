"""Usage: python3 draw.py <id,id> <views>   views: s side, t top, b squad or portrait, p line drawing. K=8 python3 ... sets the number of colours.
Reads models/<id>-m.npz (from import_ac.py or scene.py), writes out/<id>-<view>.svg. Look at the result, then copy it to ../../art/.

Turn a unit's shape into clean SVG drawings: <id>-b portrait, -s side (battle), -m from above (map), -p technical lines"""
import numpy as np,cv2,json,sys,os,math,ctypes,time
import subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('OUT','out'); os.makedirs(OUT,exist_ok=True)
if not os.path.exists('ras.so'): subprocess.check_call(['cc','-O3','-shared','-fPIC','-o','ras.so','ras.c','-lm'])
lib=ctypes.CDLL('./ras.so'); F=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_float))
J=json.load(open('meta.json')); META,NAT=J['meta'],J['nat']; NAT['U']['gnd']=['#a3916c','#8a7a57','#b3a27c']
def lin(h): c=np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,1)**(1/2.4)-.055)
def ras(P,W,H):
    n=len(P)//3; P=np.ascontiguousarray(P,np.float32); Z=np.full((H,W),-1e9,np.float32); I=np.full((H,W),-1,np.int32); A=np.zeros((H,W),np.float32); B=A.copy(); lib.ras(n,F(P),W,H,F(Z),I.ctypes.data_as(ctypes.POINTER(ctypes.c_int)),F(A),F(B)); return Z,I,A,B
def noise(p,seed=0):
    def v(p,s):
        i=np.floor(p).astype(np.int64); f=p-i; f=f*f*(3-2*f); r=0
        for a in(0,1):
            for b in(0,1):
                for c in(0,1):
                    q=np.sin((i[:,0]+a)*127.1+(i[:,1]+b)*311.7+(i[:,2]+c)*74.7+s*13.1)*43758.5453; q-=np.floor(q); r=r+q*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
        return r
    return v(p,seed)*.62+v(p*2.1+5,seed+3)*.26+v(p*4.3+9,seed+6)*.12
def load(k,vw):
    """V corner points, N normals, fn(tri,uv,pos)->albedo, glass per tri, info"""
    M=dict(META.get(k,{'k':'inf' if os.path.exists(f'models/{k}-s.npz') else 'air','n':'U'}))
    f=f'models/{k}-{"s" if vw=="s" and os.path.exists(f"models/{k}-s.npz") else "m"}.npz'
    if os.path.exists(f):
        D=np.load(f); V=D['V'].astype(float); T=[json.loads(t) for t in D['T']]; mi=D['M'].astype(int); U=D['U']; tx={}
        gl=np.array([bool(t.get('glass')) for t in T])[mi]
        def alb(tri,uv,pos,L):
            o=np.zeros((len(tri),3)); m=mi[tri]
            for j,t in enumerate(T):
                q=m==j
                if not q.any(): continue
                c=[np.array(x) for x in t['cols']]; p=pos[q]; r=np.tile(c[0],(q.sum(),1))
                if t.get('tex'):
                    if t['tex'] not in tx: i=cv2.imread(t['tex']); tx[t['tex']]=(i[...,::-1]/255.)**2.2
                    i=tx[t['tex']]; h,w=i.shape[:2]; a=uv[q]; X_=(a[:,0]%1)*(w-1.001); Y_=(1-a[:,1]%1)*(h-1.001); x0=X_.astype(int).clip(0,w-2); y0=Y_.astype(int).clip(0,h-2); fx=(X_-x0)[:,None]; fy=(Y_-y0)[:,None].clip(0,1); r=(i[y0,x0]*(1-fx)+i[y0,x0+1]*fx)*(1-fy)+(i[y0+1,x0]*(1-fx)+i[y0+1,x0+1]*fx)*fy
                cam=t.get('camo',0)
                if t.get('paint'):
                    a,b=map(np.array,t['paint']); z=np.where((noise(p*6/L)>.5)[:,None],b,a); r=r*(1-t['k'])+z*t['k']*(np.clip(r.mean(1,keepdims=True)/max(r.mean(),1e-3),.35,1.5) if t.get('tex') else 1)
                elif cam<0:
                    s=7/t.get('sc',1); 
                    px=t.get('px',.03); pp=np.floor(p/px)*px if cam==-2 else p; n1=noise(pp*s,1);n2=noise(pp*s*1.25,2);n3=noise(pp*s*1.6,4)
                    if len(c)>1: r=np.where((n1>.5)[:,None],c[1],c[0]); r=np.where((n2>.57)[:,None],c[2],r); r=np.where((n3>.64)[:,None],c[3%len(c)],r)
                elif len(c)>1:
                    s=(cam or 4)/L; r=np.where((noise(p*s,1)>.52)[:,None],c[1],c[0]); 
                    if len(c)>2: r=np.where((noise(p*s*1.2,2)>.6)[:,None],c[2],r)
                if t.get('panel') and t.get('L'):
                    for sx,sy,o_ in((L/7,L/15,0),(L/17,L/34,.3)):
                        y=p[:,1]+p[:,2]*.35; row=np.floor(y/sy+o_); a=np.abs(((p[:,0]/sx+row*.37+o_)%1)-0)*sx; a=np.minimum(a,sx-a); b=((y/sy+o_)%1)*sy; b=np.minimum(b,sy-b); r=np.where(((np.minimum(a,b)<L*(.0011 if o_==0 else .0007)))[:,None],r*.45,r)
                o[q]=r
            return o
        return V,D['N'].astype(float),U,alb,gl,M
    a=np.fromfile(f'geo/{k}.f32',np.float32).reshape(-1,8); a=a[:len(a)//3*3]; V=a[:,:3].astype(float); fc=a[::3]; fn=np.cross(V[1::3]-V[::3],V[2::3]-V[::3]); ar=np.linalg.norm(fn,axis=1)+1e-12; fu=fn/ar[:,None]
    _,iv=np.unique(np.c_[np.round(V*2000).astype(np.int64),a[:,7].astype(np.int64)],axis=0,return_inverse=True); iv=iv.ravel(); S=np.zeros((iv.max()+1,3)); 
    for j in range(3): S[:,j]=np.bincount(iv,np.repeat(fn[:,j],3))
    S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-12; f3=np.repeat(fu,3,0); N=S[iv]; N=np.where(((N*f3).sum(1)>.82)[:,None],N,f3)
    kd=fc[:,6].astype(int); col=fc[:,3:6].astype(float); nat=NAT[M['n']]; fly=M['k'] in('air','heli','drone','missile'); C=[lin(x) for x in (M.get('paint') or nat['air' if fly else 'gnd'])]; pat=M.get('pat')
    def alb(tri,uv,pos,L):
        r=col[tri].copy(); k_=kd[tri]; q=k_==1; p=pos[q]
        if q.any():
            if fly: z=np.where((noise(p*6/L)>.55)[:,None],C[1],C[0])
            elif pat==2: z=np.where((noise(p*.8)>.62)[:,None],C[0]*.93,C[0])
            else: pp=np.floor(p/.13)*.13 if pat==1 else p; z=np.where((noise(pp*.8,1)>.52)[:,None],C[1],C[0]); z=np.where((noise(pp*.95,5)>.6)[:,None],C[2],z)
            r[q]=z
        r[k_==6]=.022; r[k_==9]=(1,.3,.04); q=k_==0; r[q]*=1.0
        return r
    return V,N,np.zeros((len(V),2),np.float32),alb,np.isin(kd,(3,7)),M
def paths(m,eps=.8,amin=8):
    cs,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); o=[]
    for c in cs:
        if cv2.contourArea(c)<amin: continue
        c=cv2.approxPolyDP(c,eps,True)[:,0]
        if len(c)<3: continue
        d=np.diff(c,axis=0); o.append(f'M{c[0][0]} {c[0][1]}l'+' '.join(f'{x} {y}' for x,y in d).replace(' -','-')+'z')
    return ''.join(o)
hexc=lambda c:'#%02x%02x%02x'%tuple(int(round(v)) for v in np.clip(srgb(np.asarray(c))*255,0,255))
def view(yaw,pit): d=np.array([math.sin(yaw)*math.cos(pit),-math.cos(yaw)*math.cos(pit),math.sin(pit)]); r=np.cross([0,0,1],d); r=r/np.linalg.norm(r) if np.linalg.norm(r)>1e-6 else np.array([0,-1.,0]); return r,np.cross(d,r),d
def proj(V,yaw,pit,W,persp,L,extra=None,top=False):
    if top: r,u,d=np.array([1.,0,0]),np.array([0,1.,0]),np.array([0,0,1.])
    else: r,u,d=view(yaw,pit)
    ce=(V.min(0)+V.max(0))/2; Q=(V-ce)@np.c_[r,u,d]; D=L*3.1
    def pr(Q): k=D/(D-Q[:,2]) if persp else 1.; return np.c_[Q[:,0]*k,-Q[:,1]*k,Q[:,2]]
    P=pr(Q); a=P[:,:2].min(0); b=P[:,:2].max(0); E=None
    if extra is not None: E=pr((extra-ce)@np.c_[r,u,d]); bb=np.minimum(E[:,:2].max(0),b+(b-a)*.16); b=np.maximum(b,bb); a=np.minimum(a,np.maximum(E[:,:2].min(0),a-(b-a)*.05))
    w,h=b-a; s=(W-8)/max(w,h*1.15) if not top else (W-8)/max(w,h); sz=(int(w*s)+8,int(h*s)+8); f=lambda P:np.c_[(P[:,:2]-a)*s+4,P[:,2]*s]
    return f(P),(f(E) if E is not None else None),sz,(r,u,d),s
def edges(Z,I,Nm,mask,s,na=.80,zd=.012,L=1.):
    k=np.zeros(mask.shape,bool); zt=zd*L*s
    for ax in(0,1):
        a=np.roll(Z,1,ax); n2=np.roll(Nm,1,ax); m2=np.roll(mask,1,ax); both=mask&m2; k|=both&((np.abs(Z-a)>zt+2.5*0)|((Nm*n2).sum(2)<na))
    return k
def draw(k,vw,W,mirror=False):
    V,N,U,alb,gl,M=load(k,'s' if vw=='s' else 'm'); kd='bld' if k[:4]=='city' else M['k']; fly=kd in('air','heli','drone','missile'); L=float(np.ptp(V,0).max()); heli=kd=='heli' or k in('ah64','tiger','ka52','z10')
    if kd=='inf': L=3.2
    P0=V-(V.min(0)+V.max(0))/2
    yaw,pit,rx=(0,1.5705,0) if vw=='t' else (0,0,0) if vw=='s' else {'b':(.66,.30,0) if not fly else (.74,.26,0) if heli else (.74,.5,.26),'s':(.3,.14,0) if not fly else (.3,.16,0) if heli else (.3,.3,.2),'m':(.72,.84,0)}[vw]
    if kd=='inf' and vw!='t': yaw,pit=(.62,.13) if vw=='b' else (.25,.08) if vw=='s' else (.72,.78)
    if vw=='s' and k in BLD: yaw,pit=.52,.49
    if kd=='ship' and vw=='s': yaw,pit=0,.24  # a little from above, so the deck and its gear show
    if mirror: yaw=math.pi-yaw
    if rx: R=np.array([[1,0,0],[0,math.cos(rx),-math.sin(rx)],[0,math.sin(rx),math.cos(rx)]]); V=V@R.T; N=N@R.T
    r,u,d=view(yaw,pit); sg=-1 if mirror else 1; sun=-.42*sg*r+.72*u+.55*d; sun=sun+np.array([0,0,.35]); sun/=np.linalg.norm(sun); ex=None
    if kd=='bld' and vw=='t' or kd=='inf' and vw=='b': g=V[:,2].min(); t=(V[:,2]-g)/max(sun[2],.45); ex=V-t[:,None]*sun; ex[:,2]=g
    P,E,(w,h),_,s=proj(V,yaw,pit,W,kd=='inf' and vw!='t',L,ex); Z,I,A,B=ras(P,w,h); mask=I>=0; t=I[mask]; a=A[mask][:,None]; b=B[mask][:,None]; ip=lambda X:X[t*3]*(1-a-b)+X[t*3+1]*a+X[t*3+2]*b
    n=ip(N); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; n=np.where(((n@d)<0)[:,None],-n,n); pos=ip(V); al=np.clip(alb(t,ip(U),ip(P0),L),0,1); g=gl[t]
    # cast shadows from the sun
    sr=np.cross(sun,[0,0,1.]) ; sr/=np.linalg.norm(sr); su=np.cross(sr,sun); Q=V@np.c_[sr,su,sun]; q0=Q[:,:2].min(0); ss=1100/np.ptp(Q[:,:2],0).max(); SW=int(np.ptp(Q[:,0])*ss)+3; SH=int(np.ptp(Q[:,1])*ss)+3; ZS=ras(np.c_[(Q[:,:2]-q0)*ss+1,Q[:,2]*ss],SW,SH)[0]
    qp=(pos+n*L*.004)@np.c_[sr,su,sun]; x=np.clip(((qp[:,0]-q0[0])*ss+1).round().astype(int),0,SW-1); y=np.clip(((qp[:,1]-q0[1])*ss+1).round().astype(int),0,SH-1); lit=(ZS[y,x]<qp[:,2]*ss+L*.008*ss).astype(np.float32)
    im=lambda v:(lambda o:(o.__setitem__(mask,v),o)[1])(np.zeros((h,w)+v.shape[1:],np.float32)); LI=cv2.GaussianBlur(im(lit),(0,0),1.6)/np.maximum(cv2.GaussianBlur(mask.astype(np.float32),(0,0),1.6),1e-3)
    df=np.clip(n@sun,0,1); Zf=np.where(mask,Z,Z[mask].min()).astype(np.float32); ao=0
    for sg_ in(W/110,W/40): ao=ao+np.clip((cv2.GaussianBlur(Zf,(0,0),sg_)-Zf)/(sg_*2.2),0,1)*.5
    sh=.30+.70*df*(.12+.88*LI[mask])+.10*np.clip(n[:,2],0,1); sh=sh*(1-.55*ao[mask]); S=im(sh.astype(np.float32)); S=np.where(mask,S,0); mk=mask.astype(np.float32); bl=1.3*W/1500+.5; S=cv2.GaussianBlur(S,(0,0),bl)/np.maximum(cv2.GaussianBlur(mk,(0,0),bl),1e-3)
    AL=im(srgb(al).astype(np.float32)); GL=im(g.astype(np.float32))>.5; Nm=im(n.astype(np.float32)); o=[]
    fill=cv2.inpaint((AL*255).astype(np.uint8),(~mask).astype(np.uint8),3,cv2.INPAINT_TELEA) if False else (AL*255).astype(np.uint8)
    # panel lines and stencils painted on the skin
    lum=cv2.cvtColor(AL,cv2.COLOR_RGB2GRAY); kz=max(3,int(W/260)|1); cl=cv2.morphologyEx(lum,cv2.MORPH_CLOSE,np.ones((kz,kz))); pan=((cl-lum)>.055)&mask&~GL&(cv2.erode(mk,np.ones((5,5)))>0)
    med=cv2.medianBlur(cv2.morphologyEx(fill,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)) if vw!='m' else fill,5 if W>700 else 3); body=mask&~GL; X=med[body].astype(np.float32)
    K=int(os.environ.get('K',0)) or (7 if kd in('inf','bld') else 9 if kd=='ship' else 6); sub=X[np.random.RandomState(1).choice(len(X),min(len(X),12000 if not os.environ.get('K') else 40000),False)]; cv2.setRNGSeed(3); _,lab,ce=cv2.kmeans(sub,min(K,len(np.unique(sub.astype(int),axis=0))),None,(3,25,.5),3,cv2.KMEANS_PP_CENTERS); D=((X[:,None]-ce[None])**2).sum(2); lb=D.argmin(1); LB=np.full((h,w),-1); LB[body]=lb; cnt=np.bincount(lb,minlength=len(ce)); top=cnt.argmax()
    hx=lambda c:'#%02x%02x%02x'%tuple(int(v) for v in np.clip(c,0,255)); am=max(6,(W/1500)**2*26) if kd!='ship' else 5; ep=.75 if kd!='ship' else .6
    if E is not None:
        gz=ras(np.c_[E[:,:2],E[:,2]*0],w,h)[1]>=0; o.append(f'<path fill="#05080a" fill-opacity=".42" d="{paths(gz|mask,1.2,60)}"/>')
    o.append(f'<path fill="{hx(ce[top])}" stroke="#0b0f11" stroke-width="{max(1.6,W/520):.1f}" stroke-linejoin="round" d="{paths(mask,ep,am)}"/>')
    for j in np.argsort(-cnt):
        if j==top or cnt[j]<40: continue
        m=cv2.GaussianBlur((LB==j).astype(np.float32),(0,0),.9)>.5; p=paths(m,ep,am)
        if p: o.append(f'<path fill="{hx(ce[j])}" d="{p}"/>')
    if GL.any():
        m=GL&mask; o.append(f'<path fill="#121a1f" d="{paths(m,ep,am)}"/>'); rf=Nm@ (sun+d)/np.linalg.norm(sun+d)
        for lv,c in((.62,'#2b3f49'),(.80,'#56707c'),(.94,'#c9dde2')):
            p=paths(m&(rf>lv),ep,am); o.append(f'<path fill="{c}" d="{p}"/>') if p else 0
    B_=mask&~GL
    for lv,op in((.30,.34),(.47,.26),(.62,.17)): p=paths(B_&(S<lv),ep,am); o.append(f'<path fill="#070c12" fill-opacity="{op}" d="{p}"/>') if p else 0
    for lv,op in((.88,.12),(1.0,.16)): p=paths(B_&(S>lv),ep,am); o.append(f'<path fill="#fffbe9" fill-opacity="{op}" d="{p}"/>') if p else 0
    ed=edges(Z,I,Nm,mask,s,.80 if kd!='inf' else .45,.010 if kd!='inf' else .014,L); ed=ed&(cv2.erode(mk,np.ones((3,3)))>0)
    if W>900: ed=cv2.dilate(ed.astype(np.uint8),np.ones((2,2)))>0
    for m,op in((pan,.42),(ed,.62)):
        p=paths(m,.6,2.5 if W>900 else 1.5); o.append(f'<path fill="#070b0e" fill-opacity="{op}" d="{p}"/>') if p else 0
    b='<g transform="translate(%d 0) scale(-1 1)">%s</g>'%(w,''.join(o)) if mirror else ''.join(o)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" fill-rule="evenodd">{b}</svg>'
def plan(k):
    """top, side and front line drawings on one sheet"""
    V,N,U,alb,gl,M=load(k,'p'); L=float(np.ptp(V,0).max()); inf=M['k']=='inf'
    if inf: V,N,U,alb,gl,M=load(k,'s'); L=float(np.ptp(V,0).max())
    P0=V-(V.min(0)+V.max(0))/2; res=[]; SC=1080/np.ptp(V,0).max() if not inf else 560/np.ptp(V[:,2])
    for nm,(r,u,d) in(('top',((1,0,0),(0,1,0),(0,0,1))),('side',((1,0,0),(0,0,1),(0,-1,0))),('front',((0,1,0),(0,0,1),(1,0,0)))):
        if nm=='top' and inf: continue
        Bm=np.array([r,u,d],float).T; Q=P0@Bm; a=Q.min(0); e=Q.max(0); w=int((e[0]-a[0])*SC)+9; h=int((e[1]-a[1])*SC)+9; Z,I,A,B=ras(np.c_[(Q[:,0]-a[0])*SC+4,(e[1]-Q[:,1])*SC+4,Q[:,2]*SC],w,h); mask=I>=0; t=I[mask]; aa=A[mask][:,None]; bb=B[mask][:,None]; ip=lambda X:X[t*3]*(1-aa-bb)+X[t*3+1]*aa+X[t*3+2]*bb
        n=ip(N); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; n=np.where(((n@Bm[:,2])<0)[:,None],-n,n); Nm=np.zeros((h,w,3),np.float32); Nm[mask]=n; al=srgb(np.clip(alb(t,ip(U),ip(P0),L),0,1)).mean(1); Lm=np.ones((h,w),np.float32); Lm[mask]=al; pan=((cv2.morphologyEx(Lm,cv2.MORPH_CLOSE,np.ones((5,5)))-Lm)>.06)&(cv2.erode(mask.astype(np.uint8),np.ones((5,5)))>0)&(not inf)
        ed=edges(Z,I,Nm,mask,SC,.82 if not inf else .5,.008,L); out=mask^(cv2.erode(mask.astype(np.uint8),np.ones((3,3)))>0); ed=cv2.dilate((ed|out).astype(np.uint8),np.ones((2,2)))
        res.append((nm,w,h,f'<path fill-opacity=".13" d="{paths(mask,.8,20)}"/><path fill-opacity=".5" d="{paths(pan,.6,2.5)}"/><path d="{paths(ed,.6,2.5)}"/>'))
    G=46; D={q[0]:q for q in res}; o=''
    if inf: x=0; H=max(q[2] for q in res); W=sum(q[1] for q in res)+G*2; pl=[]; 
    if inf:
        for q in res: pl.append((x,H-q[2],q)); x+=q[1]+G*2
    else:
        T_,S_,Fq=D['top'],D['side'],D['front']; W=max(T_[1],S_[1]+G+Fq[1]); H=T_[2]+G+max(S_[2],Fq[2]); y=T_[2]+G+max(S_[2],Fq[2]); pl=[((W-T_[1])//2,0,T_),(0,y-S_[2],S_),(W-Fq[1],y-Fq[2],Fq)]
    for x,y,q in pl: o+=f'<g transform="translate({x} {y})">{q[3]}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill-rule="evenodd">{o}</svg>'
BLD=('airworks','armorworks','missileworks','steel','rail-foundry','assembly-court','arms','air','dockyard','farm','hub','oil','fab','gas','nuclear','base','shield','radar','data','space','solar')  # drawn from a corner, all at the same angle
AT=('javelin','nlaw','kornet','hj12')
if __name__=='__main__':
    for k in sys.argv[1].split(','):
        t=time.time(); sz=[]
        for vw in sys.argv[2]:
            try: x=plan(k) if vw=='p' else draw(k,vw,{'b':1200,'s':{'ship':1700,'bld':760}.get(META.get(k,{}).get('k'),1100),'t':900 if META.get(k,{}).get('k')!='ship' else 1300}[vw],k in AT)
            except Exception as e: print(k,vw,'FAIL',repr(e)[:200]); continue
            open(f'{OUT}/{k}-{vw}.svg','w').write(x); sz.append(f'{vw}{len(x)//1024}')
        print(k,round(time.time()-t,1),*sz,flush=True)
