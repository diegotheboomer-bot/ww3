import sys,os,math,time,random
src=open('ren.py').read(); exec(src[:src.index('def load(key):')]); exec(src[src.index('def shot('):src.index('for key0 in ids:')])
import bmesh
PO={}
def pose(n):
    if n not in PO: PO[n]=dict(np.load('../s/pose_'+n+'.npz'))
    return PO[n]
n_=lambda v:np.asarray(v,float)/(np.linalg.norm(v)+1e-9)
def aa(ax,t): ax=n_(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+math.sin(t)*K+(1-math.cos(t))*K@K
# ---------- looks
LOOK={ # uniform colours, pattern, gear, gun, helmet
 'U':dict(c=['#8a7d5a','#6b6845','#4d4430','#a69a78','#59604a'],pat=0,gear='#8a7a56',gun='#2c2b28',gun2='#8b7752',pad='#6f6547',skin='#d3a78a'),
 'E':dict(c=['#5d6541','#454d31','#5a4a33','#2b2e22','#7a7a55'],pat=0,gear='#53573b',gun='#26272a',gun2='#26272a',pad='#454833',skin='#dcb59b'),
 'R':dict(c=['#4f5a38','#39432a','#6a6140','#20251a','#586444'],pat=1,gear='#474d33',gun='#1c1d1e',gun2='#1c1d1e',pad='#3a3f2b',skin='#dcb59b'),
 'C':dict(c=['#6f7450','#4c573a','#8a7a55','#343a28','#7d835e'],pat=1,gear='#656546',gun='#232424',gun2='#232424',pad='#4c4e36',skin='#d9b08c'),
 'X':dict(c=['#3c3f3a','#33362f','#45463d','#2a2c28','#4a4b42'],pat=0,gear='#3a3c33',gun='#1c1d1e',gun2='#1c1d1e',pad='#2c2e28',skin='#d3a78a')}
def cloth(col,pat,nm='c',soft=1.,sc=1.):
    m=bpy.data.materials.new(nm); g=N(m); P=g('TexCoord').outputs['Object']; n=g('NewGeometry').outputs['Normal']; v=P
    if len(col)>1:
        if pat: v=g('VectorMath',{0:P,1:(.013,.013,.013)},operation='SNAP').outputs[0]
        sh=lambda o:g('VectorMath',{0:v,1:o},operation='ADD').outputs[0]; e=.008 if pat else .02
        b=lin(col[0])
        for i,(o,s,t) in enumerate((((3,1,2),9,.5),((7,3,5),11,.57),((1,8,4),14,.6),((5,5,9),12,.62))): b=g.mix(g.ramp(g.noise(g('Mapping',{0:sh(o),'Scale':(1,1,1.6)}).outputs[0],s*sc,3,.55,.6),t,t+e),b,lin(col[i+1]))
    else: b=lin(col[0])
    n2=g.noise(P,30,5,.65); b=g.mix(g.m('MULTIPLY',g.ramp(n2,.45,.75),.25),b,(.05,.042,.03,1)); up=g.ramp(g('SeparateXYZ',{0:n}).outputs['Z'],.1,.9); b=g.mix(g.m('MULTIPLY',up,.12),b,(.42,.37,.28,1))
    z=g('SeparateXYZ',{0:P}).outputs['Z']; b=g.mix(g.m('MULTIPLY',g.ramp(z,.45,0),g.ramp(n2,.3,.65)),b,(.17,.13,.085,1))
    ao=g('AmbientOcclusion',{'Distance':.07},samples=6).outputs[1]; b=g.mix(g.m('MULTIPLY',g.ramp(ao,.85,.3),.65),b,(.012,.01,.008,1))
    h=g.m('ADD',g.m('MULTIPLY',g.noise(P,38,4,.55,.8),.55*soft),g.m('MULTIPLY',g.noise(P,420,2),.10)); bp=g('Bump',{'Strength':.55,'Distance':.008,'Height':h}).outputs[0]
    p=g('BsdfPrincipled',{'Base Color':b,'Roughness':.92,'Normal':bp,'Specular IOR Level':.12,'Sheen Weight':.12}); g('OutputMaterial',{'Surface':p.outputs[0]}); return m
def hard(c,rough=.5,metal=0.,wear=.4,nm='h'):
    m=bpy.data.materials.new(nm); g=N(m); P=g('TexCoord').outputs['Object']; nor=g('NewGeometry').outputs['Normal']; bv=g('Bevel',{'Radius':.003},samples=4).outputs[0]; dot=g('VectorMath',{0:bv,1:nor},operation='DOT_PRODUCT').outputs['Value']; ed=g.ramp(dot,.995,.9); n2=g.noise(P,45,5,.65); b=g.mix(g.m('MULTIPLY',g.ramp(n2,.45,.7),.3),lin(c),(.09,.075,.055,1)); b=g.mix(g.m('MULTIPLY',ed,wear),b,(.34,.32,.29,1)); ao=g('AmbientOcclusion',{'Distance':.04},samples=4).outputs[1]; b=g.mix(g.m('MULTIPLY',g.ramp(ao,.85,.3),.6),b,(.008,.008,.008,1))
    p=g('BsdfPrincipled',{'Base Color':b,'Roughness':g.m('ADD',rough-.1,g.m('MULTIPLY',n2,.25)),'Metallic':metal,'Normal':g('Bump',{'Strength':.12,'Distance':.003,'Height':g.noise(P,300,2),'Normal':bv}).outputs[0]}); g('OutputMaterial',{'Surface':p.outputs[0]}); return m
def glass(c=(.01,.013,.016,1)):
    m=bpy.data.materials.new('gl'); g=N(m); p=g('BsdfPrincipled',{'Base Color':c,'Roughness':.05,'Specular IOR Level':1.,'Coat Weight':1.}); g('OutputMaterial',{'Surface':p.outputs[0]}); return m
def skinm(c):
    m=bpy.data.materials.new('sk'); g=N(m); P=g('TexCoord').outputs['Object']; b=g.mix(g.m('MULTIPLY',g.ramp(g.noise(P,28,5),.4,.7),.16),lin(c),(.32,.12,.08,1)); p=g('BsdfPrincipled',{'Base Color':b,'Roughness':.52,'Subsurface Weight':.25,'Subsurface Scale':.008,'Normal':g('Bump',{'Strength':.15,'Distance':.002,'Height':g.noise(P,260,3)}).outputs[0]}); g('OutputMaterial',{'Surface':p.outputs[0]}); return m
# ---------- shapes (each returns verts, faces)
def poly(pr,w,y=0):
    n=len(pr); v=[(x,y-w/2,z) for x,z in pr]+[(x,y+w/2,z) for x,z in pr]; return np.array(v,float),[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
def box(x0,x1,y0,y1,z0,z1): return poly([(x0,z0),(x1,z0),(x1,z1),(x0,z1)],y1-y0,(y0+y1)/2)
def lathe(p,q,prof,n=28):
    p,q=np.array(p,float),np.array(q,float); d=q-p; L=np.linalg.norm(d); d/=L; a=n_(np.cross(d,(0,0,1) if abs(d[2])<.9 else (0,1,0))); b=np.cross(d,a); v=[];f=[]
    for t,r in prof:
        for i in range(n): u=i/n*2*math.pi; v.append(p+d*t*L+(a*math.cos(u)+b*math.sin(u))*r)
    for j in range(len(prof)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    f+=[tuple(range(n))[::-1],tuple(range((len(prof)-1)*n,len(prof)*n))]; return np.array(v),f
cyl=lambda p,q,r,n=24:lathe(p,q,[(0,r),(1,r)],n)
def soft(sx,sy,sz,k=.32,n=12,puff=0,seed=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=n,use_grid_fill=True); v=np.array([q.co[:] for q in bm.verts]); f=[tuple(x.index for x in q.verts) for q in bm.faces]; bm.free()
    e=1/k; r=(np.abs(v)**e).sum(1)**(1/e); v=v/r[:,None]; 
    if puff: rg=np.random.default_rng(seed); w=rg.normal(size=(5,3))*4; ph=rg.random(5)*7; v=v*(1+puff*np.sin(v@w.T+ph).sum(1)/5)[:,None]
    return v*np.array([sx,sy,sz])/2,f
def sweep(pts,w,t):
    """flat strap along a path; pts = (pos, up normal)"""
    v=[];f=[];P=[np.array(p,float) for p,_ in pts]
    for i,(p,u) in enumerate(pts):
        d=n_(P[min(i+1,len(P)-1)]-P[max(i-1,0)]); u=n_(np.array(u,float)); s=n_(np.cross(u,d)); u=np.cross(d,s)
        for a,b in((-1,-1),(1,-1),(1,1),(-1,1)): v.append(P[i]+s*w/2*a+u*t/2*b)
    for i in range(len(pts)-1):
        for j in range(4): f.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    f+=[(3,2,1,0),tuple(len(pts)*4-4+i for i in range(4))]; return np.array(v),f
def tr(g,R=np.eye(3),t=(0,0,0)): return g[0]@np.asarray(R).T+np.array(t,float),g[1]
class Man:
    def __init__(s,ps,look,at,yaw,mats):
        s.d=pose(ps); s.m=mats; s.k=look; s.W=aa((0,0,1),yaw); s.t=np.array([at[0],at[1],0.]); X_=s.d['X']; q_=np.r_[X_[s.d['grp']==2][:,2]-.012]; fr_=s.d['rest'][(s.d['grp']==2)&(s.d['rest'][:,2]<.06)]*[1,1,0]-[0,0,.022]; bl_=list(s.d['bones']); s.t[2]=-min([float((fr_[(fr_[:,1]>0)==(sd=='L')]@s.d['R'][bl_.index('foot.'+sd)].T+s.d['T'][bl_.index('foot.'+sd)])[:,2].min()) for sd in 'L']); s.vs=[]; b=list(s.d['bones']); s.b={x:i for i,x in enumerate(b)}; s.rest=s.d['rest']; s.grp=s.d['grp']; s.dom=np.array(b)[s.d['dom']]; s.measure()
    def out(s,g,mat,bone=None,bev=0,smooth=True,sharp=35,fn=None):
        v,f=np.asarray(g[0]),g[1]
        if bone=='gun': v=v@s.d['RR'].T+s.d['Ro']
        elif bone: i=s.b[bone]; v=v@s.d['R'][i].T+s.d['T'][i]
        v=v@s.W.T+s.t; me=bpy.data.meshes.new('q'); me.from_pydata(v.tolist(),[],[tuple(int(i) for i in q) for q in f]); me.materials.append(s.m[mat]); ob=bpy.data.objects.new('q',me); S.collection.objects.link(ob); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),smooth)); 
        if smooth: me.set_sharp_from_angle(angle=math.radians(sharp))
        if bev: q=ob.modifiers.new('b','BEVEL'); q.width=bev; q.segments=2; q.limit_method='ANGLE'; q.angle_limit=.6
        if fn: fn(ob)
        s.vs.append(v); return ob
    def measure(s):
        r=s.rest; T=np.isin(s.dom,['spine01','spine02','spine03','spine04','spine05','root','breast.L','breast.R','pelvis.L','pelvis.R','clavicle.L','clavicle.R','upperleg01.L','upperleg01.R'])&(np.abs(r[:,1])<.175)&(s.grp==0); q=r[T]; s.cx=-.01; th=np.arctan2(q[:,1],q[:,0]-s.cx); rad=np.hypot(q[:,1],q[:,0]-s.cx); s.TH=np.linspace(-math.pi,math.pi,73); s.ZZ=np.linspace(.9,1.5,31); G_=np.zeros((31,73))
        for i,z in enumerate(s.ZZ):
            m=np.abs(q[:,2]-z)<.03; dr=q[m]-[s.cx,0,0]
            for j,t in enumerate(s.TH): h=dr[:,0]*math.cos(t)+dr[:,1]*math.sin(t); G_[i,j]=h.max() if len(h) else .12
        # support function to radius of the convex outline
        from numpy import cos,sin
        for i in range(31): h=G_[i].copy(); G_[i]=[min(h[k]/max(.35,math.cos(s.TH[k]-t)) for k in range(73) if math.cos(s.TH[k]-t)>.35) for t in s.TH]
        K=np.ones(5)/5; G_=np.apply_along_axis(lambda a:np.convolve(np.pad(a,2,'edge'),K,'valid'),0,G_); s.G=G_
        h=r[(s.grp==3)&(r[:,2]>1.60)]; s.hc=(h.min(0)+h.max(0))/2; s.hr=(h.max(0)-h.min(0))/2; s.top=r[:,2].max(); s.eye=None
    def rad(s,t,z): t=(t+math.pi)%(2*math.pi)-math.pi; zi=np.clip((z-.9)/.6*30,0,29.999); ti=(t+math.pi)/(2*math.pi)*72; a=int(zi);b=min(71,int(ti)); fz=zi-a;ft=ti-b; g=s.G; return (g[a,b]*(1-ft)+g[a,b+1]*ft)*(1-fz)+(g[a+1,b]*(1-ft)+g[a+1,b+1]*ft)*fz
    def pt(s,t,z,off): r=s.rad(t,z)+off; return np.array([s.cx+r*math.cos(t),r*math.sin(t),z])
    def panel(s,t0,t1,z0,z1,off,th,shape=None,nu=22,nv=18):
        v=[];f=[]
        for lay in(0,1):
            for j in range(nv+1):
                b=j/nv; z=z0+(z1-z0)*b; k=shape(b) if shape else 1.
                for i in range(nu+1): a=i/nu; t=(t0+t1)/2+(t1-t0)*(a-.5)*k; v.append(s.pt(t,z,off+lay*th))
        w=nu+1; M=w*(nv+1); q=lambda j,i,l:l*M+j*w+i
        for j in range(nv):
            for i in range(nu): f+=[(q(j,i,1),q(j,i+1,1),q(j+1,i+1,1),q(j+1,i,1)),(q(j,i,0),q(j+1,i,0),q(j+1,i+1,0),q(j,i+1,0))]
        for i in range(nu): f+=[(q(0,i,0),q(0,i+1,0),q(0,i+1,1),q(0,i,1)),(q(nv,i,0),q(nv,i,1),q(nv,i+1,1),q(nv,i+1,0))]
        for j in range(nv): f+=[(q(j,0,0),q(j,0,1),q(j+1,0,1),q(j+1,0,0)),(q(j,nu,0),q(j+1,nu,0),q(j+1,nu,1),q(j,nu,1))]
        return np.array(v),f
    def on(s,g,t,z,off,mat,bone,tilt=0,**k): # sit a part (its +x outward) on the torso surface
        R=aa((0,0,1),t)@aa((0,1,0),tilt); return s.out(tr(g,R,s.pt(t,z,off)),mat,bone,**k)
    mask=0
    def body(s,mask=True):
        d=s.d; X=d['X']; g=s.grp; F=d['F']; r=s.rest
        nor=np.zeros_like(X); a,b,c,e=X[F[:,0]],X[F[:,1]],X[F[:,2]],X[F[:,3]]; fn=np.cross(c-a,e-b); [np.add.at(nor,F[:,i],fn) for i in range(4)]; nor/=np.linalg.norm(nor,axis=1)[:,None]+1e-9
        def part(fm,off,mat,fn=None): q=F[fm]; u=np.unique(q); mp=np.zeros(len(X),int); mp[u]=np.arange(len(u)); o=off[u][:,None] if np.ndim(off) else off; s.out((X[u]+nor[u]*o,mp[q]),mat,None,sharp=180,fn=fn)
        def sm(ob): m=ob.modifiers.new('s','SUBSURF'); m.render_levels=m.levels=1
        def cl(ob): m=ob.modifiers.new('t','SOLIDIFY'); m.thickness=.003; m.offset=-1; sm(ob)
        s.out((d['cv'],d['cf']),'uni',None,sharp=180,fn=cl)
        hd=(g[F]==3).all(1); nz=s.hc[2]-(.022 if s.mask else .088)
        low=(r[F][:,:,2].mean(1)<nz)&(r[F][:,:,0].mean(1)>-.2)
        part((g[F]==3).any(1)&low,.007,'mask',sm); part(hd&~low,.0,'skin',sm)
        part((g[F]==1).any(1),.0035,'glove',sm)
        def bt(ob):
            bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(ob.data); bm.free(); m=ob.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.008; m=ob.modifiers.new('s','SMOOTH'); m.iterations=10; m.factor=.6; m=ob.modifiers.new('o','DISPLACE'); m.strength=.012; m.mid_level=0; ob.modifiers.new('ws','WEIGHTED_NORMAL') if 0 else None
        leg=np.isin(s.dom,['lowerleg01.L','lowerleg02.L','lowerleg01.R','lowerleg02.R'])
        ft=((g[F]==2)|(leg[F]&(r[F][:,:,2]<.24))).all(1); part(ft,.014,'boot',bt)
        for sd in 'LR':
            y0=r[(g==2)&((r[:,1]>0)==(sd=='L'))][:,1].mean(); lv=r[(np.abs(r[:,1]-y0)<.05)&(r[:,2]<.27)]; ys=y0
            for i in range(0):
                z=.085+i*.02; q=lv[np.abs(lv[:,2]-z)<.014]; 
                if len(q)<3: continue
                x=q[:,0].max()+.010; b='foot.'+sd if z<.13 else 'lowerleg02.'+sd; s.out(sweep([((x-.012,ys-.026,z),(1,0,.5)),((x+.001,ys-.008,z+.005),(1,0,.5)),((x+.001,ys+.008,z+.005),(1,0,.5)),((x-.012,ys+.026,z),(1,0,.5))],.006,.005),'blk',b,sharp=80)
            fv=r[(g==2)&(r[:,2]<.06)&((r[:,1]>0)==(sd=='L'))]; c=fv[:,:2].mean(0); o=[]
            for i in range(40): t=i/40*2*math.pi; dr=np.array([math.cos(t),math.sin(t)]); h=((fv[:,:2]-c)@dr); o.append(c+(fv[np.argsort(-h)[:12],:2].mean(0)-c)*1.13+dr*.004)
            o=np.array(o); 
            for _ in range(2): o=(np.roll(o,1,0)+2*o+np.roll(o,-1,0))/4
            v=np.r_[np.c_[o,np.full(40,-.022)],np.c_[o*1.0,np.full(40,.014)]]; f=[tuple(range(40))[::-1],tuple(range(40,80))]+[(i,(i+1)%40,40+(i+1)%40,40+i) for i in range(40)]; s.out((v,f),'rub','foot.'+sd,bev=.004)
    def helmet(s,hi=1,nvg=1,cover=1,ear=1,goggle=1,fpv=0):
        c,h=s.hc,s.hr; rx,ry=h[0]*.92+.026,h[1]*1.0+.028; zc=s.top-.105; rz=.105+.024; cx=c[0]-.004; na,nb=72,20; B_='head'
        def cut(p): f=math.cos(p); side=1-abs(f); lo=-.012 if f>0 else -.052; return lo+(.028*side**1.6 if hi else -.03*side)
        def shell(o,z=1): 
            v=[]
            for j in range(nb+1):
                for i in range(na):
                    p=i/na*2*math.pi; q=max(-.55,cut(p)/rz); am=math.acos(q); a=am*(j/nb)**.9; se=1.06; v.append((cx+(rx+o)*math.copysign(abs(math.sin(a)*math.cos(p))**(1/se),math.cos(p)),(ry+o)*math.copysign(abs(math.sin(a)*math.sin(p))**(1/se),math.sin(p)),zc+(rz+o)*math.cos(a)))
            return v
        v=shell(0)+shell(-.009); f=[]; M=(nb+1)*na
        for l in(0,1):
            for j in range(nb):
                for i in range(na): q=(l*M+j*na+i,l*M+j*na+(i+1)%na,l*M+(j+1)*na+(i+1)%na,l*M+(j+1)*na+i); f.append(q if l==0 else q[::-1])
        for i in range(na): f.append((nb*na+i,nb*na+(i+1)%na,M+nb*na+(i+1)%na,M+nb*na+i))
        s.out((np.array(v),f),'hel' if cover else 'helh',B_,sharp=60)
        at=lambda p,a,o:np.array([cx+(rx+o)*math.sin(a)*math.cos(p),(ry+o)*math.sin(a)*math.sin(p),zc+(rz+o)*math.cos(a)])
        s.out(sweep([(at(i/60*2*math.pi,math.acos(max(-.55,cut(i/60*2*math.pi)/rz))-.03,.001),at(i/60*2*math.pi,1.4,1)-at(0,0,0)*0-np.array([cx,0,zc])) for i in range(61)],.012,.004),'blk',B_,sharp=80)
        for y in(1,-1):
            s.out(sweep([(at(y*(1.05+.12*i),1.36-.02*abs(i-4),.006),(0,y,.1)) for i in range(9)],.022,.009),'blk',B_,bev=.002)
            if ear:
                e=np.array([c[0]-.012,y*(h[1]+.006),c[2]-.004]); s.out(tr(soft(.074,.044,.092,.42),np.eye(3),e+[0,y*.012,0]),'earc',B_); s.out(tr(soft(.05,.02,.062,.5),np.eye(3),e+[0,y*.036,0]),'blk',B_); s.out(sweep([(e+[0,y*.02,.03],(0,y,0)),(e+[0,y*.028,.075],(0,y,0)),(at(y*1.55,1.25,.012),(0,y,0))],.014,.006),'blk',B_)
            s.out(sweep([(at(y*1.15,1.5,-.004),(0,y,0)),((c[0]+.045,y*(h[1]-.006),c[2]-.055),(0,y,0)),((c[0]+.052,y*.02,c[2]-.112),(.2,0,-1))],.014,.003),'blk',B_)
        if ear: s.out(sweep([((c[0]+.01,h[1]+.03,c[2]-.03),(0,1,0)),((c[0]+.06,h[1]+.012,c[2]-.06),(0,1,0)),((c[0]+.098,.035,c[2]-.064),(1,0,0))],.006,.006),'blk',B_); s.out(tr(soft(.018,.03,.016),np.eye(3),(c[0]+.106,.028,c[2]-.064)),'blk',B_)
        s.out(tr(soft(.03,.075,.05,.35),aa((0,1,0),.2),at(math.pi,1.32,.014)),'gear',B_)
        s.out(tr(box(-.006,.008,-.02,.02,-.024,.024),aa((0,1,0),-.32),at(0,1.17,.004)),'blk',B_,bev=.003)
        if nvg:
            p=at(0,1.08,.02); U=aa((0,1,0),-1.05); s.out(tr(box(-.012,.03,-.012,.012,-.012,.03),U,p),'blk',B_,bev=.003)
            for y in(.033,-.033): s.out(tr(lathe((.02,y,.03),(.115,y,.03),[(0,.013),(.12,.02),(.5,.02),(.55,.0165),(.75,.0165),(.8,.023),(1,.023)]),U,p),'blk',B_); s.out(tr(cyl((.1152,y,.03),(.116,y,.03),.019),U,p),'lens',B_)
            s.out(tr(box(.03,.07,-.03,.03,.02,.04),U,p),'blk',B_,bev=.004)
        ez=c[2]+.012; hv=s.rest[(s.grp==3)&(np.abs(s.rest[:,2]-ez)<.012)]; R0=lambda t:max(((hv[:,0]-c[0])*math.cos(t)+hv[:,1]*math.sin(t)))
        if fpv: s.out(tr(soft(.085,.175,.095,.25),np.eye(3),(c[0]+h[0]+.022,0,ez)),'blk',B_); [s.out(sweep([((c[0]+h[0]*.7,y*(h[1]+.012),ez),(0,y,0)),((c[0]-.04,y*(h[1]+.026),ez+.02),(0,y,0))],.03,.004),'blk',B_) for y in(1,-1)]; [s.out(cyl((c[0]+h[0]+.03,y,ez+.045),(c[0]+h[0]+.03,y*1.5,ez+.11),.004),'blk',B_) for y in(.06,-.06)]
        elif goggle:
            v=[];nu=36
            for zz,o in((-.024,.010),(-.012,.015),(.006,.017),(.020,.013)):
                for i in range(nu+1): t=-1.12+2.24*i/nu; r_=R0(t)+o-(.012 if abs(t)<.16 and zz<-.02 else 0); v.append((c[0]+r_*math.cos(t)*1.0,r_*math.sin(t),ez+zz*(1-.35*(abs(t)/1.12)**3)+(.014*math.exp(-(t/.17)**2) if zz<-.02 else 0)))
            f=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(3) for i in range(nu)]
            def so(ob): m=ob.modifiers.new('t','SOLIDIFY'); m.thickness=.003
            s.out((np.array(v),f),'lens',B_,sharp=180,fn=so); s.out(sweep([(np.array(v[3*(nu+1)+i])+[0,0,.002],(v[3*(nu+1)+i][0]-c[0],v[3*(nu+1)+i][1],0)) for i in range(nu+1)],.007,.005),'blk',B_)
    def vest(s,pack=1,at=0,heavy=1):
        B_='spine02'; D=math.radians
        sh=lambda b:1-.42*max(0,(b-.62)/.38)**1.5-.06*max(0,(.12-b)/.12)**2
        s.out(s.panel(-D(50),D(50),1.075,1.425,.018,.026,sh),'gear',B_,bev=.006); s.out(s.panel(math.pi-D(52),math.pi+D(52),1.075,1.46,.018,.026,sh),'gear',B_,bev=.006)
        for q in(1,-1): s.out(s.panel(q*D(48),q*D(132),1.085,1.24,.02,.012),'gear',B_,bev=.003)
        for i in range(7):
            z=1.10+i*.042; w=48*sh((z-1.075)/.35)
            if i>3: s.out(s.panel(-D(w),D(w),z,z+.022,.044,.003,None,22,2),'web',B_)
            s.out(s.panel(math.pi-D(w),math.pi+D(w),z,z+.022,.044,.003,None,22,2),'web',B_)
        r=s.rest
        for q in(1,-1):
            y0=q*.108; P_=[]
            for i in range(15):
                x=.10-.21*i/14; m=(np.abs(r[:,1]-y0)<.03)&(np.abs(r[:,0]-x)<.02)&(r[:,2]<1.6)&(s.grp!=3); z=r[m][:,2].max() if m.any() else 1.45; P_.append(((x,y0,min(z,1.56)+.026),(0,0,1)))
            a=s.pt(q*D(33),1.40,.035);b=s.pt(math.pi-q*D(35),1.43,.035); P_=[(a,(1,0,.1))]+[p for p in P_ if -.09<p[0][0]<.075]+[(b,(-1,0,.1))]
            s.out(sweep(P_,.06,.018),'gear',B_,bev=.005,sharp=70)
        for t in(-24,0,24):
            s.on(soft(.042,.076,.135,.22,puff=.02,seed=t+30),D(t),1.145,.062,'pch',B_); s.on(tr(poly([(-.012,.0),(.012,.0),(.012,.055),(-.012,.055)],.056),aa((0,0,1),0)),D(t),1.19,.06,'gun',B_,bev=.004); s.on(box(.02,.026,-.04,.04,.03,.05),D(t),1.145,.062,'web',B_,bev=.002)
        s.on(soft(.035,.15,.10,.2),0,1.325,.055,'pch',B_); s.on(box(.018,.021,-.045,.045,-.02,.02),0,1.33,.055,'patch',B_)
        for t,sz in((72,(.05,.075,.17)),(-70,(.05,.085,.13)),(105,(.06,.09,.12)),(-108,(.05,.09,.13))): s.on(soft(*sz,.25,puff=.03,seed=t+200),D(t),1.16,.045,'pch',B_)
        a=s.pt(D(72),1.26,.05); s.out(tr(box(-.018,.018,-.03,.03,0,.05),aa((0,0,1),D(72)),a),'blk',B_,bev=.004); s.out(lathe(a+[0,0,.05],a+[-.03,.03,.36],[(0,.006),(.2,.005),(1,.002)],8),'blk',B_)
        s.out(sweep([(s.pt(-2*math.pi*i/48,.985,.022),(math.cos(2*math.pi*i/48),-math.sin(2*math.pi*i/48),0)) for i in range(49)],.048,.008),'web','spine05',bev=.002)
        for t,sz in((-60,(.06,.09,.14)),(120,(.07,.12,.15)),(-140,(.06,.1,.13)),(70,(.045,.07,.11))): s.on(soft(*sz,.27,puff=.04,seed=t+300),D(t),.965,.05,'pch','spine05')
        if pack:
            s.out(tr(soft(.17,.29,.42,.26,n=16,puff=.035,seed=5),aa((0,1,0),.06),(s.cx-s.rad(math.pi,1.28)-.135,0,1.30)),'pack',B_); s.out(tr(soft(.07,.22,.20,.25,puff=.04,seed=8),np.eye(3),(s.cx-s.rad(math.pi,1.28)-.235,0,1.21)),'pack',B_)
            for z in(1.17,1.38): s.out(sweep([((s.cx-s.rad(math.pi,1.28)-.135+math.cos(a)*.094,math.sin(a)*.152,z),(math.cos(a),math.sin(a),0)) for a in np.linspace(0,2*math.pi,25)],.022,.003),'web',B_,sharp=70)
        for q,sd in((1,'L'),(-1,'R')):
            i=s.b['lowerleg01.'+sd]; k=s.d['hd'][i]; s.out(tr(soft(.045,.115,.15,.3),np.eye(3),k+[.052,0,.02]),'pad','upperleg02.'+sd); 
        i=s.b['upperleg02.R']; k=s.d['hd'][i]; s.out(tr(soft(.10,.04,.15,.28),aa((0,1,0),.1),k+[.0,-.105,.0]),'blk','upperleg01.R',)
        # shoulder patches
    def gun(s,kind):
        g='gun';o=lambda q,m='gun',**k:s.out(q,m,g,**{'bev':.0022,**k}); G2='gun2'; ak=kind=='ak'; bz=.062
        o(poly([(-.065,.03),(.13,.03),(.13,.0),(.095,-.022),(.03,-.02),(-.02,-.008),(-.065,.004)],.026)); o(poly([(-.085,.03),(.135,.03),(.14,.05),(.135,.084),(-.07,.084),(-.085,.07)],.03))
        o(box(-.075,.44,-.0105,.0105,.084,.090)); [o(box(-.07+i*.0125,-.0635+i*.0125,-.0105,.0105,.090,.0945),bev=0) for i in range(41)]
        L=.46 if kind!='ak' else .43; o(poly([(.135,.036),(L,.036),(L,.084),(.135,.084)],.034),G2 if kind=='m4' else 'gun',bev=.009); [o(box(x,x+.034,-.0182,.0182,.052,.064),'blk',bev=.004) for x in np.arange(.16,L-.04,.048)]
        o(cyl((.4,0,bz),(.56,0,bz),.0085),bev=0)
        if kind in('m4','sof','hk'): o(lathe((.50,0,bz),(.68,0,bz),[(0,.014),(.03,.0185),(.25,.0185),(.26,.017),(.3,.017),(.31,.0185),(.97,.0185),(1,.015)]),G2 if kind!='hk' else 'gun',bev=0)
        else: o(lathe((.55,0,bz),(.615,0,bz),[(0,.011),(.1,.014),(.4,.014),(.42,.011),(.55,.011),(.57,.014),(1,.013)]),bev=0); o(cyl((.38,0,.034),(.50,0,.034),.006),bev=0) if ak else None
        o(cyl((-.08,0,.055),(-.2,0,.055),.0145),bev=0); o(poly([(-.13,.078),(-.285,.082),(-.297,.075),(-.302,-.035),(-.288,-.042),(-.262,-.03),(-.20,.022),(-.13,.032)],.034),G2 if kind=='m4' else 'gun',bev=.007); o(poly([(-.297,.08),(-.309,.078),(-.313,-.038),(-.298,-.044)],.036),'rub',bev=.003)
        o(poly([(-.022,.002),(.018,.0),(.006,-.04),(-.012,-.098),(-.05,-.092),(-.036,-.045)],.029),'gun',bev=.009); o(sweep([((.02,0,-.018),(0,0,-1)),((.032,0,-.034),(0,0,-1)),((.07,0,-.034),(0,0,-1)),((.08,0,-.02),(1,0,0))],.012,.003)); o(sweep([((.045,0,-.005),(1,0,0)),((.05,0,-.018),(1,0,0)),((.046,0,-.028),(1,0,0))],.006,.003))
        cv=.62 if ak else .3; pr=[];n=9
        for i in range(n): t=i/(n-1); a=cv*t; x=.105+(.17/cv)*(1-math.cos(a))+.0; z=-.01-(.17/cv)*math.sin(a); pr.append((x,z,a))
        hw=.031 if ak else .0305; F_=[(x-hw*math.cos(a),z-hw*math.sin(a)*0) for x,z,a in pr]; B2=[(x+hw*math.cos(a),z+hw*2*math.sin(a)*.5) for x,z,a in pr]; o(poly(F_+B2[::-1],.023),'mag',bev=.004)
        o(box(.33,.42,-.034,-.012,.088,.118),G2 if kind!='ak' else 'gun',bev=.004); o(cyl((.42,-.023,.105),(.426,-.023,.105),.008),'lens',bev=0); o(box(.30,.322,.0,.022,.01,.036),bev=.003); o(poly([(.30,.036),(.335,.036),(.325,-.03),(.30,-.028)],.024),G2,bev=.007)
        o(box(-.01,.075,-.013,.013,.094,.106),bev=.003)
        if kind in('m4','sof','hk'): o(lathe((-.085,0,.128),(.17,0,.128),[(0,.018),(.02,.0215),(.16,.0215),(.2,.0165),(.62,.0165),(.74,.0225),(.99,.0225),(1,.02)],32),'blk',bev=0); o(cyl((.03,0,.128),(.03,0,.156),.012),'blk',bev=.002); o(cyl((.03,0,.128),(.03,-.028,.128),.012),'blk',bev=.002); o(cyl((.1702,0,.128),(.171,0,.128),.0195),'lens',bev=0); o(box(-.01,.0,-.014,.014,.10,.128)); o(box(.06,.07,-.014,.014,.10,.128))
        else: o(poly([(-.02,.104),(.075,.104),(.075,.15),(.05,.16),(-.0,.16),(-.02,.145)],.042),'blk',bev=.006); o(box(.0751,.076,-.016,.016,.115,.148),'lens',bev=0)
        o(sweep([((-.20,.019,.05),(0,1,0)),((-.12,.05,-.06),(0,1,0)),((.05,.07,-.13),(0,1,0)),((.22,.06,-.08),(0,1,0)),((.32,.022,.045),(0,1,0))],.022,.003),'web',bev=0,sharp=80)
    def tube(s,kind):
        o=lambda q,m='gun',**k:s.out(q,m,'gun',**{'bev':.003,**k})
        if kind=='jav':
            o(lathe((-.52,0,.06),(.66,0,.06),[(0,.098),(.075,.098),(.08,.07),(.9,.07),(.905,.088),(1,.088)],36),'olive',bev=0); o(box(.02,.27,.075,.27,-.10,.13),'olive',bev=.014); o(cyl((.27,.13,.05),(.30,.13,.05),.055),'blk',bev=0); o(cyl((.301,.13,.05),(.303,.13,.05),.047),'lens',bev=0); o(cyl((.27,.225,-.03),(.292,.225,-.03),.027),'blk',bev=0); o(cyl((.02,.13,.05),(-.07,.13,.05),.028),'blk',bev=0); o(box(.17,.21,-.09,-.055,-.2,-.03),'blk',bev=.008); o(box(-.2,.0,-.05,.05,-.035,-.008),'blk',bev=.006); [o(cyl((x,0,.06),(x+.02,0,.06),.074,36),'blk',bev=0) for x in(-.3,.12,.42)]
        elif kind=='nlaw':
            o(lathe((-.52,0,.06),(.52,0,.06),[(0,.1),(.06,.1),(.07,.078),(.93,.078),(.94,.1),(1,.1)],36),'olive',bev=0); o(box(-.02,.26,.05,.15,.05,.17),'olive',bev=.012); o(cyl((.26,.1,.12),(.265,.1,.12),.028),'lens',bev=0); o(box(.13,.31,-.055,.05,-.11,-.0),'blk',bev=.01); o(box(.16,.2,-.09,-.05,-.2,-.04),'blk',bev=.008); o(box(-.24,-.02,-.055,.055,-.05,-.01),'blk',bev=.01); [o(cyl((x,0,.06),(x+.025,0,.06),.083,36),'blk',bev=0) for x in(-.34,.33)]
        elif kind=='kornet':
            W=lambda q,m,**k:s.out(q,m,None,**{'bev':.003,**k}); z=.93;x=.62; W(lathe((x-.42,-.08,z),(x+.80,-.08,z),[(0,.088),(.04,.088),(.05,.078),(.95,.078),(.96,.09),(1,.09)],36),'olive',bev=0); [W(cyl((x+q,-.08,z),(x+q+.02,-.08,z),.083,36),'blk',bev=0) for q in(-.2,.2,.55)]; W(box(x-.1,x+.2,-.02,.14,z-.22,z-.02),'olive',bev=.014); W(cyl((x+.2,.07,z-.12),(x+.215,.07,z-.12),.045),'lens',bev=0); W(cyl((x-.1,.07,z-.08),(x-.2,.07,z-.05),.022),'blk',bev=0); W(cyl((x+.05,-.02,z-.22),(x+.05,-.02,z-.42),.045),'blk',bev=0)
            for a in(.1,2.2,-2.1): e=np.array([x+.05+math.cos(a)*.52,-.02+math.sin(a)*.5,.02]); W(lathe((x+.05,-.02,z-.38),e,[(0,.022),(1,.017)],14),'olive',bev=0); W(cyl(e-[0,0,.02],e+[0,0,.01],.045),'blk',bev=0)
        elif kind=='pad': o(tr(soft(.10,.21,.045,.25),np.eye(3),(0,0,0)),'blk'); [o(cyl((.0,y,.02),(-.005,y,.05),.007),'blk') for y in(.06,-.06)]; o(box(-.035,.035,-.04,.04,.021,.024),'lens',bev=.002); o(cyl((.05,.07,.02),(.09,.08,.17),.005),'blk'); o(cyl((.05,-.07,.02),(.09,-.08,.17),.005),'blk')
def quad(at,yaw,M,out,sc=1.):
    R=aa((0,0,1),yaw)@aa((0,1,0),.16)
    def o(g,m,**k): man.out(tr((g[0]*sc,g[1]),R,at),m,None,**k)
    man=out; W,t=man.W,man.t; man.W,man.t=np.eye(3),np.zeros(3)
    o(tr(soft(.20,.07,.05,.25),np.eye(3),(0,0,0)),'blk'); o(box(-.09,.07,-.022,.022,.028,.065),'web',bev=.004); o(box(.09,.125,-.02,.02,-.01,.03),'blk',bev=.004); o(cyl((.125,0,.012),(.133,0,.012),.012),'lens'); o(lathe((-.10,0,-.055),(.21,0,-.055),[(0,.02),(.1,.032),(.6,.032),(.75,.026),(1,.003)],20),'olive')
    for a in(.72,-.72,math.pi-.72,math.pi+.72):
        e=np.array([math.cos(a)*.2,math.sin(a)*.2,.0]); o(sweep([((0,0,.0),(0,0,1)),(e,(0,0,1))],.024,.008),'blk',bev=.002); o(cyl(e,e+[0,0,.032],.017),'gun')
        for b in range(3): u=a*3+b*2.094; d=np.array([math.cos(u),math.sin(u),0]); o(sweep([(e+[0,0,.036],(0,0,1)),(e+d*.05+[0,0,.038],(-d[1]*.3,d[0]*.3,1)),(e+d*.088+[0,0,.038],(-d[1]*.15,d[0]*.15,1))],.018,.0018),'blk')
    man.W,man.t=W,t
def mats(k,sof=0):
    c=k['c']; g=k['gear']; dk=lambda h,f:'#%02x%02x%02x'%tuple(int(min(255,int(h[i:i+2],16)*f)) for i in(1,3,5)); cam=lambda f:[dk(x,f) for x in c]
    return dict(uni=cloth(c,k['pat'],soft=.7),hel=cloth(cam(.95),k['pat'],soft=.35,sc=1.3),helh=hard(g,.75,wear=.2),gear=cloth([g],0,soft=.3),web=cloth([dk(g,.68)],0,soft=.1),pch=cloth(c if k['pat'] or 1 else [g],k['pat'],soft=.45,sc=1.2),pack=cloth(cam(.9),k['pat'],soft=.8),pad=cloth([k['pad']],0,soft=.2),glove=cloth([dk(k['pad'],.62)],0,soft=.3),mask=cloth([dk(k['pad'],.8)],0,soft=.9),boot=cloth(['#6b5638' if k is LOOK['U'] else '#2b2620'],0,soft=.5),rub=hard('#1b1a18',.9,wear=.05),blk=hard('#1f2021',.55,wear=.25),earc=hard(dk(g,.8),.7,wear=.1),gun=hard(k['gun'],.45,.35,.5),gun2=hard(k['gun2'],.6,.05,.35),mag=hard(dk(k['gun2'],.8),.6,0,.3),olive=hard('#4a4d33',.62,0,.35),lens=glass(),skin=skinm(k['skin']),patch=cloth([dk(g,.5)],0,soft=.1))
SQ={ # unit: look, gun, [(pose, x, y, yaw, role)]
 'rifle':[('aim',0,0,0,'g'),('kneel',.62,-.78,.06,'g'),('walk',-.85,.62,-.12,'g'),('aim',-.95,-.85,-.1,'g')],
 'at':[('launch',.3,-.35,0,'t'),('aim',-.55,.5,.05,'g')],
 'sof':[('walk',.35,-.45,.05,'n'),('aim',-.35,.45,.05,'n'),('tablet',-1.0,-.45,-.1,'d')]}
UN={'usrifle':('U','m4','rifle'),'eurifle':('E','hk','rifle'),'rurifle':('R','ak','rifle'),'cnrifle':('C','qbz','rifle'),'javelin':('U','m4','at','jav'),'nlaw':('E','hk','at','nlaw'),'kornet':('R','ak','at','kornet'),'hj12':('C','qbz','at','jav'),'ussof':('U','sof','sof'),'eusof':('E','sof','sof'),'rusof':('R','ak','sof'),'cnsof':('C','qbz','sof')}
exec(open('../v/dump.py').read())
for k0 in ids:
    lk,gn,sq,*tb=UN[k0]
    for vw in views:
        t=time.time()
        for o in [o for o in S.collection.objects if o.type=='MESH' and o!=G]: bpy.data.objects.remove(o)
        for x in (bpy.data.meshes,bpy.data.materials):
            for y in [y for y in x if y.users==0]: x.remove(y)
        M=mats(LOOK[lk]); al=[]; L_=SQ[sq] if vw in 'bm' else [(SQ[sq][0][0],0,0,0,SQ[sq][0][4])]
        if vw=='q': L_=[SQ[sq][0]]
        for i,(ps,x,y,yw,role) in enumerate(L_):
            m=Man(ps,LOOK[lk],(x,y),yw,M); m.mask=role=='n' or i==3; m.body(); m.helmet(hi=lk!='R',nvg=role in'nd' or i%2==0,cover=1,ear=1,fpv=role=='d'); m.vest(pack=role!='n' and not(role=='t'))
            if role in 'gn': m.gun(gn)
            elif role=='t': m.tube(tb[0])
            elif role=='d': m.tube('pad'); quad((.15,-.75,2.32),.3,M,m,1.35)
            al+=m.vs
        bpy.context.view_layer.update(); v=np.concatenate(al); v[:,2]=np.maximum(v[:,2],0) if vw!='s' else v[:,2]; 
        if vw=='m': shot(v,{'len':3.2},(.72 if sq!='at' else math.pi-.72),.78,340,f'{k0}-m.webp',True)
        elif vw!='s': shot(v,{'len':3.2},(.62 if sq!='at' else math.pi-.62),.13,int(os.environ.get('W',960)),f'{k0}-b.webp',True)
        else: shot(v,{'len':3.2},(.25 if sq!='at' else math.pi-.25),.08,300,f'{k0}-s.webp',False)
        print(k0,vw,round(time.time()-t,1),flush=True)
